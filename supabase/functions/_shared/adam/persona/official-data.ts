/** Adaptateur Adam — les faits viennent de official-business.js (même fichier que le site). */

import { OFFICIAL } from '../official-business.js'

export const OFFICIAL_SOURCE = 'official_validated' as const
export const OFFICIAL_PRICING_VERSION = '2025-07-15'
export const OFFICIAL_MARKER = `[OFFICIAL_VALIDATED:${OFFICIAL_PRICING_VERSION}]`

export interface OfficialDayHours {
  day: string
  open: string
  close: string
}

export interface OfficialPriceItem {
  id: string
  label: string
  price: string
  official: true
  requiresModel?: boolean
  isFromPrice?: boolean
  isRange?: boolean
  keywords?: string[]
}

const PRICE_KEYWORDS: Record<string, string[]> = {
  diagnostic: ['diagnostic', 'devis'],
  'nettoyage-pc': ['nettoyage', 'entretien', 'nettoyer'],
  'reinstall-windows': ['réinstallation', 'reinstallation', 'windows', 'formatage'],
  'virus-malware': ['virus', 'malware', 'nettoyage virus'],
  bios: ['bios', 'pilote', 'pilotes', 'driver'],
  'install-logiciels': ['logiciel', 'installation logiciel'],
  ram: ['ram', 'mémoire'],
  'ssd-labor': ['ssd', 'disque'],
  'montage-pc': ['montage pc', 'assembler pc'],
  'config-tablette': ['tablette', 'whatsapp', 'configuration'],
  'clavier-portable': ['clavier'],
  'ecran-telephone': ['écran téléphone', 'ecran telephone', 'écran cassé'],
  'batterie-telephone': ['batterie téléphone', 'batterie telephone'],
  'vitre-arriere': ['vitre arrière', 'vitre arriere'],
  'connecteur-charge': ['connecteur', 'charge', 'port de charge'],
}

export const OFFICIAL_HOURS_SCHEDULE: OfficialDayHours[] = OFFICIAL.dayHours

export const OFFICIAL_PRICING_RULES: string[] = [
  'Tous les tarifs sont hors pièces.',
  'Les pièces sont facturées en supplément selon la marque et le modèle.',
  'Le diagnostic est gratuit.',
  'Un devis doit être présenté avant toute intervention.',
  'Ne jamais inventer un tarif ou une fourchette.',
  'Ne citer que les tarifs de la grille officielle ci-dessous.',
  'Pour écran, batterie, connecteur ou réparation dépendant du modèle : demander marque et modèle avant de préciser le tarif.',
  'Pour les prestations « à partir de » ou en fourchette : préciser que le montant exact dépend de la difficulté et du modèle.',
  'Prestation absente de la grille : proposer un devis gratuit sans inventer de prix.',
  'Les horaires publiés servent à joindre Noël. Ne pas les présenter comme une garantie d’intervention à toute heure.',
  'Ne pas promettre une pièce d’origine, Service Pack ou compatible : le type de pièce est précisé dans le devis, s’il est disponible.',
]

function priceFlags(price: string) {
  return {
    isFromPrice: /^dès |^à partir/i.test(price),
    isRange: price.includes('–') || price.includes('-'),
  }
}

export const OFFICIAL_PRICING_ITEMS: OfficialPriceItem[] = OFFICIAL.prices.map((item) => ({
  id: item.id,
  label: item.label,
  price: item.price,
  official: true as const,
  requiresModel: Boolean(item.requiresModel),
  keywords: PRICE_KEYWORDS[item.id],
  ...priceFlags(item.price),
}))

export const OFFICIAL_TRAVEL = {
  freeWithinKm: OFFICIAL.travel.freeWithinKm,
  beyondFromPrice: OFFICIAL.travel.beyondFromPrice,
  note: OFFICIAL.travel.summary,
  keywords: ['déplacement', 'deplacement', 'km', 'kilomètre', 'kilometre'],
}

