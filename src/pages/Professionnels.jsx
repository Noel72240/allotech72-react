import { useForm, ValidationError } from '@formspree/react'
import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout.jsx'
import config from '../config.js'

const OFFERED = [
  ['Dépannage informatique', 'Panne, lenteur, virus ou matériel, sur un poste ou quelques machines, après devis.'],
  ['Maintenance ponctuelle', 'Entretien d’un parc existant, intervention par intervention. Pas de contrat récurrent pour le moment.'],
  ['Réseau', 'Installation et configuration d’un réseau, Wi-Fi ou box, selon le besoin décrit.'],
  ['Assistance', 'Aide à l’usage, aux comptes et aux outils déjà en place.'],
  ['Accompagnement numérique', 'Prise en main pour une équipe, un artisan ou une association, à votre rythme.'],
  ['Sécurité informatique', 'Vérification et conseils sur la protection des postes. Sans promesse de supervision continue.'],
  ['Sites internet', 'Création d’un site vitrine pour être trouvé localement.'],
  ['Logiciel sur mesure', 'Outil adapté à votre activité, chiffré après description du besoin.'],
]

const LATER = [
  'Supervision continue des ordinateurs',
  'Contrats de maintenance récurrents',
  'AT72 Sérénité',
]

export default function Professionnels() {
  const [state, handleSubmit] = useForm(config.formspreeId)

  return (
    <PageLayout
      title="Informatique pour entreprises, artisans et collectivités | Allotech72"
      description="Noël Liebault accompagne entreprises, artisans, commerçants, associations et collectivités en Sarthe : dépannage, réseau, site et logiciel. Devis après description du besoin."
    >
      <div className="container pro-page">
        <header>
          <div className="stag">Professionnels</div>
          <h1>Un informaticien, <span className="c">pas un standard</span></h1>
          <p>
            Entreprises, artisans, commerçants, associations, collectivités et mairies : vous échangez directement avec Noël, à Lombron. Le devis est établi après la description du besoin. Aucune intervention n’est promise tant que le rendez-vous n’est pas confirmé.
          </p>
        </header>

        <section>
          <h2>Prestations proposées aujourd’hui</h2>
          <div className="pro-page__grid">
            {OFFERED.map(([title, text]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2>En préparation</h2>
          <ul>
            {LATER.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p>Ces offres ne sont pas commercialisées. Pas de tarif, de contrat ni d’abonnement. Le détail est sur la page <Link to="/projets">projets</Link>.</p>
        </section>

        <section className="pro-page__form">
          <h2>Demander un devis</h2>
          {state.succeeded ? (
            <p>Message envoyé. Noël vous répond pour préciser le besoin et, si besoin, confirmer un rendez-vous.</p>
          ) : (
            <form onSubmit={handleSubmit}>
              <input type="hidden" name="_subject" value={`Devis professionnel – ${config.brand}`} />
              <label>Entreprise ou structure *<input name="entreprise" required /></label>
              <label>Nom du contact *<input name="nom" required /></label>
              <label>Email *<input type="email" name="email" required /></label>
              <label>Téléphone *<input type="tel" name="telephone" required /></label>
              <label>Commune *<input name="commune" required /></label>
              <label>Nombre approximatif d’équipements<input name="equipements" /></label>
              <label>
                Prestation recherchée
                <select name="prestation" defaultValue="Dépannage informatique">
                  {OFFERED.map(([title]) => <option key={title}>{title}</option>)}
                  <option>Autre besoin</option>
                </select>
              </label>
              <label>Description du besoin *<textarea name="message" required /></label>
              <ValidationError errors={state.errors} />
              <button className="bm bp" type="submit" disabled={state.submitting}>Envoyer la demande</button>
            </form>
          )}
        </section>
      </div>
    </PageLayout>
  )
}
