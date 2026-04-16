'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import Nav from '@/components/Nav'
import { Streak, CITIES, City } from '@/lib/types'
import { getAllStreaks, seedFakeData, getCurrentUsername } from '@/lib/storage'
import { getDaysActive } from '@/lib/utils'

export default function LeaderboardPage() {
  const [allStreaks, setAllStreaks] = useState<Streak[]>([])
  const [cityFilter, setCityFilter] = useState<City | 'All'>('All')
  const [showBroken, setShowBroken] = useState(false)
  const [currentUsername, setCurrentUsername] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    seedFakeData()
    const streaks = getAllStreaks()
    setAllStreaks(streaks)
    setCurrentUsername(getCurrentUsername())
    setLoaded(true)
  }, [])

  const active = allStreaks
    .filter(s => s.status === 'active')
    .filter(s => cityFilter === 'All' || s.city === cityFilter)
    .sort((a, b) => getDaysActive(b) - getDaysActive(a))

  const broken = allStreaks
    .filter(s => s.status === 'broken')
    .filter(s => cityFilter === 'All' || s.city === cityFilter)
    .sort((a, b) => getDaysActive(b) - getDaysActive(a))

  const displayed = [...active, ...(showBroken ? broken : [])]
  const totalActive = allStreaks.filter(s => s.status === 'active').length
  const totalDays = allStreaks.reduce((acc, s) => acc + getDaysActive(s), 0)
  const longestStreak = active[0] ? getDaysActive(active[0]) : 0

  const cityFilters: (City | 'All')[] = ['All', 'Delhi NCR', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune', 'Other']

  return (
    <div className="min-h-dvh bg-[#0D0D0D] bg-grid">
      <Nav />

      <div className="pt-20 pb-20 px-4">
        <div className="max-w-2xl mx-auto">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="mb-2 text-xs font-bold tracking-widest uppercase" style={{ color: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
              HALL OF RESISTANCE
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-2"
              style={{ fontFamily: 'var(--font-space-grotesk)', letterSpacing: '-0.02em' }}>
              Leaderboard
            </h1>
            <p className="text-sm" style={{ color: '#666' }}>
              Sorted by days survived. The weak have been noted.
            </p>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-3 gap-3 mb-6"
          >
            {[
              { label: 'Holding Strong', value: totalActive, suffix: '' },
              { label: 'Total Days', value: totalDays, suffix: '' },
              { label: 'Longest Streak', value: longestStreak, suffix: 'd' },
            ].map((stat, i) => (
              <div key={i} className="nss-card p-4 text-center">
                <div className="streak-number text-2xl sm:text-3xl font-black"
                  style={{ color: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
                  {stat.value}{stat.suffix}
                </div>
                <div className="text-[10px] uppercase tracking-widest mt-1" style={{ color: '#444' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>

          {/* City filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-6 overflow-x-auto pb-1"
          >
            <div className="flex gap-2 w-max">
              {cityFilters.map(c => (
                <button
                  key={c}
                  onClick={() => setCityFilter(c)}
                  className="px-3 py-1.5 text-xs font-semibold whitespace-nowrap press-effect transition-all"
                  style={{
                    background: cityFilter === c ? 'rgba(255,82,0,0.12)' : '#141414',
                    border: `1px solid ${cityFilter === c ? 'rgba(255,82,0,0.4)' : '#252525'}`,
                    color: cityFilter === c ? '#FF5200' : '#888',
                    fontFamily: 'var(--font-space-grotesk)',
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Empty state */}
          {loaded && displayed.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="text-5xl mb-4">🕵️</div>
              <h3 className="text-xl font-black mb-2" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                No one&apos;s cheating yet.
              </h3>
              <p className="text-sm mb-6" style={{ color: '#666' }}>Suspicious.</p>
              <Link href="/create"
                className="inline-block px-6 py-3 text-sm font-black text-black press-effect"
                style={{ background: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
                BE THE FIRST →
              </Link>
            </motion.div>
          )}

          {/* List */}
          <div className="space-y-2">
            {/* Active streaks */}
            {active.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-xs font-bold mb-3 flex items-center gap-2"
                style={{ color: '#444', fontFamily: 'var(--font-space-grotesk)' }}
              >
                <span className="tracking-widest uppercase">HOLDING STRONG</span>
                <span className="px-1.5 py-0.5 text-[10px]"
                  style={{ background: 'rgba(255,82,0,0.1)', color: '#FF5200', border: '1px solid rgba(255,82,0,0.2)' }}>
                  {active.length}
                </span>
              </motion.div>
            )}

            <AnimatePresence>
              {active.map((streak, i) => (
                <motion.div
                  key={streak.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.05, 0.5) }}
                  layout
                >
                  <LeaderboardRow
                    streak={streak}
                    rank={i + 1}
                    isCurrentUser={streak.username === currentUsername}
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Toggle broken */}
            {broken.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="pt-4"
              >
                <button
                  onClick={() => setShowBroken(!showBroken)}
                  className="w-full py-3 text-xs font-bold press-effect flex items-center justify-center gap-2 mb-3"
                  style={{
                    border: '1px solid #1E1E1E',
                    color: '#555',
                    background: '#0D0D0D',
                    fontFamily: 'var(--font-space-grotesk)',
                    letterSpacing: '0.05em',
                  }}
                >
                  💀 {showBroken ? 'HIDE' : 'SHOW'} THE FALLEN ({broken.length})
                  <span style={{ color: '#333' }}>{showBroken ? '↑' : '↓'}</span>
                </button>

                <AnimatePresence>
                  {showBroken && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-2"
                    >
                      {broken.map((streak, i) => (
                        <LeaderboardRow
                          key={streak.id}
                          streak={streak}
                          rank={active.length + i + 1}
                          isCurrentUser={streak.username === currentUsername}
                        />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </div>

          {/* CTA */}
          {loaded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-10 text-center"
            >
              <p className="text-sm mb-4" style={{ color: '#444' }}>
                Not on here yet?
              </p>
              <Link href="/create"
                className="inline-block px-8 py-4 text-base font-black text-black press-effect glow-active"
                style={{ background: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
                CLAIM YOUR SPOT →
              </Link>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}

function LeaderboardRow({
  streak,
  rank,
  isCurrentUser,
}: {
  streak: Streak
  rank: number
  isCurrentUser: boolean
}) {
  const days = getDaysActive(streak)
  const isActive = streak.status === 'active'
  const isTop3 = rank <= 3 && isActive

  return (
    <Link href={`/streak/${streak.username}`}>
      <div
        className="nss-card p-4 flex items-center gap-3 hover:border-[#333] transition-all duration-150 group"
        style={{
          borderColor: isCurrentUser
            ? 'rgba(255,82,0,0.35)'
            : isTop3
            ? 'rgba(255,82,0,0.12)'
            : '#252525',
          background: isCurrentUser ? 'rgba(255,82,0,0.04)' : '#141414',
        }}
      >
        {/* Rank */}
        <div
          className="text-xs font-black w-8 text-center flex-shrink-0 streak-number"
          style={{
            color:
              rank === 1 ? '#FF5200'
              : rank === 2 ? '#AAAAAA'
              : rank === 3 ? '#8B6914'
              : '#333',
            fontFamily: 'var(--font-space-grotesk)',
            fontSize: rank <= 3 ? '1.1rem' : '0.75rem',
          }}
        >
          {rank === 1 && isActive ? '🥇' : rank === 2 && isActive ? '🥈' : rank === 3 && isActive ? '🥉' : `#${rank}`}
        </div>

        {/* Avatar */}
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
          style={{
            background: isActive ? 'rgba(255,82,0,0.07)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${isActive ? 'rgba(255,82,0,0.15)' : '#1E1E1E'}`,
          }}
        >
          {streak.avatar}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm truncate" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
              {streak.name}
            </span>
            {isCurrentUser && (
              <span className="text-[9px] font-black px-1 py-0.5 flex-shrink-0"
                style={{ background: 'rgba(255,82,0,0.15)', color: '#FF5200', border: '1px solid rgba(255,82,0,0.3)', fontFamily: 'var(--font-space-grotesk)' }}>
                YOU
              </span>
            )}
          </div>
          <div className="text-[11px] mt-0.5" style={{ color: '#555' }}>
            {streak.city} · {streak.pledgeDays}d pledge
          </div>
          {/* Mini bar */}
          <div className="flex gap-0.5 mt-1.5">
            {Array.from({ length: Math.min(streak.pledgeDays, 20) }).map((_, i) => {
              const startDate = new Date(streak.startDate)
              const barDate = new Date(startDate)
              barDate.setDate(startDate.getDate() + i)
              const barDateStr = barDate.toISOString().split('T')[0]
              const survived = streak.checkIns.includes(barDateStr)
              const today = new Date().toISOString().split('T')[0]
              const isFuture = barDateStr > today
              return (
                <div
                  key={i}
                  className="flex-1 h-0.5 rounded-full"
                  style={{
                    background: isFuture ? '#1E1E1E' : survived ? '#FF5200' : streak.status === 'broken' && barDateStr >= (streak.brokenDate ?? '') ? '#E23744' : 'rgba(255,82,0,0.15)',
                  }}
                />
              )
            })}
          </div>
        </div>

        {/* Days */}
        <div className="text-right flex-shrink-0 mr-1">
          <div
            className="streak-number font-black leading-none"
            style={{
              fontSize: '2rem',
              color: isActive ? '#FF5200' : '#333',
              fontFamily: 'var(--font-space-grotesk)',
            }}
          >
            {days}
          </div>
          <div className="text-[9px] uppercase tracking-widest mt-0.5" style={{ color: '#444' }}>
            {isActive ? 'days' : 'fell'}
          </div>
        </div>

        {/* Status */}
        <div className="text-xl flex-shrink-0 w-7 text-center">
          {isActive ? <span className="flame-pulse">🔥</span> : <span>💀</span>}
        </div>
      </div>
    </Link>
  )
}
