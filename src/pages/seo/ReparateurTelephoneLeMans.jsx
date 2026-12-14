import { Link } from 'react-router-dom'
import PageLayout from '../../components/PageLayout.jsx'
import PartQualities from '../../components/PartQualities.jsx'
import SeoBoost from '../../components/seo/SeoBoost.jsx'
import config from '../../config.js'
import { usePublishedTariffs } from '../../lib/tariffs.js'

const schema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Réparateur téléphone Le Mans',
  description: 'Réparation smartphone et tablette à domicile sur Le Mans et Sarthe. Écran cassé, batterie, logiciel bloqué. iPhone et Android.',
  provider: { '@type':'LocalBusiness', name:config.brand, telephone:'+33'+config.telBrut.slice(1) },
  areaServed: { '@type':'City', name:'Le Mans' },
  serviceType: 'Réparation téléphone',
}

function labor(rows, id) {
  return rows.find((row) => row.id === id)?.price || 'Sur devis'
}

export default function ReparateurTelephoneLeMans() {
  const rows = usePublishedTariffs()
  const reparations = [
    { ico:'📱', titre:'Remplacement d’écran', desc:`Main-d’œuvre ${labor(rows, 'ecran-telephone')} selon la marque et le modèle. La pièce est en plus, et seulement si le devis la prévoit.` },
    { ico:'🔋', titre:'Remplacement de batterie', desc:`Main-d’œuvre ${labor(rows, 'batterie-telephone')}, selon marque et modèle. La pièce est annoncée dans le devis.` },
    { ico:'🪟', titre:'Vitre arrière', desc:`Main-d’œuvre ${labor(rows, 'vitre-arriere')}, selon marque et modèle. Je ne promets pas une pièce d’origine si elle n’est pas disponible.` },
    { ico:'🔌', titre:'Connecteur de charge', desc:`Main-d’œuvre ${labor(rows, 'connecteur-charge')}, selon marque et modèle. Le type de pièce est précisé dans le devis, quand il est connu.` },
    { ico:'🔍', titre:'Diagnostic et autres pannes', desc:'Le diagnostic est gratuit. Caméra, contact avec l’eau ou panne non listée : devis personnalisé, sans tarif inventé.' },
  ]
  return (
    <PageLayout
      title="Réparateur Téléphone Le Mans — iPhone & Android à domicile | Allotech72"
      description="Réparateur téléphone à domicile sur Le Mans et Sarthe. Écran cassé, batterie, dégât des eaux, iPhone et Android. Intervention rapide — 06 13 89 39 67."
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div style={{ paddingBottom:80 }}>

        <div style={{ textAlign:'center', padding:'40px 0 52px' }}>
          <nav style={{ fontSize:'.78rem', color:'var(--dim)', marginBottom:20 }}>
            <Link to="/" style={{ color:'var(--c)', textDecoration:'none' }}>Accueil</Link>
            <span style={{ margin:'0 8px' }}>›</span>
            <Link to="/depannage-informatique-le-mans" style={{ color:'var(--c)', textDecoration:'none' }}>Dépannage informatique</Link>
            <span style={{ margin:'0 8px' }}>›</span>
            <span>Réparateur téléphone Le Mans</span>
          </nav>
          <div className="stag">iPhone & Android — Le Mans & Sarthe</div>
          <h1 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'clamp(1.8rem,4vw,3rem)', fontWeight:900, color:'#152033', lineHeight:1.1, marginBottom:20 }}>
            Réparateur <span style={{ color:'var(--g)' }}>Téléphone</span><br />Le Mans & Sarthe
          </h1>
          <p style={{ color:'var(--dim)', fontSize:'1rem', maxWidth:580, margin:'0 auto 32px', lineHeight:1.8 }}>
            Téléphone qui ne charge plus, écran cassé ou batterie qui lâche : <strong style={{ color:'var(--tx)' }}>{config.brand}</strong> intervient à domicile au Mans et en Sarthe, depuis {config.ville}. Devis avant la pièce.
          </p>
          <div style={{ display:'flex', gap:14, justifyContent:'center', flexWrap:'wrap' }}>
            <a href={`tel:${config.telBrut}`} className="bm bp">📞 {config.telephone}</a>
            <Link to="/#contact" className="bm bp">Décrire ma panne</Link>
          </div>
          <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap', marginTop:28 }}>
            {['iPhone et Android','À domicile en Sarthe','Devis avant pièce',`Écran ${labor(rows, 'ecran-telephone')}`].map((b,i) => (
              <span key={i} style={{ background:'rgba(20, 201, 138,0.07)', border:'1px solid rgba(20, 201, 138,0.2)', color:'var(--tx)', padding:'6px 14px', borderRadius:100, fontSize:'.78rem', fontWeight:600 }}>{b}</span>
            ))}
          </div>
        </div>

        <div style={{ marginBottom:64 }}>
          <div style={{ textAlign:'center', marginBottom:40 }}>
            <div className="stag">Réparations téléphone</div>
            <h2>Réparations <span className="g">smartphone</span> à domicile</h2>
            <div className="div-line" />
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:18 }}>
            {reparations.map((item,i) => (
              <div key={i} className="svc-card rev">
                <div style={{ fontSize:'2rem', marginBottom:14 }}>{item.ico}</div>
                <h3>{item.titre}</h3>
                <p style={{ color:'var(--dim)', fontSize:'.88rem', lineHeight:1.7 }}>{item.desc}</p>
              </div>
            ))}
          </div>
          <p style={{ color:'var(--dim)', fontSize:'.9rem', lineHeight:1.7, maxWidth:720, margin:'22px auto 0', textAlign:'center' }}>
            Pièce d’origine, Service Pack ou compatible : je ne le promets pas d’avance. Le devis indique le type de pièce réellement disponible pour votre modèle. Si une pièce d’origine n’est pas en stock, je le dis avant de lancer la réparation.
          </p>
          <PartQualities />
        </div>

        <div style={{ marginBottom:64 }}>
          <div style={{ textAlign:'center', marginBottom:36 }}>
            <div className="stag">Avis publiés sur le site</div>
            <h2>Retours <span className="g">clients</span></h2>
            <div className="div-line" />
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:16 }}>
            {config.avis.slice(0,3).map((a,i) => (
              <div key={i} className="avis-card">
                <div className="avis-head">
                  <div className="avis-av">{a.initiales}</div>
                  <div><h4>{a.nom}</h4><div className="avis-type">{a.type}</div></div>
                </div>
                <p className="avis-txt">"{a.texte}"</p>
              </div>
            ))}
          </div>
        </div>

        <div style={{ textAlign:'center', background:'linear-gradient(135deg,rgba(20, 201, 138,0.07),rgba(0, 180, 224,0.04))', border:'1px solid rgba(20, 201, 138,0.2)', borderRadius:24, padding:'40px 28px' }}>
          <h2 style={{ marginBottom:14 }}>Votre téléphone cassé à <span className="g">Le Mans</span> ?</h2>
          <p style={{ color:'var(--dim)', marginBottom:28 }}>Réparation à domicile — toutes marques — tarif transparent</p>
          <div style={{ display:'flex', gap:14, justifyContent:'center', flexWrap:'wrap' }}>
            <a href={`tel:${config.telBrut}`} className="bm bp">📞 {config.telephone}</a>
            <Link to="/#contact" className="bm bo">Décrire ma panne</Link>
          </div>
        </div>

        <SeoBoost pageKey="telephone" />
      </div>
    </PageLayout>
  )
}
