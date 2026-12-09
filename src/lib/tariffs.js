import { useEffect, useState } from 'react'
import config from '../config.js'
import { isSupabaseConfigured } from './supabaseEnv.js'

const LINKS = {
  'virus-malware': '/virus-malwares-depannage-le-mans',
  'nettoyage-pc': '/maintenance-informatique-sarthe',
  'reinstall-windows': '/installation-windows-sarthe',
  'ssd-labor': '/reparation-ordinateur-le-mans',
  'clavier-portable': '/depannage-pc-portable-sarthe',
  'montage-pc': '/reparation-ordinateur-le-mans',
  'ecran-telephone': '/reparateur-telephone-le-mans',
  'batterie-telephone': '/reparateur-telephone-le-mans',
}

export function publishedRows(data) {
  if (!Array.isArray(data) || !data.length) return config.tarifs || []
  return data.map((row) => ({
    id: row.id,
    label: row.label,
    price: row.price,
    note: row.note || undefined,
    requiresModel: Boolean(row.requires_model),
    needsPart: Boolean(row.needs_part),
    part_price: row.part_price || null,
    to: LINKS[row.id],
  }))
}

export function publishedPrice(rows, id, fallback = 'Sur devis') {
  return (rows || []).find((item) => item.id === id)?.price || fallback
}

export function fillPublishedPrices(text, rows) {
  return String(text || '').replace(/\{\{([a-z0-9-]+)\}\}/g, (_, id) => publishedPrice(rows, id))
}

export function usePublishedTariffs() {
  const [rows, setRows] = useState(config.tarifs || [])

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    let cancelled = false
    import('./supabase.js').then(({ supabase }) => {
      if (cancelled) return undefined
      supabase
        .from('tariff_items')
        .select('id,label,price,note,requires_model,needs_part,part_price,sort_order')
        .order('sort_order')
        .then(({ data, error }) => {
          if (cancelled || error || !data?.length) return
          setRows(publishedRows(data))
        })
      return undefined
    })
    return () => {
      cancelled = true
    }
  }, [])

  return rows
}
