/** null = stock illimité (pas de suivi) */
export function getProductStock(product) {
  if (!product || product.stock == null) return null
  const n = Number(product.stock)
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0
}
