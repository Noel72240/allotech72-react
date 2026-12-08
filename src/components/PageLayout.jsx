// Layout partagé pour les pages secondaires (Galerie, Avis…)
// Inclut background, curseur, nav, footer, cookies, modals
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Background   from './Background.jsx'
import Cursor       from './Cursor.jsx'
import Nav          from './Nav.jsx'
import Footer       from './Footer.jsx'
import Modals       from './Modals.jsx'
import CookieBanner from './CookieBanner.jsx'
import SeoSidebar   from './SeoSidebar.jsx'
import MobileCartBar from './shop/MobileCartBar.jsx'
import config       from '../config.js'
import { isSeoHubPath } from '../data/seoPages.js'
import { seoFor } from '../data/seoMeta.js'
import { fillPublishedPrices, usePublishedTariffs } from '../lib/tariffs.js'
import { useShopVisible } from '../hooks/useShopCatalog.jsx'

function resolvePageTitle(title, brand) {
  if (!title) return brand
  const t = String(title).trim()
  if (t.toLowerCase().includes(brand.toLowerCase())) return t
  return `${t} | ${brand}`
}

export default function PageLayout({ children, title, description }) {
  const location = useLocation()
  const base = config.siteUrl.replace(/\/$/, '')
  const canonical = `${base}${location.pathname === '/' ? '/' : location.pathname}`
  const tariffRows = usePublishedTariffs()
  const routeMeta = seoFor(location.pathname)
  const resolvedTitle = resolvePageTitle(routeMeta?.title || title, config.brand)
  const ogImage = `${base}/og-image.png`
  const desc = fillPublishedPrices(routeMeta?.description || description || config.seoDesc, tariffRows)
  const showSeoAside = isSeoHubPath(location.pathname)
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${base}/` },
      ...(location.pathname !== '/'
        ? [{
            '@type': 'ListItem',
            position: 2,
            name: routeMeta?.crumb || resolvedTitle,
            item: canonical,
          }]
        : []),
    ],
  }
  const { shopVisible } = useShopVisible()
  const showMobileCartbar =
    shopVisible &&
    location.pathname.startsWith('/boutique') &&
    !location.pathname.startsWith('/panier')

  // Scroll nav shrink
  useEffect(() => {
    const nav = document.getElementById('nav')
    const btt = document.getElementById('btt')
    const fn  = () => {
      nav?.classList.toggle('sc', window.scrollY > 50)
      btt?.classList.toggle('show', window.scrollY > 300)
    }
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <>
      <Helmet>
        <title>{resolvedTitle}</title>
        <meta name="description" content={desc} />
        <meta name="robots" content={routeMeta?.robots || 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'} />
        <meta name="geo.region" content="FR-72" />
        <meta name="geo.placename" content="Sarthe, Le Mans, Lombron" />
        <link rel="canonical" href={canonical} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="fr_FR" />
        <meta property="og:site_name" content={config.brand} />
        <meta property="og:title" content={routeMeta?.ogTitle || resolvedTitle} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={`${config.brand} — Dépannage informatique Sarthe`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={routeMeta?.ogTitle || resolvedTitle} />
        <meta name="twitter:description" content={desc} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div id="cursor" /><div id="cring" />
      <Background />
      <Cursor />
      <Nav />

      <main
        className={showMobileCartbar ? 'with-mobile-cartbar' : undefined}
        style={{ paddingTop: 90, minHeight: '100vh', position: 'relative', zIndex: 5 }}
      >
        {showSeoAside ? (
          <div className="container seo-page-layout">
            <SeoSidebar />
            <div className="seo-page-main">{children}</div>
          </div>
        ) : (
          children
        )}
      </main>

      {showMobileCartbar ? <MobileCartBar /> : null}

      <Footer />
      <Modals />
      <CookieBanner />

      <button id="btt" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>▲</button>
    </>
  )
}
