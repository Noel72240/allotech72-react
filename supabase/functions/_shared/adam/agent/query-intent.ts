/** Détection d'intention pour appliquer les garde-fous métier */

import { QUOTE_REQUIRED_MESSAGE } from '../persona/business-official.ts'

export type QueryIntent =
  | 'pricing'
  | 'hours'
  | 'zone'
  | 'travel'
  | 'services'
  | 'quote_request'
  | 'technical'
  | 'general'

const PRICING_RE = /devis|tarif|tarifs|prix|co[uû]t|combien|€|euro|payant|gratuit/i
const HOURS_RE = /horaires?|ouvert|ferm[eé]|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche/i
const ZONE_RE = /interven|zone|commune|domicile|secteur|couvrez|couverture|le mans|lombron/i
const TRAVEL_RE = /d[eé]placement|\bkm\b|kilom[eè]tre|distance/i
const SERVICES_RE = /services?|prestations?|proposez|faite[s]?|r[eé]paration/i
const TECH_ISSUE_RE = /pc|ordinateur|portable|mac|iphone|android|virus|malware|wifi|wi-fi|[ée]cran|clavier|batterie|panne|ne d[eé]marre|carte m[eè]re|netoyage|nettoyage|windows|connecteur/i
const MODEL_REQUIRED_RE = /[ée]cran|ecran|batterie|connecteur|vitre/i
const MODEL_PROVIDED_RE = /iphone|samsung|xiaomi|huawei|oppo|redmi|galaxy|mod[eè]le|\b1[0-9]\b|\b2[0-9]\b|pro|plus|max|mini/i

export function detectQueryIntents(message: string): QueryIntent[] {
  const text = message.trim().toLowerCase()
  const intents = new Set<QueryIntent>()

  if (PRICING_RE.test(text)) intents.add('pricing')
  if (HOURS_RE.test(text)) intents.add('hours')
  if (ZONE_RE.test(text)) intents.add('zone')
  if (TRAVEL_RE.test(text)) intents.add('travel')
  if (SERVICES_RE.test(text)) intents.add('services')
  if (TECH_ISSUE_RE.test(text)) intents.add('technical')

  if (isQuoteOnlyRequest(message)) intents.add('quote_request')

  if (intents.size === 0) intents.add('general')
  return [...intents]
}

export function isQuoteOnlyRequest(message: string): boolean {
  const text = message.trim().toLowerCase()
  const hasQuoteIntent = /(?:je\s+)?(?:voudrais|souhaite|veux|aimerais)\s+(?:un\s+)?devis|demande\s+de\s+devis|^devis\s*$/i.test(text)
  if (!hasQuoteIntent) return false
  return !TECH_ISSUE_RE.test(text)
}

export function requiresModelBeforePricing(message: string): boolean {
  const text = message.toLowerCase()
  if (!MODEL_REQUIRED_RE.test(text)) return false
  return !MODEL_PROVIDED_RE.test(text)
}

export function isAbsentFromOfficialGrid(message: string): boolean {
  return /carte m[eè]re|motherboard|gpu|carte graphique|soudure|micro-soudure/i.test(message.toLowerCase())
}

/** Le client demande explicitement plusieurs questions ou une checklist */
export function wantsExplicitQuestionList(message: string): boolean {
  return /liste.*question|toutes les questions|questions à me poser|checklist|plusieurs questions|enum[eè]re.*question/i
    .test(message.toLowerCase())
}

export function buildDiagnosticDialogueInstructions(
  hasNextQuestion: boolean,
  userMessage: string,
): string[] {
  if (!hasNextQuestion || wantsExplicitQuestionList(userMessage)) return []

  return [
    '\n## Mode diagnostic — dialogue naturel',
    'Analyse la dernière réponse du client (déjà enregistrée dans les informations collectées).',
    'Réponds en 2 à 4 phrases courtes maximum : reformulation brève, observation ou conseil si utile.',
    'Termine par UNE SEULE question — celle indiquée dans « Question à poser maintenant ».',
    'Interdit : lister plusieurs questions, numéroter des questions, ou enchaîner « Pouvez-vous me dire : A ? B ? C ? ».',
    'Attends la prochaine réponse du client avant toute autre question.',
  ]
}

export function buildIntentInstructions(intents: QueryIntent[]): string[] {
  const lines: string[] = ['\n## Consignes métier (prioritaires)']

  if (intents.includes('quote_request')) {
    lines.push(
      'Le client demande un devis sans décrire sa panne.',
      'Ne cite AUCUN tarif ni fourchette de prix.',
      'Pose UNE SEULE question à la fois pour qualifier (appareil, puis marque/modèle, puis panne).',
      'Ordre suggéré : 1) type d\'appareil 2) marque et modèle 3) panne ou prestation.',
    )
  }

  if (intents.includes('pricing') && !intents.includes('quote_request')) {
    lines.push(
      'Question tarifaire : cite UNIQUEMENT les tarifs de la grille officielle (hors pièces).',
      'Rappelle que les pièces sont en supplément selon marque et modèle.',
      'Ne jamais utiliser d\'anciennes fourchettes ni tes connaissances générales.',
    )
  }

  if (intents.includes('travel')) {
    lines.push(
      'Question déplacement : jusqu\'à 10 km gratuit, au-delà à partir de 15 € selon la distance.',
      'Utilise la section officielle sur les déplacements.',
    )
  }

  if (intents.includes('hours')) {
    lines.push(
      'Question horaires : utilise UNIQUEMENT les horaires officiels détaillés (jour par jour).',
    )
  }

  if (intents.includes('zone')) {
    lines.push(
      'Question zone : utilise UNIQUEMENT la liste officielle des communes.',
    )
  }

  if (intents.includes('services') && !intents.includes('quote_request')) {
    lines.push('Question services : liste les services officiels sans tarifs non présents dans la grille.')
  }

  if (lines.length === 1) return []
  return lines
}

export function buildMessageSpecificInstructions(message: string, intents: QueryIntent[]): string[] {
  const lines: string[] = []

  if (requiresModelBeforePricing(message) && intents.includes('pricing')) {
    lines.push(
      'Avant de citer le tarif : demander la marque et le modèle exact de l\'appareil.',
      'Tu peux indiquer la fourchette ou le tarif « à partir de » officiel, en précisant qu\'il s\'agit de la main-d\'œuvre hors pièces.',
    )
  }

  if (isAbsentFromOfficialGrid(message)) {
    lines.push(`Répondre : « ${QUOTE_REQUIRED_MESSAGE} » — ne pas inventer de montant.`)
  }

  if (/diagnostic.*payant|payant.*diagnostic|le diagnostic/i.test(message.toLowerCase())) {
    lines.push('Rappeler clairement : le diagnostic Allotech72 est gratuit.')
  }

  return lines
}
