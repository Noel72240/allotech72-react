import type { DiagnosticRule, EscalationLevel, RankedCause, RepairEstimate } from './types.ts'

const QUOTE_REQUIRED_NOTE =
  'Devis nécessaire — le tarif dépend du diagnostic et des opérations nécessaires.'

/** Estime durée, complexité et besoin sur place — sans fourchette tarifaire */
export function estimateRepair(
  matchedRules: Array<{ rule: DiagnosticRule; score: number }>,
  _causes: RankedCause[],
): RepairEstimate | undefined {
  const topRule = matchedRules[0]?.rule
  if (!topRule?.estimate) return undefined

  const e = topRule.estimate
  return {
    complexity: e.complexity,
    durationMin: e.durationMin,
    durationMax: e.durationMax,
    needsOnSite: e.needsOnSite,
    pricingStatus: 'quote_required',
    notes: e.notes || QUOTE_REQUIRED_NOTE,
  }
}

export function resolveEscalation(
  matchedRules: Array<{ rule: DiagnosticRule; score: number }>,
  text: string,
): EscalationLevel {
  const urgentKeywords = ['fumée', 'fumee', 'brûlé', 'brule', 'gonflé', 'gonfle', 'étincelle', 'odeur']
  if (urgentKeywords.some(k => text.toLowerCase().includes(k))) return 'urgent'

  const topRule = matchedRules[0]?.rule
  return topRule?.escalation || 'self_help'
}
