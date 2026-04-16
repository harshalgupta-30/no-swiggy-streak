'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import Nav from '@/components/Nav'
import { Streak } from '@/lib/types'
import { getStreakByUsername, updateStreak, getCurrentUsername, getAllStreaks } from '@/lib/storage'
import { getDaysActive, hasCheckedInToday, getToday, getLast7Days, getDayLabel, getShareUrl, formatDate } from '@/lib/utils'

export default function StreakPage() {
  const { username } = useParams<{ username: string }>()
  const searchParams = useSearchParams()
  const isNew = searchParams.get('new') === '1'

  const [streak, setStreak] = useState<Streak | null>(null)
  const [loading, setLoading] = useState(true)
  const [isOwner, setIsOwner] = useState(false)
  const [flashRed, setFlashRed] = useState(false)
  const [showConfession, setShowConfession] = useState(false)
  const [confessed, setConfessed] = useState(false)
  const [survived, setSurvived] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showNewBanner, setShowNewBanner] = useState(isNew)
  const [friendStreaks, setFriendStreaks] = useState<Streak[]>([])
  const pageRef = useRef<HTMLDivElement>(null)

  const loadStreak = useCallback(() => {
    const s = getStreakByUsername(username)
    if (s) {
      setStreak(s)
      const current = getCurrentUsername()
      setIsOwner(current === s.username)

      // Load friends
      if (s.friendUsernames.length > 0) {
        const all = getAllStreaks()
        const friends = all.filter(a => s.friendUsernames.includes(a.username))
        setFriendStreaks(friends)
      }
    }
    setLoading(false)
  }, [username])

  useEffect(() => {
    loadStreak()
  }, [loadStreak])

  useEffect(() => {
    if (showNewBanner) {
      const t = setTimeout(() => setShowNewBanner(false), 4000)
      return () => clearTimeout(t)
    }
  }, [showNewBanner])

  const handleSurvived = () => {
    if (!streak || !isOwner) return
    if (hasCheckedInToday(streak)) return
    const updated = updateStreak(streak.id, {
      checkIns: [...streak.checkIns, getToday()],
    })
    if (updated) {
      setStreak(updated)
      setSurvived(true)
      setTimeout(() => setSurvived(false), 3000)
    }
  }

  const handleConfess = () => {
    if (!streak || !isOwner) return
    setFlashRed(true)
    setConfessed(true)
    setTimeout(() => setFlashRed(false), 1200)
    setTimeout(() => {
      const updated = updateStreak(streak.id, {
        status: 'broken',
        brokenDate: getToday(),
      })
      if (updated) setStreak(updated)
      setShowConfession(false)
    }, 1200)
  }

  const handleCopyLink = async () => {
    const url = getShareUrl(username)
    await navigator.clipboard.writeText(url).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleShare = () => {
    const url = getShareUrl(username)
    const text = streak
      ? `I'm on day ${getDaysActive(streak)} of my No Swiggy Streak 🔥 Can you beat me? ${url}`
      : url
    if (navigator.share) {
      navigator.share({ title: 'No Swiggy Streak', text, url })
    } else {
      handleCopyLink()
    }
  }

  if (loading) {
    return (
      <div className="min-h-dvh bg-[#0D0D0D] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-[#FF5200] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!streak) {
    return (
      <div className="min-h-dvh bg-[#0D0D0D] bg-grid flex flex-col">
        <Nav />
        <div className="flex-1 flex items-center justify-center px-4 text-center">
          <div>
            <div className="text-6xl mb-4">🤔</div>
            <h1 className="text-2xl font-black mb-2" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
              Streak not found.
            </h1>
            <p className="text-sm mb-6" style={{ color: '#666' }}>
              Either they never started or they&apos;re too embarrassed to show up.
            </p>
            <Link href="/create"
              className="inline-block px-6 py-3 text-sm font-black text-black press-effect"
              style={{ background: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
              START YOUR OWN →
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const days = getDaysActive(streak)
  const isActive = streak.status === 'active'
  const checkedInToday = hasCheckedInToday(streak)
  const last7 = getLast7Days()
  const progress = Math.min((days / streak.pledgeDays) * 100, 100)

  return (
    <div
      ref={pageRef}
      className={`min-h-dvh bg-[#0D0D0D] bg-grid ${flashRed ? 'flash-red' : ''}`}
    >
      <Nav />

      {/* New streak banner */}
      <AnimatePresence>
        {showNewBanner && (
          <motion.div
            initial={{ opacity: 0, y: -60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -60 }}
            className="fixed top-14 left-0 right-0 z-40 py-3 px-4 text-center text-sm font-semibold"
            style={{ background: '#FF5200', color: '#000', fontFamily: 'var(--font-space-grotesk)' }}
          >
            🔥 Streak created. Share this page with your friends. Let the games begin.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confession modal */}
      <AnimatePresence>
        {showConfession && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
            onClick={() => setShowConfession(false)}
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              className="w-full max-w-sm p-6"
              style={{ background: '#141414', border: '1px solid rgba(226,55,68,0.4)' }}
              onClick={e => e.stopPropagation()}
            >
              <div className="text-center mb-6">
                <div className="text-5xl mb-3 skull-shake">💀</div>
                <h3 className="text-xl font-black mb-2" style={{ fontFamily: 'var(--font-space-grotesk)', color: '#E23744' }}>
                  You gave in.
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: '#666' }}>
                  The butter chicken won. Your streak of{' '}
                  <span style={{ color: '#fff', fontWeight: 700 }}>{days} days</span> is about to end.
                  This is permanent.
                </p>
              </div>
              <button
                onClick={handleConfess}
                className="w-full py-4 text-base font-black mb-3 press-effect"
                style={{ background: '#E23744', color: '#fff', fontFamily: 'var(--font-space-grotesk)' }}
              >
                I gave in. The butter chicken won. 😔
              </button>
              <button
                onClick={() => setShowConfession(false)}
                className="w-full py-3 text-sm font-semibold press-effect"
                style={{ border: '1px solid #252525', color: '#888', fontFamily: 'var(--font-space-grotesk)' }}
              >
                Wait, I resisted. False alarm.
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pt-20 pb-20 px-4">
        <div className="max-w-lg mx-auto">

          {/* ── Profile header ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 mb-8"
          >
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-3xl flex-shrink-0"
              style={{
                background: isActive ? 'rgba(255,82,0,0.1)' : 'rgba(226,55,68,0.1)',
                border: `2px solid ${isActive ? 'rgba(255,82,0,0.4)' : 'rgba(226,55,68,0.4)'}`,
              }}
            >
              {streak.avatar}
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-black" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                {streak.name}
              </h1>
              <div className="flex items-center gap-2 text-sm" style={{ color: '#666' }}>
                <span>{streak.city}</span>
                <span style={{ color: '#333' }}>·</span>
                <span>{streak.pledgeDays}d pledge</span>
                <span style={{ color: '#333' }}>·</span>
                <span>Since {formatDate(streak.startDate)}</span>
              </div>
            </div>
            {/* Status badge */}
            <div
              className="px-3 py-1.5 text-xs font-black tracking-widest uppercase badge-pop"
              style={{
                background: isActive ? 'rgba(255,82,0,0.12)' : 'rgba(226,55,68,0.12)',
                border: `1px solid ${isActive ? 'rgba(255,82,0,0.4)' : 'rgba(226,55,68,0.4)'}`,
                color: isActive ? '#FF5200' : '#E23744',
                fontFamily: 'var(--font-space-grotesk)',
              }}
            >
              {isActive ? 'HOLDING 🔥' : 'CAVED 💀'}
            </div>
          </motion.div>

          {/* ── Giant streak counter ── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="nss-card mb-4 text-center py-12 px-6 relative overflow-hidden"
            style={{ border: `1px solid ${isActive ? 'rgba(255,82,0,0.15)' : 'rgba(226,55,68,0.15)'}` }}
          >
            {/* Background number shadow */}
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
              style={{
                fontSize: '280px',
                fontFamily: 'var(--font-space-grotesk)',
                fontWeight: 900,
                color: isActive ? 'rgba(255,82,0,0.03)' : 'rgba(226,55,68,0.03)',
                lineHeight: 1,
                letterSpacing: '-0.05em',
              }}
            >
              {days}
            </div>

            <div className="relative">
              {/* Emoji */}
              <div className="text-4xl mb-2">
                {isActive ? (
                  <span className="flame-pulse">🔥</span>
                ) : (
                  <span className="skull-shake">💀</span>
                )}
              </div>

              {/* Days number */}
              <div
                className="streak-number font-black count-in orange-glow"
                style={{
                  fontSize: 'clamp(80px, 22vw, 140px)',
                  lineHeight: 1,
                  color: isActive ? '#FF5200' : '#E23744',
                  fontFamily: 'var(--font-space-grotesk)',
                  letterSpacing: '-0.04em',
                }}
              >
                {days}
              </div>

              <div
                className="text-sm font-semibold uppercase tracking-widest mt-2"
                style={{ color: isActive ? '#FF5200' : '#E23744', opacity: 0.7, fontFamily: 'var(--font-space-grotesk)' }}
              >
                {isActive ? 'DAYS SURVIVED' : 'DAYS SURVIVED BEFORE CAVING'}
              </div>

              {/* Progress to goal */}
              <div className="mt-6">
                <div className="flex justify-between text-xs mb-2" style={{ color: '#555', fontFamily: 'var(--font-space-grotesk)' }}>
                  <span>Progress to {streak.pledgeDays}d goal</span>
                  <span style={{ color: isActive ? '#FF5200' : '#E23744' }}>{Math.round(progress)}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full" style={{ background: '#252525' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                    className="h-full rounded-full"
                    style={{ background: isActive ? '#FF5200' : '#E23744' }}
                  />
                </div>
              </div>

              {/* Streak complete badge */}
              {isActive && days >= streak.pledgeDays && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4 inline-block px-4 py-2 text-sm font-black"
                  style={{ background: 'rgba(255,82,0,0.15)', border: '1px solid #FF5200', color: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}
                >
                  🏆 PLEDGE COMPLETE. ABSOLUTE LEGEND.
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* ── Streak history graph ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="nss-card p-5 mb-4"
          >
            <div className="text-xs font-bold mb-4 tracking-widest uppercase" style={{ color: '#555', fontFamily: 'var(--font-space-grotesk)' }}>
              LAST 7 DAYS
            </div>
            <div className="flex gap-1.5 items-end h-14">
              {last7.map((day) => {
                const checked = streak.checkIns.includes(day)
                const isBroken = streak.brokenDate === day
                const isToday = day === getToday()
                const startDate = new Date(streak.startDate).toISOString().split('T')[0]
                const beforeStart = day < startDate

                return (
                  <div key={day} className="flex-1 flex flex-col items-center gap-1">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: beforeStart ? 4 : checked ? '100%' : isBroken ? '30%' : isToday ? '15%' : '10%' }}
                      transition={{ duration: 0.4, delay: 0.1 }}
                      className="w-full rounded-sm"
                      style={{
                        background: beforeStart
                          ? '#1A1A1A'
                          : checked
                          ? '#FF5200'
                          : isBroken
                          ? '#E23744'
                          : isToday
                          ? 'rgba(255,82,0,0.3)'
                          : '#252525',
                        minHeight: 4,
                      }}
                      title={day}
                    />
                    <div className="text-[10px] uppercase" style={{ color: isToday ? '#FF5200' : '#444', fontFamily: 'var(--font-space-grotesk)' }}>
                      {getDayLabel(day)}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-sm" style={{ background: '#FF5200' }} />
                <span className="text-[10px]" style={{ color: '#555' }}>Survived</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-sm" style={{ background: '#E23744' }} />
                <span className="text-[10px]" style={{ color: '#555' }}>Caved</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-sm" style={{ background: '#252525' }} />
                <span className="text-[10px]" style={{ color: '#555' }}>Missed check-in</span>
              </div>
            </div>
          </motion.div>

          {/* ── Actions (owner only) ── */}
          {isOwner && isActive && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-3 mb-4"
            >
              <div className="text-xs font-bold mb-3 tracking-widest uppercase" style={{ color: '#555', fontFamily: 'var(--font-space-grotesk)' }}>
                TODAY&apos;S CHECK-IN
              </div>

              {/* Survived button */}
              <AnimatePresence mode="wait">
                {survived ? (
                  <motion.div
                    key="survived-success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full py-4 text-base font-black text-center"
                    style={{ background: 'rgba(255,82,0,0.1)', border: '1px solid rgba(255,82,0,0.4)', color: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}
                  >
                    ✅ Logged. Held strong today. 🔥
                  </motion.div>
                ) : (
                  <motion.button
                    key="survived-btn"
                    onClick={handleSurvived}
                    disabled={checkedInToday}
                    className="w-full py-4 text-base font-black press-effect transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      background: checkedInToday ? '#141414' : '#FF5200',
                      color: checkedInToday ? '#555' : '#000',
                      border: checkedInToday ? '1px solid #252525' : 'none',
                      fontFamily: 'var(--font-space-grotesk)',
                    }}
                  >
                    {checkedInToday ? '✅ Already checked in today' : 'I SURVIVED TODAY ✅'}
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Confession button */}
              {!checkedInToday && (
                <button
                  onClick={() => setShowConfession(true)}
                  className="w-full py-3 text-sm font-semibold press-effect transition-all"
                  style={{ border: '1px solid rgba(226,55,68,0.3)', color: '#E23744', background: 'rgba(226,55,68,0.04)', fontFamily: 'var(--font-space-grotesk)' }}
                >
                  I gave in. The butter chicken won. 😔
                </button>
              )}
            </motion.div>
          )}

          {/* Broken state message */}
          {isOwner && !isActive && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="nss-card p-5 mb-4 text-center"
              style={{ border: '1px solid rgba(226,55,68,0.2)' }}
            >
              <div className="text-3xl mb-2">💀</div>
              <p className="text-sm" style={{ color: '#666' }}>
                You survived {days} days. That&apos;s actually respectable.<br />
                <Link href="/create" className="font-semibold" style={{ color: '#FF5200' }}>
                  Start a new streak →
                </Link>
              </p>
            </motion.div>
          )}

          {/* ── Share / Challenge ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="nss-card p-5 mb-4"
          >
            <div className="text-xs font-bold mb-1 tracking-widest uppercase" style={{ color: '#555', fontFamily: 'var(--font-space-grotesk)' }}>
              CHALLENGE A FRIEND
            </div>
            <p className="text-xs mb-4" style={{ color: '#444' }}>
              Send this. Make it personal. Losers buy dinner.
            </p>
            <div className="flex gap-2">
              <div
                className="flex-1 px-3 py-2.5 text-xs truncate"
                style={{ background: '#0D0D0D', border: '1px solid #252525', color: '#666', fontFamily: 'var(--font-inter)' }}
              >
                noswiggystreak.vercel.app/streak/{username}
              </div>
              <button
                onClick={handleCopyLink}
                className="px-4 py-2.5 text-xs font-bold press-effect transition-all flex-shrink-0"
                style={{
                  background: copied ? 'rgba(255,82,0,0.15)' : '#252525',
                  color: copied ? '#FF5200' : '#888',
                  border: `1px solid ${copied ? 'rgba(255,82,0,0.4)' : '#333'}`,
                  fontFamily: 'var(--font-space-grotesk)',
                }}
              >
                {copied ? '✓ COPIED' : 'COPY'}
              </button>
            </div>
            <button
              onClick={handleShare}
              className="w-full mt-2 py-3 text-sm font-bold press-effect"
              style={{ background: '#1A1A1A', border: '1px solid #252525', color: '#888', fontFamily: 'var(--font-space-grotesk)' }}
            >
              📲 Share via WhatsApp / Instagram
            </button>
          </motion.div>

          {/* ── Friends on challenge ── */}
          {friendStreaks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="nss-card p-5 mb-4"
            >
              <div className="text-xs font-bold mb-4 tracking-widest uppercase" style={{ color: '#555', fontFamily: 'var(--font-space-grotesk)' }}>
                FRIENDS ON THIS CHALLENGE ({friendStreaks.length})
              </div>
              <div className="space-y-2">
                {friendStreaks.map(f => {
                  const fDays = getDaysActive(f)
                  const fActive = f.status === 'active'
                  return (
                    <Link key={f.id} href={`/streak/${f.username}`} className="flex items-center gap-3 p-3 hover:bg-[#1A1A1A] transition-colors">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
                        style={{ background: fActive ? 'rgba(255,82,0,0.08)' : 'rgba(226,55,68,0.08)' }}>
                        {f.avatar}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold" style={{ fontFamily: 'var(--font-space-grotesk)' }}>{f.name}</div>
                      </div>
                      <div className="text-right">
                        <div className="streak-number text-xl font-black" style={{ color: fActive ? '#FF5200' : '#E23744', fontFamily: 'var(--font-space-grotesk)' }}>
                          {fDays}
                        </div>
                      </div>
                      <div>{fActive ? <span className="flame-pulse">🔥</span> : '💀'}</div>
                    </Link>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* ── Leaderboard CTA ── */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex gap-3"
          >
            <Link href="/leaderboard"
              className="flex-1 py-3 text-sm font-bold text-center press-effect"
              style={{ border: '1px solid #252525', color: '#888', fontFamily: 'var(--font-space-grotesk)' }}>
              🏆 Leaderboard
            </Link>
            {!isOwner && (
              <Link href="/create"
                className="flex-1 py-3 text-sm font-black text-center text-black press-effect"
                style={{ background: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
                START MY OWN →
              </Link>
            )}
          </motion.div>

        </div>
      </div>
    </div>
  )
}
