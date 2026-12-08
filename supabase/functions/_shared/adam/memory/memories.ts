import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2'
import type { MessageRow } from './messages.ts'

export interface MemoryRow {
  key: string
  value: string
  memory_type: string
  importance: number
}

export async function loadMemories(
  supabase: SupabaseClient,
  conversationId: string,
): Promise<MemoryRow[]> {
  const { data, error } = await supabase
    .from('adam_memories')
    .select('key, value, memory_type, importance')
    .eq('conversation_id', conversationId)
    .order('importance', { ascending: false })
    .limit(20)

  if (error) throw new Error(`Memories: ${error.message}`)
  return (data || []) as MemoryRow[]
}

interface MemoryPattern {
  type: string
  key: string
  regex: RegExp
  importance?: number
}

const MEMORY_PATTERNS: MemoryPattern[] = [
  {
    type: 'device',
    key: 'device_type',
    regex: /\b(pc fixe|pc portable|portable|macbook|imac|iphone|samsung|xiaomi|huawei|android|tablette|ipad)\b/i,
    importance: 0.75,
  },
  {
    type: 'device',
    key: 'device_model',
    regex: /\b(iphone\s*\d+\s*pro?|galaxy\s*[a-z0-9\s]+|macbook\s*air|macbook\s*pro|samsung\s*[a-z0-9\s]+)\b/i,
    importance: 0.85,
  },
  {
    type: 'issue',
    key: 'main_issue',
    regex: /(?:probl[eè]me|panne|souci|bug)\s*(?:de|:)?\s*(.{5,100})/i,
    importance: 0.8,
  },
  {
    type: 'issue',
    key: 'symptom_boot',
    regex: /ne d[eé]marre pas|[ée]cran noir|bloqu[eé]|plant[eé]/i,
    importance: 0.7,
  },
  {
    type: 'issue',
    key: 'symptom_network',
    regex: /wifi|wi-fi|internet|connexion|r[eé]seau|box/i,
    importance: 0.65,
  },
  {
    type: 'location',
    key: 'client_commune',
    regex: /\b(?:à|sur|de|habite)\s+(lombron|le mans|allonnes|champagn[eé]|montfort|connerr[eé]|arnage|mulsanne|chang[eé])\b/i,
    importance: 0.6,
  },
]

async function upsertMemory(
  supabase: SupabaseClient,
  conversationId: string,
  type: string,
  key: string,
  value: string,
  importance: number,
) {
  await supabase.from('adam_memories').upsert(
    {
      conversation_id: conversationId,
      memory_type: type,
      key,
      value: value.slice(0, 200),
      importance,
    },
    { onConflict: 'conversation_id,key' },
  )
}

/** Extraction de mémoires depuis le message et l'historique récent */
export async function extractMemoriesFromMessage(
  supabase: SupabaseClient,
  conversationId: string,
  message: string,
  recentHistory: MessageRow[] = [],
) {
  const text = message.trim()
  if (!text) return

  for (const p of MEMORY_PATTERNS) {
    const m = text.match(p.regex)
    if (!m) continue
    const value = (m[1] || m[0]).trim()
    if (value.length < 2) continue
    await upsertMemory(supabase, conversationId, p.type, p.key, value, p.importance ?? 0.7)
  }

  // Inférer le contexte si l'utilisateur répond à une question (réponse courte)
  if (text.length < 120 && recentHistory.length >= 2) {
    const lastAssistant = [...recentHistory].reverse().find(m => m.role === 'assistant')
    const lastQuestion = lastAssistant?.content?.split('\n').pop()?.trim() || ''
    if (/mod[eè]le|marque|appareil|type d/i.test(lastQuestion)) {
      await upsertMemory(supabase, conversationId, 'device', 'device_detail', text, 0.8)
    }
  }
}

export function formatMemoriesForPrompt(memories: MemoryRow[]): string {
  if (!memories.length) return ''
  return memories.map(m => `- [${m.memory_type}] ${m.key}: ${m.value}`).join('\n')
}
