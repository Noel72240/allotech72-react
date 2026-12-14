import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import {
  mapActuRow,
  slugifyActu,
  resolveUniqueActuSlug,
  buildActuExcerpt,
  actuCharStatus,
  uploadActuImage,
  ACTU_MIN_CHARS,
  ACTU_MAX_CHARS,
  formatActuDate,
} from '../../lib/actu.js'

const card = { background:'rgba(255, 255, 255, 0.85)', border:'1px solid rgba(0, 180, 224,0.15)', borderRadius:20, padding:32, backdropFilter:'blur(20px)' }
const inp  = { width:'100%', background:'rgba(0, 180, 224,0.04)', border:'1px solid rgba(0, 180, 224,0.18)', borderRadius:10, padding:'11px 15px', color:'var(--tx)', fontFamily:"'Manrope',sans-serif", fontSize:'.92rem', outline:'none' }
const lbl  = { display:'block', fontSize:'.72rem', fontWeight:700, color:'var(--dim)', marginBottom:6, letterSpacing:'.08em', textTransform:'uppercase' }
const btnP = { background:'linear-gradient(135deg,#00B4E0,#0096C4)', border:'none', color:'#F4F6FB', padding:'11px 28px', borderRadius:10, fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:'.82rem', cursor:'pointer', transition:'all .2s' }
const btnD = { background:'rgba(255,80,80,0.12)', border:'1px solid rgba(255,80,80,0.3)', color:'#ff6b6b', width:34, height:34, borderRadius:'50%', cursor:'pointer', fontSize:'.85rem', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }

const emptyForm = () => ({
  title: '',
  body: '',
  slug: '',
  image_url: '',
  published: true,
  published_at: new Date().toISOString().slice(0, 10),
})

const Msg = ({ msg }) => msg ? (
  <div style={{ padding:'10px 14px', borderRadius:8, marginBottom:16, fontSize:'.82rem', fontWeight:600,
    background: msg.ok ? 'rgba(20, 201, 138,0.1)' : 'rgba(255,80,80,0.1)',
    border:`1px solid ${msg.ok ? 'rgba(20, 201, 138,0.3)':'rgba(255,80,80,0.3)'}`,
    color: msg.ok ? 'var(--g)' : '#ff6b6b',
  }}>{msg.txt}</div>
) : null

