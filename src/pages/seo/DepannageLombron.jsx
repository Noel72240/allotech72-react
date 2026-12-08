import { Link } from 'react-router-dom'
import PageLayout from '../../components/PageLayout.jsx'
import config from '../../config.js'

const presse = (config.presse || [])[0]

export default function DepannageLombron() {
  return (
    <PageLayout
      title="Dépannage informatique Lombron (72450) | Allotech72"
      description="Noël Liebault est basé à Lombron : dépannage PC et téléphone à domicile, dépôt sur rendez-vous au 7 rue de la Rentière. Diagnostic gratuit."
    >
      <div className="container lombron-page">
        <p className="stag">Siège — Sarthe</p>
        <h1>Dépannage informatique à Lombron</h1>
        <p className="lombron-page__lead">
          {config.prenom} {config.nom} travaille depuis le {config.adresse}, {config.codePostal} {config.ville}.
          L’intervention à domicile reste le mode habituel. Le dépôt du matériel se fait uniquement sur rendez-vous.
        </p>
        <ul className="lombron-page__facts">
          <li>Diagnostic gratuit, devis avant toute réparation.</li>
          <li>Déplacement offert jusqu’à 10 km de Lombron, au-delà dès 15 € selon la distance.</li>
          <li>Pour me joindre : {config.horaires}. Le créneau d’intervention est confirmé au rappel.</li>
        </ul>
        <p>
          Depuis Lombron, les déplacements couvrent Le Mans et les communes proches, dont Champagné.
          Les pages dédiées décrivent ces trajets sans recopier le même texte.
        </p>
        <ul className="lombron-page__links">
          <li><Link to="/depannage-informatique-le-mans">Dépannage au Mans</Link></li>
          <li><Link to="/depannage-informatique-champagne">Dépannage à Champagné</Link></li>
          <li><Link to="/reparateur-telephone-le-mans">Réparation de téléphones</Link></li>
          <li><Link to="/tarifs">Grille tarifaire</Link></li>
          {presse?.url && (
            <li>
              <a href={presse.url} target="_blank" rel="noopener noreferrer">
                Article {presse.label}
              </a>
            </li>
          )}
        </ul>
        <div className="projets-page__acts">
          <Link to="/#contact" className="bm bp">Décrire ma panne</Link>
          <Link to="/prendre-rdv" className="bm bo">Prendre rendez-vous</Link>
        </div>
      </div>
    </PageLayout>
  )
}
