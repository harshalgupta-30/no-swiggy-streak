export interface Streak {
  id: string
  username: string
  name: string
  city: City
  avatar: string // emoji character
  pledgeDays: number
  startDate: string // YYYY-MM-DD
  status: 'active' | 'broken'
  brokenDate?: string // YYYY-MM-DD
  checkIns: string[] // YYYY-MM-DD dates where user survived
  challengeCode: string
  friendUsernames: string[]
  createdAt: string // ISO timestamp
}

export type City = 'Delhi NCR' | 'Mumbai' | 'Bengaluru' | 'Hyderabad' | 'Chennai' | 'Pune' | 'Other'

export const CITIES: City[] = ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune', 'Other']

export const PLEDGE_OPTIONS = [7, 14, 21, 30]

export const EMOJI_AVATARS = [
  '🦁', '🐯', '🦊', '🐺', '🦅', '🐉',
  '👑', '⚡', '🔥', '💪', '🎯', '🧠',
  '🤖', '👾', '🚀', '🏆', '💎', '🌶️',
]
