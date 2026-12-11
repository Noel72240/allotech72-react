import { createClient } from '@supabase/supabase-js'
const BUCKET = 'bv-mobilier-catalogue'
const PUBLIC_FIELDS = new Set(['ref','name','url','family','category','brand','image','description','webPrice','checkedAt','specs','verified','variants'])
export function publicProducts(input) {
 if (!Array.isArray(input) || input.length > 5000) throw Error('Catalogue invalide')
 return input.map(p => {
  if (!p || typeof p !== 'object' || Object.keys(p).some(k => !PUBLIC_FIELDS.has(k))) throw Error('Seules les fiches publiques sont autorisées : aucun stock ni donnée magasin')
  if (!/^\d{1,20}$/.test(p.ref) || typeof p.name !== 'string' || p.name.length > 500) throw Error('Référence invalide')
  if (typeof p.url !== 'string' || !/^https:\/\/www\.bureau-vallee\.fr\/[a-zA-Z0-9_-]+-\d+\.html$/.test(p.url)) throw Error('Source Bureau Vallée attendue')
  if (JSON.stringify(p).length > 150000) throw Error('Fiche trop volumineuse')
  return Object.fromEntries([...PUBLIC_FIELDS].filter(k => k in p).map(k => [k,p[k]]))
 })
}

const SHARED_FIELDS = new Set([...PUBLIC_FIELDS].filter(k=>k!=='ref').concat(['assortment','archived','price','location','notes','bullets']))
export function syncRecords(records) {
 if(!records||typeof records!=='object'||Array.isArray(records)||Object.keys(records).length>22000)throw Error('Données de synchronisation invalides')
 for(const [ref,fields] of Object.entries(records)) {
  if(!/^[A-Za-z0-9._:-]{1,90}$/.test(ref)||!fields||typeof fields!=='object'||Array.isArray(fields))throw Error('Référence invalide')
  const allowed=ref.startsWith('n:')?new Set(['read']):SHARED_FIELDS
  for(const [key,x] of Object.entries(fields)) {
   if(!allowed.has(key)||!x||typeof x!=='object'||Object.keys(x).sort().join(',')!=='c,d,v')throw Error('Champ non partageable')
   if(!Number.isSafeInteger(x.c)||x.c<1||!/^[a-f0-9-]{36}$/.test(x.d))throw Error('Version invalide')
   const v=x.v
   if(['assortment','archived','read','verified'].includes(key)&&typeof v!=='boolean')throw Error('Indicateur invalide')
   if(['price','webPrice'].includes(key)&&v!==null&&(typeof v!=='number'||!Number.isFinite(v)||v<0||v>10000000))throw Error('Prix invalide')
   if(key==='specs'&&(!v||typeof v!=='object'||Array.isArray(v)))throw Error('Caractéristiques invalides')
   if(key==='variants'&&!Array.isArray(v))throw Error('Variantes invalides')
   if(!['assortment','archived','read','verified','price','webPrice','specs','variants','checkedAt'].includes(key)&&typeof v!=='string')throw Error('Texte invalide')
   if(JSON.stringify(v).length>150000)throw Error('Champ trop volumineux')
  }
 }
 return records
}
const empty=v=>v===null||v===''||v===false||(Array.isArray(v)&&v.length===0)||(v&&typeof v==='object'&&Object.keys(v).length===0)
export function mergeSync(target,incoming) {
 for(const [ref,fields] of Object.entries(incoming)) {
  const record=target[ref]||(target[ref]=Object.create(null))
  for(const [key,x] of Object.entries(fields)) {
   const old=record[key]
   const wins=!old||x.c>old.c||(x.c===old.c&&((x.c===1&&!!empty(x.v)!==!!empty(old.v))?!empty(x.v):x.d>old.d))
   if(wins)record[key]=x
  }
 }
 return target
}
async function exchangeV2(storage,user,body,res) {
 const records=syncRecords(body.records)
 const {error:uploadError}=await storage.upload(`${user.id}/${body.device}.sync-v2.json`,new Blob([JSON.stringify({schema:2,records})],{type:'application/json'}),{upsert:true,contentType:'application/json'})
 if(uploadError)return res.status(503).json({error:'Stockage de synchronisation indisponible'})
 const {data:files,error}=await storage.list(user.id,{limit:100})
 if(error||files.length>=100)return res.status(503).json({error:'Lecture des postes indisponible'})
 const merged=Object.create(null)
 for(const file of files) {
  if(!/^[a-f0-9-]{36}\.sync-v2\.json$/.test(file.name))continue
  const {data,error}=await storage.download(`${user.id}/${file.name}`)
  if(error||data.size>3000000)throw Error('Archive distante invalide')
  const snapshot=JSON.parse(await data.text())
  if(snapshot.schema!==2)throw Error('Archive incompatible')
  mergeSync(merged,syncRecords(snapshot.records))
 }
 const result={records:merged}
 if(JSON.stringify(result).length>3000000)return res.status(413).json({error:'Données à segmenter avant synchronisation'})
 return res.status(200).json(result)
}

