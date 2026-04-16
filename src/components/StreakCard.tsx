import { Streak } from '@/lib/types'
import { getDaysActive } from '@/lib/utils'
import Link from 'next/link'

interface Props {
  streak: Streak
  rank?: number
  showLink?: boolean
}

export default function StreakCard({ streak, rank, showLink = true }: Props) {
  const days = getDaysActive(streak)
  const isActive = streak.status === 'active'

  const card = (
    <div
      className="nss-card p-4 group transition-all duration-200"
      style={{
        borderColor: isActive ? '#252525' : '#1E1E1E',
      }}
    >
      <div className="flex items-center gap-4">
        {/* Rank */}
        {rank !== undefined && (
          <div
            className="text-xs font-bold tabular-nums w-6 text-center flex-shrink-0"
            style={{
              color: rank === 1 ? '#FF5200' : rank === 2 ? '#888' : rank === 3 ? '#8B6914' : '#555',
              fontFamily: 'var(--font-space-grotesk)',
            }}
          >
            {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
          </div>
        )}

        {/* Avatar */}
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
          style={{
            background: isActive ? 'rgba(255,82,0,0.08)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${isActive ? 'rgba(255,82,0,0.2)' : '#1E1E1E'}`,
          }}
        >
          {streak.avatar}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span
              className="font-semibold text-sm text-white truncate"
              style={{ fontFamily: 'var(--font-space-grotesk)' }}
            >
              {streak.name}
            </span>
            {isActive && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-sm tracking-wider flex-shrink-0"
                style={{ background: 'rgba(255,82,0,0.15)', color: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
                ACTIVE
              </span>
            )}
            {!isActive && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-sm tracking-wider flex-shrink-0"
                style={{ background: 'rgba(226,55,68,0.15)', color: '#E23744', fontFamily: 'var(--font-space-grotesk)' }}>
                CAVED
              </span>
            )}
          </div>
          <div className="text-xs" style={{ color: '#555' }}>
            {streak.city}
          </div>
        </div>

        {/* Days counter */}
        <div className="text-right flex-shrink-0">
          <div
            className="streak-number font-bold leading-none"
            style={{
              fontSize: '2rem',
              color: isActive ? '#FF5200' : '#333',
              fontFamily: 'var(--font-space-grotesk)',
            }}
          >
            {days}
          </div>
          <div className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: '#444' }}>
            {isActive ? (days === 1 ? 'day' : 'days') : 'survived'}
          </div>
        </div>

        {/* Status emoji */}
        <div className="text-xl flex-shrink-0 w-8 text-center">
          {isActive ? (
            <span className="flame-pulse">🔥</span>
          ) : (
            <span>💀</span>
          )}
        </div>
      </div>

      {/* Streak bar */}
      <div className="mt-3 flex gap-0.5">
        {Array.from({ length: Math.min(streak.pledgeDays, 30) }).map((_, i) => {
          const startDate = new Date(streak.startDate)
          const barDate = new Date(startDate)
          barDate.setDate(startDate.getDate() + i)
          const barDateStr = barDate.toISOString().split('T')[0]
          const survived = streak.checkIns.includes(barDateStr)
          const today = new Date().toISOString().split('T')[0]
          const isPast = barDateStr <= today
          const isFuture = barDateStr > today

          return (
            <div
              key={i}
              className="flex-1 h-1 rounded-full"
              style={{
                background: isFuture
                  ? '#1E1E1E'
                  : survived
                  ? '#FF5200'
                  : streak.status === 'broken' && barDateStr === streak.brokenDate
                  ? '#E23744'
                  : isPast
                  ? 'rgba(255,82,0,0.2)'
                  : '#1E1E1E',
              }}
            />
          )
        })}
      </div>
    </div>
  )

  if (showLink) {
    return (
      <Link href={`/streak/${streak.username}`} className="block hover:scale-[1.005] transition-transform duration-150">
        {card}
      </Link>
    )
  }
  return card
}
