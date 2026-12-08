import type { DiagnosticState, PlannedQuestion } from './types.ts'

export interface AnsweredQuestion {
  id?: string
  question: string
  answer: string
}

/** Enregistre la réponse utilisateur face aux questions en attente du tour précédent */
export function applyUserReplyToDiagnosticState(
  prev: DiagnosticState | undefined,
  userMessage: string,
): DiagnosticState | undefined {
  if (!prev?.pendingQuestions?.length) return prev

  const trimmed = userMessage.trim()
  if (!trimmed || trimmed.length < 2) return prev

  const answered = [...(prev.answeredQuestions || [])]
  const pending = [...prev.pendingQuestions]

  // Réponse courte : associer à la première question en attente (priorité la plus haute)
  const target = pending.shift()
  if (!target) return prev

  if (!answered.some(a => a.id === target.id || a.question === target.question)) {
    answered.push({
      id: target.id,
      question: target.question,
      answer: trimmed,
    })
  }

  return {
    ...prev,
    answeredQuestions: answered,
    pendingQuestions: pending,
  }
}

/** Questions en attente de réponse — une seule à la fois */
export function attachPendingQuestions(
  state: DiagnosticState,
  nextQuestions: PlannedQuestion[],
): DiagnosticState {
  const next = nextQuestions[0]
  return {
    ...state,
    pendingQuestions: next
      ? [{ id: next.id, question: next.question }]
      : [],
  }
}

/** IDs déjà répondues pour le planificateur */
export function answeredQuestionIds(
  answered: AnsweredQuestion[],
): Set<string> {
  const ids = new Set<string>()
  for (const a of answered) {
    if (a.id) ids.add(a.id)
  }
  return ids
}

/** Résumé pour le prompt LLM */
export function formatAnsweredQuestionsForPrompt(
  answered: AnsweredQuestion[],
): string {
  if (!answered.length) return ''
  return answered
    .map(a => `- Q: ${a.question}\n  R: ${a.answer}`)
    .join('\n')
}
