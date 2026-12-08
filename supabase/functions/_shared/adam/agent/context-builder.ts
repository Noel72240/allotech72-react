import type { PersonaBundle } from '../persona/index.ts'
import type { DiagnosticOutput } from '../diagnostic/types.ts'
import type { KnowledgeChunk } from '../knowledge/search.ts'
import { formatDiagnosticForPrompt } from '../memory/diagnostic-sessions.ts'
import { formatMemoriesForPrompt, type MemoryRow } from '../memory/memories.ts'
import { formatKnowledgeForPrompt } from '../knowledge/search.ts'
import { buildIntentInstructions, buildMessageSpecificInstructions, buildDiagnosticDialogueInstructions, type QueryIntent } from './query-intent.ts'
import { shouldAttachKnowledgeBlock } from '../knowledge/guard.ts'

export interface TurnContext {
  isFirstTurn: boolean
  priorAssistantMessages: number
}

export interface ContextInput {
  persona: PersonaBundle
  diagnostic: DiagnosticOutput
  knowledge: KnowledgeChunk[]
  memories: MemoryRow[]
  history: Array<{ role: string; content: string }>
  turnContext: TurnContext
  queryIntents: QueryIntent[]
  userMessage: string
}

export function buildSystemContext(input: ContextInput): string {
  const sections = [input.persona.systemPrompt]

  const memBlock = formatMemoriesForPrompt(input.memories)
  if (memBlock) {
    sections.push('\n## Mémoires client (cette conversation)\n' + memBlock)
  }

  const diagBlock = formatDiagnosticForPrompt(input.diagnostic)
  sections.push('\n## Analyse diagnostic (moteur métier)\n' + diagBlock)

  const kbBlock = shouldAttachKnowledgeBlock(input.queryIntents, input.knowledge)
    ? formatKnowledgeForPrompt(input.knowledge)
    : ''
  if (kbBlock) {
    sections.push('\n## Base de connaissances pertinente (documents validés)\n' + kbBlock)
  }

  const intentLines = buildIntentInstructions(input.queryIntents)
  if (intentLines.length) sections.push(...intentLines)

  const msgLines = buildMessageSpecificInstructions(input.userMessage, input.queryIntents)
  if (msgLines.length) {
    sections.push('\n## Consignes pour ce message', ...msgLines)
  }

  const diagDialogue = buildDiagnosticDialogueInstructions(
    input.diagnostic.nextQuestions.length > 0,
    input.userMessage,
  )
  if (diagDialogue.length) sections.push(...diagDialogue)

  const turnLines = input.turnContext.isFirstTurn
    ? [
      'Ce message est le premier échange de la conversation.',
      'Réponds en maximum 5 à 6 lignes courtes.',
      'Pose une seule question d\'ouverture pour comprendre le besoin.',
      'Ne liste pas tous les services Allotech72.',
    ]
    : [
      'Messages suivants : reste concis (6 à 8 lignes maximum).',
      'En diagnostic : UNE SEULE question par message, dialogue naturel.',
      'Ne repose jamais une question listée dans « Informations déjà collectées ».',
      'Tiens compte des mémoires client et de l\'historique de conversation.',
    ]

  sections.push(
    '\n## Instructions finales',
    ...turnLines,
    'Texte brut uniquement — aucune syntaxe Markdown.',
    'Utilise les outils searchKnowledge et runDiagnostic quand c\'est pertinent pour le dépannage technique.',
    'Pour horaires, zone et tarifs : respecte strictement les consignes métier ci-dessus.',
    'Termine par une prochaine étape claire seulement si le contexte l\'exige.',
  )

  return sections.join('\n')
}

export function buildLLMMessages(
  systemContext: string,
  history: Array<{ role: string; content: string }>,
  userMessage: string,
) {
  return [
    { role: 'system' as const, content: systemContext },
    ...history
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    { role: 'user' as const, content: userMessage },
  ]
}

export function countPriorAssistantMessages(history: Array<{ role: string }>): number {
  return history.filter(m => m.role === 'assistant').length
}
