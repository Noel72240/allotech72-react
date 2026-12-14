import { Link } from 'react-router-dom'
import { ASSISTANCE_DOWNLOAD } from '../data/assistance.js'
import '../styles/assistance.css'

export default function AssistanceFront() {
  return (
    <section className="assist-front" aria-labelledby="assist-front-title">
      <div className="container">
        <div className="assist-front__card">
          <div className="assist-front__copy">
            <p className="assist-front__kicker">Nouveau · logiciel Windows</p>
            <h2 id="assist-front-title">Assistance à distance Allotech72</h2>
            <p className="assist-front__lead">
              Noël prend la main sur votre ordinateur, uniquement après votre clic sur Accepter.
              Pas de limite de temps, et la connexion reste chez Allotech72.
            </p>
            <ol className="assist-front__steps">
              <li>Téléchargez et installez le logiciel</li>
              <li>Donnez l’identifiant affiché à l’écran</li>
              <li>Cliquez sur Accepter quand la demande arrive</li>
            </ol>
            <div className="assist-front__acts">
              <a className="bm bp" href={ASSISTANCE_DOWNLOAD} download>
                Télécharger pour Windows
              </a>
              <Link className="bm bo" to="/assistance">
                Voir le mode d’emploi
              </Link>
            </div>
          </div>

          <div className="assist-front__app" aria-hidden="true">
            <div className="assist-front__app-bar">Allotech72</div>
            <div className="assist-front__app-mark" />
            <p className="assist-front__app-title">Assistance à distance</p>
            <p className="assist-front__app-sub">Communiquez cet identifiant à Allotech72.</p>
            <div className="assist-front__id">
              <span>Identifiant</span>
              <strong>482 193 706</strong>
            </div>
            <p className="assist-front__status"><i /> En attente du technicien</p>
          </div>
        </div>
      </div>
    </section>
  )
}
