import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { assemblePersona } from '../persona/index.ts'
import { createLLMProvider } from '../llm/factory.ts'
import { runDiagnostic } from '../diagnostic/engine.ts'
import { getOrCreateConversation } from '../memory/conversations.ts'
import { loadRecentMessages, saveMessage } from '../memory/messages.ts'
import { loadMemories, extractMemoriesFromMessage } from '../memory/memories.ts'
import { saveDiagnosticSession, loadLatestDiagnostic } from '../memory/diagnostic-sessions.ts'
import { embedQuery, searchKnowledge } from '../knowledge/search.ts'
import { buildSystemContext, buildLLMMessages, countPriorAssistantMessages } from './context-builder.ts'
import { runAgentLoop } from './loop.ts'
import { buildToolRegistry } from '../tools/runner.ts'
import { toLLMDefinitions } from '../tools/registry.ts'
import { getReplyMaxTokens, buildContextualSuggestedActions } from './reply-policy.ts'
import { buildDeterministicReply, outOfScopeReply } from './fallback-reply.ts'
import { enforceSingleQuestion, stripMarkdown } from '../utils/format-reply.ts'
import { detectQueryIntents } from './query-intent.ts'
import { filterKnowledgeForIntent } from '../knowledge/guard.ts'
import { applyUserReplyToDiagnosticState } from '../diagnostic/conversation-memory.ts'
import type { DiagnosticState } from '../diagnostic/types.ts'
import type { SuggestedAction as ContextualSuggestedAction } from './reply-policy.ts'

export interface SuggestedAction extends ContextualSuggestedAction {}

export interface AgentRunInput {
  sessionToken: string
  message: string
  channel?: 'web' | 'at72manager' | 'api'
  pageContext?: Record<string, unknown>
}

export interface AgentRunOutput {
  reply: string
  conversationId: string
  sessionToken: string
  suggestedActions: SuggestedAction[]
  diagnostic?: {
    confidence: number
    escalationLevel: string
    topCause?: string
  }
}

function createServiceClient() {
  const url = Deno.env.get('SUPABASE_URL')!
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  return createClient(url, key)
}

function isValidSessionToken(token: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token)
}

