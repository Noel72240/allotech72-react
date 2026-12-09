function resolveSupabaseUrl() {
  const raw =
    import.meta.env.VITE_SUPABASE_URL?.trim() ||
    import.meta.env.URL_SUPABASE_VITE?.trim()
  if (!raw) return ''
  return raw.replace(/\.supabase\.com(\/?|$)/i, '.supabase.co$1')
}

export const supabaseUrl = resolveSupabaseUrl()
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || ''

/** False si le build n’a pas reçu les variables VITE_*. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)
