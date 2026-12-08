export const REVIEW_PLATFORMS = [
  { id: 'google', label: 'Google' },
  { id: 'allovoisin', label: 'AlloVoisins' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'pagesjaunes', label: 'Pages Jaunes' },
]

const PLATFORM_IDS = new Set(REVIEW_PLATFORMS.map((item) => item.id))

export function platformLabel(id) {
  return REVIEW_PLATFORMS.find((item) => item.id === id)?.label || null
}

export function normalizeReview(raw, origin = 'site') {
  const plateforme = PLATFORM_IDS.has(raw?.plateforme) ? raw.plateforme : null
  const noteNumber = Number(raw?.note)
  const note = Number.isInteger(noteNumber) && noteNumber >= 1 && noteNumber <= 5 ? noteNumber : null
  return {
    id: raw?.id ?? `${origin}-${raw?.nom || 'avis'}`,
    nom: raw?.nom || '',
    initiales: raw?.initiales || '',
    type: raw?.type || '',
    texte: raw?.texte || '',
    plateforme,
    note,
    date: raw?.date_avis || null,
    url: raw?.url || null,
    visible: raw?.visible !== false,
    origin,
  }
}

export function visibleReviews(list) {
  return (list || [])
    .map((item) => normalizeReview(item, item?.id ? 'supabase' : 'config'))
    .filter((item) => item.visible)
    .map((item, index) => ({ ...item, key: `${item.origin}-${item.id}-${index}` }))
}
