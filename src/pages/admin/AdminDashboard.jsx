import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.jsx'
import { supabase } from '../../lib/supabase.js'
import config, { fullName } from '../../config.js'
import AdminShop from './AdminShop.jsx'
import AdminLocation from './AdminLocation.jsx'
import AdminHome from './AdminHome.jsx'
import AdminActu from './AdminActu.jsx'
import AdminClients from './AdminClients.jsx'
import AdminAdam from './AdminAdam.jsx'
import { ADAM_ADMIN_AVATAR } from '../../config/adamAvatar.js'
import GaleriePhotoMedia from '../../components/GaleriePhotoMedia.jsx'
import { REVIEW_PLATFORMS } from '../../lib/reviews.js'
import { isGalerieAvantApres } from '../../lib/galerie.js'
import { GALLERY_CATEGORIES } from '../../lib/galleryCategories.js'
import AdminTarifs from './AdminTarifs.jsx'

const CATEGORIES = GALLERY_CATEGORIES
const BUCKET     = 'galerie'

const card = { background:'rgba(255, 255, 255, 0.85)', border:'1px solid rgba(0, 180, 224,0.15)', borderRadius:20, padding:32, backdropFilter:'blur(20px)' }
const inp  = { width:'100%', background:'rgba(0, 180, 224,0.04)', border:'1px solid rgba(0, 180, 224,0.18)', borderRadius:10, padding:'11px 15px', color:'var(--tx)', fontFamily:"'Manrope',sans-serif", fontSize:'.92rem', outline:'none' }
const lbl  = { display:'block', fontSize:'.72rem', fontWeight:700, color:'var(--dim)', marginBottom:6, letterSpacing:'.08em', textTransform:'uppercase' }
const btnP = { background:'linear-gradient(135deg,#00B4E0,#0096C4)', border:'none', color:'#F4F6FB', padding:'11px 28px', borderRadius:10, fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:'.82rem', cursor:'pointer', transition:'all .2s' }
const btnD = { background:'rgba(255,80,80,0.12)', border:'1px solid rgba(255,80,80,0.3)', color:'#ff6b6b', width:34, height:34, borderRadius:'50%', cursor:'pointer', fontSize:'.85rem', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }

const Msg = ({ msg }) => msg ? (
  <div style={{ padding:'10px 14px', borderRadius:8, marginBottom:16, fontSize:'.82rem', fontWeight:600,
    background: msg.ok ? 'rgba(20, 201, 138,0.1)' : 'rgba(255,80,80,0.1)',
    border:`1px solid ${msg.ok ? 'rgba(20, 201, 138,0.3)':'rgba(255,80,80,0.3)'}`,
    color: msg.ok ? 'var(--g)' : '#ff6b6b',
  }}>{msg.txt}</div>
) : null

