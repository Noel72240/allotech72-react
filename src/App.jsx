import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Helmet }                        from 'react-helmet-async'
import config, { siteDomainForEmail, fullName } from './config.js'
import { getActiveHomeNews } from './lib/homeNews.js'
import { ShopCatalogRoute, useShopCatalog } from './hooks/shopState.js'

import Background   from './components/Background.jsx'
import Cursor       from './components/Cursor.jsx'
import Nav          from './components/Nav.jsx'
import Hero         from './components/Hero.jsx'
import DirectLine   from './components/DirectLine.jsx'
import TrustBand    from './components/TrustBand.jsx'
import ProblemMatch from './components/ProblemMatch.jsx'
import PortalTeaser from './components/PortalTeaser.jsx'
const NewsCarousel = lazy(() => import('./components/NewsCarousel.jsx'))
const Services = lazy(() => import('./components/Services.jsx'))
const Formules = lazy(() => import('./components/Formules.jsx'))
const TarifsPreview = lazy(() => import('./components/TarifsPreview.jsx'))
const Engagements = lazy(() => import('./components/Engagements.jsx'))
const QreateurPromo = lazy(() => import('./components/QreateurPromo.jsx'))
const Avantages = lazy(() => import('./components/Avantages.jsx'))
const About = lazy(() => import('./components/About.jsx'))
const Zone = lazy(() => import('./components/Zone.jsx'))
const SeoLocalTeaser = lazy(() => import('./components/SeoLocalTeaser.jsx'))
const Clients = lazy(() => import('./components/Clients.jsx'))
const Avis = lazy(() => import('./components/Avis.jsx'))
const FaqHome = lazy(() => import('./components/FaqHome.jsx'))
const Contact = lazy(() => import('./components/Contact.jsx'))
import Footer       from './components/Footer.jsx'
const Modals = lazy(() => import('./components/Modals.jsx'))
import CookieBanner from './components/CookieBanner.jsx'

import ConfigBanner from './components/ConfigBanner.jsx'
import ScrollToTop  from './components/ScrollToTop.jsx'
import GoogleAnalytics from './components/GoogleAnalytics.jsx'
import ContactRedirect from './components/ContactRedirect.jsx'
const NotFound = lazy(() => import('./pages/NotFound.jsx'))
import ShopGate from './components/shop/ShopGate.jsx'
import StickyCallBar from './components/StickyCallBar.jsx'

