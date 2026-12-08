import { OFFICIAL } from '../official-business.js'

function priceOf(id: string): string {
  return OFFICIAL.prices.find((row) => row.id === id)?.price || 'Sur devis'
}

const SERVICE_TOPIC = /ordinateur|pc\b|portable|t[eé]l[eé]phone|iphone|samsung|galaxy|[eé]cran|batterie|wifi|wi-fi|virus|windows|ssd|ram\b|site|logiciel|tablette|\bmac\b|imprimante|\bbox\b|internet|devis|r[eé]par|d[eé]pann|donn[eé]e|disque|clavier|souris|android|\bios\b|whatsapp|lombron|d[eé]placement|rendez-vous|\brdv\b|diagnostic|tarif|prix|panne|allume|lent|\bpub|intervention|carte m[eè]re/

const OFF_TOPIC = /recette|g[aâ]teau|chocolat|m[eé]t[eé]o|devoirs?|football|cuisine|cuire|œufs|\boeufs\b|farine|horoscope|blague|po[eè]me|tradui[st]|score du match/

export function outOfScopeReply(message: string): string | null {
  const text = message.toLowerCase()
  if (SERVICE_TOPIC.test(text) || !OFF_TOPIC.test(text)) return null
  return 'Je reste sur le dépannage, les téléphones, les ordinateurs, le Wi-Fi et les devis d’Allotech72. Je ne réponds pas à une demande hors de ce périmètre. Quel appareil ou quelle panne puis-je regarder ?'
}

/** Réponse construite depuis la grille quand le modèle ne renvoie aucun texte. */
export function buildDeterministicReply(message: string): string {
  const text = message.toLowerCase()
  const immediate = /(imm[eé]diat|tout de suite|maintenant|23\s*h|cette nuit|dans l['’]heure)/.test(text)
  if (immediate) {
    return `Les interventions se font uniquement sur rendez-vous, après confirmation de mes disponibilités. Je ne promets pas un passage immédiat, y compris à 23 h, et je ne réserve aucun créneau. ${OFFICIAL.contactHoursMeaning} Décrivez la panne si vous voulez un devis, ou appelez-moi au 06 13 89 39 67 lorsque je peux répondre.`
  }
  if (/batterie/.test(text)) {
    const model = /a54/.test(text) ? ' Pour un Galaxy A54, la pièce n’est pas chiffrée dans la grille.' : ''
    return `Le remplacement de batterie téléphone est à ${priceOf('batterie-telephone')} de main-d’œuvre, selon la marque et le modèle.${model} Le prix de la pièce est sur devis, avant la réparation. Je ne garantis pas une pièce précise tant qu’elle n’est pas confirmée. Souhaitez-vous que je prépare la demande de devis ?`
  }
  if (/[ée]cran/.test(text)) {
    return `Le remplacement d’écran téléphone est à ${priceOf('ecran-telephone')} de main-d’œuvre, selon la marque et le modèle. Le prix de la pièce est sur devis. Aucun créneau n’est réservé tant que Noël ne l’a pas confirmé. Quelle est la marque et le modèle ?`
  }
  if (/virus|malware|pub/.test(text)) {
    return `La suppression de virus ou malware est à ${priceOf('virus-malware')}, hors pièce. Le diagnostic est gratuit. Le rendez-vous est confirmé ensuite, sans intervention immédiate promise. Le problème concerne-t-il un seul ordinateur ?`
  }
  return `Je n’ai pas obtenu de réponse complète du modèle. Le diagnostic est gratuit, et un prix absent de la grille reste sur devis. ${OFFICIAL.contactHoursMeaning} Pouvez-vous préciser l’appareil et la panne ?`
}
