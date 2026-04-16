import { getSupabase, StreakRow } from './supabase'
import { Streak, City } from './types'
import { generateId, generateUsername, generateChallengeCode } from './utils'

// ─── Mapping ───────────────────────────────────────────────

function rowToStreak(row: StreakRow): Streak {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    city: row.city as City,
    avatar: row.avatar,
    pledgeDays: row.pledge_days,
    startDate: row.start_date,
    status: row.status as 'active' | 'broken',
    brokenDate: row.broken_date ?? undefined,
    checkIns: row.check_ins ?? [],
    challengeCode: row.challenge_code ?? '',
    friendUsernames: row.friend_usernames ?? [],
    createdAt: row.created_at,
  }
}

function streakToRow(streak: Streak): Omit<StreakRow, 'created_at'> {
  return {
    id: streak.id,
    username: streak.username,
    name: streak.name,
    city: streak.city,
    avatar: streak.avatar,
    pledge_days: streak.pledgeDays,
    start_date: streak.startDate,
    status: streak.status,
    broken_date: streak.brokenDate ?? null,
    check_ins: streak.checkIns,
    challenge_code: streak.challengeCode,
    friend_usernames: streak.friendUsernames,
  }
}

// ─── CRUD ──────────────────────────────────────────────────

export async function getAllStreaks(): Promise<Streak[]> {
  const { data, error } = await getSupabase()
    .from('streaks')
    .select('*')
    .order('created_at', { ascending: false })
  if (error || !data) return []
  return data.map(rowToStreak)
}

export async function getStreakByUsername(username: string): Promise<Streak | null> {
  const { data, error } = await getSupabase()
    .from('streaks')
    .select('*')
    .eq('username', username)
    .single()
  if (error || !data) return null
  return rowToStreak(data)
}

export async function saveStreak(streak: Streak): Promise<void> {
  const row = streakToRow(streak)
  const { error } = await getSupabase()
    .from('streaks')
    .upsert(row, { onConflict: 'id' })
  if (error) console.error('saveStreak error:', error)
}

export async function updateStreak(id: string, updates: Partial<Streak>): Promise<Streak | null> {
  const dbUpdates: Partial<StreakRow> = {}
  if (updates.status !== undefined) dbUpdates.status = updates.status
  if (updates.brokenDate !== undefined) dbUpdates.broken_date = updates.brokenDate
  if (updates.checkIns !== undefined) dbUpdates.check_ins = updates.checkIns
  if (updates.friendUsernames !== undefined) dbUpdates.friend_usernames = updates.friendUsernames

  const { data, error } = await getSupabase()
    .from('streaks')
    .update(dbUpdates)
    .eq('id', id)
    .select()
    .single()
  if (error || !data) return null
  return rowToStreak(data)
}

// ─── Current user (stays in localStorage) ──────────────────

export function getCurrentUsername(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('nss_current_username')
}

export function setCurrentUsername(username: string): void {
  localStorage.setItem('nss_current_username', username)
}

// ─── Seed ──────────────────────────────────────────────────

function makeSeedRow(
  name: string,
  city: City,
  avatar: string,
  daysAgo: number,
  pledgeDays: number,
  status: 'active' | 'broken' = 'active',
  brokenAfterDays?: number
): Omit<StreakRow, 'created_at'> {
  const start = new Date()
  start.setDate(start.getDate() - daysAgo)
  const startDate = start.toISOString().split('T')[0]

  const checkIns: string[] = []
  const daysToCheckIn = status === 'broken' ? (brokenAfterDays ?? daysAgo - 1) : daysAgo
  for (let i = daysToCheckIn - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    checkIns.push(d.toISOString().split('T')[0])
  }

  let brokenDate: string | null = null
  if (status === 'broken' && brokenAfterDays !== undefined) {
    const bd = new Date(start)
    bd.setDate(bd.getDate() + brokenAfterDays)
    brokenDate = bd.toISOString().split('T')[0]
  }

  return {
    id: generateId(),
    username: generateUsername(name),
    name,
    city,
    avatar,
    pledge_days: pledgeDays,
    start_date: startDate,
    status,
    broken_date: brokenDate,
    check_ins: checkIns,
    challenge_code: generateChallengeCode(),
    friend_usernames: [],
  }
}

export async function seedFakeDataIfEmpty(): Promise<void> {
  const supabase = getSupabase()
  const { count } = await supabase
    .from('streaks')
    .select('*', { count: 'exact', head: true })
  if (count && count > 0) return

  const seeds = [
    makeSeedRow('Priya Sharma', 'Delhi NCR', '🦁', 18, 21),
    makeSeedRow('Rahul Kapoor', 'Mumbai', '🐯', 14, 30),
    makeSeedRow('Aditya Singh', 'Bengaluru', '🚀', 11, 14),
    makeSeedRow('Sneha Menon', 'Bengaluru', '💎', 9, 21),
    makeSeedRow('Vikram Nair', 'Delhi NCR', '⚡', 7, 14),
    makeSeedRow('Meera Joshi', 'Mumbai', '🌶️', 5, 7),
    makeSeedRow('Karan Mehta', 'Hyderabad', '🎯', 4, 14),
    makeSeedRow('Ananya Rao', 'Chennai', '🐉', 3, 7),
    makeSeedRow('Arjun Patel', 'Pune', '🏆', 2, 7),
    makeSeedRow('Tanvi Gupta', 'Delhi NCR', '🦊', 1, 14),
    makeSeedRow('Rohan Verma', 'Mumbai', '🤖', 8, 14, 'broken', 5),
    makeSeedRow('Nisha Kumar', 'Bengaluru', '👾', 6, 7, 'broken', 3),
  ]

  const { error } = await supabase.from('streaks').insert(seeds)
  if (error) console.error('Seed error:', error)
}

// ─── Real-time subscriptions ───────────────────────────────

export function subscribeToStreaks(onUpdate: () => void) {
  const supabase = getSupabase()
  const channel = supabase
    .channel('streaks-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'streaks' }, () => onUpdate())
    .subscribe()
  return () => { supabase.removeChannel(channel) }
}

export function subscribeToStreak(id: string, onUpdate: (streak: Streak) => void) {
  const supabase = getSupabase()
  const channel = supabase
    .channel(`streak-${id}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'streaks', filter: `id=eq.${id}` },
      (payload) => onUpdate(rowToStreak(payload.new as StreakRow))
    )
    .subscribe()
  return () => { supabase.removeChannel(channel) }
}
