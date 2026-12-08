import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import config from '../config.js'

const DEVICES = [
  { id: 'pc', label: 'Ordinateur' },
  { id: 'phone', label: 'Téléphone' },
  { id: 'tablet', label: 'Tablette' },
  { id: 'other', label: 'Autre' },
]

const CHOICES = [
  { id: 'virus-malware', devices: ['pc'], panne: 'Virus ou fenêtres publicitaires' },
  { id: 'nettoyage-pc', devices: ['pc'], panne: 'PC lent, bruyant ou poussiéreux' },
  { id: 'reinstall-windows', devices: ['pc'], panne: 'Windows ne démarre plus' },
  { id: 'bios', devices: ['pc'], panne: 'Mise à jour BIOS ou pilotes' },
  { id: 'install-logiciels', devices: ['pc'], panne: 'Installation de logiciels' },
  { id: 'ram', devices: ['pc'], panne: 'Manque de mémoire' },
  { id: 'ssd-labor', devices: ['pc'], panne: 'Disque à remplacer' },
  { id: 'clavier-portable', devices: ['pc'], panne: 'Clavier de portable' },
  { id: 'montage-pc', devices: ['pc'], panne: 'Montage d’un PC' },
  { id: 'ecran-telephone', devices: ['phone'], panne: 'Écran cassé ou noir' },
  { id: 'batterie-telephone', devices: ['phone'], panne: 'Batterie qui ne tient plus' },
  { id: 'vitre-arriere', devices: ['phone'], panne: 'Vitre arrière cassée' },
  { id: 'connecteur-charge', devices: ['phone'], panne: 'Ne charge plus' },
  { id: 'config-tablette', devices: ['tablet'], panne: 'Réglage tablette ou WhatsApp' },
  { id: 'quote-water', devices: ['phone'], panne: 'Contact avec l’eau', quoteOnly: true },
  { id: 'quote-camera', devices: ['phone'], panne: 'Caméra', quoteOnly: true },
  { id: 'quote-other', devices: ['pc', 'phone', 'tablet', 'other'], panne: 'Autre panne', quoteOnly: true },
]

function findTarif(id) {
  return (config.tarifs || []).find((row) => row.id === id) || null
}

export default function QuoteSimulator() {
  const [device, setDevice] = useState('phone')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [choiceId, setChoiceId] = useState('ecran-telephone')
  const [place, setPlace] = useState('domicile')
  const [commune, setCommune] = useState('')

  const choices = CHOICES.filter((item) => item.devices.includes(device))
  const choice = choices.find((item) => item.id === choiceId) || choices[0]
  const tarif = choice && !choice.quoteOnly ? findTarif(choice.id) : null
  const needsModel = Boolean(tarif?.requiresModel)
  const modelOk = !needsModel || (brand.trim() && model.trim())

  const estimate = useMemo(() => {
    if (!choice || choice.quoteOnly || !tarif || !modelOk) return null
    return tarif
  }, [choice, tarif, modelOk])

  function onDevice(next) {
    setDevice(next)
    const first = CHOICES.find((item) => item.devices.includes(next))
    setChoiceId(first ? first.id : '')
  }

  return (
    <form className="quote-sim" onSubmit={(e) => e.preventDefault()}>
      <div className="quote-sim__grid">
        <label>
          Appareil
          <select value={device} onChange={(e) => onDevice(e.target.value)}>
            {DEVICES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label>
          Marque
          <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Apple, Samsung, HP…" />
        </label>
        <label>
          Modèle
          <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="iPhone 13, Galaxy A54…" />
        </label>
        <label>
          Panne
          <select value={choice?.id || ''} onChange={(e) => setChoiceId(e.target.value)}>
            {choices.map((item) => (
              <option key={item.id} value={item.id}>{item.panne}</option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend>Lieu</legend>
          <label className="quote-sim__radio">
            <input type="radio" name="place" checked={place === 'domicile'} onChange={() => setPlace('domicile')} />
            À domicile
          </label>
          <label className="quote-sim__radio">
            <input type="radio" name="place" checked={place === 'atelier'} onChange={() => setPlace('atelier')} />
            Dépôt à l’atelier
          </label>
        </fieldset>
        <label>
          Commune
          <input value={commune} onChange={(e) => setCommune(e.target.value)} placeholder="Le Mans, Allonnes…" />
        </label>
      </div>

      <div className="quote-sim__result" aria-live="polite">
        {estimate ? (
          <>
            <p className="quote-sim__price">
              {estimate.label} : <strong>{estimate.price}</strong>
            </p>
            <p>Main-d’œuvre hors pièces. Le montant exact est confirmé dans le devis, avant la réparation.</p>
          </>
        ) : (
          <>
            <p className="quote-sim__price">Devis personnalisé</p>
            <p>
              {needsModel && !modelOk
                ? 'Indiquez la marque et le modèle pour afficher la fourchette déjà validée.'
                : 'Cette prestation n’a pas de tarif fixe. Je vous réponds avec un devis, sans chiffre inventé.'}
            </p>
          </>
        )}
        <p>
          {place === 'atelier'
            ? `Dépôt à ${config.adresse}, ${config.ville}, uniquement sur rendez-vous. Pas de frais de déplacement.`
            : `Déplacement : offert jusqu’à 10 km depuis ${config.ville}, au-delà dès 15 € selon la distance${commune.trim() ? ` (${commune.trim()})` : ''}. Le montant exact est confirmé avant le déplacement.`}
        </p>
        <Link to="/#contact" className="bm bp">Demander un devis</Link>
      </div>
    </form>
  )
}
