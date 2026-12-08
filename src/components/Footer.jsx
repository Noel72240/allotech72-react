import { Link } from 'react-router-dom'
import { useCookies } from '../hooks/useCookies.jsx'
import config, { fullName } from '../config.js'
import { SEO_FOOTER_SECONDARY, SEO_PILLAR } from '../data/seoPages.js'
import { useShopVisible } from '../hooks/useShopCatalog.jsx'

const openModal = (id) => {
  document.getElementById(id)?.classList.add('open')
  document.body.style.overflow = 'hidden'
}

export default function Footer() {
  const { reset } = useCookies()
  const year = new Date().getFullYear()
  const { shopVisible } = useShopVisible()

  return (
    <footer>
      <div className="container">
        <div className="fg2">
          <div className="fb">
            <a href="#hero" className="footer-logo-link">
              <img src="/logo-allotech72.png" alt="Allotech72" className="footer-logo-img" />
            </a>
            <p>
              Dépannage informatique à domicile sur Le Mans et le secteur Sarthe. Réparation PC,
              téléphone, tablette, création de sites internet et applications mobiles.
            </p>
            <div className="fb-contact">
              <a href={`tel:${config.telBrut}`} className="fb-chip fb-chip--tel">
                📞 {config.telephone}
              </a>
              {config.portalRegister && (
                <a
                  href={config.portalRegister}
                  className="fb-chip fb-chip--portal"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Espace client
                </a>
              )}
              {config.facebook && (
                <a href={config.facebook} target="_blank" rel="noopener" className="fb-chip">
                  Facebook
                </a>
              )}
            </div>
            <p className="sr">SIRET : {config.siret} – {config.statut} – {fullName()}</p>
            <p className="sr">TVA non applicable, art. 293B du CGI</p>
          </div>

          <div className="fcol">
            <h3>Guides locaux</h3>
            <ul>
              {shopVisible && (
                <li><Link to="/boutique">Boutique (neuf &amp; occasion)</Link></li>
              )}
              <li><a href="/qreateur/">Qréateur Pro — logiciel QR</a></li>
              <li><Link to="/location">Location de matériel</Link></li>
              <li><Link to="/depannage-informatique-lombron">Dépannage Lombron</Link></li>
              <li><Link to="/depannage-informatique-le-mans">Dépannage Le Mans</Link></li>
              <li><Link to="/depannage-informatique-sarthe">Dépannage Sarthe</Link></li>
              <li><Link to="/informaticien-domicile-sarthe">Informaticien à domicile</Link></li>
              <li><Link to="/reparation-ordinateur-le-mans">Réparation PC Le Mans</Link></li>
              <li><Link to="/reparateur-telephone-le-mans">Réparateur téléphone</Link></li>
              <li><Link to="/creation-site-internet-sarthe">Création site Sarthe</Link></li>
              {SEO_FOOTER_SECONDARY.map((l) => (
                <li key={l.to}><Link to={l.to}>{l.label}</Link></li>
              ))}
              <li><Link to="/depannage-informatique-allonnes">Dépannage Allonnes</Link></li>
              <li><Link to="/depannage-informatique-coulaines">Dépannage Coulaines</Link></li>
              <li><Link to="/presse">Presse (Ouest-France)</Link></li>
              <li>
                <Link to={SEO_PILLAR.to} className="fcol-link--accent">
                  {SEO_PILLAR.label} →
                </Link>
              </li>
            </ul>
          </div>

          <div className="fcol">
            <h3>Navigation</h3>
            <ul>
              <li><Link to="/references">Références web</Link></li>
              <li><a href="#services">Mes services</a></li>
              <li><a href="#qui">Qui suis-je ?</a></li>
              <li><a href="#zone">Zone</a></li>
              <li><Link to="/avis">Avis clients</Link></li>
              <li><Link to="/avis/laisser">Laisser un avis</Link></li>
              <li><Link to="/galerie">Galerie</Link></li>
              <li><Link to="/outils">Outils gratuits</Link></li>
              <li><Link to="/tarifs">Tarifs</Link></li>
              <li><Link to="/professionnels">Professionnels</Link></li>
              <li><Link to="/projets">Projets en préparation</Link></li>
              <li><Link to="/prendre-rdv">Prendre RDV</Link></li>
              <li><Link to="/partenaires">Partenaires</Link></li>
              <li><Link to="/presse">Presse</Link></li>
              <li><Link to="/actu">Actualités</Link></li>
              <li><a href="#contact">Contact</a></li>
              {config.portalRegister && (
                <li>
                  <a
                    href={config.portalRegister}
                    className="fcol-link--accent"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                  Espace client + Adam →
                </a>
                </li>
              )}
            </ul>
          </div>

          <div className="fcol">
            <h3>Légal &amp; Confidentialité</h3>
            <ul>
              <li><a href="#" onClick={e => { e.preventDefault(); openModal('m-legal') }}>Mentions légales</a></li>
              <li><a href="#" onClick={e => { e.preventDefault(); openModal('m-conf') }}>Politique de confidentialité</a></li>
              <li><Link to="/confidentialite-at72-ultimate">Confidentialité AT72 ULTIMATE</Link></li>
              <li><a href="#" onClick={e => { e.preventDefault(); openModal('m-cgv') }}>CGV boutique</a></li>
              <li><a href="#" onClick={e => { e.preventDefault(); reset() }}>🍪 Gestion des cookies</a></li>
              <li><a href={`tel:${config.telBrut}`}>{config.telephone}</a></li>
              {config.facebook && <li><a href={config.facebook} target="_blank" rel="noopener">Facebook</a></li>}
            </ul>
          </div>
        </div>

        <div className="fbot">
          <p>© {year} {config.brand} – {fullName()} – Tous droits réservés</p>
          <div className="ll">
            <a href="#" onClick={e => { e.preventDefault(); openModal('m-legal') }}>Mentions légales</a>
            <a href="#" onClick={e => { e.preventDefault(); openModal('m-conf') }}>Confidentialité</a>
            <a href="#" onClick={e => { e.preventDefault(); openModal('m-cgv') }}>CGV</a>
            <a href="#" onClick={e => { e.preventDefault(); reset() }}>Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
