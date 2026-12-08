import { Link } from 'react-router-dom'
import config from '../config.js'

const POINTS = [
  'Un seul interlocuteur : Noël.',
  'Aucun standard téléphonique robotisé.',
  'Un accompagnement humain, adapté à votre situation.',
  'Un suivi avant, pendant et après l’intervention.',
  'Une entreprise locale, basée à Lombron, en Sarthe.',
  'Des tarifs affichés et un devis clair avant toute réparation.',
]

export default function DirectLine() {
  return (
    <section className="direct-line" aria-labelledby="direct-line-title">
      <div className="container">
        <p className="stag">Entreprise individuelle</p>
        <h2 id="direct-line-title">
          Chez ALLOTECH72, vous parlez directement à votre technicien.
        </h2>
        <p className="direct-line__lead">
          {config.prenom} {config.nom} travaille seul, depuis {config.ville}.
          Vous n’êtes pas renvoyé vers un autre technicien.
        </p>
        <ul>
          {POINTS.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <div className="direct-line__acts">
          <a href={`tel:${config.telBrut}`} className="bm bp">
            Appeler {config.prenom}
          </a>
          <Link to="/#contact" className="bm bo">
            Décrire ma panne
          </Link>
        </div>
      </div>
    </section>
  )
}
