import type { ToolContext, ToolResult } from '../registry.ts'
import { embedQuery, searchKnowledge } from '../../knowledge/search.ts'
import { filterKnowledgeForIntent } from '../../knowledge/guard.ts'
import { detectQueryIntents } from '../../agent/query-intent.ts'

export async function handleSearchKnowledge(
  ctx: ToolContext,
  args: Record<string, unknown>,
): Promise<ToolResult> {
  const query = String(args.query || '').trim()
  if (!query) return { ok: false, error: 'query requis' }

  const categoryArg = args.category
  const category = categoryArg != null && String(categoryArg).trim()
    ? String(categoryArg).trim()
    : null

  try {
    const embedding = await embedQuery(ctx.llm, query)
    const intents = detectQueryIntents(query)
    let chunks = await searchKnowledge(ctx.supabase, embedding, 5, { category })
    chunks = filterKnowledgeForIntent(chunks, intents)

    return {
      ok: true,
      data: {
        results: chunks.map(c => ({
          title: c.title,
          category: c.category,
          content: c.content,
          relevance: c.similarity,
        })),
      },
    }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) }
  }
}
