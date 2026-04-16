import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Lazy singleton — safe during SSR/prerender when env vars aren't set
let _supabase: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (_supabase) return _supabase
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY')
  _supabase = createClient(url, key)
  return _supabase
}

export type StreakRow = {
  id: string
  username: string
  name: string
  city: string
  avatar: string
  pledge_days: number
  start_date: string
  status: string
  broken_date: string | null
  check_ins: string[]
  challenge_code: string | null
  friend_usernames: string[]
  created_at: string
}