const Galerie = lazy(() => import('./pages/Galerie.jsx'))
const Actu = lazy(() => import('./pages/Actu.jsx'))
const ActuArticle = lazy(() => import('./pages/ActuArticle.jsx'))
const AvisPage = lazy(() => import('./pages/AvisPage.jsx'))
const LaisserAvis = lazy(() => import('./pages/LaisserAvis.jsx'))
const References = lazy(() => import('./pages/References.jsx'))
const Outils = lazy(() => import('./pages/Outils.jsx'))
const Partenaires = lazy(() => import('./pages/Partenaires.jsx'))
const AdminPage = lazy(() => import('./pages/admin/AdminPage.jsx'))
const DepannageLeMansSEO = lazy(() => import('./pages/DepannageLeMansSEO.jsx'))
const ReparationPCLeMans = lazy(() => import('./pages/seo/ReparationPCLeMans.jsx'))
const ReparateurTelephoneLeMans = lazy(() => import('./pages/seo/ReparateurTelephoneLeMans.jsx'))
const CreationSiteInternetSarthe = lazy(() => import('./pages/seo/CreationSiteInternetSarthe.jsx'))
const VirusMalwaresLeMans = lazy(() => import('./pages/seo/VirusMalwaresLeMans.jsx'))
const WifiReseauLeMans = lazy(() => import('./pages/seo/WifiReseauLeMans.jsx'))
const ServicesInformatiquesSarthe = lazy(() => import('./pages/seo/ServicesInformatiquesSarthe.jsx'))
const DepannageInformatiqueSarthe = lazy(() => import('./pages/seo/DepannageInformatiqueSarthe.jsx'))
const InformaticienDomicileSarthe = lazy(() => import('./pages/seo/InformaticienDomicileSarthe.jsx'))
const RecuperationDonneesSarthe = lazy(() => import('./pages/seo/RecuperationDonneesSarthe.jsx'))
const InstallationWindowsSarthe = lazy(() => import('./pages/seo/InstallationWindowsSarthe.jsx'))
const MaintenanceInformatiqueSarthe = lazy(() => import('./pages/seo/MaintenanceInformatiqueSarthe.jsx'))
const DepannagePcPortableSarthe = lazy(() => import('./pages/seo/DepannagePcPortableSarthe.jsx'))
const CreationLogicielSurMesureSarthe = lazy(() => import('./pages/seo/CreationLogicielSurMesureSarthe.jsx'))
const DepannageVille = lazy(() => import('./pages/seo/DepannageVille.jsx'))
const DepannageLombron = lazy(() => import('./pages/seo/DepannageLombron.jsx'))
const Projets = lazy(() => import('./pages/Projets.jsx'))
const Presse = lazy(() => import('./pages/Presse.jsx'))
const ConfidentialiteAt72Ultimate = lazy(() => import('./pages/ConfidentialiteAt72Ultimate.jsx'))
const VenteHub = lazy(() => import('./pages/vente/VenteHub.jsx'))
const VenteOccasion = lazy(() => import('./pages/vente/VenteOccasion.jsx'))
const VenteNeuf = lazy(() => import('./pages/vente/VenteNeuf.jsx'))
const VenteNeufCategorie = lazy(() => import('./pages/vente/VenteNeufCategorie.jsx'))
const Panier = lazy(() => import('./pages/vente/Panier.jsx'))
const Checkout = lazy(() => import('./pages/vente/Checkout.jsx'))
const CheckoutSuccess = lazy(() => import('./pages/vente/Checkout.jsx').then((module) => ({ default: module.CheckoutSuccess })))
const Location = lazy(() => import('./pages/Location.jsx'))
const Tarifs = lazy(() => import('./pages/Tarifs.jsx'))
const PrendreRdv = lazy(() => import('./pages/PrendreRdv.jsx'))
const Professionnels = lazy(() => import('./pages/Professionnels.jsx'))
const AdamWidget = lazy(() => import('./components/adam/AdamWidget.jsx'))
import { SEO_CITY_PAGES } from './data/seoPages.js'
import { seoFor } from './data/seoMeta.js'

