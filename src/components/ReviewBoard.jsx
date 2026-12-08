import { useMemo, useState } from 'react'
import config from '../config.js'
import { REVIEW_PLATFORMS, platformLabel, visibleReviews } from '../lib/reviews.js'

const FILTERS = [
  { id: 'tous', label: 'Tous' },
  ...REVIEW_PLATFORMS.map((item) => ({ id: item.id, label: item.label })),
  { id: 'inconnue', label: 'Provenance à confirmer' },
]

function formatDate(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function ReviewBoard({ reviews }) {
  const [filter, setFilter] = useState('tous')
  const items = useMemo(() => visibleReviews(reviews), [reviews])
  const shown = items.filter((item) => {
    if (filter === 'tous') return true
    if (filter === 'inconnue') return !item.plateforme
    return item.plateforme === filter
  })
  const unknown = items.filter((item) => !item.plateforme).length

  return (
    <div className="review-board">
      <p className="review-board__count">
        {items.length} avis reproduits sur le site
        {unknown > 0 ? ` · ${unknown} sans plateforme confirmée` : ''}
      </p>
      <div className="review-board__filters" role="tablist" aria-label="Filtrer les avis">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={filter === item.id ? 'is-active' : ''}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="review-board__empty">
          Aucun texte du site n’est encore rattaché à ce filtre. Les totaux des plateformes, plus haut, ne comptent pas ces textes.
        </p>
      ) : (
        <div className="review-board__list">
          {shown.map((item) => {
            const date = formatDate(item.date)
            return (
              <article key={item.key} className="avis-card review-board__card">
                <div className="avis-head">
                  <div className="avis-av">{item.initiales}</div>
                  <div>
                    <h3>{item.nom}</h3>
                    <div className="avis-type">{item.type}</div>
                  </div>
                  <p className={`review-badge${item.plateforme ? '' : ' review-badge--unknown'}`}>
                    {item.plateforme ? platformLabel(item.plateforme) : 'Provenance à confirmer'}
                  </p>
                </div>
                <p className="review-board__note">
                  {item.note ? `Note : ${item.note}/5` : 'Note non renseignée'}
                  {date ? ` · ${date}` : ''}
                </p>
                <p className="avis-txt">{item.texte}</p>
                {item.url && (
                  <a href={item.url} target="_blank" rel="noopener noreferrer">Voir l’avis d’origine</a>
                )}
              </article>
            )
          })}
        </div>
      )}
      {!config.pagesJaunes && (
        <p className="review-board__empty">Le lien Pages Jaunes n’est pas encore renseigné.</p>
      )}
    </div>
  )
}
