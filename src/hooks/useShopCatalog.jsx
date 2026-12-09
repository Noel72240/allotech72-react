import { useState, useEffect, useCallback } from 'react'
import { fetchShopProducts, fetchShopSettings } from '../lib/shop.js'
import { ShopCatalogContext } from './shopState.js'

const SHOP_PATH = /^\/(boutique|panier|admin|vente)/

export function ShopCatalogProvider({ children }) {
  const [products, setProducts] = useState([])
  const [settings, setSettings] = useState({
    sumupMerchantCode: '',
    sumupEnabled: false,
    shopEnabled: false,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [prods, sett] = await Promise.all([
        fetchShopProducts(),
        fetchShopSettings(),
      ])
      setProducts(prods)
      setSettings(sett)
    } catch (e) {
      setError(e?.message || 'Erreur chargement boutique')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (SHOP_PATH.test(window.location.pathname)) {
      refresh()
      return undefined
    }
    let cancelled = false
    fetchShopSettings()
      .then((sett) => {
        if (!cancelled) setSettings(sett)
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message || 'Erreur chargement boutique')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [refresh])

  const getProducts = useCallback(
    ({ section, categoryId } = {}) =>
      products
        .filter(p => (section ? p.section === section : true))
        .filter(p => (categoryId ? p.categoryId === categoryId : true)),
    [products]
  )

  const getProductById = useCallback(
    id => products.find(p => p.id === id || p.slug === id),
    [products]
  )

  return (
    <ShopCatalogContext.Provider
      value={{
        products,
        settings,
        loading,
        error,
        refresh,
        getProducts,
        getProductById,
      }}
    >
      {children}
    </ShopCatalogContext.Provider>
  )
}

export { useShopCatalog, useShopVisible, ShopCatalogRoute } from './shopState.js'