// ─────────────────────────────────────────────
// SEO Head — page d'accueil
// ─────────────────────────────────────────────
function SeoHome() {
  const homeMeta = seoFor('/')
  const homeTitle = homeMeta?.title || config.seoTitle
  const homeDesc = homeMeta?.description || config.seoDesc
  // JSON-LD : LocalBusiness enrichi
  const localBusiness = {
    '@context': 'https://schema.org',
    '@type':    ['LocalBusiness', 'ComputerRepair'],
    '@id':       config.siteUrl + '/#business',
    name:        config.brand,
    alternateName: ['Allotech 72', 'AlloTech72', 'Allotech72 Sarthe'],
    description: homeDesc,
    url:         config.siteUrl,
    telephone:   '+33' + config.telBrut.slice(1),
    email:       `contact@${siteDomainForEmail()}`,
    logo:        config.siteUrl + '/logo-allotech72.png',
    image:       config.siteUrl + '/og-image.jpg',
    foundingDate: config.founded || '2025-08',
    priceRange:  '€',
    paymentAccepted: 'Cash, Chèque, Virement',
    currenciesAccepted: 'EUR',
    address: {
      '@type':         'PostalAddress',
      streetAddress:    config.adresse,
      addressLocality:  config.ville,
      postalCode:       config.codePostal,
      addressRegion:   'Pays de la Loire',
      addressCountry:  'FR',
    },
    geo: {
      '@type':    'GeoCoordinates',
      latitude:    48.0665,
      longitude:   0.3721,
    },
    hasMap: config.google,
    openingHoursSpecification: (config.openingHours || [
      { days: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens:'08:00', closes:'19:00' },
    ]).map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    areaServed: [
      { '@type': 'AdministrativeArea', name: 'Sarthe' },
      ...config.communes
        .filter(c => c !== '…et environs')
        .slice(0, 40)
        .map(name => ({ '@type':'City', name })),
    ],
    knowsAbout: [
      'Dépannage informatique Sarthe',
      'Dépannage informatique Le Mans',
      'Réparation PC',
      'Réparation téléphone',
      'Informaticien à domicile',
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name:    'Services informatiques',
      itemListElement: config.services.map((s, i) => ({
        '@type':    'Offer',
        position:    i + 1,
        name:        s.titre,
        description: s.desc,
        areaServed:  config.ville + ', Sarthe, Pays de la Loire',
      })),
    },
    ...(config.googleRating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: String(config.googleRating).replace(',', '.'),
            reviewCount: String(config.googleRatingCount || config.avisTotal || config.avis.length),
            bestRating: '5',
            worstRating: '1',
          },
        }
      : {}),
    review: config.avis.slice(0, 5).map(a => ({
      '@type':       'Review',
      itemReviewed:  { '@type':'LocalBusiness', '@id': config.siteUrl + '/#business', name: config.brand },
      author:        { '@type':'Person', name: a.nom },
      reviewBody:     a.texte,
      name:           a.type,
    })),
    sameAs: [config.facebook, config.google, config.instagram, config.allovoisin, ...(config.presse || []).map((p) => p.url)].filter(Boolean),
    founder: { '@type':'Person', name: fullName() },
    vatID:   'FR - TVA non applicable art.293B CGI',
  }

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': config.siteUrl + '/#website',
    name: config.brand,
    url: config.siteUrl,
    inLanguage: 'fr-FR',
    publisher: { '@id': config.siteUrl + '/#business' },
  }

  // JSON-LD : BreadcrumbList
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type':    'BreadcrumbList',
    itemListElement: [
      { '@type':'ListItem', position:1, name:'Accueil',  item: config.siteUrl + '/' },
      { '@type':'ListItem', position:2, name:'Services', item: config.siteUrl + '/#services' },
      { '@type':'ListItem', position:3, name:'Galerie',  item: config.siteUrl + '/galerie' },
      { '@type':'ListItem', position:4, name:'Avis',     item: config.siteUrl + '/avis' },
      { '@type':'ListItem', position:5, name:'Contact',  item: config.siteUrl + '/#contact' },
    ],
  }

  // JSON-LD : FAQ (boost SEO avec rich snippets)
  const faq = {
    '@context': 'https://schema.org',
    '@type':    'FAQPage',
    mainEntity: (config.faq || []).map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.r },
    })),
  }

  const ogImage = config.siteUrl + '/og-image.jpg'

  return (
    <Helmet>
      {/* ── TITLE & META ── */}
      <title>{homeTitle}</title>
      <meta name="description"   content={homeDesc} />
      <meta name="keywords"      content={config.seoKeywords} />
      <meta name="author"        content={`${fullName()} – ${config.brand}`} />
      <meta name="robots"        content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
      <meta name="googlebot"     content="index, follow" />
      <link rel="canonical"      href={config.siteUrl + '/'} />

      {/* ── GEO LOCAL ── */}
      <meta name="geo.region"    content="FR-72" />
      <meta name="geo.placename" content="Sarthe, Le Mans, Lombron" />
      <meta name="geo.position"  content="48.0665;0.3721" />
      <meta name="ICBM"          content="48.0665, 0.3721" />

      {/* ── OPEN GRAPH ── */}
      <meta property="og:type"          content="website" />
      <meta property="og:url"           content={config.siteUrl + '/'} />
      <meta property="og:title"         content={homeMeta?.ogTitle || homeTitle} />
      <meta property="og:description"   content={homeDesc} />
      <meta property="og:image"         content={ogImage} />
      <meta property="og:image:width"   content="1200" />
      <meta property="og:image:height"  content="630" />
      <meta property="og:image:alt"     content={`${config.brand} — Dépannage informatique Le Mans`} />
      <meta property="og:locale"        content="fr_FR" />
      <meta property="og:site_name"     content={config.brand} />

      {/* ── TWITTER / X CARD ── */}
      <meta name="twitter:card"        content="summary_large_image" />
      <meta name="twitter:title"       content={homeMeta?.ogTitle || homeTitle} />
      <meta name="twitter:description" content={homeDesc} />
      <meta name="twitter:image"       content={ogImage} />

      {/* ── JSON-LD ── */}
      <script type="application/ld+json">{JSON.stringify(localBusiness)}</script>
      <script type="application/ld+json">{JSON.stringify(website)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      <script type="application/ld+json">{JSON.stringify(faq)}</script>
    </Helmet>
  )
}

