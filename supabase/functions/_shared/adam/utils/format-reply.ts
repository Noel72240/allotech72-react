/** Nettoie la réponse LLM pour affichage texte brut (sans Markdown visible) */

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
