import { Link } from 'react-router-dom'
import config from '../../config.js'
import { SEO_LOCAL_CITIES } from '../../data/seoPages.js'
import { getSeoBoost } from '../../data/seoBoostContent.js'
import ServiceGuide, { guideFaqs } from './ServiceGuide.jsx'
import { fillPublishedPrices, publishedPrice, usePublishedTariffs } from '../../lib/tariffs.js'

const PRICE_IDS = {
  'Diagnostic (tél. ou sur place)': 'diagnostic',
  Diagnostic: 'diagnostic',
  'Suppression virus / malware': 'virus-malware',
  'Virus / malware': 'virus-malware',
  'Nettoyage / entretien PC': 'nettoyage-pc',
  'Entretien PC': 'nettoyage-pc',
  'Réinstallation Windows': 'reinstall-windows',
  'Déplacement ≤ 10 km': 'travel-free',
}

/**
 * Bloc SEO enrichi : preuves, article, tarifs, cas, étapes, FAQ, zone, maillage, avis, CTA.
 */
export default function SeoBoost({ pageKey, showAvis = true }) {
  const rows = usePublishedTariffs()
  const text = (value) => fillPublishedPrices(value, rows)
  const data = getSeoBoost(pageKey)
  if (!data) return null

  const faqs = []
  const seen = new Set()
  for (const f of [...guideFaqs(pageKey), ...(data.faq || [])]) {
    if (!f?.q || seen.has(f.q)) continue
    seen.add(f.q)
    faqs.push(f)
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: text(f.r) },
    })),
  }

  const howToSchema = data.steps?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: `Comment se passe un ${data.topic}`,
        description: `Intervention ${config.brand} : diagnostic gratuit, devis, réparation à domicile.`,
        totalTime: 'PT48H',
        step: data.steps.map((s, i) => ({
          '@type': 'HowToStep',
          position: i + 1,
          name: s.t,
          text: s.d,
        })),
      }
    : null

  const proofs = [
    '15 ans de passion',
    `${config.clientsSatisfaits || 100}+ clients`,
    config.googleRatingCount ? `${config.googleRatingCount} avis Google` : `${config.avis.length} avis sur le site`,
    'Diagnostic gratuit',
    config.garantie ? `Garantie ${config.garantie.jours}j` : '24–48h',
  ]

  return (
    <div className="seo-boost">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {howToSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
        />
      )}

      <ul className="seo-boost__proofs" aria-label="Engagements">
        {proofs.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>

      <ServiceGuide pageKey={pageKey} />

      {(data.paragraphs?.length > 0) && (
        <section className="seo-boost__article">
          <div className="stag">{data.stag || 'En détail'}</div>
          <h2>
            {data.topic} — <span className="c">guide local</span>
          </h2>
          <div className="div-line" style={{ marginLeft: 0 }} />
          {data.paragraphs.map((p, i) => (
            <p key={i}>{text(p)}</p>
          ))}
        </section>
      )}

      {data.prices?.length > 0 && (
        <section className="seo-boost__prices">
          <div className="stag">Tarifs</div>
          <h2>
            Prix <span className="c">annoncés</span> avant réparation
          </h2>
          <div className="div-line" />
          <ul className="seo-boost__price-list">
            {data.prices.map((row) => (
              <li key={row.label}>
                <span>{row.label}</span>
                <strong>{publishedPrice(rows, PRICE_IDS[row.label], row.price)}</strong>
              </li>
            ))}
          </ul>
          <p className="seo-boost__price-note">
            Hors pièces. Déplacement offert jusqu’à 10 km.{' '}
            <Link to="/tarifs">Grille complète →</Link>
          </p>
        </section>
      )}

      {data.cases?.length > 0 && (
        <section className="seo-boost__cases">
          <div className="stag">Cas réels</div>
          <h2>
            Interventions <span className="c">en Sarthe</span>
          </h2>
          <div className="div-line" />
          <div className="seo-boost__cases-grid">
            {data.cases.map((c) => (
              <article key={`${c.lieu}-${c.probleme}`} className="seo-boost__case">
                <p className="seo-boost__case-lieu">{c.lieu}</p>
                <h3>{c.probleme}</h3>
                <p>{c.resultat}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {data.steps?.length > 0 && (
        <section className="seo-boost__steps">
          <div className="stag">Déroulement</div>
          <h2>
            Comment <span className="c">ça marche</span>
          </h2>
          <div className="div-line" />
          <ol className="seo-boost__steps-list">
            {data.steps.map((s, i) => (
              <li key={s.t}>
                <span className="seo-boost__step-n">{i + 1}</span>
                <div>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {data.faq?.length > 0 && (
        <section className="seo-boost__faq">
          <div className="stag">Questions fréquentes</div>
          <h2>
            FAQ — <span className="c">{data.topic}</span>
          </h2>
          <div className="div-line" />
          <div className="seo-boost__faq-list">
            {data.faq.map((f) => (
              <details key={f.q} className="seo-boost__faq-item">
                <summary>{text(f.q)}</summary>
                <p>{text(f.r)}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <section className="seo-boost__zone">
        <div className="stag">Zone</div>
        <h2>
          Intervention à domicile — <span className="c">{data.city || 'Sarthe'}</span>
        </h2>
        <div className="div-line" />
        <p>
          {config.brand} se déplace sur Le Mans, {config.ville} et toute la Sarthe
          ({config.communes?.length || 352} communes), notamment :{' '}
          {SEO_LOCAL_CITIES.join(', ')}.
        </p>
        <Link to="/#zone" className="seo-boost__zone-link">
          Voir toutes les communes →
        </Link>
      </section>

      {data.related?.length > 0 && (
        <section className="seo-boost__related">
          <div className="stag">Maillage</div>
          <h2>
            Autres <span className="c">guides</span>
          </h2>
          <div className="div-line" />
          <ul>
            {data.related.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {showAvis && (
        <section className="seo-boost__avis">
          <div className="stag">Avis regroupés</div>
          <h2>
            Clients <span className="c">satisfaits</span>
          </h2>
          <div className="div-line" />
          <div className="seo-boost__avis-grid">
            {config.avis.slice(0, 3).map((a) => (
              <article key={a.nom} className="avis-card">
                <div className="avis-head">
                  <div className="avis-av">{a.initiales}</div>
                  <div>
                    <h4>{a.nom}</h4>
                    <div className="avis-type">{a.type}</div>
                  </div>
                </div>
                <p className="avis-txt">&ldquo;{a.texte}&rdquo;</p>
              </article>
            ))}
          </div>
          <div className="seo-boost__avis-more">
            <Link to="/avis" className="bm bo">
              Voir tous les avis →
            </Link>
            {config.googleReview && (
              <a href={config.googleReview} className="bm bp" target="_blank" rel="noopener noreferrer">
                Avis Google →
              </a>
            )}
          </div>
        </section>
      )}

      <section className="seo-boost__cta">
        <h2>
          {data.cta || 'Besoin d’aide ?'}{' '}
          <span className="c">Appelez.</span>
        </h2>
        <p>
          Diagnostic clair, devis avant réparation — {config.prenom} au{' '}
          {config.telephone}.
        </p>
        <div className="seo-boost__cta-acts">
          <Link to="/#contact" className="bm bp">
            Décrire ma panne
          </Link>
          <a href={`tel:${config.telBrut}`} className="bm bo">
            {config.telephone}
          </a>
          <Link to="/prendre-rdv" className="bm bo">
            Prendre RDV
          </Link>
        </div>
      </section>
    </div>
  )
}
