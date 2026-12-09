import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import config, { fullName } from '../config.js'
import { useShopVisible } from '../hooks/shopState.js'
import { openAdamOrContact } from '../lib/adamOpen.js'

const ADAM_EXAMPLE = 'Mon PC ralentit depuis quelques jours. Je ne sais pas si c’est un virus ou un disque plein.'

const SERVICE_JUMPS = [
  { to: '/reparation-ordinateur-le-mans', label: 'PC lent ou en panne' },
  { to: '/reparateur-telephone-le-mans', label: 'Téléphone qui ne charge plus' },
  { to: '/virus-malwares-depannage-le-mans', label: 'Virus et fenêtres pubs' },
  { to: '/wifi-reseau-internet-le-mans', label: 'Wi-Fi qui coupe' },
  { to: '/recuperation-donnees-sarthe', label: 'Fichiers perdus' },
  { to: '/creation-site-internet-sarthe', label: 'Site pour mon activité' },
]

function HeroShowcase() {
  const chips = [
    {
      to: '/wifi-reseau-internet-le-mans',
      label: 'Wi-Fi',
      cls: 'wifi',
      ico: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M5 12.5a9 9 0 0 1 14 0" />
          <path d="M8.5 15.5a5 5 0 0 1 7 0" />
          <circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      to: '/virus-malwares-depannage-le-mans',
      label: 'Sécurité',
      cls: 'shield',
      ico: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      ),
    },
    {
      to: '/reparation-ordinateur-le-mans',
      label: 'PC & Mac',
      cls: 'pc',
      ico: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M8 20h8M12 16v4" />
        </svg>
      ),
    },
    {
      to: '/reparateur-telephone-le-mans',
      label: 'Mobile',
      cls: 'phone',
      ico: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="7" y="2" width="10" height="20" rx="2" />
          <path d="M11 18h2" />
        </svg>
      ),
    },
    {
      to: '/creation-site-internet-sarthe',
      label: 'Web',
      cls: 'web',
      ico: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
        </svg>
      ),
    },
  ]

  return (
    <div className="hero-stage">
      <div className="hero-stage__aura" aria-hidden="true" />
      <div className="hero-stage__ring" aria-hidden="true" />

      {chips.map((c) => (
        <Link
          key={c.to}
          to={c.to}
          className={`hero-stage__chip hero-stage__chip--${c.cls}`}
          aria-label={c.label}
        >
          <span className="hero-stage__chip-ico">{c.ico}</span>
          <span className="hero-stage__chip-lbl">{c.label}</span>
        </Link>
      ))}

      <div className="hero-stage__devices" aria-hidden="true">
        <div className="hero-stage__laptop">
          <div className="hero-stage__lid">
            <span className="hero-stage__cam" />
            <span className="hero-stage__mic" />
            <div className="hero-stage__screen">
              <div className="hero-stage__gloss" />
              <div className="hero-stage__scan" />
              <div className="hero-stage__menubar">
                <span /><span /><span />
                <em>atelier.at72</em>
                <b className="hero-stage__wifi-ico" />
              </div>
              <div className="hero-stage__workspace">
                <aside className="hero-stage__sidebar">
                  <i className="is-on" />
                  <i />
                  <i />
                  <i />
                </aside>
                <div className="hero-stage__ui">
                  <div className="hero-stage__ui-head">
                    <span className="hero-stage__brand">Allotech72</span>
                    <span className="hero-stage__badge-live">Live</span>
                  </div>
                  <div className="hero-stage__chart">
                    <svg viewBox="0 0 120 28" preserveAspectRatio="none">
                      <path d="M0 22 C12 18 18 8 30 12 S48 26 60 16 S84 2 96 10 S112 20 120 14" fill="none" stroke="url(#heroChartGrad)" strokeWidth="2" />
                      <defs>
                        <linearGradient id="heroChartGrad" x1="0" y1="0" x2="120" y2="0" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#00CFFF" />
                          <stop offset="1" stopColor="#2BFF9A" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                  <div className="hero-stage__cards">
                    <span className="hero-stage__mini"><b>PC</b><em>OK</em><i style={{ width: '78%' }} /></span>
                    <span className="hero-stage__mini"><b>Net</b><em>Bon</em><i style={{ width: '64%' }} /></span>
                    <span className="hero-stage__mini"><b>Sec</b><em>Safe</em><i style={{ width: '90%' }} /></span>
                  </div>
                  <div className="hero-stage__actions">
                    <span className="hero-stage__pill">Diagnostic gratuit</span>
                    <span className="hero-stage__ghost">Devis</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="hero-stage__hinge" />
          <div className="hero-stage__deck">
            <div className="hero-stage__speakers" />
            <div className="hero-stage__keys">
              <span className="hero-stage__space" />
            </div>
            <div className="hero-stage__track" />
            <div className="hero-stage__ports">
              <i /><i /><i />
            </div>
          </div>
        </div>

        <div className="hero-stage__phone">
          <span className="hero-stage__btn hero-stage__btn--vol" />
          <span className="hero-stage__btn hero-stage__btn--pwr" />
          <div className="hero-stage__phone-screen">
            <div className="hero-stage__gloss hero-stage__gloss--phone" />
            <div className="hero-stage__notch" />
            <div className="hero-stage__status">
              <em>9:41</em>
              <span className="hero-stage__status-right">
                <i className="hero-stage__sig" />
                <i className="hero-stage__bat" />
              </span>
            </div>
            <div className="hero-stage__app">
              <div className="hero-stage__avatar">AT</div>
              <strong>À domicile</strong>
              <small>Intervention Sarthe</small>
              <div className="hero-stage__rating">★★★★★</div>
              <div className="hero-stage__app-row">
                <span /><span /><span />
              </div>
              <span className="hero-stage__phone-cta">Appeler</span>
            </div>
            <div className="hero-stage__home" />
          </div>
        </div>
      </div>

      <div className="hero-stage__promises">
        <span>Sarthe · {config.ville}</span>
        <span>Diagnostic gratuit</span>
        <span>{config.delai}</span>
      </div>
    </div>
  )
}