export async function runAgent(input: AgentRunInput): Promise<AgentRunOutput> {
  const sessionToken = input.sessionToken?.trim()
  if (!sessionToken || !isValidSessionToken(sessionToken)) {
    throw new Error('sessionToken invalide (UUID v4 requis)')
  }

  const message = input.message?.trim()
  if (!message || message.length > 4000) {
    throw new Error('Message invalide ou trop long')
  }

  const channel = input.channel || 'web'
  const refused = outOfScopeReply(message)
  if (refused) {
    const supabase = createServiceClient()
    const conversation = await getOrCreateConversation(
      supabase,
      sessionToken,
      channel,
      { pageContext: input.pageContext || {} },
    )
    await saveMessage(supabase, conversation.id, 'user', message)
    await saveMessage(supabase, conversation.id, 'assistant', refused, {
      openai_meta: { source: 'scope-guard' },
    })
    return {
      reply: refused,
      conversationId: conversation.id,
      sessionToken,
      suggestedActions: [],
      diagnostic: { confidence: 0, escalationLevel: 'none', topCause: undefined },
    }
  }

  const supabase = createServiceClient()
  const llm = createLLMProvider()

  const conversation = await getOrCreateConversation(
    supabase,
    sessionToken,
    channel,
    { pageContext: input.pageContext || {} },
  )

  const [history, memories, prevDiagRow] = await Promise.all([
    loadRecentMessages(supabase, conversation.id, 20),
    loadMemories(supabase, conversation.id),
    loadLatestDiagnostic(supabase, conversation.id),
  ])

  const priorAssistantMessages = countPriorAssistantMessages(history)
  const isFirstTurn = priorAssistantMessages === 0
  let publishedPricing: string | undefined
  try {
    const { data } = await supabase.from('tariff_items').select('id,label,price,note,requires_model').order('sort_order')
    if (data?.length) {
      publishedPricing = [
        'Grille tarifaire publiée Allotech72 (ne pas inventer d’autre prix) :',
        ...data.map((row) => `- [${row.id}] ${row.label} : ${row.price}${row.note ? ` (${row.note})` : ''}${row.requires_model ? ' (demander marque et modèle)' : ''}`),
      ].join('\n')
    }
  } catch {
    publishedPricing = undefined
  }
  const persona = assemblePersona({ channel, locale: 'fr', isFirstTurn, publishedPricing })

  const prevState = prevDiagRow?.state as DiagnosticState | undefined
  const diagnosticHistory = applyUserReplyToDiagnosticState(prevState, message)
  const queryIntents = detectQueryIntents(message)

  let knowledgeChunks: Awaited<ReturnType<typeof searchKnowledge>> = []
  try {
    const embedding = await embedQuery(llm, message)
    knowledgeChunks = await searchKnowledge(supabase, embedding)
    knowledgeChunks = filterKnowledgeForIntent(knowledgeChunks, queryIntents)
  } catch {
    // RAG optionnel si pas de chunks indexés
  }

  const diagnostic = runDiagnostic({
    message,
    history: diagnosticHistory || undefined,
    memories: memories.map(m => ({
      key: m.key,
      value: m.value,
      memoryType: m.memory_type,
    })),
    knowledgeHints: knowledgeChunks.map(c => ({
      content: c.content,
      category: c.category,
      title: c.title,
    })),
  })

  await saveDiagnosticSession(supabase, conversation.id, diagnostic, diagnostic.state.device || {})

  const systemContext = buildSystemContext({
    persona,
    diagnostic,
    knowledge: knowledgeChunks,
    memories,
    history,
    turnContext: { isFirstTurn, priorAssistantMessages },
    queryIntents,
    userMessage: message,
  })

  const llmMessages = buildLLMMessages(
    systemContext,
    history,
    message,
  )

  const tools = buildToolRegistry()
  const toolCtx = {
    conversationId: conversation.id,
    sessionToken,
    channel,
    supabase,
    llm,
  }

  await saveMessage(supabase, conversation.id, 'user', message)

  const maxTokens = getReplyMaxTokens(priorAssistantMessages, diagnostic, message)

  const loopResult = await runAgentLoop(
    llm,
    llmMessages,
    tools,
    toolCtx,
    toLLMDefinitions(tools),
    { maxTokens },
  )

  const cleaned = enforceSingleQuestion(stripMarkdown(loopResult.content))
  const leakedRecipe = /œufs|\boeufs\b|faites cuire|g de farine/.test(cleaned.toLowerCase())
  const reply = leakedRecipe
    ? (outOfScopeReply(message) || 'Je reste sur le dépannage, les téléphones, les ordinateurs, le Wi-Fi et les devis d’Allotech72. Quel appareil ou quelle panne puis-je regarder ?')
    : (cleaned || buildDeterministicReply(message))

  const suggestedActions = buildContextualSuggestedActions(
    persona.business.phoneRaw,
    persona.business.siteUrl,
    diagnostic,
    message,
    priorAssistantMessages,
  )

  await saveMessage(supabase, conversation.id, 'assistant', reply, {
    openai_meta: {
      usage: loopResult.usage,
      tools: loopResult.toolCallsExecuted,
      suggestedActions,
      diagnostic: {
        confidence: diagnostic.overallConfidence,
        escalationLevel: diagnostic.escalationLevel,
        topCause: diagnostic.probableCauses[0]?.label,
      },
    },
  })

  await extractMemoriesFromMessage(supabase, conversation.id, message, history)

  return {
    reply,
    conversationId: conversation.id,
    sessionToken,
    suggestedActions,
    diagnostic: {
      confidence: diagnostic.overallConfidence,
      escalationLevel: diagnostic.escalationLevel,
      topCause: diagnostic.probableCauses[0]?.label,
    },
  }
}

/** Charge l'historique pour affichage front */
export async function loadConversationHistory(sessionToken: string, channel = 'web') {
  if (!isValidSessionToken(sessionToken)) return { messages: [] }

  const supabase = createServiceClient()
  const { data: conv } = await supabase
    .from('adam_conversations')
    .select('id')
    .eq('session_token', sessionToken)
    .eq('channel', channel)
    .eq('status', 'active')
    .maybeSingle()

  if (!conv) return { messages: [] }

  const messages = await loadRecentMessages(supabase, conv.id, 50)
  return {
    messages: messages.map(m => {
      const meta = (m.openai_meta || {}) as Record<string, unknown>
      return {
        role: m.role,
        content: m.content,
        createdAt: m.created_at,
        suggestedActions: meta.suggestedActions as SuggestedAction[] | undefined,
        diagnostic: meta.diagnostic as AgentRunOutput['diagnostic'],
      }
    }),
  }
}
