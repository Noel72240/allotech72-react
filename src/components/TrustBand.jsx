import { Link } from 'react-router-dom'
import config from '../config.js'
import ReviewPlatforms from './ReviewPlatforms.jsx'
import { publishedPrice, usePublishedTariffs } from '../lib/tariffs.js'
import { OFFICIAL } from '../../supabase/functions/_shared/adam/official-business.js'

const PRICE_IDS = [
  'diagnostic',
  'travel-free',
  'travel-beyond',
  'virus-malware',
  'nettoyage-pc',
  'reinstall-windows',
  'ecran-telephone',
  'connecteur-charge',
]

function sourceLabel(id) {
  if (id === 'google' && config.google) return 'Google'
  if (id === 'allovoisin' && config.allovoisin) return 'AlloVoisin'
  if (id === 'facebook' && config.facebook) return 'Facebook'
  if (id === 'pagesjaunes' && config.pagesJaunes) return 'Pages Jaunes'
  return null
}

export default function TrustBand() {
  const rows = usePublishedTariffs()
  const reviews = (config.avis || []).slice(0, 3)
  const prices = PRICE_IDS
    .map((id) => rows.find((row) => row.id === id))
    .filter(Boolean)
  const travelFree = publishedPrice(rows, 'travel-free', 'Offert')
  const travelBeyond = publishedPrice(rows, 'travel-beyond', `dès ${OFFICIAL.travel.beyondFromPrice} €`)
  const g = config.garantie
  const sources = (config.avisSources || [])
    .map((s) => sourceLabel(s.id))
    .filter(Boolean)
  return (
    <section id="confiance" className="trust-band" aria-labelledby="confiance-title">
      <div className="container">
        <div className="trust-band__head">
          <div className="stag">Avant de m’écrire</div>
          <h2 id="confiance-title">
            Avis, devis et <span className="c">garantie</span>
          </h2>
          <p>
            {config.prenom} intervient à domicile depuis {config.ville}. {config.delai}.
            Pour me joindre : {config.horaires}. Le créneau d’intervention est confirmé au rappel.
          </p>
        </div>

        <ul className="trust-band__facts">
          {(config.stats || []).map((s) => (
            <li key={s.label}>
              <strong>{s.num}{s.suffix || ''}</strong>
              <span>{s.label}</span>
            </li>
          ))}
          <li>
            <strong>{config.delai.replace(/^Souvent sous /i, '')}</strong>
            <span>Délai habituel</span>
          </li>
          {g && (
            <li>
              <strong>{g.jours} j</strong>
              <span>{g.titre}</span>
            </li>
          )}
        </ul>

        <div className="trust-band__grid">
          <article className="trust-card">
            <h3>Comment le devis se passe</h3>
            <ul>
              <li>Diagnostic gratuit, par téléphone ou sur place.</li>
              <li>Aucun travail lancé tant que vous n’avez pas validé le prix.</li>
              <li>Déplacement {travelFree === 'Offert' ? 'offert' : travelFree} jusqu’à {OFFICIAL.travel.freeWithinKm} km, au-delà {travelBeyond} selon la distance.</li>
              <li>Pièces en plus, seulement si le devis les prévoit.</li>
            </ul>
          </article>

          {g && (
            <article className="trust-card trust-card--garantie">
              <h3>{g.titre}</h3>
              <p className="trust-card__lead">{g.resume}</p>
              <p>{g.details}</p>
            </article>
          )}

          {prices.length > 0 && (
            <article className="trust-card">
              <h3>Prix déjà affichés</h3>
              <ul className="trust-prices">
                {prices.map((row) => (
                  <li key={row.label}>
                    <span>{row.label}</span>
                    <strong>{row.price}</strong>
                  </li>
                ))}
              </ul>
              <Link to="/tarifs">Estimer ou voir la grille</Link>
            </article>
          )}
        </div>

        {reviews.length > 0 && (
          <div className="trust-reviews">
            <ReviewPlatforms />
            <div className="trust-reviews__head">
              <h3>Avis publiés sur le site</h3>
              <p>
                Ces textes sont affichés ici. Ils ne sont pas des extraits Google.
                {sources.length > 0 ? ` Autres sources reliées : ${sources.join(', ')}.` : ''}
              </p>
            </div>
            <div className="trust-reviews__grid">
              {reviews.map((a) => (
                <blockquote key={a.nom} className="trust-quote">
                  <p>{a.texte}</p>
                  <footer>
                    <strong>{a.nom}</strong>
                    <span>{a.type}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
            <Link to="/avis" className="trust-reviews__more">Lire les autres avis</Link>
          </div>
        )}
      </div>
    </section>
  )
}