function useNarrowLayout() {
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 950px)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 950px)')
    const onChange = () => setNarrow(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return narrow
}

export default function Hero() {
  const { shopVisible } = useShopVisible()
  const narrow = useNarrowLayout()
  const communeCount = (config.communes || []).filter((c) => c && !String(c).startsWith('…')).length
  const proofs = [
    ...(config.proofs || []).filter((p) => !/5\s*★|5\/5/i.test(p.label)),
    ...(config.sap?.enabled && config.sap.label ? [{ label: config.sap.label }] : []),
  ]

  return (
    <section id="hero">
      <div className="container">
        <div className="hg">
          <div className="hl">
            <div className="hbadge">
              <div className="bdot" />
              À domicile · {config.ville} · Sarthe
            </div>

            <h1 className="hero-h1" aria-hidden="true">
              Réparation PC, Mac<br />
              et téléphone<br />
              <span className="gt">Le Mans &amp; Sarthe</span>
            </h1>

            <p className="hlead">
              Un PC qui ralentit, un téléphone qui ne charge plus, un virus ou un Wi-Fi qui coupe :
              {' '}{fullName()} répare ça à domicile.
            </p>
            <p className="hero-direct">
              Chez ALLOTECH72, vous parlez directement à votre technicien.
            </p>

            <div className="hacts">
              <Link to="/#contact" className="bm bp">
                Décrire ma panne
              </Link>
              <a href={`tel:${config.telBrut}`} className="bm bo">
                Appeler — {config.telephone}
              </a>
              {shopVisible && (
                <Link to="/boutique" className="bm bo hero-shop-btn">
                  Boutique
                </Link>
              )}
            </div>

            <p className="hdesc">
              Basé au {config.adresse}, {config.codePostal} {config.ville}.
              Le Mans et {communeCount} communes de la Sarthe.
              Diagnostic gratuit, devis avant réparation. {config.delai}.
            </p>

            <div className="hero-alt">
              <button
                type="button"
                className="hero-alt__btn"
                onClick={() => openAdamOrContact(ADAM_EXAMPLE)}
              >
                Adam : décrire un PC qui ralentit
              </button>
              {config.portalUrl && (
                <a
                  className="hero-alt__btn"
                  href={config.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Espace client
                </a>
              )}
              <Link to="/prendre-rdv" className="hero-alt__btn">
                Prendre rendez-vous
              </Link>
            </div>

            <div className="hero-jumps" role="navigation" aria-label="Services principaux">
              {SERVICE_JUMPS.map((s) => (
                <Link key={s.to} to={s.to} className="hero-jump">
                  {s.label}
                </Link>
              ))}
            </div>

            {proofs.length > 0 && (
              <ul className="hproofs" aria-label="Repères Allotech72">
                {proofs.map((p) => (
                  <li key={p.label} className="hproof">{p.label}</li>
                ))}
              </ul>
            )}
          </div>

          {narrow ? null : (
            <div className="hr">
              <HeroShowcase />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
