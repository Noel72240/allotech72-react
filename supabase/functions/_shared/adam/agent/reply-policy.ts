import type { DiagnosticOutput } from '../diagnostic/types.ts'
import { isQuoteOnlyRequest } from './query-intent.ts'

export interface SuggestedAction {
  type: 'phone' | 'link' | 'contact'
  label: string
  value: string
}

/** Limite de tokens adaptée au tour de conversation et au contexte diagnostic */
export function getReplyMaxTokens(
  priorAssistantMessages: number,
  diagnostic: DiagnosticOutput,
  message: string,
): number {
  if (priorAssistantMessages === 0) return 280
  if (diagnostic.nextQuestions.length > 0) return 320
  if (message.trim().length < 40) return 350
  if (diagnostic.escalationLevel === 'urgent' || diagnostic.overallConfidence >= 0.6) return 550
  return 500
}

const GREETING_RE = /^(salut|bonjour|bonsoir|hello|hi|coucou|hey|bonne journ[eé]e|bonne soir[eé]e)[!.?\s]*$/i
const ISSUE_HINT_RE = /probl[eè]me|panne|bug|marche pas|aide|wifi|pc|ordi|virus|[ée]cran|t[eé]l[eé]phone|devis|tarif|intervention/i

export function isSimpleGreeting(message: string): boolean {
  const text = message.trim().toLowerCase()
  if (!text || text.length > 40) return false
  if (ISSUE_HINT_RE.test(text)) return false
  return GREETING_RE.test(text) || /^(salut|bonjour|bonsoir|hello|hi|coucou)\b/i.test(text)
}

const QUOTE_INTENT_RE = /devis|tarif|prix|co[uû]t|intervention|domicile|technicien|rdv|rendez-vous/i
const CONTACT_INTENT_RE = /appeler|t[eé]l[eé]phone|contact|joindre|num[eé]ro/i
const TECH_ISSUE_RE = /[ée]cran|clavier|batterie|virus|panne|ne d[eé]marre|wifi|ordinateur|portable|pc|mac|iphone|android|lent|bug|plant/i

/** Boutons d'action affichés uniquement lorsque le contexte le justifie */
export function buildContextualSuggestedActions(
  phoneRaw: string,
  siteUrl: string,
  diagnostic: DiagnosticOutput,
  message: string,
  priorAssistantMessages: number,
): SuggestedAction[] {
  if (diagnostic.escalationLevel === 'urgent') {
    return [{
      type: 'phone',
      label: 'Urgence — Appeler maintenant',
      value: `tel:${phoneRaw}`,
    }]
  }

  if (isSimpleGreeting(message) && priorAssistantMessages === 0) {
    return []
  }

  if (isQuoteOnlyRequest(message)) {
    return [{
      type: 'contact',
      label: 'Demander un devis gratuit',
      value: `${siteUrl}/#contact`,
    }]
  }

  const text = message.toLowerCase()
  const wantsQuote = QUOTE_INTENT_RE.test(text)
  const wantsContact = CONTACT_INTENT_RE.test(text)
  const hasTechnicalIssue = TECH_ISSUE_RE.test(text)
  const hasDiagnosticSignal = diagnostic.probableCauses.length > 0
    || diagnostic.overallConfidence >= 0.35
    || diagnostic.nextQuestions.length > 0
  const needsOnSite = diagnostic.repairEstimate?.needsOnSite !== false

  const actions: SuggestedAction[] = []

  if (wantsContact || (hasTechnicalIssue && hasDiagnosticSignal && diagnostic.overallConfidence >= 0.4)) {
    actions.push({
      type: 'phone',
      label: 'Appeler Allotech72',
      value: `tel:${phoneRaw}`,
    })
  }

  if (wantsQuote || (needsOnSite && hasTechnicalIssue && hasDiagnosticSignal)) {
    actions.push({
      type: 'contact',
      label: 'Demander un devis gratuit',
      value: `${siteUrl}/#contact`,
    })
  }

  return actions
}
