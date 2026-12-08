/** Bloc prompt — informations métier officielles validées */

import type { BusinessContext } from './business.ts'
import {
  buildOfficialPricingBlock,
  formatOfficialHoursDetailed,
  OFFICIAL_MARKER,
  OFFICIAL_PRICING_VERSION,
  OFFICIAL_SOURCE,
  OFFICIAL_TRAVEL,
} from './official-data.ts'

export const PRICING_FALLBACK_MESSAGE =
  'Le tarif dépend du diagnostic et des opérations nécessaires. Un devis vous sera proposé avant intervention.'

export const QUOTE_REQUIRED_MESSAGE =
  'Cette prestation nécessite un devis gratuit. Nous ne pouvons pas estimer le tarif sans diagnostic préalable.'

/** Tarifs RAG officiels activés (désactiver uniquement pour maintenance) */
export function isRagPricingValidated(): boolean {
  const envVal = typeof Deno !== 'undefined' ? Deno.env.get('ADAM_RAG_PRICING_VALIDATED')?.trim() : undefined
  if (envVal === 'false') return false
  return true
}

export function buildOfficialBusinessFactsBlock(ctx: BusinessContext, publishedPricing?: string): string {
  const servicesList = ctx.services
    .map(s => `- ${s.title} : ${s.description}`)
    .join('\n')

  return [
    '## Informations métier officielles',
    `${OFFICIAL_MARKER} source=${OFFICIAL_SOURCE} version=${OFFICIAL_PRICING_VERSION}`,
    'SEULE source autorisée pour horaires, zone, coordonnées, services et tarifs.',
    `Entreprise : ${ctx.brand} — ${ctx.technician}`,
    `Adresse : ${ctx.address}, ${ctx.postalCode} ${ctx.city} (${ctx.department})`,
    `Téléphone : ${ctx.phone}`,
    `Site : ${ctx.siteUrl}`,
    `Zone d'intervention : ${ctx.communes.join(', ')} et environs.`,
    '',
    'Horaires officiels :',
    formatOfficialHoursDetailed(),
    '',
    'Services proposés :',
    servicesList,
    '',
    publishedPricing || buildOfficialPricingBlock(),
    '',
    `Déplacements : ${OFFICIAL_TRAVEL.note}`,
    '',
    `Si prestation absente de la grille : « ${QUOTE_REQUIRED_MESSAGE} »`,
  ].join('\n')
}
