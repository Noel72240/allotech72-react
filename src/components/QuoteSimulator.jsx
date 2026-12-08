import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import config from '../config.js'
import { BRANDS, DEVICES, PART_QUALITIES, estimateQuote, servicesFor } from '../lib/quoteEstimate.js'
import { formatQuoteMessage, saveQuoteDraft } from '../lib/quoteDraft.js'
import { usePublishedTariffs } from '../lib/tariffs.js'

const SUGGEST = 'https://geo.api.gouv.fr/communes?fields=nom,code,codesPostaux,centre&boost=population&limit=6'

export default function QuoteSimulator() {
  const navigate = useNavigate()
  const tariffs = usePublishedTariffs()
  const [device, setDevice] = useState('phone')
  const [brand, setBrand] = useState('Apple')
  const [customBrand, setCustomBrand] = useState('')
  const [model, setModel] = useState('')
  const [choiceId, setChoiceId] = useState('ecran-telephone')
  const [customFault, setCustomFault] = useState('')
  const [quality, setQuality] = useState('unspecified')
  const [place, setPlace] = useState('domicile')
  const [commune, setCommune] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [selected, setSelected] = useState(null)
  const [distanceKm, setDistanceKm] = useState(null)
  const [distanceState, setDistanceState] = useState('')

  const choices = servicesFor(device)
  const choice = choices.find((item) => item.id === choiceId) || choices[0]
  const tariff = (tariffs || []).find((row) => row.id === choice?.id) || null
  const beyond = (tariffs || []).find((row) => row.id === 'travel-beyond')
  const brandName = brand === 'Autre' ? customBrand.trim() : brand
  const qualityLabel = PART_QUALITIES.find((item) => item.id === quality)?.label || 'Non précisée'

  const estimate = useMemo(() => estimateQuote({
    service: choice,
    tariff,
    place,
    distanceKm: place === 'domicile' ? distanceKm : 0,
    beyondLabel: beyond?.price,
  }), [choice, tariff, place, distanceKm, beyond])

  useEffect(() => {
    const query = commune.trim()
    if (query.length < 2) {
      setSuggestions([])
      return undefined
    }
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      fetch(`${SUGGEST}&nom=${encodeURIComponent(query)}`, { signal: controller.signal })
        .then((response) => response.json())
        .then((rows) => setSuggestions(Array.isArray(rows) ? rows : []))
        .catch(() => setSuggestions([]))
    }, 250)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [commune])

  useEffect(() => {
    if (place !== 'domicile' || !selected?.centre) {
      setDistanceKm(place === 'atelier' ? 0 : null)
      setDistanceState(place === 'atelier' ? 'Dépôt à l’atelier' : '')
      return undefined
    }
    const controller = new AbortController()
    setDistanceState('Calcul de la distance routière…')
    fetch('https://geo.api.gouv.fr/communes?nom=Lombron&codeDepartement=72&fields=centre&limit=1', { signal: controller.signal })
      .then((response) => response.json())
      .then(async (rows) => {
        const origin = rows?.[0]?.centre
        if (!origin) throw new Error('origin')
        const url = `https://router.project-osrm.org/route/v1/driving/${origin.coordinates[0]},${origin.coordinates[1]};${selected.centre.coordinates[0]},${selected.centre.coordinates[1]}?overview=false`
        const route = await fetch(url, { signal: controller.signal }).then((response) => response.json())
        const meters = route?.routes?.[0]?.distance
        if (typeof meters !== 'number') throw new Error('route')
        setDistanceKm(meters / 1000)
        setDistanceState('')
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        setDistanceKm(null)
        setDistanceState('Distance indisponible')
      })
    return () => controller.abort()
  }, [place, selected])

  function onDevice(next) {
    setDevice(next)
    const first = servicesFor(next)[0]
    setChoiceId(first ? first.id : 'unlisted')
    setBrand(BRANDS[next]?.[0] || 'Autre')
  }

  function chooseCommune(item) {
    setCommune(item.nom)
    setSelected(item)
    setSuggestions([])
  }

  function askQuote() {
    const fault = choice?.id === 'unlisted' ? (customFault.trim() || choice.panne) : choice?.panne
    saveQuoteDraft({
      source: 'simulateur',
      commune: commune.trim(),
      message: formatQuoteMessage({
        device: DEVICES.find((item) => item.id === device)?.label,
        brand: brandName || 'Non précisée',
        model: model.trim() || 'Non précisé',
        fault,
        service: tariff?.label || choice?.panne,
        quality: choice?.needsPart ? `${qualityLabel} — disponibilité confirmée dans le devis, sans promesse de stock` : 'Sans pièce',
        place: place === 'atelier' ? 'Dépôt à l’atelier sur rendez-vous' : 'Intervention à domicile après confirmation du créneau',
        commune: commune.trim() || 'Non précisée',
        distance: distanceKm != null && place === 'domicile' ? `${Math.round(distanceKm * 10) / 10} km` : '',
        part: estimate.part,
        labor: estimate.labor,
        travel: estimate.travel,
        total: estimate.total,
      }),
    })
    navigate('/#contact')
  }

  return (
    <form className="quote-sim" onSubmit={(event) => event.preventDefault()}>
      <div className="quote-sim__grid">
        <label>
          Appareil
          <select value={device} onChange={(event) => onDevice(event.target.value)}>
            {DEVICES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <label>
          Marque
          <select value={brand} onChange={(event) => setBrand(event.target.value)}>
            {(BRANDS[device] || BRANDS.other).map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        {brand === 'Autre' ? (
          <label>
            Marque non listée
            <input value={customBrand} onChange={(event) => setCustomBrand(event.target.value)} placeholder="Marque" />
          </label>
        ) : null}
        <label>
          Modèle
          <input value={model} onChange={(event) => setModel(event.target.value)} placeholder="Modèle, ou laissez vide si inconnu" />
        </label>
        <label>
          Panne
          <select value={choice?.id || ''} onChange={(event) => setChoiceId(event.target.value)}>
            {choices.map((item) => <option key={item.id} value={item.id}>{item.panne}</option>)}
          </select>
        </label>
        {choice?.id === 'unlisted' ? (
          <label>
            Panne non listée
            <input value={customFault} onChange={(event) => setCustomFault(event.target.value)} placeholder="Décrivez la panne" />
          </label>
        ) : null}
        {choice?.needsPart ? (
          <label>
            Qualité de pièce souhaitée
            <select value={quality} onChange={(event) => setQuality(event.target.value)}>
              {PART_QUALITIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
        ) : null}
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
        {place === 'domicile' ? (
          <label className="quote-sim__commune">
            Commune
            <input value={commune} onChange={(event) => { setCommune(event.target.value); setSelected(null); setDistanceKm(null) }} placeholder="Le Mans, Allonnes…" autoComplete="off" />
            {suggestions.length > 0 ? (
              <ul className="quote-sim__suggestions">
                {suggestions.map((item) => (
                  <li key={item.code}>
                    <button type="button" onClick={() => chooseCommune(item)}>
                      {item.nom} {item.codesPostaux?.[0] || ''}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </label>
        ) : (
          <p className="quote-sim__hint">Dépôt au {config.adresse}, {config.codePostal} {config.ville}, sur rendez-vous confirmé.</p>
        )}
      </div>
      <div className="quote-sim__result" aria-live="polite">
        <p className="quote-sim__price">Récapitulatif</p>
        <ul className="quote-sim__lines">
          <li>Pièce : <strong>{estimate.part}</strong></li>
          <li>Main-d’œuvre : <strong>{estimate.labor}</strong></li>
          <li>Déplacement : <strong>{estimate.travel}</strong></li>
          <li>Total estimé : <strong>{estimate.total}</strong></li>
        </ul>
        <p>{estimate.travelDetail}</p>
        {distanceState ? <p>{distanceState}</p> : null}
        <p>Aucun prix n’est inventé. Une ligne « Sur devis » reste à confirmer avant l’intervention. Le créneau n’est pas réservé tant que Noël ne l’a pas confirmé.</p>
        <button type="button" className="bm bp" onClick={askQuote}>Demander un devis</button>
      </div>
    </form>
  )
}
