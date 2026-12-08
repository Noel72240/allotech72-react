/** Nettoie la réponse LLM pour affichage texte brut (sans Markdown visible) */

/** Garde la première question et retire les suivantes. */
export function enforceSingleQuestion(text: string): string {
  const marks = text.match(/\?/g)
  if (!marks || marks.length <= 1) return text
  const cut = text.indexOf('?')
  const head = text.slice(0, cut + 1).trim()
  const tail = text
    .slice(cut + 1)
    .split(/(?<=[.!])\s+/)
    .map((part) => part.trim())
    .filter((part) => part && !part.includes('?'))
    .join(' ')
  return tail ? `${head} ${tail}` : head
}

export function stripMarkdown(text: string): string {
  let s = text.trim()
  if (!s) return s

  s = s.replace(/```[\s\S]*?```/g, '')
  s = s.replace(/^#{1,6}\s+/gm, '')
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1')
  s = s.replace(/\*([^*]+)\*/g, '$1')
  s = s.replace(/__([^_]+)__/g, '$1')
  s = s.replace(/_([^_]+)_/g, '$1')
  s = s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  s = s.replace(/`([^`]+)`/g, '$1')
  s = s.replace(/^\s*[-*+]\s+/gm, '- ')
  s = s.replace(/\n{3,}/g, '\n\n')

  return s.trim()
}
