import { Streak, City } from './types'
import { generateId, generateUsername, generateChallengeCode } from './utils'

const STORAGE_KEY = 'nss_streaks'
const CURRENT_KEY = 'nss_current_username'
const SEEDED_KEY = 'nss_seeded'

export function getAllStreaks(): Streak[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Streak[]) : []
  } catch {
    return []
  }
}

export function saveStreak(streak: Streak): void {
  const streaks = getAllStreaks()
  const idx = streaks.findIndex((s) => s.id === streak.id)
  if (idx >= 0) {
    streaks[idx] = streak
  } else {
    streaks.unshift(streak)
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(streaks))
}

export function getStreakByUsername(username: string): Streak | null {
  return getAllStreaks().find((s) => s.username === username) ?? null
}

export function getCurrentUsername(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(CURRENT_KEY)
}

export function setCurrentUsername(username: string): void {
  localStorage.setItem(CURRENT_KEY, username)
}

export function updateStreak(id: string, updates: Partial<Streak>): Streak | null {
  const streaks = getAllStreaks()
  const idx = streaks.findIndex((s) => s.id === id)
  if (idx < 0) return null
  streaks[idx] = { ...streaks[idx], ...updates }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(streaks))
  return streaks[idx]
}

function makeSeededStreak(
  name: string,
  city: City,
  avatar: string,
  daysAgo: number,
  pledgeDays: number,
  status: 'active' | 'broken' = 'active',
  brokenAfterDays?: number
): Streak {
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

  let brokenDate: string | undefined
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
    pledgeDays,
    startDate,
    status,
    brokenDate,
    checkIns,
    challengeCode: generateChallengeCode(),
    friendUsernames: [],
    createdAt: start.toISOString(),
  }
}

export function seedFakeData(): void {
  if (typeof window === 'undefined') return
  if (localStorage.getItem(SEEDED_KEY)) return

  const fakeStreaks: Streak[] = [
    makeSeededStreak('Priya Sharma', 'Delhi NCR', '🦁', 18, 21),
    makeSeededStreak('Rahul Kapoor', 'Mumbai', '🐯', 14, 30),
    makeSeededStreak('Aditya Singh', 'Bengaluru', '🚀', 11, 14),
    makeSeededStreak('Sneha Menon', 'Bengaluru', '💎', 9, 21),
    makeSeededStreak('Vikram Nair', 'Delhi NCR', '⚡', 7, 14),
    makeSeededStreak('Meera Joshi', 'Mumbai', '🌶️', 5, 7),
    makeSeededStreak('Karan Mehta', 'Hyderabad', '🎯', 4, 14),
    makeSeededStreak('Ananya Rao', 'Chennai', '🐉', 3, 7),
    makeSeededStreak('Arjun Patel', 'Pune', '🏆', 2, 7),
    makeSeededStreak('Tanvi Gupta', 'Delhi NCR', '🦊', 1, 14),
    makeSeededStreak('Rohan Verma', 'Mumbai', '🤖', 8, 14, 'broken', 5),
    makeSeededStreak('Nisha Kumar', 'Bengaluru', '👾', 6, 7, 'broken', 3),
  ]

  const existing = getAllStreaks()
  if (existing.length === 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fakeStreaks))
  }
  localStorage.setItem(SEEDED_KEY, '1')
}
