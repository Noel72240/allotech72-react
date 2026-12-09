export const HOME_NEWS_SLOTS = 3

export function normalizeHomeNews(raw) {
  const list = Array.isArray(raw) ? raw : []
  return Array.from({ length: HOME_NEWS_SLOTS }, (_, i) => ({
    image: list[i]?.image?.trim() || '',
    kicker: list[i]?.kicker?.trim() || '',
    title: list[i]?.title?.trim() || '',
    text: list[i]?.text?.trim() || '',
    cta: list[i]?.cta?.trim() || '',
    link: list[i]?.link?.trim() || '',
    enabled: list[i]?.enabled !== false,
  }))
}

export function getActiveHomeNews(raw) {
  return normalizeHomeNews(raw).filter(
    (slide) => slide.enabled && slide.image && (slide.title || slide.text),
  )
}