export default function AdminActu() {
  const [posts, setPosts]     = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm]       = useState(emptyForm())
  const [editId, setEditId]   = useState(null)
  const [msg, setMsg]         = useState(null)
  const [saving, setSaving]   = useState(false)
  const [preview, setPreview] = useState('')
  const imageRef = useRef()

  useEffect(() => { fetchPosts() }, [])

  const fetchPosts = async () => {
    setLoading(true)
    const { data } = await supabase.from('actu').select('*').order('published_at', { ascending: false })
    setPosts((data || []).map(mapActuRow))
    setLoading(false)
  }

  const charLen = form.body.length
  const charInfo = actuCharStatus(charLen)

  const resetForm = () => {
    setForm(emptyForm())
    setEditId(null)
    setPreview('')
    if (imageRef.current) imageRef.current.value = ''
  }

  const startEdit = (post) => {
    setEditId(post.id)
    setForm({
      title: post.title,
      body: post.body,
      slug: post.slug,
      image_url: post.imageUrl || '',
      published: post.published,
      published_at: (post.publishedAt || '').slice(0, 10) || new Date().toISOString().slice(0, 10),
    })
    setPreview('')
    if (imageRef.current) imageRef.current.value = ''
    setMsg(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onImageChange = (e) => {
    const file = e.target.files?.[0]
    if (file) setPreview(URL.createObjectURL(file))
  }

  const removeImage = () => {
    setForm(f => ({ ...f, image_url: '' }))
    setPreview('')
    if (imageRef.current) imageRef.current.value = ''
  }

  const displayImage = preview || form.image_url

  const savePost = async () => {
    if (!form.title.trim()) { setMsg({ ok: false, txt: 'Le titre est obligatoire.' }); return }
    if (!form.body.trim()) { setMsg({ ok: false, txt: 'Le texte est obligatoire.' }); return }
    if (charLen < ACTU_MIN_CHARS) {
      setMsg({ ok: false, txt: `Minimum ${ACTU_MIN_CHARS} caractères pour le SEO (actuellement ${charLen}).` })
      return
    }
    if (charLen > ACTU_MAX_CHARS) {
      setMsg({ ok: false, txt: `Maximum ${ACTU_MAX_CHARS} caractères (actuellement ${charLen}).` })
      return
    }

    setSaving(true)
    const slug = resolveUniqueActuSlug({
      slug: form.slug || slugifyActu(form.title),
      title: form.title,
      actuId: editId,
      posts,
    })
    const excerpt = buildActuExcerpt(form.body)
    const published_at = form.published_at
      ? new Date(`${form.published_at}T12:00:00`).toISOString()
      : new Date().toISOString()

    let image_url = form.image_url || ''
    try {
      if (imageRef.current?.files?.[0]) {
        image_url = await uploadActuImage(imageRef.current.files[0], slug)
      }
    } catch (e) {
      setMsg({ ok: false, txt: `Erreur upload image : ${e.message}` })
      setSaving(false)
      return
    }

    const payload = {
      title: form.title.trim(),
      body: form.body.trim(),
      excerpt,
      slug,
      image_url,
      published: form.published,
      published_at,
      updated_at: new Date().toISOString(),
    }

    try {
      if (editId) {
        const { error } = await supabase.from('actu').update(payload).eq('id', editId)
        if (error) throw error
        setMsg({ ok: true, txt: '✅ Actualité mise à jour !' })
      } else {
        const { error } = await supabase.from('actu').insert([payload])
        if (error) throw error
        setMsg({ ok: true, txt: '✅ Actualité publiée !' })
      }
      resetForm()
      fetchPosts()
      setTimeout(() => setMsg(null), 3000)
    } catch (e) {
      setMsg({ ok: false, txt: `Erreur : ${e.message}` })
    }
    setSaving(false)
  }

  const deletePost = async (id) => {
    if (!window.confirm('Supprimer cette actualité ?')) return
    await supabase.from('actu').delete().eq('id', id)
    if (editId === id) resetForm()
    setPosts(prev => prev.filter(p => p.id !== id))
  }

  const togglePublished = async (post) => {
    await supabase.from('actu').update({ published: !post.published, updated_at: new Date().toISOString() }).eq('id', post.id)
    fetchPosts()
  }

  return (
    <div className="admin-dash-two-col" style={{ display:'grid', gridTemplateColumns:'1fr 1.4fr', gap:24, alignItems:'start' }}>
      <div className="admin-dash-card" style={card}>
        <h3 style={{ color:'#152033', marginBottom:8, fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'1rem' }}>
          {editId ? '✏️ Modifier l\'actu' : '➕ Nouvelle actu'}
        </h3>
        <p style={{ color:'var(--dim)', fontSize:'.78rem', marginBottom:24, lineHeight:1.5 }}>
          Publiez autant d'actualités que vous voulez ({ACTU_MIN_CHARS}–{ACTU_MAX_CHARS} caractères chacune).
          Toutes les actus publiées apparaissent sur la page <strong style={{ color:'var(--c)' }}>/actu</strong>.
        </p>

        <div style={{ marginBottom:14 }}>
          <label style={lbl}>Titre *</label>
          <input
            style={inp}
            type="text"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value, slug: form.slug || slugifyActu(e.target.value) })}
            placeholder="Ex. : Comment protéger son PC des virus en 2026"
          />
        </div>

        <div style={{ marginBottom:14 }}>
          <label style={lbl}>Référence URL (slug)</label>
          <input
            style={inp}
            type="text"
            value={form.slug}
            onChange={e => setForm({ ...form, slug: e.target.value })}
            placeholder="auto-généré depuis le titre"
          />
        </div>

        <div style={{ marginBottom:14 }}>
          <label style={lbl}>Image de couverture (.jpg .png .webp)</label>
          <input
            ref={imageRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={onImageChange}
            style={{ ...inp, padding:'9px 12px', cursor:'pointer' }}
          />
          {displayImage && (
            <div style={{ marginTop:10, position:'relative', borderRadius:12, overflow:'hidden', height:140, border:'1px solid rgba(0, 180, 224,0.2)' }}>
              <img src={displayImage} alt="Aperçu" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
              <button
                type="button"
                onClick={removeImage}
                style={{ position:'absolute', top:8, right:8, ...btnD, width:30, height:30, fontSize:'.75rem', background:'rgba(255, 255, 255, 0.85)' }}
                title="Retirer l'image"
              >
                ✕
              </button>
            </div>
          )}
          <p style={{ color:'var(--dim)', fontSize:'.68rem', marginTop:6 }}>Optionnel — améliore le référencement et l'affichage sur /actu</p>
        </div>

        <div style={{ marginBottom:14 }}>
          <label style={lbl}>Texte de l'actu * ({ACTU_MIN_CHARS}–{ACTU_MAX_CHARS} car.)</label>
          <textarea
            style={{ ...inp, minHeight: 220, resize: 'vertical', lineHeight: 1.65 }}
            value={form.body}
            onChange={e => setForm({ ...form, body: e.target.value })}
            placeholder="Rédigez votre actualité ici. Séparez les paragraphes par une ligne vide."
          />
          <div style={{ marginTop:8, fontSize:'.75rem', fontWeight:600, color: charInfo.color }}>
            {charInfo.label}
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:20 }}>
          <div>
            <label style={lbl}>Date de publication</label>
            <input
              style={inp}
              type="date"
              value={form.published_at}
              onChange={e => setForm({ ...form, published_at: e.target.value })}
            />
          </div>
          <div style={{ display:'flex', alignItems:'flex-end', paddingBottom:4 }}>
            <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer', color:'var(--tx)', fontSize:'.88rem' }}>
              <input
                type="checkbox"
                checked={form.published}
                onChange={e => setForm({ ...form, published: e.target.checked })}
                style={{ width:18, height:18, accentColor:'var(--c)' }}
              />
              Publiée en ligne
            </label>
          </div>
        </div>

        <Msg msg={msg} />

        <div style={{ display:'flex', gap:10 }}>
          <button style={{ ...btnP, flex:1, opacity: saving ? .6 : 1 }} onClick={savePost} disabled={saving}>
            {saving ? '⏳ Enregistrement…' : editId ? 'Mettre à jour →' : 'Publier l\'actu →'}
          </button>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              style={{ ...btnP, background:'rgba(0, 180, 224,0.1)', color:'var(--tx)', border:'1px solid rgba(0, 180, 224,0.25)' }}
            >
              Annuler
            </button>
          )}
        </div>
      </div>

      <div>
        <div style={{ color:'var(--dim)', fontSize:'.78rem', fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:14, display:'flex', alignItems:'center', gap:10 }}>
          Actualités ({posts.length})
          <button onClick={fetchPosts} style={{ background:'rgba(0, 180, 224,0.08)', border:'1px solid rgba(0, 180, 224,0.2)', color:'var(--c)', padding:'4px 12px', borderRadius:6, cursor:'pointer', fontSize:'.72rem' }}>🔄</button>
        </div>

        {loading ? (
          <div style={{ color:'var(--dim)', textAlign:'center', padding:40 }}>⏳ Chargement…</div>
        ) : posts.length === 0 ? (
          <div style={{ color:'var(--dim)', textAlign:'center', padding:40 }}>Aucune actualité pour l'instant</div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {posts.map(p => (
              <div key={p.id} style={{ background:'rgba(255, 255, 255, 0.7)', border:'1px solid rgba(0, 180, 224,0.1)', borderRadius:14, padding:'16px 18px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:12 }}>
                  {p.imageUrl && (
                    <div style={{ width:72, height:72, borderRadius:10, overflow:'hidden', flexShrink:0, border:'1px solid rgba(0, 180, 224,0.15)' }}>
                      <img src={p.imageUrl} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                    </div>
                  )}
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap', marginBottom:6 }}>
                      <span style={{
                        fontSize:'.65rem', fontWeight:700, padding:'3px 8px', borderRadius:4,
                        background: p.published ? 'rgba(20, 201, 138,0.12)' : 'rgba(255,184,0,0.12)',
                        color: p.published ? 'var(--g)' : '#FFB800',
                        border: `1px solid ${p.published ? 'rgba(20, 201, 138,0.3)' : 'rgba(255,184,0,0.3)'}`,
                      }}>
                        {p.published ? 'En ligne' : 'Brouillon'}
                      </span>
                      <span style={{ color:'var(--dim)', fontSize:'.72rem' }}>{formatActuDate(p.publishedAt)}</span>
                      <span style={{ color:'var(--dim)', fontSize:'.72rem' }}>{p.body.length} car.</span>
                    </div>
                    <p style={{ color:'#152033', fontWeight:600, fontSize:'.9rem', marginBottom:6 }}>{p.title}</p>
                    <p style={{ color:'var(--dim)', fontSize:'.78rem', lineHeight:1.5, overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>
                      {p.excerpt}
                    </p>
                    {p.published && (
                      <Link to={`/actu/${p.slug}`} target="_blank" style={{ color:'var(--c)', fontSize:'.72rem', marginTop:8, display:'inline-block' }}>
                        Voir sur le site →
                      </Link>
                    )}
                  </div>
                  <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                    <button
                      onClick={() => togglePublished(p)}
                      title={p.published ? 'Dépublier' : 'Publier'}
                      style={{ ...btnD, width:36, borderRadius:8, background:'rgba(0, 180, 224,0.08)', border:'1px solid rgba(0, 180, 224,0.2)', color:'var(--c)' }}
                    >
                      {p.published ? '👁' : '📝'}
                    </button>
                    <button
                      onClick={() => startEdit(p)}
                      style={{ ...btnD, width:36, borderRadius:8, background:'rgba(255,184,0,0.08)', border:'1px solid rgba(255,184,0,0.3)', color:'#FFB800' }}
                    >
                      ✏️
                    </button>
                    <button style={btnD} onClick={() => deletePost(p.id)}>✕</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
