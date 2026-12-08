import { Link, Navigate, useLocation } from 'react-router-dom'
import PageLayout from '../../components/PageLayout.jsx'
import config, { fullName } from '../../config.js'
import { SEO_PILLAR } from '../../data/seoPages.js'
import { openAdamOrContact } from '../../lib/adamOpen.js'
import { getCityByPath } from '../../data/seoCities.js'
import { fillPublishedPrices, usePublishedTariffs } from '../../lib/tariffs.js'

export default function DepannageVille() {
  const rows = usePublishedTariffs()
  const sync = (value) => fillPublishedPrices(
    String(value || '').replaceAll('dès 25 €', '{{virus-malware}}').replaceAll('dès 15 €', '{{travel-beyond}}'),
    rows,
  )
  const { pathname } = useLocation()
  const city = getCityByPath(pathname)
  if (!city) return <Navigate to="/depannage-informatique-sarthe" replace />

  const tel = `+33${config.telBrut.slice(1)}`
  const url = `${config.siteUrl}${city.to}`

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `Dépannage informatique ${city.name}`,
    description: city.lead,
    url,
    provider: {
      '@type': 'LocalBusiness',
      name: config.brand,
      telephone: tel,
      address: {
        '@type': 'PostalAddress',
        streetAddress: config.adresse,
        addressLocality: config.ville,
        postalCode: config.codePostal,
        addressCountry: 'FR',
      },
    },
    areaServed: { '@type': 'City', name: city.name },
    serviceType: 'Dépannage informatique à domicile',
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: city.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.r },
    })),
  }

  const title = `Dépannage informatique ${city.name} (${city.postal}) | Allotech72`
  const description = `${city.lead} Diagnostic gratuit, ${city.delay.toLowerCase()}. ${config.telephone}`

  return (
    <PageLayout title={title} description={description}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div className="city-page">
        <nav className="city-page__bc">
          <Link to="/">Accueil</Link>
          <span>›</span>
          <Link to={SEO_PILLAR.to}>{SEO_PILLAR.label}</Link>
          <span>›</span>
          <span>{city.name}</span>
        </nav>

        <header className="city-page__hero">
          <div className="stag">{city.name} ({city.postal}) · ~{city.km} km de {config.ville}</div>
          <h1>
            Dépannage informatique à <span className="c">{city.name}</span>
          </h1>
          <p>{sync(city.lead)}</p>
          <ul className="city-page__facts">
            <li>Délai : {city.delay}</li>
            <li>Déplacement : {sync(city.deplacement)}</li>
            <li>Trajet : ~{city.driveMin} min depuis {config.ville}</li>
          </ul>
          <div className="city-page__acts">
            <Link to="/#contact" className="bm bp">Décrire ma panne</Link>
            <a href={`tel:${config.telBrut}`} className="bm bo">{config.telephone}</a>
          </div>
        </header>

        <div className="city-page__grid">
          <article className="city-page__card">
            <h2>Pourquoi un technicien à {city.name} ?</h2>
            <p>{sync(city.angle)}</p>
            <p>{sync(city.local)}</p>
            <p>
              {fullName()} ({config.brand}) : diagnostic gratuit, devis avant réparation, garantie Proximité 30 jours.
              Grille : <Link to="/tarifs">tarifs</Link>.
            </p>
          </article>
          <article className="city-page__card">
            <h2>Communes autour</h2>
            <p>Depuis {city.name}, les déplacements voisins se calent souvent sur le même créneau :</p>
            <ul>
              {city.nearby.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <p className="city-page__muted">Toute la Sarthe reste couverte — cherchez votre commune sur l’accueil.</p>
          </article>
        </div>

        <section className="city-page__faq">
          <h2>Questions à {city.name}</h2>
          {city.faqs.map((f) => (
            <details key={f.q}>
              <summary>{sync(f.q)}</summary>
              <p>{sync(f.r)}</p>
            </details>
          ))}
        </section>

        <section className="city-page__more">
          <h2>Quel service, et comment être rappelé</h2>
          <p>
            Indiquez la marque, ce qui ne marche plus, et depuis quand.
            Diagnostic gratuit, devis avant réparation. {config.delai}.
          </p>
          <ul>
            <li><Link to="/reparation-ordinateur-le-mans">PC lent ou en panne</Link></li>
            <li><Link to="/reparateur-telephone-le-mans">Téléphone</Link></li>
            <li><Link to="/virus-malwares-depannage-le-mans">Virus</Link></li>
            <li><Link to="/wifi-reseau-internet-le-mans">Wi-Fi</Link></li>
            <li><Link to="/tarifs">Tarifs</Link></li>
            <li><Link to="/depannage-informatique-sarthe">Toute la Sarthe</Link></li>
          </ul>
          <div className="city-page__acts">
            <Link to="/#contact" className="bm bp">Décrire ma panne</Link>
            <button
              type="button"
              className="bm bo"
              onClick={() => openAdamOrContact(`Panne à ${city.name} : je décris ce qui ne marche plus.`)}
            >
              En parler à Adam
            </button>
          </div>
        </section>
      </div>
    </PageLayout>
  )
}
