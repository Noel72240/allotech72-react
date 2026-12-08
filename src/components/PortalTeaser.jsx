import { Link } from 'react-router-dom'
import config from '../config.js'
import { openAdamOrContact } from '../lib/adamOpen.js'

const ADAM_EXAMPLE = 'Mon PC ralentit depuis quelques jours. Je ne sais pas si c’est un virus ou un disque plein.'

/** Adam et espace client — fonctions réellement décrites dans le projet. */
export default function PortalTeaser() {
  const register = config.portalRegister || ''
  const login = config.portalUrl || ''

  return (
    <section id="espace-client" className="sp portal-teaser">
      <div className="container">
        <div className="rev" style={{ textAlign: 'center', marginBottom: 36 }}>
          <div className="stag">Avant l’appel</div>
          <h2>
            Adam et l’<span className="c">espace client</span>
          </h2>
          <div className="div-line" />
          <p className="sub">
            Adam aide à formuler la panne. L’espace client sert ensuite à suivre l’intervention.
          </p>
        </div>

        <div className="outils-teaser__grid">
          <article className="outils-teaser__card rev">
            <h3>Adam</h3>
            <p>
              Exemple : « {ADAM_EXAMPLE} » Adam demande depuis quand, s’il y a des fenêtres pubs,
              un bruit de ventilateur, et si les fichiers sont sauvegardés.
            </p>
            <p className="outils-teaser__hint">
              Assistant Allotech72, sur ce site. Il ne remplace pas le devis.
            </p>
            <button
              type="button"
              className="bm bp"
              onClick={() => openAdamOrContact(ADAM_EXAMPLE)}
            >
              Décrire ça à Adam
            </button>
          </article>

          <article className="outils-teaser__card rev">
            <h3>Espace client</h3>
            <p>
              Compte sur le portail Allotech72 : suivi de vos interventions, et Adam une fois connecté.
            </p>
            <div className="outils-teaser__acts">
              {register && (
                <a href={register} className="bm bp" target="_blank" rel="noopener noreferrer">
                  Créer mon compte
                </a>
              )}
              {login && (
                <a href={login} className="bm bo" target="_blank" rel="noopener noreferrer">
                  Connexion
                </a>
              )}
            </div>
          </article>

          <article className="outils-teaser__card rev">
            <h3>Outils gratuits</h3>
            <p>Logiciels de diagnostic et d’assistance à distance que Noël utilise, à télécharger avant un rendez-vous.</p>
            <Link to="/outils" className="bm bo">Voir les outils</Link>
          </article>
        </div>
      </div>
    </section>
  )
}
