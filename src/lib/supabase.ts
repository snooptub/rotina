import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

function looksConfigured(projectUrl: string, key: string): boolean {
  if (!projectUrl.startsWith('https://') || key.length < 20) return false
  const lowered = `${projectUrl} ${key}`.toLowerCase()
  const blocked = ['seu-projeto', 'sua-chave', 'example.supabase', 'your-anon', 'placeholder']
  return !blocked.some((token) => lowered.includes(token))
}

export const isSupabaseConfigured = looksConfigured(url, anonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export function getSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error('O Supabase ainda não foi configurado.')
  }
  return supabase
}
