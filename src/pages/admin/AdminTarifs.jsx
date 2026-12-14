import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const empty = { id: '', label: '', price: 'Sur devis', note: '', part_price: '', needs_part: false, requires_model: false }

export default function AdminTarifs() {
  const [items, setItems] = useState([])
  const [history, setHistory] = useState([])
  const [drafts, setDrafts] = useState({})
  const [msg, setMsg] = useState('')
  const [created, setCreated] = useState(empty)

  async function load() {
    const [published, pending, past] = await Promise.all([
      supabase.from('tariff_items').select('*').order('sort_order'),
      supabase.from('tariff_drafts').select('*'),
      supabase.from('tariff_history').select('*').order('published_at', { ascending: false }).limit(20),
    ])
    setItems(published.data || [])
    setHistory(past.data || [])
    const map = {}
    ;(pending.data || []).forEach((row) => { map[row.item_id] = row })
    setDrafts(map)
    if (published.error) setMsg(published.error.message)
  }

  useEffect(() => { load() }, [])

  function field(id, key, value) {
    const current = items.find((item) => item.id === id)
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || current), item_id: id, [key]: value },
    }))
  }

  async function saveDraft(id) {
    const row = drafts[id]
    const { error } = await supabase.from('tariff_drafts').upsert({
      item_id: id,
      label: row.label,
      price: row.price,
      note: row.note || null,
      part_price: row.part_price || null,
    })
    setMsg(error ? error.message : 'Brouillon enregistré. Le site public n’a pas changé.')
  }

  async function publish(id) {
    const current = items.find((item) => item.id === id)
    const row = drafts[id] || current
    const after = {
      label: row.label,
      price: row.price,
      note: row.note || null,
      part_price: row.part_price || null,
    }
    const { error } = await supabase.from('tariff_items').update({ ...after, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) { setMsg(error.message); return }
    await supabase.from('tariff_history').insert([{
      item_id: id,
      before_state: { label: current.label, price: current.price, note: current.note, part_price: current.part_price },
      after_state: after,
    }])
    await supabase.from('tariff_drafts').delete().eq('item_id', id)
    setMsg('Tarif publié. Le site, le simulateur et Adam lisent cette valeur.')
    load()
  }

  async function addItem(event) {
    event.preventDefault()
    const { error } = await supabase.from('tariff_items').insert([{
      id: created.id.trim(),
      label: created.label.trim(),
      price: created.price.trim() || 'Sur devis',
      note: created.note.trim() || null,
      part_price: created.part_price.trim() || null,
      needs_part: created.needs_part,
      requires_model: created.requires_model,
      sort_order: 500,
    }])
    setMsg(error ? error.message : 'Prestation ajoutée et déjà publiée, avec le prix saisi.')
    setCreated(empty)
    load()
  }

  return (
    <div>
      <p style={{ color: 'var(--dim)', marginBottom: 16 }}>
        La grille affichée est celle déjà validée. Un brouillon ne change pas le site. La publication écrit l’historique puis met à jour l’accueil, la grille, le simulateur et Adam.
      </p>
      {msg ? <p style={{ color: '#14C98A' }}>{msg}</p> : null}
      {items.map((item) => {
        const draft = drafts[item.id] || item
        return (
          <div key={item.id} style={{ border: '1px solid rgba(0, 180, 224,0.15)', borderRadius: 12, padding: 12, marginBottom: 12 }}>
            <strong style={{ color:'#152033' }}>{item.id}</strong>
            <label style={{ display: 'block', marginTop: 8 }}>Libellé<input value={draft.label || ''} onChange={(e) => field(item.id, 'label', e.target.value)} /></label>
            <label style={{ display: 'block' }}>Prix publié ou brouillon<input value={draft.price || ''} onChange={(e) => field(item.id, 'price', e.target.value)} /></label>
            <label style={{ display: 'block' }}>Prix pièce (vide = sur devis)<input value={draft.part_price || ''} onChange={(e) => field(item.id, 'part_price', e.target.value)} /></label>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button type="button" onClick={() => saveDraft(item.id)}>Enregistrer le brouillon</button>
              <button type="button" onClick={() => publish(item.id)}>Publier</button>
            </div>
            <small style={{ color: 'var(--dim)' }}>En ligne : {item.price}</small>
          </div>
        )
      })}
      <form onSubmit={addItem} style={{ marginTop: 20 }}>
        <h3 style={{ color:'#152033' }}>Nouvelle prestation</h3>
        <input placeholder="identifiant" value={created.id} onChange={(e) => setCreated({ ...created, id: e.target.value })} required />
        <input placeholder="libellé" value={created.label} onChange={(e) => setCreated({ ...created, label: e.target.value })} required />
        <input placeholder="Sur devis" value={created.price} onChange={(e) => setCreated({ ...created, price: e.target.value })} />
        <button type="submit">Ajouter</button>
      </form>
      <h3 style={{ color:'#152033', marginTop: 24 }}>Historique</h3>
      <ul>
        {history.map((row) => (
          <li key={row.id} style={{ color: 'var(--dim)' }}>
            {new Date(row.published_at).toLocaleString('fr-FR')} — {row.item_id} — {row.before_state?.price} → {row.after_state?.price}
          </li>
        ))}
      </ul>
    </div>
  )
}
