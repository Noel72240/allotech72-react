import { createContext, useContext, useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export const ShopCatalogContext = createContext(null)

const EMPTY = {
  products: [],
  settings: {
    sumupMerchantCode: '',
    sumupEnabled: false,
    shopEnabled: false,
    homeNews: [],
  },
  loading: true,
  error: null,
  refresh: async () => {},
  getProducts: () => [],
  getProductById: () => undefined,
}

export function useShopCatalog() {
  return useContext(ShopCatalogContext) || EMPTY
}

export function useShopVisible() {
  const { settings, loading } = useShopCatalog()
  return { shopVisible: settings.shopEnabled === true, loading }
}

const SHOP_PATH = /^\/(boutique|panier|admin|vente)/

/** Charge les fiches produits seulement sur les pages boutique, panier, vente ou admin. */
export function ShopCatalogRoute() {
  const { pathname } = useLocation()
  const { refresh, products } = useShopCatalog()
  useEffect(() => {
    if (SHOP_PATH.test(pathname) && products.length === 0) refresh()
  }, [pathname, products.length, refresh])
  return null
}