export default function AdminDashboard({ onChangePassword }) {
  const { logout } = useAuth()
  const [tab, setTab] = useState('avis')

  // ══ AVIS (Supabase) ══
  const [avis,     setAvis]     = useState([])
  const [avisLoad, setAvisLoad] = useState(true)
  const emptyAvis = { nom:'', type:'', texte:'', plateforme:'', note:'', date_avis:'', url:'', visible:true }
  const [avisForm, setAvisForm] = useState(emptyAvis)
  const [avisEditId, setAvisEditId] = useState(null)
  const [avisMsg,  setAvisMsg]  = useState(null)

  // ══ GALERIE (Supabase) ══
  const [photos,    setPhotos]    = useState([])
  const [photoLoad, setPhotoLoad] = useState(true)
  const [photoForm, setPhotoForm] = useState({ titre:'', categorie:'Dépannage informatique', description:'', avant_apres:true, date_realisation:'', visible:true })
  const [photoMsg,  setPhotoMsg]  = useState(null)
  const [preview,   setPreview]   = useState({ avant:'', apres:'' })
  const [photoFiles, setPhotoFiles] = useState({ avant: null, apres: null })
  const [uploading, setUploading] = useState(false)
  const [lightbox,  setLightbox]  = useState(null)
  const avantRef = useRef()
  const apresRef = useRef()

  useEffect(() => { fetchAvis(); fetchPhotos() }, [])

  // ── AVIS : lire ──
  const fetchAvis = async () => {
    setAvisLoad(true)
    const { data } = await supabase.from('avis').select('*').order('created_at', { ascending:false })
    setAvis(data || [])
    setAvisLoad(false)
  }

  // ── AVIS : ajouter ──
  const addAvis = async () => {
    if (!avisForm.nom.trim() || !avisForm.texte.trim()) { setAvisMsg({ ok:false, txt:'Nom et texte obligatoires.' }); return }
    const initiales = avisForm.nom.trim().split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)
    const payload = {
      nom: avisForm.nom.trim(),
      initiales,
      type: avisForm.type.trim(),
      texte: avisForm.texte.trim(),
      plateforme: avisForm.plateforme || null,
      note: avisForm.note ? Number(avisForm.note) : null,
      date_avis: avisForm.date_avis || null,
      url: avisForm.url.trim() || null,
      visible: avisForm.visible !== false,
    }
    const query = avisEditId
      ? supabase.from('avis').update(payload).eq('id', avisEditId)
      : supabase.from('avis').insert([payload])
    const { error } = await query
    if (error) { setAvisMsg({ ok:false, txt:`Erreur : ${error.message}` }); return }
    setAvisForm(emptyAvis)
    setAvisEditId(null)
    setAvisMsg({ ok:true, txt: avisEditId ? 'Avis mis à jour.' : 'Avis ajouté.' })
    fetchAvis()
    setTimeout(() => setAvisMsg(null), 3000)
  }

  // ── GALERIE : lire ──
  const fetchPhotos = async () => {
    setPhotoLoad(true)
    const { data } = await supabase.from('galerie').select('*').order('created_at', { ascending:false })
    setPhotos(data || [])
    setPhotoLoad(false)
  }

  // ── GALERIE : upload image dans Storage ──
  const uploadImage = async (file, path) => {
    const ext = (file.name.split('.').pop() || '').toLowerCase()
    const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg'
    const fullPath = `${path}.${safeExt}`
    const contentType = file.type || (safeExt === 'png' ? 'image/png' : safeExt === 'webp' ? 'image/webp' : 'image/jpeg')
    const { error } = await supabase.storage.from(BUCKET).upload(fullPath, file, { upsert: true, contentType })
    if (error) throw error
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(fullPath)
    return data.publicUrl
  }

  // ── GALERIE : ajouter ──
  const addPhoto = async () => {
    if (!photoForm.titre.trim()) { setPhotoMsg({ ok:false, txt:'Le titre est obligatoire.' }); return }
    const avantFile = photoFiles.avant || avantRef.current?.files?.[0] || null
    const apresFile = photoFiles.apres || apresRef.current?.files?.[0] || null
    const singleFile = apresFile || avantFile
    if (photoForm.avant_apres) {
      if (!avantFile && !apresFile) { setPhotoMsg({ ok:false, txt:'Choisissez au moins une photo.' }); return }
    } else if (!singleFile) {
      setPhotoMsg({ ok:false, txt:'Choisissez une photo.' }); return
    }
    setUploading(true)
    setPhotoMsg({ ok:true, txt:'⏳ Upload en cours...' })
    try {
      const ts = Date.now()
      let avant_url = null
      let apres_url = null
      if (photoForm.avant_apres) {
        if (avantFile) avant_url = await uploadImage(avantFile, `avant_${ts}`)
        if (apresFile) apres_url = await uploadImage(apresFile, `apres_${ts}`)
      } else {
        apres_url = await uploadImage(singleFile, `photo_${ts}`)
      }

      const { error } = await supabase.from('galerie').insert([{
        titre:       photoForm.titre.trim(),
        categorie:   photoForm.categorie,
        description: photoForm.description.trim(),
        avant_url,
        apres_url,
        avant_apres: photoForm.avant_apres,
        date_realisation: photoForm.date_realisation || null,
        visible: photoForm.visible !== false,
      }])
      if (error) throw error

      setPhotoForm({ titre:'', categorie:'Dépannage informatique', description:'', avant_apres:true, date_realisation:'', visible:true })
      setPhotoFiles({ avant: null, apres: null })
      setPreview(prev => {
        if (prev.avant) URL.revokeObjectURL(prev.avant)
        if (prev.apres && prev.apres !== prev.avant) URL.revokeObjectURL(prev.apres)
        return { avant:'', apres:'' }
      })
      if (avantRef.current) avantRef.current.value = ''
      if (apresRef.current) apresRef.current.value = ''
      setPhotoMsg({ ok:true, txt:'✅ Photo ajoutée !' })
      fetchPhotos()
      setTimeout(() => setPhotoMsg(null), 3000)
    } catch (e) {
      setPhotoMsg({ ok:false, txt:`Erreur upload : ${e.message}` })
    }
    setUploading(false)
  }

  // ── GALERIE : supprimer ──
  const deletePhoto = async (id) => {
    if (!window.confirm('Supprimer cette photo ?')) return
    await supabase.from('galerie').delete().eq('id', id)
    setPhotos(prev => prev.filter(p => p.id !== id))
  }

  const togglePhotoVisible = async (photo) => {
    await supabase.from('galerie').update({ visible: photo.visible === false }).eq('id', photo.id)
    fetchPhotos()
  }

  const togglePhotoAvantApres = async (photo) => {
    const next = !isGalerieAvantApres(photo)
    await supabase.from('galerie').update({ avant_apres: next }).eq('id', photo.id)
    fetchPhotos()
  }

  const onFileChange = (type, e) => {
    const file = e.target.files?.[0] || null
    const ext = (file?.name.split('.').pop() || '').toLowerCase()
    const allowed = file && (['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || ['jpg', 'jpeg', 'png', 'webp'].includes(ext))
    if (file && !allowed) {
      e.target.value = ''
      setPhotoMsg({ ok:false, txt:'Format accepté : .jpg, .png ou .webp.' })
      return
    }
    setPhotoFiles(prev => ({ ...prev, [type]: file }))
    setPreview(prev => {
      if (prev[type]) URL.revokeObjectURL(prev[type])
      return { ...prev, [type]: file ? URL.createObjectURL(file) : '' }
    })
  }

  const setAvantApres = (checked) => {
    setPhotoForm(prev => ({ ...prev, avant_apres: checked }))
    if (checked) return
    setPhotoFiles(prev => ({ avant: null, apres: prev.apres || prev.avant }))
    setPreview(prev => ({ avant: '', apres: prev.apres || prev.avant }))
  }

  const Tab = ({ id, ico, label }) => (
    <button onClick={() => setTab(id)} style={{
      display:'flex', alignItems:'center', gap:8, padding:'10px 22px', borderRadius:10, border:'none', cursor:'pointer',
      fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'.78rem', fontWeight:700,
      background: tab===id ? 'linear-gradient(135deg,#00B4E0,#0096C4)' : 'rgba(0, 180, 224,0.07)',
      color: tab===id ? '#F4F6FB' : 'var(--tx)', transition:'all .2s',
    }}>{ico} {label}</button>
  )

  return (
    <div className="admin-dashboard" style={{ minHeight:'100vh', paddingTop:80 }}>

      {/* HEADER */}
      <header className="admin-dash-header" style={{ position:'fixed', top:0, left:0, right:0, zIndex:1000, minHeight:70, background:'rgba(255, 255, 255, 0.95)', backdropFilter:'blur(20px)', borderBottom:'1px solid rgba(0, 180, 224,0.12)', display:'flex', alignItems:'center', padding:'10px 16px' }}>
        <div className="admin-dash-header-row" style={{ maxWidth:1140, margin:'0 auto', width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, minWidth:0 }}>
            <div style={{ width:36, height:36, flexShrink:0, background:'linear-gradient(135deg,#00B4E0,#14C98A)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.1rem' }}>⚙️</div>
            <div style={{ minWidth:0 }}>
              <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", color:'#152033', fontWeight:700, fontSize:'.95rem' }}>Espace Admin</div>
              <div style={{ color:'var(--dim)', fontSize:'.72rem' }}>{config.brand}</div>
            </div>
          </div>
          <div className="admin-dash-header-actions" style={{ display:'flex', gap:8, flexWrap:'wrap', justifyContent:'flex-end' }}>
            <Link to="/" target="_blank" className="admin-dash-header-link" style={{ color:'rgba(21, 32, 51, 0.7)', textDecoration:'none', fontSize:'.82rem', fontWeight:600, padding:'8px 14px', border:'1px solid rgba(0, 180, 224,0.2)', borderRadius:8 }}>👁 Voir le site</Link>
            {typeof onChangePassword === 'function' && (
              <button type="button" onClick={onChangePassword} style={{ background:'rgba(255,184,0,0.08)', border:'1px solid rgba(255,184,0,0.35)', color:'#FFB800', padding:'8px 14px', borderRadius:8, cursor:'pointer', fontSize:'.82rem', fontWeight:600 }}>🔑 Mot de passe</button>
            )}
            <button type="button" onClick={logout} style={{ background:'rgba(255,80,80,0.1)', border:'1px solid rgba(255,80,80,0.3)', color:'#ff6b6b', padding:'8px 14px', borderRadius:8, cursor:'pointer', fontSize:'.82rem', fontWeight:600 }}>Déconnexion</button>
          </div>
        </div>
      </header>

      <div className="admin-dash-main" style={{ maxWidth:1140, margin:'0 auto', padding:'0 28px 80px' }}>

        {/* STATS */}
        <div className="admin-dash-stats" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:14, marginBottom:36 }}>
          {[
            { ico:'⭐', val:config.avis.length + avis.length, lbl:'Avis total' },
            { ico:'🗄️', val:avis.length,   lbl:'Avis Supabase' },
            { ico:'📷', val:photos.length, lbl:'Photos galerie' },
            { ico:'🛠️', val:config.services.length, lbl:'Services' },
          ].map((s,i) => (
            <div key={i} style={{ background:'rgba(255, 255, 255, 0.7)', border:'1px solid rgba(0, 180, 224,0.1)', borderRadius:14, padding:'18px 22px', display:'flex', alignItems:'center', gap:14 }}>
              <span style={{ fontSize:'1.6rem' }}>{s.ico}</span>
              <div>
                <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'1.8rem', fontWeight:900, color:'var(--c)', lineHeight:1 }}>{s.val}</div>
                <div style={{ color:'var(--dim)', fontSize:'.75rem', marginTop:3 }}>{s.lbl}</div>
              </div>
            </div>
          ))}
        </div>

        {/* TABS */}
        <div className="admin-dash-tabs" style={{ display:'flex', gap:10, marginBottom:32, flexWrap:'wrap' }}>
          <Tab id="avis"    ico="⭐" label="Avis clients" />
          <Tab id="galerie" ico="📷" label="Galerie photos" />
          <Tab id="tarifs" ico="💶" label="Tarifs" />
          <Tab id="clients" ico="🌐" label="Clients web" />
          <Tab id="actu"    ico="📰" label="Actu" />
          <Tab id="accueil" ico="🏠" label="Page accueil" />
          <Tab id="boutique" ico="🛒" label="Boutique" />
          <Tab id="location" ico="📦" label="Location" />
          <Tab
            id="adam"
            ico={
              <img
                src={ADAM_ADMIN_AVATAR}
                alt=""
                width={28}
                height={28}
                style={{ borderRadius: '50%', objectFit: 'cover', display: 'block', boxShadow: '0 0 0 1px rgba(0, 180, 224,0.35)' }}
              />
            }
            label="Adam IA"
          />
          <Tab id="infos"   ico="ℹ️"  label="Infos site" />
        </div>

        {/* ═══ AVIS ═══ */}
        {tab === 'avis' && (
          <div className="admin-dash-two-col" style={{ display:'grid', gridTemplateColumns:'1fr 1.4fr', gap:24, alignItems:'start' }}>
            <div className="admin-dash-card" style={card}>
              <h3 style={{ color:'#152033', marginBottom:24, fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'1rem' }}>➕ Ajouter un avis</h3>
              <div style={{ marginBottom:14 }}><label style={lbl}>Nom *</label><input style={inp} type="text" value={avisForm.nom} onChange={e=>setAvisForm({...avisForm,nom:e.target.value})} placeholder="Jean Dupont" /></div>
              <div style={{ marginBottom:14 }}><label style={lbl}>Type d'intervention</label><input style={inp} type="text" value={avisForm.type} onChange={e=>setAvisForm({...avisForm,type:e.target.value})} placeholder="Réparation ordinateur" /></div>
              <div style={{ marginBottom:14 }}><label style={lbl}>Texte original *</label><textarea style={{ ...inp, minHeight:110, resize:'vertical' }} value={avisForm.texte} onChange={e=>setAvisForm({...avisForm,texte:e.target.value})} /></div>
              <div style={{ marginBottom:14 }}><label style={lbl}>Plateforme</label><select style={inp} value={avisForm.plateforme} onChange={e=>setAvisForm({...avisForm,plateforme:e.target.value})}><option value="">À confirmer</option>{REVIEW_PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
              <div style={{ marginBottom:14 }}><label style={lbl}>Note</label><select style={inp} value={avisForm.note} onChange={e=>setAvisForm({...avisForm,note:e.target.value})}><option value="">Non renseignée</option>{[5,4,3,2,1].map(n => <option key={n} value={n}>{n}/5</option>)}</select></div>
              <div style={{ marginBottom:14 }}><label style={lbl}>Date</label><input style={inp} type="date" value={avisForm.date_avis || ''} onChange={e=>setAvisForm({...avisForm,date_avis:e.target.value})} /></div>
              <div style={{ marginBottom:14 }}><label style={lbl}>Lien vers l'avis original</label><input style={inp} type="url" value={avisForm.url} onChange={e=>setAvisForm({...avisForm,url:e.target.value})} /></div>
              <label style={{ ...lbl, display:'flex', gap:8, alignItems:'center' }}><input type="checkbox" checked={avisForm.visible !== false} onChange={e=>setAvisForm({...avisForm,visible:e.target.checked})} /> Visible sur le site</label>
              <Msg msg={avisMsg} />
              <button style={{ ...btnP, width:'100%' }} onClick={addAvis}>{avisEditId ? 'Enregistrer' : 'Ajouter l\'avis'}</button>
              <p style={{ color:'var(--dim)', fontSize:'.78rem', marginTop:12 }}>Les textes déjà dans la configuration du site n’ont pas de plateforme. Ne les étiquette pas sans confirmation.</p>
            </div>

            <div>
              <div style={{ color:'var(--dim)', fontSize:'.78rem', fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:14, display:'flex', alignItems:'center', gap:10 }}>
                Avis ({avis.length})
                <button onClick={fetchAvis} style={{ background:'rgba(0, 180, 224,0.08)', border:'1px solid rgba(0, 180, 224,0.2)', color:'var(--c)', padding:'4px 12px', borderRadius:6, cursor:'pointer', fontSize:'.72rem' }}>🔄</button>
              </div>
              {avisLoad ? <div style={{ color:'var(--dim)', textAlign:'center', padding:40 }}>⏳ Chargement...</div> :
               avis.length === 0 ? <div style={{ color:'var(--dim)', textAlign:'center', padding:40 }}>Aucun avis</div> : (
                <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                  {avis.map(a => (
                    <div key={a.id} style={{ background:'rgba(255, 255, 255, 0.7)', border:'1px solid rgba(0, 180, 224,0.1)', borderRadius:14, padding:'14px 18px', display:'flex', gap:14, alignItems:'flex-start' }}>
                      <div style={{ width:40, height:40, borderRadius:'50%', background:'linear-gradient(135deg,#00B4E0,#14C98A)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:'#F4F6FB', fontSize:'.85rem', flexShrink:0 }}>{a.initiales}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:4 }}>
                          <span style={{ color:'#152033', fontWeight:600, fontSize:'.88rem' }}>{a.nom}</span>
                          <span style={{ color:'var(--dim)', fontSize:'.75rem' }}>{a.note ? `${a.note}/5` : 'Note non renseignée'}{a.plateforme ? ` · ${a.plateforme}` : ' · provenance à confirmer'}{a.visible === false ? ' · masqué' : ''}</span>
                        </div>
                        {a.type && <div style={{ color:'var(--c)', fontSize:'.7rem', fontWeight:600, marginBottom:4 }}>{a.type}</div>}
                        <p className="admin-dash-avis-snippet" style={{ color:'var(--dim)', fontSize:'.8rem', lineHeight:1.6, fontStyle:'italic', overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>"{a.texte}"</p>
                      </div>
                      <button type="button" style={{ ...btnD, background:'rgba(0, 180, 224,0.12)', borderColor:'rgba(0, 180, 224,0.3)', color:'var(--c)' }} onClick={() => { setAvisEditId(a.id); setAvisForm({ nom:a.nom||'', type:a.type||'', texte:a.texte||'', plateforme:a.plateforme||'', note:a.note||'', date_avis:a.date_avis||'', url:a.url||'', visible:a.visible!==false }) }}>✎</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══ GALERIE ═══ */}
        {tab === 'tarifs' && <AdminTarifs />}

        {tab === 'galerie' && (
          <div className="admin-dash-two-col" style={{ display:'grid', gridTemplateColumns:'1fr 1.6fr', gap:24, alignItems:'start' }}>
            <div className="admin-dash-card" style={card}>
              <h3 style={{ color:'#152033', marginBottom:24, fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'1rem' }}>➕ Ajouter une photo</h3>
              <div style={{ marginBottom:14 }}><label style={lbl}>Titre *</label><input style={inp} type="text" value={photoForm.titre} onChange={e=>setPhotoForm({...photoForm,titre:e.target.value})} placeholder="Changement écran iPhone" /></div>
              <div style={{ marginBottom:14 }}>
                <label style={lbl}>Catégorie</label>
                <select style={{ ...inp, appearance:'none', cursor:'pointer' }} value={photoForm.categorie} onChange={e=>setPhotoForm({...photoForm,categorie:e.target.value})}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ marginBottom:14 }}><label style={lbl}>Description</label><input style={inp} type="text" value={photoForm.description} onChange={e=>setPhotoForm({...photoForm,description:e.target.value})} placeholder="Sans nom de client" /></div>
              <div style={{ marginBottom:14 }}><label style={lbl}>Date de l’intervention</label><input style={inp} type="date" value={photoForm.date_realisation} onChange={e=>setPhotoForm({...photoForm,date_realisation:e.target.value})} /></div>
              <label style={{ ...lbl, display:'flex', gap:8, alignItems:'center', marginBottom:14 }}><input type="checkbox" checked={photoForm.visible !== false} onChange={e=>setPhotoForm({...photoForm,visible:e.target.checked})} /> Visible sur le site</label>
              <div style={{ marginBottom:16, padding:'12px 14px', borderRadius:10, background:'rgba(0, 180, 224,0.05)', border:'1px solid rgba(0, 180, 224,0.15)' }}>
                <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer', color:'var(--tx)', fontSize:'.88rem' }}>
                  <input
                    type="checkbox"
                    checked={photoForm.avant_apres}
                    onChange={e => setAvantApres(e.target.checked)}
                    style={{ width:18, height:18, accentColor:'var(--c)' }}
                  />
                  Mode <strong>avant / après</strong> (2 photos côte à côte)
                </label>
                <p style={{ margin:'8px 0 0', fontSize:'.72rem', color:'var(--dim)', lineHeight:1.5 }}>
                  Désactivez pour une seule photo (logiciel, montage PC, réalisation…).
                </p>
              </div>
              {photoForm.avant_apres ? (
                <>
              <div style={{ marginBottom:14 }}>
                <label style={lbl}>📷 Photo AVANT (.jpg .png .webp)</label>
                <input ref={avantRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={e=>onFileChange('avant',e)} style={{ ...inp, padding:'9px 12px', cursor:'pointer' }} />
                {preview.avant && <div style={{ marginTop:8, borderRadius:8, overflow:'hidden', height:90, position:'relative' }}><img src={preview.avant} alt="avant" style={{ width:'100%', height:'100%', objectFit:'cover' }} /><div style={{ position:'absolute', bottom:0, left:0, right:0, background:'rgba(255,80,80,0.8)', color:'#152033', fontSize:'.62rem', fontWeight:700, textAlign:'center', padding:3, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>AVANT</div></div>}
              </div>
              <div style={{ marginBottom:20 }}>
                <label style={lbl}>📷 Photo APRÈS (.jpg .png .webp)</label>
                <input ref={apresRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={e=>onFileChange('apres',e)} style={{ ...inp, padding:'9px 12px', cursor:'pointer' }} />
                {preview.apres && <div style={{ marginTop:8, borderRadius:8, overflow:'hidden', height:90, position:'relative' }}><img src={preview.apres} alt="apres" style={{ width:'100%', height:'100%', objectFit:'cover' }} /><div style={{ position:'absolute', bottom:0, left:0, right:0, background:'rgba(20, 201, 138,0.8)', color:'#F4F6FB', fontSize:'.62rem', fontWeight:700, textAlign:'center', padding:3, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>APRÈS</div></div>}
              </div>
                </>
              ) : (
              <div style={{ marginBottom:20 }}>
                <label style={lbl}>📷 Photo (.jpg .png .webp)</label>
                <input ref={apresRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={e=>onFileChange('apres',e)} style={{ ...inp, padding:'9px 12px', cursor:'pointer' }} />
                {preview.apres && <div style={{ marginTop:8, borderRadius:8, overflow:'hidden', height:120 }}><img src={preview.apres} alt="photo" style={{ width:'100%', height:'100%', objectFit:'cover' }} /></div>}
              </div>
              )}
              <Msg msg={photoMsg} />
              <button style={{ ...btnP, width:'100%', opacity: uploading ? .6 : 1 }} onClick={addPhoto} disabled={uploading}>
                {uploading ? '⏳ Upload...' : 'Ajouter la photo →'}
              </button>
              <p style={{ color:'#FFB800', fontSize:'.7rem', marginTop:10, textAlign:'center' }}>⚠️ .jpg .png .webp uniquement — pas de .heic</p>
            </div>

            <div>
              <div style={{ color:'var(--dim)', fontSize:'.78rem', fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:14, display:'flex', alignItems:'center', gap:10 }}>
                Galerie ({photos.length})
                <button onClick={fetchPhotos} style={{ background:'rgba(0, 180, 224,0.08)', border:'1px solid rgba(0, 180, 224,0.2)', color:'var(--c)', padding:'4px 12px', borderRadius:6, cursor:'pointer', fontSize:'.72rem' }}>🔄</button>
              </div>
              {photoLoad ? <div style={{ color:'var(--dim)', textAlign:'center', padding:40 }}>⏳ Chargement...</div> :
               photos.length === 0 ? <div style={{ color:'var(--dim)', textAlign:'center', padding:40 }}>Aucune photo</div> : (
                <div className="admin-dash-photo-grid" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:14 }}>
                  {photos.map(p => (
                    <div key={p.id} style={{ background:'rgba(255, 255, 255, 0.7)', border:'1px solid rgba(0, 180, 224,0.1)', borderRadius:14, overflow:'hidden' }}>
                      <GaleriePhotoMedia photo={p} onLightbox={setLightbox} compact />
                      <div style={{ padding:'10px 14px', display:'flex', justifyContent:'space-between', alignItems:'center', gap:8 }}>
                        <div>
                          <p style={{ color:'#152033', fontSize:'.82rem', fontWeight:600 }}>{p.titre}</p>
                          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginTop:4 }}>
                            <span style={{ background:'rgba(0, 180, 224,0.1)', color:'var(--c)', fontSize:'.65rem', padding:'2px 8px', borderRadius:4 }}>{p.categorie}</span>
                            <span style={{
                              fontSize:'.62rem', padding:'2px 8px', borderRadius:4, fontWeight:700,
                              background: isGalerieAvantApres(p) ? 'rgba(255,80,80,0.12)' : 'rgba(20, 201, 138,0.12)',
                              color: isGalerieAvantApres(p) ? '#ff8a8a' : 'var(--g)',
                              border: `1px solid ${isGalerieAvantApres(p) ? 'rgba(255,80,80,0.3)' : 'rgba(20, 201, 138,0.3)'}`,
                            }}>
                              {isGalerieAvantApres(p) ? 'Avant / Après' : 'Photo simple'}
                            </span>
                          </div>
                        </div>
                        <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                          <button
                            type="button"
                            title={isGalerieAvantApres(p) ? 'Passer en photo simple' : 'Activer avant/après'}
                            onClick={() => togglePhotoAvantApres(p)}
                            style={{ ...btnD, width:36, borderRadius:8, background:'rgba(0, 180, 224,0.08)', border:'1px solid rgba(0, 180, 224,0.2)', color:'var(--c)' }}
                          >
                            {isGalerieAvantApres(p) ? '1×' : 'A|A'}
                          </button>
                          <button type="button" style={btnD} onClick={() => togglePhotoVisible(p)}>{p.visible === false ? 'Publier' : 'Masquer'}</button>
                          <button style={btnD} onClick={() => deletePhoto(p.id)}>✕</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══ ACTU ═══ */}
        {tab === 'actu' && <AdminActu />}

        {/* ═══ CLIENTS WEB ═══ */}
        {tab === 'clients' && <AdminClients />}

        {/* ═══ PAGE ACCUEIL ═══ */}
        {tab === 'accueil' && <AdminHome />}

        {/* ═══ BOUTIQUE ═══ */}
        {tab === 'boutique' && <AdminShop />}

        {/* ═══ LOCATION ═══ */}
        {tab === 'location' && <AdminLocation />}

        {/* ═══ ADAM IA ═══ */}
        {tab === 'adam' && <AdminAdam />}

        {/* INFOS */}
        {tab === 'infos' && (
          <div className="admin-dash-card" style={card}>
            <h3 style={{ color:'#152033', marginBottom:24, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>ℹ️ Infos du site</h3>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:12 }}>
              {[['Marque',config.brand],['Technicien',fullName()],['Téléphone',config.telephone],['Ville',config.ville],['SIRET',config.siret],['Avis Supabase',`${avis.length}`],['Photos',`${photos.length}`]].map(([k,v]) => (
                <div key={k} style={{ background:'rgba(0, 180, 224,0.04)', border:'1px solid rgba(0, 180, 224,0.1)', borderRadius:10, padding:'12px 16px' }}>
                  <div style={{ color:'var(--dim)', fontSize:'.68rem', textTransform:'uppercase', letterSpacing:'.08em', marginBottom:4 }}>{k}</div>
                  <div style={{ color:'#152033', fontSize:'.88rem', fontWeight:600 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* LIGHTBOX */}
      {lightbox && (
        <div onClick={() => setLightbox(null)} style={{ position:'fixed', inset:0, background:'rgba(255, 255, 255, 0.97)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16, padding:20, cursor:'zoom-out' }}>
          <img src={lightbox.src} alt={lightbox.titre} style={{ maxWidth:'90vw', maxHeight:'80vh', objectFit:'contain', borderRadius:12 }} />
          <p style={{ color:'var(--tx)', fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:'.85rem' }}>{lightbox.titre}</p>
          <button onClick={() => setLightbox(null)} style={{ position:'absolute', top:20, right:20, background:'rgba(0, 180, 224,0.1)', border:'1px solid rgba(0, 180, 224,0.3)', color:'var(--tx)', width:44, height:44, borderRadius:'50%', cursor:'pointer', fontSize:'1.1rem' }}>✕</button>
        </div>
      )}
    </div>
  )
}
