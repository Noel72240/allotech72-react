import { OFFICIAL } from '../../supabase/functions/_shared/adam/official-business.js'

export const DEVICES = [
  { id: 'pc', label: 'Ordinateur' },
  { id: 'phone', label: 'Téléphone' },
  { id: 'tablet', label: 'Tablette' },
  { id: 'other', label: 'Autre / non listé' },
]

export const BRANDS = {
  phone: ['Apple', 'Samsung', 'Xiaomi', 'Honor', 'Oppo', 'Google', 'Huawei', 'Autre'],
  pc: ['HP', 'Dell', 'Lenovo', 'Asus', 'Acer', 'Apple', 'MSI', 'Autre'],
  tablet: ['Apple', 'Samsung', 'Lenovo', 'Huawei', 'Autre'],
  other: ['Autre'],
}

export const PART_QUALITIES = [
  { id: 'unspecified', label: 'Non précisée' },
  { id: 'origin', label: 'Origine constructeur' },
  { id: 'service-pack', label: 'Service Pack' },
  { id: 'compatible', label: 'Compatible' },
  { id: 'compatible-premium', label: 'Compatible premium' },
  { id: 'lcd', label: 'LCD' },
  { id: 'oled', label: 'OLED' },
  { id: 'soft-oled', label: 'Soft OLED' },
  { id: 'hard-oled', label: 'Hard OLED' },
]

export const SERVICES = [
  { id: 'virus-malware', devices: ['pc'], panne: 'Virus ou fenêtres publicitaires', needsPart: false },
  { id: 'nettoyage-pc', devices: ['pc'], panne: 'PC lent, bruyant ou poussiéreux', needsPart: false },
  { id: 'reinstall-windows', devices: ['pc'], panne: 'Windows ne démarre plus', needsPart: false },
  { id: 'bios', devices: ['pc'], panne: 'Mise à jour BIOS ou pilotes', needsPart: false },
  { id: 'install-logiciels', devices: ['pc'], panne: 'Installation de logiciels', needsPart: false },
  { id: 'ram', devices: ['pc'], panne: 'Manque de mémoire', needsPart: true },
  { id: 'ssd-labor', devices: ['pc'], panne: 'Disque à remplacer', needsPart: true },
  { id: 'clavier-portable', devices: ['pc'], panne: 'Clavier de portable', needsPart: true },
  { id: 'montage-pc', devices: ['pc'], panne: 'Montage d’un PC', needsPart: true },
  { id: 'ecran-telephone', devices: ['phone'], panne: 'Écran cassé ou noir', needsPart: true },
  { id: 'batterie-telephone', devices: ['phone'], panne: 'Batterie qui ne tient plus', needsPart: true },
  { id: 'vitre-arriere', devices: ['phone'], panne: 'Vitre arrière cassée', needsPart: true },
  { id: 'connecteur-charge', devices: ['phone'], panne: 'Ne charge plus', needsPart: true },
  { id: 'config-tablette', devices: ['tablet'], panne: 'Réglage tablette ou WhatsApp', needsPart: false },
  { id: 'quote-water', devices: ['phone'], panne: 'Contact avec l’eau', quoteOnly: true, needsPart: true },
  { id: 'quote-camera', devices: ['phone'], panne: 'Caméra', quoteOnly: true, needsPart: true },
  { id: 'unlisted', devices: ['pc', 'phone', 'tablet', 'other'], panne: 'Appareil ou panne non listés', quoteOnly: true, needsPart: true },
]

export function servicesFor(device) {
  return SERVICES.filter((item) => item.devices.includes(device))
}

export function exactEuros(price) {
  const text = String(price || '').trim()
  if (/^gratuit$/i.test(text) || /^offert$/i.test(text)) return 0
  const match = text.match(/^(\d+)\s*€$/)
  return match ? Number(match[1]) : null
}

export function estimateQuote({ service, tariff, place, distanceKm, beyondLabel }) {
  const floor = beyondLabel || `dès ${OFFICIAL.travel.beyondFromPrice}`
  const travel = travelLine(place, distanceKm, floor)
  if (!service || service.quoteOnly || !tariff) {
    return {
      part: 'Sur devis',
      labor: 'Sur devis',
      travel: travel.display,
      total: 'Sur devis',
      travelDetail: travel.detail,
      exactTotal: null,
    }
  }
  const laborExact = exactEuros(tariff.price)
  const partExact = service.needsPart ? exactEuros(tariff.part_price) : 0
  const part = service.needsPart ? (tariff.part_price || 'Sur devis') : 'Aucune pièce'
  const labor = tariff.price || 'Sur devis'
  const total = laborExact != null && partExact != null && travel.exact != null
    ? `${laborExact + partExact + travel.exact} €`
    : 'Sur devis'
  return {
    part,
    labor,
    travel: travel.display,
    total,
    travelDetail: travel.detail,
    exactTotal: total === 'Sur devis' ? null : laborExact + partExact + travel.exact,
  }
}

function travelLine(place, distanceKm, floor) {
  if (place === 'atelier') {
    return { display: '0 €', exact: 0, detail: 'Dépôt à l’atelier, uniquement sur rendez-vous. Pas de frais de déplacement.' }
  }
  if (distanceKm == null || Number.isNaN(distanceKm)) {
    return { display: 'Sur devis', exact: null, detail: 'La distance routière n’a pas pu être calculée. Les frais de déplacement restent sur devis.' }
  }
  const km = Math.round(distanceKm * 10) / 10
  if (km <= OFFICIAL.travel.freeWithinKm) {
    return { display: '0 €', exact: 0, detail: `${km} km depuis Lombron : déplacement offert, jusqu’à ${OFFICIAL.travel.freeWithinKm} km.` }
  }
  return {
    display: floor,
    exact: null,
    detail: `${km} km depuis Lombron. Au-delà de ${OFFICIAL.travel.freeWithinKm} km, la grille indique ${floor}. Le montant exact est confirmé avant le déplacement.`,
  }
}
