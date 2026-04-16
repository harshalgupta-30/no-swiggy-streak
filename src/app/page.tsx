'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import Link from 'next/link'
import Nav from '@/components/Nav'
import { seedFakeData, getAllStreaks } from '@/lib/storage'
import { getDaysActive } from '@/lib/utils'
import { Streak } from '@/lib/types'

const MOCK_STREAKS = [
  { name: 'Priya S.', city: 'Delhi NCR', days: 18, avatar: '🦁', status: 'active' as const },
  { name: 'Rahul K.', city: 'Mumbai', days: 14, avatar: '🐯', status: 'active' as const },
  { name: 'Ankit P.', city: 'Bengaluru', days: 3, avatar: '🦊', status: 'broken' as const },
]

const STATS = [
  { label: 'Active Streaks', value: '2,841' },
  { label: 'Days Resisted', value: '48.2K' },
  { label: 'Money Saved', value: '₹14.3L' },
]

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null)
  const [topStreaks, setTopStreaks] = useState<Streak[]>([])
  const [counter, setCounter] = useState(0)
  const statsInView = useInView(heroRef, { once: true })

  useEffect(() => {
    seedFakeData()
    const all = getAllStreaks()
    const sorted = all
      .filter((s) => s.status === 'active')
      .sort((a, b) => getDaysActive(b) - getDaysActive(a))
      .slice(0, 3)
    setTopStreaks(sorted)
  }, [])

  useEffect(() => {
    if (!statsInView) return
    const target = 2841
    const duration = 1800
    const step = 16
    const increment = Math.ceil(target / (duration / step))
    const interval = setInterval(() => {
      setCounter((prev) => {
        if (prev >= target) { clearInterval(interval); return target }
        return Math.min(prev + increment, target)
      })
    }, step)
    return () => clearInterval(interval)
  }, [statsInView])

  return (
    <div className="min-h-dvh bg-[#0D0D0D] bg-grid">
      <Nav />

      {/* ── Hero ── */}
      <section className="relative pt-28 pb-20 px-4 overflow-hidden" ref={heroRef}>
        <div
          className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(255,82,0,0.1) 0%, transparent 70%)',
            filter: 'blur(80px)',
          }}
        />

        <div className="max-w-3xl mx-auto text-center relative">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 mb-8 text-xs font-semibold tracking-widest uppercase"
            style={{
              background: 'rgba(255,82,0,0.08)',
              border: '1px solid rgba(255,82,0,0.2)',
              color: '#FF5200',
              fontFamily: 'var(--font-space-grotesk)',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5200] animate-pulse" />
            {counter > 0 ? counter.toLocaleString() : '2,841'} active streaks
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-5xl sm:text-7xl font-black tracking-tight leading-none mb-6"
            style={{ fontFamily: 'var(--font-space-grotesk)', letterSpacing: '-0.03em' }}
          >
            Stop feeding{' '}
            <span className="orange-glow" style={{ color: '#FF5200' }}>
              the algorithm.
            </span>
            <br />
            <span style={{ color: '#ffffff' }}>Start a streak.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="text-lg sm:text-xl mb-10 max-w-xl mx-auto leading-relaxed"
            style={{ color: '#888', fontFamily: 'var(--font-inter)' }}
          >
            You and your friends. No Swiggy. No Zomato. Every day you resist, your number goes up.{' '}
            <em>Who lasts longest?</em>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="flex flex-col sm:flex-row gap-3 justify-center items-stretch sm:items-center"
          >
            <Link
              href="/create"
              className="px-8 py-4 text-base font-black text-black press-effect glow-active text-center"
              style={{ background: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}
            >
              START MY STREAK →
            </Link>
            <Link
              href="/leaderboard"
              className="px-8 py-4 text-base font-semibold press-effect text-center"
              style={{ border: '1px solid #252525', color: '#888', fontFamily: 'var(--font-space-grotesk)' }}
            >
              View Leaderboard
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-10 flex items-center justify-center gap-3"
          >
            <div className="flex -space-x-2">
              {['🦁', '🐯', '🚀', '💎', '⚡'].map((e, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm border-2 border-[#0D0D0D]"
                  style={{ background: '#1A1A1A' }}
                >
                  {e}
                </div>
              ))}
            </div>
            <span className="text-sm" style={{ color: '#555' }}>
              Priya, Rahul, Aditya + 2.8K others holding strong
            </span>
          </motion.div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-10 px-4 border-y border-[#1A1A1A]">
        <div className="max-w-3xl mx-auto grid grid-cols-3 gap-4">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-2xl sm:text-4xl font-black streak-number"
                style={{ color: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
                {stat.value}
              </div>
              <div className="text-[10px] sm:text-xs mt-1 uppercase tracking-widest" style={{ color: '#444' }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <span
              className="text-xs font-bold tracking-widest uppercase px-3 py-1"
              style={{ color: '#FF5200', border: '1px solid rgba(255,82,0,0.2)', fontFamily: 'var(--font-space-grotesk)' }}
            >
              HOW IT WORKS
            </span>
          </motion.div>

          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { step: '01', title: 'Make the pledge', desc: 'Set your target — 7, 14, 21, or 30 days. Choose your avatar. Touch grass.', emoji: '✍️' },
              { step: '02', title: 'Share the link', desc: 'Send your streak page to friends. Dare them to join. Shame is a motivator.', emoji: '🔗' },
              { step: '03', title: 'Hold the line', desc: 'Check in daily. Watch your number climb. Cave and face the 💀.', emoji: '💪' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="nss-card p-6"
              >
                <div className="text-3xl mb-4">{item.emoji}</div>
                <div className="text-xs font-bold mb-2 tracking-widest" style={{ color: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
                  {item.step}
                </div>
                <h3 className="text-base font-bold mb-2" style={{ fontFamily: 'var(--font-space-grotesk)' }}>{item.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#666' }}>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Live streaks ── */}
      <section className="py-10 px-4 pb-20">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-8 flex items-center justify-between"
          >
            <div>
              <h2 className="text-2xl font-black tracking-tight" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                Who&apos;s holding right now
              </h2>
              <p className="text-sm mt-1" style={{ color: '#555' }}>
                Suspiciously strong wills. Must be lying.
              </p>
            </div>
            <Link href="/leaderboard" className="text-xs font-semibold px-3 py-1.5 press-effect"
              style={{ color: '#FF5200', border: '1px solid rgba(255,82,0,0.2)', fontFamily: 'var(--font-space-grotesk)' }}>
              SEE ALL →
            </Link>
          </motion.div>

          <div className="space-y-2">
            {(topStreaks.length > 0 ? topStreaks : MOCK_STREAKS).map((streak, i) => {
              const days = topStreaks.length > 0
                ? getDaysActive(streak as Streak)
                : (streak as typeof MOCK_STREAKS[0]).days
              const isActive = streak.status === 'active'
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  {topStreaks.length > 0 ? (
                    <Link href={`/streak/${(streak as Streak).username}`}>
                      <StreakRow streak={streak} days={days} rank={i + 1} isActive={isActive} />
                    </Link>
                  ) : (
                    <StreakRow streak={streak} days={days} rank={i + 1} isActive={isActive} />
                  )}
                </motion.div>
              )
            })}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-10 text-center"
          >
            <Link href="/create"
              className="inline-block px-10 py-4 text-base font-black text-black press-effect glow-active"
              style={{ background: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
              START MY STREAK →
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Confession teaser ── */}
      <section className="py-16 px-4 border-t border-[#1A1A1A]" style={{ background: 'rgba(226,55,68,0.03)' }}>
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="text-5xl mb-4">💀</div>
            <h2 className="text-3xl font-black mb-4 tracking-tight"
              style={{ fontFamily: 'var(--font-space-grotesk)', color: '#E23744' }}>
              The 2am biryani always wins.
            </h2>
            <p className="text-base max-w-md mx-auto mb-2 leading-relaxed" style={{ color: '#666' }}>
              Eventually someone caves. It&apos;s always butter chicken at 11:47pm. The confession button
              is waiting. Dramatic. Unforgiving. Honest.
            </p>
            <p className="text-sm" style={{ color: '#444' }}>(We&apos;ve all been there.)</p>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-8 px-4 border-t border-[#1A1A1A]">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[#FF5200]">🍽</span>
            <span className="text-xs font-bold tracking-tight" style={{ color: '#444', fontFamily: 'var(--font-space-grotesk)' }}>
              NO SWIGGY STREAK
            </span>
          </div>
          <p className="text-xs text-center" style={{ color: '#333' }}>
            Made by a Gurgaon APM who ordered Swiggy 14 days straight. Then 15.
          </p>
          <div className="flex gap-4">
            <Link href="/create" className="text-xs" style={{ color: '#444' }}>Start</Link>
            <Link href="/leaderboard" className="text-xs" style={{ color: '#444' }}>Leaderboard</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

function StreakRow({
  streak,
  days,
  rank,
  isActive,
}: {
  streak: { name: string; city: string; avatar: string; status: string }
  days: number
  rank: number
  isActive: boolean
}) {
  return (
    <div className="nss-card p-4 flex items-center gap-4 hover:border-[#333] transition-colors cursor-pointer">
      <div className="text-xs font-bold w-6 text-center"
        style={{ color: rank === 1 ? '#FF5200' : rank === 2 ? '#888' : '#555', fontFamily: 'var(--font-space-grotesk)' }}>
        {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '#3'}
      </div>
      <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
        style={{ background: isActive ? 'rgba(255,82,0,0.08)' : 'rgba(226,55,68,0.08)', border: `1px solid ${isActive ? 'rgba(255,82,0,0.2)' : 'rgba(226,55,68,0.2)'}` }}>
        {streak.avatar}
      </div>
      <div className="flex-1">
        <div className="font-semibold text-sm" style={{ fontFamily: 'var(--font-space-grotesk)' }}>{streak.name}</div>
        <div className="text-xs" style={{ color: '#555' }}>{streak.city}</div>
      </div>
      <div className="text-right">
        <div className="streak-number font-black text-3xl leading-none"
          style={{ color: isActive ? '#FF5200' : '#E23744', fontFamily: 'var(--font-space-grotesk)' }}>
          {days}
        </div>
        <div className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: '#444' }}>days</div>
      </div>
      <div className="text-xl w-8 text-center">
        {isActive ? <span className="flame-pulse">🔥</span> : <span>💀</span>}
      </div>
    </div>
  )
}
