import type { KnowledgeChunk } from './search.ts'
import { getRagMinSimilarity } from '../llm/config.ts'
import { isRagPricingValidated } from '../persona/business-official.ts'
import { isOfficialValidatedContent } from '../persona/official-data.ts'
import type { QueryIntent } from '../agent/query-intent.ts'

const UNOFFICIAL_PRICING_SLUG_HINTS = /fourchettes|faq-tarifs-devis|deprecated|obsolète/i

function isPricingChunk(chunk: KnowledgeChunk): boolean {
  if (chunk.category === 'pricing') return true
  const blob = `${chunk.title} ${chunk.content}`
  return /tarif|grille|\d+\s*€|€\s*à|à partir de/i.test(blob)
}

function isOfficialChunk(chunk: KnowledgeChunk): boolean {
  if (chunk.source === 'official_validated') return true
  if (chunk.official === true) return true
  return isOfficialValidatedContent(`${chunk.title} ${chunk.content}`)
}

function isDeprecatedChunk(chunk: KnowledgeChunk): boolean {
  if (chunk.source === 'deprecated') return true
  return UNOFFICIAL_PRICING_SLUG_HINTS.test(chunk.title) && !isOfficialChunk(chunk)
}

function isZoneHoursDuplicateChunk(chunk: KnowledgeChunk): boolean {
  if (isOfficialChunk(chunk)) return false
  return chunk.category === 'faq' && /zone d'intervention|horaires?/i.test(chunk.title)
}

/** Filtre les chunks RAG selon pertinence et politique métier */
export function filterKnowledgeForIntent(
  chunks: KnowledgeChunk[],
  intents: QueryIntent[],
): KnowledgeChunk[] {
  const minSimilarity = getRagMinSimilarity()
  let filtered = chunks.filter(c => c.similarity >= minSimilarity)

  filtered = filtered.filter(c => !isDeprecatedChunk(c))

  if (!isRagPricingValidated()) {
    filtered = filtered.filter(c => !isPricingChunk(c))
  } else {
    filtered = filtered.filter(c => !isPricingChunk(c) || isOfficialChunk(c))
  }

  if (intents.includes('quote_request')) {
    filtered = filtered.filter(c => !isPricingChunk(c))
  }

  if (intents.includes('hours') || intents.includes('zone')) {
    filtered = filtered.filter(c => !isZoneHoursDuplicateChunk(c))
  }

  return filtered
}

/** Pour horaires/zone : le prompt officiel suffit si aucun chunk technique utile */
export function shouldAttachKnowledgeBlock(intents: QueryIntent[], chunks: KnowledgeChunk[]): boolean {
  if (!chunks.length) return false
  if ((intents.includes('hours') || intents.includes('zone')) && chunks.every(c => isZoneHoursDuplicateChunk(c) || isOfficialChunk(c))) {
    return false
  }
  return true
}
