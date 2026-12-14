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

          <aside className="assist-page__trust">
            <h2>Chrome et Windows peuvent afficher un avertissement</h2>
            <p>
              C’est normal. Le logiciel est récent : Google et Microsoft ne le connaissent pas encore,
              donc ils le signalent. Allotech72 Assistance est bien le logiciel d’assistance
              de {config.prenom} {config.nom}, à Lombron. Voici exactement ce qui s’affiche, et où cliquer.
            </p>
            <ol className="assist-warn">
              <li>
                <img
                  src="/assistance/chrome-bloque.png"
                  alt="Chrome affiche Téléchargement suspect bloqué pour Allotech72-Assistance-Setup.exe"
                  width="319"
                  height="83"
                />
                <div>
                  <span>1</span>
                  <strong>Chrome bloque le téléchargement</strong>
                  <p>En bas de Chrome, cliquez sur « Téléchargement suspect bloqué ».</p>
                </div>
              </li>
              <li>
                <img
                  src="/assistance/chrome-telecharger.png"
                  alt="Fenêtre Chrome : cliquez sur Télécharger le fichier suspect"
                  width="446"
                  height="182"
                />
                <div>
                  <span>2</span>
                  <strong>Téléchargez le fichier quand même</strong>
                  <p>Cliquez sur <b>Télécharger le fichier suspect</b>. Ne cliquez pas sur Supprimer.</p>
                </div>
              </li>
              <li>
                <img
                  src="/assistance/windows-executer.png"
                  alt="Windows a protégé votre ordinateur : cliquez sur Exécuter quand même"
                  width="522"
                  height="503"
                />
                <div>
                  <span>3</span>
                  <strong>Autorisez Windows</strong>
                  <p>Cliquez sur <b>Exécuter quand même</b>. Ne cliquez pas sur Ne pas exécuter.</p>
                </div>
              </li>
            </ol>
            <p>
              Ensuite, la prise en main ne démarre que si vous cliquez sur <strong>Accepter</strong>.
            </p>
          </aside>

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
              <li>Les mises à jour suivantes se font au démarrage, sans réinstaller. Windows peut demander une autorisation.</li>
              <li>Ce logiciel sert uniquement à laisser Allotech72 intervenir sur ce PC, après votre accord.</li>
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
