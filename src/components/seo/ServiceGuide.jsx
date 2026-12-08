import { Link } from 'react-router-dom'
import config from '../../config.js'
import { SERVICE_GUIDES } from '../../data/serviceGuides.js'
import { openAdamOrContact } from '../../lib/adamOpen.js'
import { fillPublishedPrices, publishedPrice, usePublishedTariffs } from '../../lib/tariffs.js'
import { OFFICIAL } from '../../../supabase/functions/_shared/adam/official-business.js'

export default function ServiceGuide({ pageKey }) {
  const rows = usePublishedTariffs()
  const guide = SERVICE_GUIDES[pageKey]
  if (!guide) return null
  const g = config.garantie
  const text = (value) => fillPublishedPrices(value, rows)
  const travelFree = publishedPrice(rows, 'travel-free', 'Offert')
  const travelBeyond = publishedPrice(rows, 'travel-beyond', `dès ${OFFICIAL.travel.beyondFromPrice} €`)

  return (
    <section className="svc-guide" aria-labelledby={`guide-${pageKey}`}>
      <div className="stag">Pour décider</div>
      <h2 id={`guide-${pageKey}`}>
        Pannes prises en charge, <span className="c">infos utiles</span>, devis
      </h2>
      <div className="div-line" style={{ marginLeft: 0 }} />

      <ul className="svc-guide__pannes">
        {guide.pannes.map((p) => (
          <li key={p.t}>
            <h3>{text(p.t)}</h3>
            <p>{text(p.d)}</p>
          </li>
        ))}
      </ul>

      <div className="svc-guide__split">
        <div>
          <h3>À indiquer dans le message</h3>
          <ul className="svc-guide__list">
            {guide.fournir.map((item) => (
              <li key={item}>{text(item)}</li>
            ))}
          </ul>
        </div>
        <div className="svc-guide__devis">
          <h3>Demander un devis</h3>
          <ol>
            <li>Décrivez la panne dans le formulaire, ou appelez le {config.telephone}.</li>
            <li>Le diagnostic est gratuit. Le prix est annoncé avant toute réparation.</li>
            <li>
              {config.delai}. Déplacement {travelFree === 'Offert' ? 'offert' : travelFree} jusqu’à {OFFICIAL.travel.freeWithinKm} km, au-delà {travelBeyond}.
            </li>
          </ol>
          {g && (
            <p>
              <strong>{g.titre} — {g.jours} jours.</strong> {g.resume} {g.details}
            </p>
          )}
          <div className="svc-guide__acts">
            <Link to="/#contact" className="bm bp">Décrire ma panne</Link>
            <button
              type="button"
              className="bm bo"
              onClick={() => openAdamOrContact(guide.adamPrompt)}
            >
              En parler à Adam
            </button>
            <Link to="/tarifs" className="bm bo">Voir les tarifs</Link>
          </div>
        </div>
      </div>

      {guide.links?.length > 0 && (
        <ul className="svc-guide__links">
          {guide.links.map((l) => (
            <li key={l.to}>
              <Link to={l.to}>{l.label}</Link>
            </li>
          ))}
        </ul>
      )}

      <div className="svc-guide__faq">
        {guide.faq.map((f) => (
          <details key={f.q}>
            <summary>{text(f.q)}</summary>
            <p>{text(f.r)}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function guideFaqs(pageKey) {
  return SERVICE_GUIDES[pageKey]?.faq || []
}