// ─────────────────────────────────────────────
// Page d'accueil
// ─────────────────────────────────────────────
function AfterPaint({ children }) {
  const [show, setShow] = useState(false)
  const sentinel = useRef(null)
  useEffect(() => {
    const reveal = () => setShow(true)
    if (window.location.hash) reveal()
    window.addEventListener('hashchange', reveal)
    const el = sentinel.current
    const obs = el
      ? new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) reveal()
        })
      : null
    if (el) obs.observe(el)
    return () => {
      window.removeEventListener('hashchange', reveal)
      obs?.disconnect()
    }
  }, [])
  useEffect(() => {
    if (!show || !window.location.hash) return undefined
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView()
    return undefined
  }, [show])
  return (
    <>
      <div ref={sentinel} aria-hidden="true" />
      {show ? <Suspense fallback={null}>{children}</Suspense> : null}
    </>
  )
}

function Home() {
  const { settings } = useShopCatalog()
  const newsSlides = useMemo(() => {
    const fromAdmin = getActiveHomeNews(settings.homeNews)
    if (fromAdmin.length) return fromAdmin
    return config.newsSlides || []
  }, [settings.homeNews])

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach((e, i) => {
        if (e.isIntersecting) { setTimeout(() => e.target.classList.add('vis'), i * 80); obs.unobserve(e.target) }
      }),
      { threshold: 0.08 }
    )
    document.querySelectorAll('.rev').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    const prog = document.getElementById('prog')
    const btt  = document.getElementById('btt')
    const nav  = document.getElementById('nav')
    const fn = () => {
      const s = window.scrollY
      const h = document.documentElement.scrollHeight - window.innerHeight
      if (prog) prog.style.width = (s / h * 100) + '%'
      if (btt)  btt.classList.toggle('show', s > 300)
      if (nav)  nav.classList.toggle('sc', s > 50)
    }
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <>
      <SeoHome />
      <div id="cursor" /><div id="cring" /><div id="prog" />
      <Background />
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <DirectLine />
        <TrustBand />
        <PortalTeaser />
        <ProblemMatch />
        <AfterPaint>
          <div className="home-later">
            <NewsCarousel slides={newsSlides} />
            <div className="container qreateur-home-wrap">
              <QreateurPromo variant="home" />
            </div>
            <Formules />
            <TarifsPreview />
            <Services />
            <Engagements />
            <Avantages /><About /><Zone /><SeoLocalTeaser /><Clients /><Avis />
            <FaqHome />
            <Contact />
          </div>
        </AfterPaint>
      </main>
      <Footer />
      <LegalModals />
      <CookieBanner />
      <button id="btt" type="button" aria-label="Haut de page" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>▲</button>
    </>
  )
}

// ─────────────────────────────────────────────
// App Root
// ─────────────────────────────────────────────
function LegalModals() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const open = () => setShow(true)
    window.addEventListener('at72-load-modals', open)
    return () => window.removeEventListener('at72-load-modals', open)
  }, [])
  if (!show) return null
  return (
    <Suspense fallback={null}>
      <Modals />
    </Suspense>
  )
}

