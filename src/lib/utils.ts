import { Streak } from './types'

export function getDaysActive(streak: Streak): number {
  const start = new Date(streak.startDate)
  start.setHours(0, 0, 0, 0)
  const end =
    streak.status === 'broken' && streak.brokenDate
      ? new Date(streak.brokenDate)
      : new Date()
  end.setHours(0, 0, 0, 0)
  const diff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return Math.max(0, diff)
}

export function getToday(): string {
  return new Date().toISOString().split('T')[0]
}

export function hasCheckedInToday(streak: Streak): boolean {
  return streak.checkIns.includes(getToday())
}

export function generateUsername(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 12)
  const suffix = Math.floor(1000 + Math.random() * 9000)
  return `${slug || 'anon'}${suffix}`
}

export function generateChallengeCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function getLast7Days(): string[] {
  const days: string[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().split('T')[0])
  }
  return days
}

export function getDayLabel(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 1)
}

export function getShareUrl(username: string): string {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/streak/${username}`
  }
  return `/streak/${username}`
}
