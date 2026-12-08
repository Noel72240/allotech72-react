import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout.jsx'
import config from '../config.js'

const UPCOMING = [
  {
    name: 'AT72-Agent',
    text: 'Supervision et surveillance informatique. Le périmètre, le fonctionnement et le tarif ne sont pas arrêtés.',
  },
  {
    name: 'AT72-Rescue',
    text: 'Outils de diagnostic. Ce n’est pas le diagnostic gratuit déjà proposé à domicile, et ce n’est pas la page Outils.',
  },
  {
    name: 'AT72 Sérénité',
    text: 'Futur abonnement de maintenance. Il n’est pas en vente. L’entretien ponctuel déjà affiché sur la grille reste la seule formule de maintenance.',
  },
]

const CURRENT = [
  {
    to: '/creation-site-internet-sarthe',
    name: 'Sites internet',
    text: 'Déjà proposé : site vitrine pour une activité en Sarthe, sur devis.',
  },
  {
    to: '/creation-logiciel-sur-mesure-sarthe',
    name: 'Logiciel personnalisé',
    text: 'Déjà proposé : outil ou petit logiciel sur mesure, sur devis. Pas de tarif fixe.',
  },
  {
    to: '/maintenance-informatique-sarthe',
    name: 'Maintenance ponctuelle',
    text: 'Déjà proposé : entretien d’un poste, selon la grille. Ce n’est pas un abonnement.',
  },
]

export default function Projets() {
  return (
    <PageLayout
      title="Projets en préparation | Allotech72"
      description="AT72-Agent, AT72-Rescue et AT72 Sérénité sont en préparation. Ils ne sont pas encore proposés à la vente."
    >
      <div className="container projets-page">
        <p className="stag">Pas encore en vente</p>
        <h1>Projets en préparation</h1>
        <p className="projets-page__lead">
          {config.prenom} prépare ces pistes seul, depuis {config.ville}.
          Aucune de ces trois offres n’est commercialisée : pas de souscription, pas de tarif, pas de mise en service.
        </p>

        <div className="projets-grid">
          {UPCOMING.map((item) => (
            <article key={item.name} className="projet-card projet-card--wait">
              <p className="projet-card__status">En préparation</p>
              <h2>{item.name}</h2>
              <p>{item.text}</p>
            </article>
          ))}
        </div>

        <h2 className="projets-page__h">Déjà proposé, sur devis</h2>
        <p className="projets-page__lead">
          Pour une entreprise, une association ou une collectivité, j’interviens avec les prestations déjà en ligne.
          Il n’existe pas de contrat packagé ni de tarif spécifique.
        </p>
        <div className="projets-grid">
          {CURRENT.map((item) => (
            <article key={item.to} className="projet-card">
              <p className="projet-card__status projet-card__status--live">Disponible</p>
              <h2>{item.name}</h2>
              <p>{item.text}</p>
              <Link to={item.to}>Voir la page</Link>
            </article>
          ))}
        </div>

        <div className="projets-page__acts">
          <Link to="/#contact" className="bm bp">Décrire un besoin</Link>
          <a href={`tel:${config.telBrut}`} className="bm bo">Appeler {config.prenom}</a>
        </div>
      </div>
    </PageLayout>
  )
}
