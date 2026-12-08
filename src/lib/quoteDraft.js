const KEY = 'at72-quote-draft'

export function saveQuoteDraft(draft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...draft, savedAt: Date.now() }))
  } catch {
    /* navigation privée */
  }
}

export function readQuoteDraft() {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function formatQuoteMessage(draft) {
  return [
    'Demande préparée sur le site, sans ressaisie des choix.',
    draft.device ? `Appareil : ${draft.device}` : '',
    draft.brand ? `Marque : ${draft.brand}` : '',
    draft.model ? `Modèle : ${draft.model}` : '',
    draft.fault ? `Panne : ${draft.fault}` : '',
    draft.service ? `Prestation : ${draft.service}` : '',
    draft.quality ? `Qualité de pièce souhaitée : ${draft.quality}` : '',
    draft.place ? `Lieu : ${draft.place}` : '',
    draft.commune ? `Commune : ${draft.commune}` : '',
    draft.distance ? `Distance routière : ${draft.distance}` : '',
    draft.part ? `Pièce : ${draft.part}` : '',
    draft.labor ? `Main-d’œuvre : ${draft.labor}` : '',
    draft.travel ? `Déplacement : ${draft.travel}` : '',
    draft.total ? `Total estimé : ${draft.total}` : '',
    'Le créneau d’intervention sera confirmé par Noël. Ceci n’est pas une réservation.',
  ].filter(Boolean).join('\n')
}
