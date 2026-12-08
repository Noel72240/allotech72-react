import config from '../config.js'

export default function ReviewPlatforms() {
  const googleCount = config.googleRatingCount
  const googleRating = config.googleRating
  const alloCount = config.allovoisinCount
  const alloRating = config.allovoisinRating

  if (!googleCount && !alloCount) return null

  return (
    <div className="review-platforms">
      {googleRating && googleCount && (
        <article className="review-platform">
          <h3>Google</h3>
          <p className="review-platform__score">
            {googleRating}/5 · {googleCount} avis
          </p>
          {config.googleRatingNote && (
            <p className="review-platform__note">{config.googleRatingNote}</p>
          )}
          <div className="review-platform__acts">
            {config.google && (
              <a href={config.google} target="_blank" rel="noopener noreferrer">
                Consulter les avis
              </a>
            )}
            {config.googleReview && (
              <a href={config.googleReview} target="_blank" rel="noopener noreferrer">
                Déposer un avis
              </a>
            )}
          </div>
        </article>
      )}
      {alloRating && alloCount && config.allovoisin && (
        <article className="review-platform">
          <h3>AlloVoisin</h3>
          <p className="review-platform__score">
            {alloRating}/5 · {alloCount} avis
          </p>
          {config.allovoisinNote && (
            <p className="review-platform__note">{config.allovoisinNote}</p>
          )}
          <div className="review-platform__acts">
            <a href={config.allovoisin} target="_blank" rel="noopener noreferrer">
              Voir le profil
            </a>
          </div>
        </article>
      )}
    </div>
  )
}