function DeferredAdam() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const start = () => setReady(true)
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(start, { timeout: 2000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(start, 1200)
    return () => window.clearTimeout(id)
  }, [])
  if (!ready) return null
  return (
    <Suspense fallback={null}>
      <AdamWidget />
    </Suspense>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ShopCatalogRoute />
      <ScrollToTop />
      <GoogleAnalytics />
      <ConfigBanner />
      <DeferredAdam />
      <StickyCallBar />
      <Suspense fallback={null}>
      <Routes>
        <Route path="/"        element={<Home />} />
        <Route path="/galerie" element={<Galerie />} />
        <Route path="/outils" element={<Outils />} />
        <Route path="/partenaires" element={<Partenaires />} />
        <Route path="/presse" element={<Presse />} />
        <Route path="/confidentialite-at72-ultimate" element={<ConfidentialiteAt72Ultimate />} />
        <Route path="/tarifs" element={<Tarifs />} />
        <Route path="/prendre-rdv" element={<PrendreRdv />} />
        <Route path="/contact" element={<ContactRedirect />} />
        <Route path="/actu" element={<Actu />} />
        <Route path="/actu/:slug" element={<ActuArticle />} />
        <Route path="/avis/laisser" element={<LaisserAvis />} />
        <Route path="/avis"    element={<AvisPage />} />
        <Route path="/references" element={<References />} />
        <Route path="/admin"   element={<AdminPage />} />
        <Route path="/boutique" element={<ShopGate><VenteHub /></ShopGate>} />
        <Route path="/boutique/occasion" element={<ShopGate><VenteOccasion /></ShopGate>} />
        <Route path="/boutique/neuf" element={<ShopGate><VenteNeuf /></ShopGate>} />
        <Route path="/boutique/neuf/:categoryId" element={<ShopGate><VenteNeufCategorie /></ShopGate>} />
        <Route path="/location" element={<Location />} />
        <Route path="/vente" element={<Navigate to="/boutique" replace />} />
        <Route path="/vente/occasion" element={<Navigate to="/boutique/occasion" replace />} />
        <Route path="/vente/neuf" element={<Navigate to="/boutique/neuf" replace />} />
        <Route path="/vente/neuf/:categoryId" element={<Navigate to="/boutique/neuf/:categoryId" replace />} />
        <Route path="/panier" element={<ShopGate><Panier /></ShopGate>} />
        <Route path="/panier/paiement" element={<ShopGate><Checkout /></ShopGate>} />
        <Route path="/panier/confirmation" element={<ShopGate><CheckoutSuccess /></ShopGate>} />
        <Route path="/depannage-informatique-le-mans" element={<DepannageLeMansSEO />} />
        <Route path="/reparation-ordinateur-le-mans"      element={<ReparationPCLeMans />} />
        <Route path="/reparateur-telephone-le-mans"       element={<ReparateurTelephoneLeMans />} />
        <Route path="/creation-site-internet-sarthe"      element={<CreationSiteInternetSarthe />} />
        <Route path="/virus-malwares-depannage-le-mans"   element={<VirusMalwaresLeMans />} />
        <Route path="/wifi-reseau-internet-le-mans"      element={<WifiReseauLeMans />} />
        <Route path="/services-informatiques-sarthe"    element={<ServicesInformatiquesSarthe />} />
        <Route path="/depannage-informatique-sarthe"     element={<DepannageInformatiqueSarthe />} />
        <Route path="/informaticien-domicile-sarthe"     element={<InformaticienDomicileSarthe />} />
        <Route path="/recuperation-donnees-sarthe"       element={<RecuperationDonneesSarthe />} />
        <Route path="/installation-windows-sarthe"       element={<InstallationWindowsSarthe />} />
        <Route path="/maintenance-informatique-sarthe"   element={<MaintenanceInformatiqueSarthe />} />
        <Route path="/depannage-pc-portable-sarthe"      element={<DepannagePcPortableSarthe />} />
        <Route path="/creation-logiciel-sur-mesure-sarthe" element={<CreationLogicielSurMesureSarthe />} />
        <Route path="/depannage-informatique-lombron" element={<DepannageLombron />} />
        <Route path="/projets" element={<Projets />} />
        <Route path="/professionnels" element={<Professionnels />} />
        {SEO_CITY_PAGES.map((c) => (
          <Route key={c.to} path={c.to} element={<DepannageVille />} />
        ))}
        <Route path="*"        element={<NotFound />} />
      </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
