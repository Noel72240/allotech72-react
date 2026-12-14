import { Link } from 'react-router-dom'
import PageLayout from '../../components/PageLayout.jsx'
import SeoBoost from '../../components/seo/SeoBoost.jsx'
import config, { fullName } from '../../config.js'
import { SEO_PILLAR } from '../../data/seoPages.js'

const tel = `+33${config.telBrut.slice(1)}`
const url = `${config.siteUrl}/depannage-informatique-sarthe`

const schema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Dépannage informatique Sarthe',
  url,
  description:
    'Dépannage informatique à domicile dans toute la Sarthe. PC, Mac, portable, virus, Wi-Fi. Diagnostic gratuit, devis avant réparation.',
  provider: {
    '@type': 'LocalBusiness',
    '@id': `${config.siteUrl}/#business`,
    name: config.brand,
    telephone: tel,
    address: {
      '@type': 'PostalAddress',
      streetAddress: config.adresse,
      addressLocality: config.ville,
      postalCode: config.codePostal,
      addressCountry: 'FR',
    },
  },
  areaServed: { '@type': 'AdministrativeArea', name: 'Sarthe' },
  serviceType: 'Dépannage informatique à domicile',
  offers: {
    '@type': 'AggregateOffer',
    priceCurrency: 'EUR',
    lowPrice: '0',
    highPrice: '100',
    offerCount: 5,
    url: `${config.siteUrl}/tarifs`,
  },
}

const points = [
  {
    ico: '🖥️',
    titre: 'PC & Mac en panne',
    desc: 'Ordinateur qui ne démarre plus, écran noir, lenteur — diagnostic et réparation à domicile.',
    to: '/reparation-ordinateur-le-mans',
  },
  {
    ico: '💻',
    titre: 'PC portable',
    desc: 'Écran, clavier, batterie, charge, surchauffe — toutes marques, particuliers et TPE.',
    to: '/depannage-pc-portable-sarthe',
  },
  {
    ico: '🛡️',
    titre: 'Virus & sécurité',
    desc: 'Pop-ups, malware, ransomware — nettoyage puis sécurisation du poste.',
    to: '/virus-malwares-depannage-le-mans',
  },
  {
    ico: '📶',
    titre: 'Réseau & internet',
    desc: 'Wi-Fi instable, box mal configurée, imprimante réseau — remise en service.',
    to: '/wifi-reseau-internet-le-mans',
  },
]

export default function DepannageInformatiqueSarthe() {
  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div style={{ paddingBottom: 80 }}>
        <div style={{ textAlign: 'center', padding: '40px 0 52px' }}>
          <nav style={{ fontSize: '.78rem', color: 'var(--dim)', marginBottom: 20 }}>
            <Link to="/" style={{ color: 'var(--c)', textDecoration: 'none' }}>Accueil</Link>
            <span style={{ margin: '0 8px' }}>›</span>
            <Link to={SEO_PILLAR.to} style={{ color: 'var(--c)', textDecoration: 'none' }}>{SEO_PILLAR.label}</Link>
            <span style={{ margin: '0 8px' }}>›</span>
            <span>Dépannage informatique Sarthe</span>
          </nav>
          <div className="stag">Sarthe (72) — 352 communes · à domicile</div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, color:'#152033', lineHeight: 1.1, marginBottom: 20 }}>
            Dépannage <span style={{ color: 'var(--c)' }}>informatique</span><br />en Sarthe
          </h1>
          <p style={{ color: 'var(--dim)', fontSize: '1rem', maxWidth: 640, margin: '0 auto 28px', lineHeight: 1.8 }}>
            {fullName()} intervient à votre domicile dans <strong style={{ color: 'var(--tx)' }}>tout le département</strong>,
            pas seulement au Mans. Diagnostic gratuit, devis avant réparation, souvent sous 24–48h.
            Basé à Lombron — {config.telephone}.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/#contact" className="bm bp">Décrire ma panne</Link>
            <a href={`tel:${config.telBrut}`} className="bm bo">{config.telephone}</a>
            <Link to="/prendre-rdv" className="bm bo">Prendre RDV →</Link>
            <Link to="/tarifs" className="bm bo">Voir les tarifs →</Link>
          </div>
        </div>

        <div style={{ marginBottom: 56 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 18 }}>
            {points.map((item) => (
              <Link key={item.to} to={item.to} className="svc-card rev" style={{ textDecoration: 'none', display: 'block' }}>
                <div style={{ fontSize: '2rem', marginBottom: 12 }}>{item.ico}</div>
                <h2 style={{ fontSize: '1.05rem', marginBottom: 8 }}>{item.titre}</h2>
                <p style={{ color: 'var(--dim)', fontSize: '.88rem', lineHeight: 1.7 }}>{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>

        <section style={{ marginBottom: 56 }}>
          <div className="stag">Pourquoi un local</div>
          <h2>Un informaticien sartois, pas un dépôt au Mans</h2>
          <div className="div-line" style={{ marginLeft: 0 }} />
          <p style={{ color: 'var(--dim)', fontSize: '.95rem', lineHeight: 1.8, maxWidth: 720 }}>
            Pour un dépannage informatique en Sarthe, beaucoup de monde cherche encore « un magasin ».
            Résultat : file d’attente, machine laissée plusieurs jours, devis flou.
            {config.brand} vient chez vous : on voit la box, l’imprimante, les sauvegardes, l’usage réel.
            Vous validez le prix <strong style={{ color: 'var(--tx)' }}>avant</strong> que quoi que ce soit soit ouvert.
          </p>
        </section>

        <section style={{ marginBottom: 56 }}>
          <div className="stag">Zone</div>
          <h2>Le Mans, Lombron et le reste de la Sarthe</h2>
          <div className="div-line" style={{ marginLeft: 0 }} />
          <p style={{ color: 'var(--dim)', fontSize: '.95rem', lineHeight: 1.8, maxWidth: 720 }}>
            L’entreprise est à {config.ville} ({config.codePostal}) et se déplace dans les {config.communes?.length || 352} communes du département.
            Le déplacement est offert jusqu’à 10 km, puis dès 15 €. La liste est sur l’accueil.
          </p>
          <p style={{ marginTop: 16 }}>
            <Link to="/#zone" style={{ color: 'var(--c)' }}>Voir les communes</Link>
            {' · '}
            <Link to="/depannage-informatique-le-mans" style={{ color: 'var(--c)' }}>Dépannage au Mans</Link>
            {' · '}
            <Link to="/tarifs" style={{ color: 'var(--c)' }}>Tarifs</Link>
          </p>
        </section>

        <div style={{ textAlign: 'center', background: 'linear-gradient(135deg,rgba(0, 180, 224,0.08),rgba(20, 201, 138,0.05))', border: '1px solid rgba(0, 180, 224,0.2)', borderRadius: 24, padding: '36px 24px', marginBottom: 8 }}>
          <h2 style={{ marginBottom: 12 }}>Besoin d&apos;un dépannage en <span className="c">Sarthe</span> ?</h2>
          <p style={{ color: 'var(--dim)', marginBottom: 20 }}>Diagnostic gratuit · devis avant réparation · {config.delai}</p>
          <Link to="/#contact" className="bm bp">Décrire ma panne</Link>
        </div>
        <SeoBoost pageKey="depannage-sarthe" />
      </div>
    </PageLayout>
  )
}
