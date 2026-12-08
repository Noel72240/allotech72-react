/** Source métier canonique unique — horaires, tarifs, déplacements (version validée) */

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

export const OFFICIAL_HOURS_SCHEDULE: OfficialDayHours[] = [
  { day: 'Dimanche', open: '09:00', close: '17:00' },
  { day: 'Lundi', open: '08:00', close: '22:00' },
  { day: 'Mardi', open: '08:00', close: '22:00' },
  { day: 'Mercredi', open: '08:00', close: '22:00' },
  { day: 'Jeudi', open: '08:00', close: '22:00' },
  { day: 'Vendredi', open: '08:00', close: '22:00' },
  { day: 'Samedi', open: '09:00', close: '12:00' },
]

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
]

export const OFFICIAL_PRICING_ITEMS: OfficialPriceItem[] = [
  { id: 'diagnostic', label: 'Diagnostic', price: 'gratuit', official: true, keywords: ['diagnostic', 'devis'] },
  { id: 'nettoyage-pc', label: 'Nettoyage / entretien complet PC', price: '40 €', official: true, keywords: ['nettoyage', 'entretien', 'nettoyer'] },
  { id: 'reinstall-windows', label: 'Réinstallation Windows', price: '50 €', official: true, keywords: ['réinstallation', 'reinstallation', 'windows', 'formatage'] },
  { id: 'virus-malware', label: 'Suppression virus / malware', price: 'à partir de 25 €', official: true, isFromPrice: true, keywords: ['virus', 'malware', 'nettoyage virus'] },
  { id: 'bios-drivers', label: 'Mise à jour BIOS / pilotes', price: '25 €', official: true, keywords: ['bios', 'pilote', 'pilotes', 'driver'] },
  { id: 'install-logiciels', label: 'Installation de logiciels (jusqu\'à 5 logiciels)', price: '15 €', official: true, keywords: ['logiciel', 'installation logiciel'] },
  { id: 'ram', label: 'Ajout ou remplacement de RAM', price: '15 €', official: true, keywords: ['ram', 'mémoire'] },
  { id: 'ssd-labor', label: 'Installation d\'un SSD (main-d\'œuvre uniquement)', price: '30 €', official: true, keywords: ['ssd', 'disque'] },
  { id: 'montage-pc', label: 'Montage PC complet', price: 'de 50 € à 100 €', official: true, isRange: true, keywords: ['montage pc', 'assembler pc'] },
  { id: 'config-tablette', label: 'Configuration tablette / WhatsApp', price: '15 €', official: true, keywords: ['tablette', 'whatsapp', 'configuration'] },
  { id: 'clavier-portable', label: 'Remplacement clavier PC portable', price: '30 €', official: true, keywords: ['clavier'] },
  { id: 'ecran-telephone', label: 'Remplacement écran téléphone', price: 'de 30 € à 60 €', official: true, isRange: true, requiresModel: true, keywords: ['écran téléphone', 'ecran telephone', 'écran cassé'] },
  { id: 'batterie-telephone', label: 'Remplacement batterie téléphone', price: '40 €', official: true, requiresModel: true, keywords: ['batterie téléphone', 'batterie telephone'] },
  { id: 'vitre-arriere', label: 'Remplacement vitre arrière téléphone', price: '30 €', official: true, requiresModel: true, keywords: ['vitre arrière', 'vitre arriere'] },
  { id: 'connecteur-charge', label: 'Remplacement connecteur de charge', price: 'à partir de 20 €', official: true, isFromPrice: true, requiresModel: true, keywords: ['connecteur', 'charge', 'port de charge'] },
]

export const OFFICIAL_TRAVEL = {
  freeWithinKm: 10,
  beyondFromPrice: '15 €',
  note: 'Jusqu\'à 10 km : gratuit. Au-delà de 10 km : à partir de 15 €, selon la distance.',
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
    'Horaires d\'ouverture Allotech72 :',
    formatOfficialHoursDetailed(),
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