export function formatOfficialHoursSummary(): string {
  return OFFICIAL_HOURS_SCHEDULE
    .map(h => `${h.day} : ${h.open.replace(':00', 'h').replace(':30', 'h30')} – ${h.close.replace(':00', 'h').replace(':30', 'h30')}`)
    .join(' | ')
}

export function formatOfficialHoursDetailed(): string {
  return OFFICIAL_HOURS_SCHEDULE
    .map(h => `- ${h.day} : ${h.open} – ${h.close}`)
    .join('\n')
}

export function buildOfficialPricingBlock(): string {
  const lines = [
    OFFICIAL_MARKER,
    'Grille tarifaire officielle Allotech72 (hors pièces) :',
    ...OFFICIAL_PRICING_ITEMS.map(p => `- [${p.id}] ${p.label} : ${p.price}${p.requiresModel ? ' (demander marque et modèle)' : ''}${p.isFromPrice ? ' (à partir de)' : ''}${p.isRange ? ' (fourchette officielle)' : ''}`),
    '',
    'Déplacements :',
    `- ${OFFICIAL_TRAVEL.note}`,
    '',
    'Règles tarifaires :',
    ...OFFICIAL_PRICING_RULES.map(r => `- ${r}`),
  ]
  return lines.join('\n')
}

export function isOfficialValidatedContent(text: string): boolean {
  return text.includes(OFFICIAL_MARKER) || text.includes('official_validated')
}

/** Documents RAG générés depuis la source canonique */
export function buildOfficialKnowledgeDocuments(): Array<{
  category: string
  title: string
  slug: string
  source: string
  content: string
  metadata: Record<string, unknown>
  published?: boolean
}> {
  const pricingContent = buildOfficialPricingBlock()
  const hoursContent = [
    OFFICIAL_MARKER,
    'Horaires pour joindre Noël (pas un standard, pas une promesse d’intervention immédiate) :',
    formatOfficialHoursDetailed(),
    OFFICIAL.contactHoursMeaning,
    'Délai habituel une fois le créneau confirmé : ' + OFFICIAL.interventionDelay + '.',
  ].join('\n')

  const zoneContent = [
    OFFICIAL_MARKER,
    'Zone d\'intervention Allotech72 : Lombron, Le Mans, Allonnes, Champagné, Montfort-le-Gesnois, Connerré, Yvré-l\'Évêque, Changé, Arnage, Mulsanne et environs (Sarthe 72).',
    'Déplacements : ' + OFFICIAL_TRAVEL.note,
  ].join('\n')

  return [
    {
      category: 'pricing',
      title: 'Grille tarifaire officielle Allotech72',
      slug: 'pricing-official-grid',
      source: OFFICIAL_SOURCE,
      content: pricingContent,
      metadata: { official: true, version: OFFICIAL_PRICING_VERSION, validated: true },
    },
    {
      category: 'faq',
      title: 'Horaires officiels Allotech72',
      slug: 'faq-horaires-officiels',
      source: OFFICIAL_SOURCE,
      content: hoursContent,
      metadata: { official: true, version: OFFICIAL_PRICING_VERSION, validated: true },
    },
    {
      category: 'faq',
      title: 'Zone d\'intervention et déplacements',
      slug: 'faq-zone-officielle',
      source: OFFICIAL_SOURCE,
      content: zoneContent,
      metadata: { official: true, version: OFFICIAL_PRICING_VERSION, validated: true },
    },
    {
      category: 'pricing',
      title: 'DEPRECATED — anciennes fourchettes',
      slug: 'pricing-fourchettes',
      source: 'deprecated',
      content: 'Document obsolète — ne pas utiliser.',
      metadata: { official: false, deprecated: true },
      published: false,
    },
    {
      category: 'faq',
      title: 'DEPRECATED — anciens tarifs FAQ',
      slug: 'faq-tarifs-devis',
      source: 'deprecated',
      content: 'Document obsolète — ne pas utiliser.',
      metadata: { official: false, deprecated: true },
      published: false,
    },
  ]
}