export default async function handler(req,res) {
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST')return res.status(405).json({error:'POST requis'})
 const url=(process.env.VITE_SUPABASE_URL||process.env.URL_SUPABASE_VITE||'').trim().replace(/\.supabase\.com(?=\/|$)/i,'.supabase.co')
 const key=(process.env.VITE_SUPABASE_ANON_KEY||'').trim()
 if(!url||!key)return res.status(503).json({error:'Configuration Supabase absente'})
 let body
 try {body=typeof req.body==='string'?JSON.parse(req.body):req.body;if(!body||JSON.stringify(body).length>3000000)throw Error()}catch{return res.status(400).json({error:'JSON invalide ou trop volumineux'})}
 const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}})
 try {
  if(body.action==='login'||body.action==='refresh') {
   const result=body.action==='login'?await client.auth.signInWithPassword({email:String(body.email||''),password:String(body.password||'')}):await client.auth.refreshSession({refresh_token:String(body.refresh_token||'')})
   if(result.error||!result.data.session)return res.status(401).json({error:'Connexion refusée'})
   const {data:admin,error}=await client.rpc('is_site_admin')
   if(error||admin!==true)return res.status(403).json({error:'Compte administrateur requis'})
   const s=result.data.session
   return res.status(200).json({access_token:s.access_token,refresh_token:s.refresh_token,expires_in:s.expires_in})
  }
  if(!['exchange','exchange-v2'].includes(body.action))return res.status(400).json({error:'Action inconnue'})
  const token=String(req.headers.authorization||'').match(/^Bearer (.+)$/)?.[1]
  if(!token)return res.status(401).json({error:'Connexion requise'})
  const scoped=createClient(url,key,{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false,autoRefreshToken:false}})
  const {data:{user},error:authError}=await scoped.auth.getUser(token)
  if(authError||!user)return res.status(401).json({error:'Connexion expirée'})
  const {data:admin,error:adminError}=await scoped.rpc('is_site_admin')
  if(adminError||admin!==true)return res.status(403).json({error:'Compte administrateur requis'})
  if(!/^[a-f0-9-]{36}$/.test(body.device||''))return res.status(400).json({error:'Identifiant PC invalide'})
  const storage=scoped.storage.from(BUCKET)
  if(body.action==='exchange-v2')return await exchangeV2(storage,user,body,res)
  const products=publicProducts(body.products)
  const {error:uploadError}=await storage.upload(`${user.id}/${body.device}.json`,new Blob([JSON.stringify({schema:1,products})],{type:'application/json'}),{upsert:true,contentType:'application/json'})
  if(uploadError)return res.status(503).json({error:'Stockage catalogue à activer avec la migration BV Mobilier'})
  const {data:files,error:listError}=await storage.list(user.id,{limit:100})
  if(listError)return res.status(503).json({error:'Lecture catalogue indisponible'})
  if(files.length===100)return res.status(409).json({error:'Trop de postes enregistrés : nettoyage administrateur requis'})
  const merged=new Map()
  for(const file of files) {
   if(!/^[a-f0-9-]{36}\.json$/.test(file.name))continue
   const {data,error}=await storage.download(`${user.id}/${file.name}`)
   if(error)throw Error('Lecture distante impossible')
   if(data.size>3000000)throw Error('Archive distante trop volumineuse')
   const incoming=JSON.parse(await data.text())
   for(const p of publicProducts(incoming.products))if(!merged.has(p.ref)||String(p.checkedAt||'')>String(merged.get(p.ref).checkedAt||''))merged.set(p.ref,p)
  }
  const result={products:[...merged.values()]}
  if(JSON.stringify(result).length>3000000)return res.status(413).json({error:'Catalogue à segmenter avant synchronisation'})
  return res.status(200).json(result)
 }catch(e){return res.status(400).json({error:e.message==='Seules les fiches publiques sont autorisées : aucun stock ni donnée magasin'?e.message:'Échange catalogue refusé ou indisponible'})}
}
