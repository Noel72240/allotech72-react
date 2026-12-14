import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout.jsx'
import config from '../config.js'
import { ASSISTANCE_DOWNLOAD, ASSISTANCE_STEPS } from '../data/assistance.js'
import '../styles/assistance.css'

const TITLE = 'Assistance à distance Windows | Allotech72'
const DESC =
  'Téléchargez Allotech72 Assistance : Noël prend la main sur votre PC Windows après votre accord. Installation simple, identifiant à communiquer, clic sur Accepter.'

export default function Assistance() {
  return (
    <PageLayout title={TITLE} description={DESC}>
      <article className="assist-page">
        <div className="container">
          <p className="assist-front__kicker">Logiciel Windows</p>
          <h1>Allotech72 Assistance</h1>
          <p className="assist-page__lead">
            Le logiciel pour une prise en main à distance par {config.prenom} {config.nom}.
            Vous l’installez, vous donnez votre identifiant, et vous cliquez sur Accepter.
            Sans ce clic, personne ne voit votre écran.
          </p>

          <div className="assist-page__acts">
            <a className="bm bp" href={ASSISTANCE_DOWNLOAD} download>
              Télécharger pour Windows
            </a>
            <a className="bm bo" href={`tel:${config.telBrut}`}>
              Appeler le {config.telephone}
            </a>
          </div>

          <ol className="assist-page__steps">
            {ASSISTANCE_STEPS.map((step) => (
              <li key={step.n}>
                <span>{step.n}</span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="assist-page__note">
            <h2>À savoir avant d’installer</h2>
            <ul>
              <li>Windows 10 ou Windows 11, sur le PC à dépanner.</li>
              <li>Laissez la fenêtre Allotech72 Assistance ouverte pendant l’intervention.</li>
              <li>Si Windows affiche un avertissement, choisissez « Informations complémentaires », puis « Exécuter quand même ». Le fichier vient d’Allotech72.</li>
              <li>Ce logiciel ne permet pas de prendre la main sur un autre ordinateur.</li>
            </ul>
            <p>
              Une panne qui demande d’ouvrir la machine reste une intervention à domicile,
              sur Le Mans, Lombron et la Sarthe.
            </p>
            <Link to="/contact">Décrire le problème</Link>
          </div>
        </div>
      </article>
    </PageLayout>
  )
}
