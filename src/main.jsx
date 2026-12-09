import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { CookiesProvider } from './hooks/useCookies.jsx'
import { CartProvider } from './hooks/useCart.jsx'
import './styles/globals.css'
import App from './App.jsx'

function LateProviders({ children }) {
  const [Providers, setProviders] = useState(null)

  useEffect(() => {
    let live = true
    const start = () => {
      Promise.all([
        import('./hooks/useAuth.jsx'),
        import('./hooks/useShopCatalog.jsx'),
      ]).then(([auth, shop]) => {
        if (!live) return
        setProviders({ Auth: auth.AuthProvider, Shop: shop.ShopCatalogProvider })
      })
    }
    const onInteract = () => start()
    window.addEventListener('pointerdown', onInteract, { once: true })
    window.addEventListener('keydown', onInteract, { once: true })
    const id = window.setTimeout(start, 12000)
    return () => {
      live = false
      window.clearTimeout(id)
      window.removeEventListener('pointerdown', onInteract)
      window.removeEventListener('keydown', onInteract)
    }
  }, [])

  if (!Providers) return children
  return (
    <Providers.Auth>
      <Providers.Shop>{children}</Providers.Shop>
    </Providers.Auth>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <CookiesProvider>
        <LateProviders>
          <CartProvider>
            <App />
          </CartProvider>
        </LateProviders>
      </CookiesProvider>
    </HelmetProvider>
  </StrictMode>,
)
