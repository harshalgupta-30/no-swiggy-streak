'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Nav from '@/components/Nav'
import { CITIES, PLEDGE_OPTIONS, EMOJI_AVATARS } from '@/lib/types'
import { generateId, generateUsername, generateChallengeCode, getToday } from '@/lib/utils'
import { saveStreak, setCurrentUsername } from '@/lib/storage'
import { Streak } from '@/lib/types'

export default function CreatePage() {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [pledgeDays, setPledgeDays] = useState(14)
  const [avatar, setAvatar] = useState('🔥')
  const [loading, setLoading] = useState(false)
  const [nameError, setNameError] = useState('')

  const pledgeIndex = PLEDGE_OPTIONS.indexOf(pledgeDays)

  const handleStep1 = () => {
    if (!name.trim()) { setNameError('What do we call you?'); return }
    if (name.trim().length < 2) { setNameError('Need at least 2 characters.'); return }
    setNameError('')
    setStep(2)
  }

  const handleStep2 = () => {
    if (!city) return
    setStep(3)
  }

  const handleSubmit = async () => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))

    const username = generateUsername(name)
    const streak: Streak = {
      id: generateId(),
      username,
      name: name.trim(),
      city: city as Streak['city'],
      avatar,
      pledgeDays,
      startDate: getToday(),
      status: 'active',
      checkIns: [getToday()],
      challengeCode: generateChallengeCode(),
      friendUsernames: [],
      createdAt: new Date().toISOString(),
    }

    saveStreak(streak)
    setCurrentUsername(username)
    router.push(`/streak/${username}?new=1`)
  }

  return (
    <div className="min-h-dvh bg-[#0D0D0D] bg-grid">
      <Nav />

      <div className="pt-24 pb-20 px-4">
        <div className="max-w-lg mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10"
          >
            {/* Step indicator */}
            <div className="flex gap-2 mb-8">
              {[1, 2, 3].map(s => (
                <div key={s} className="flex-1 h-0.5 rounded-full transition-all duration-500"
                  style={{ background: s <= step ? '#FF5200' : '#252525' }} />
              ))}
            </div>

            <div className="mb-2 text-xs font-bold tracking-widest uppercase" style={{ color: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
              STEP {step} OF 3
            </div>
            <h1
              className="text-3xl sm:text-4xl font-black tracking-tight"
              style={{ fontFamily: 'var(--font-space-grotesk)', letterSpacing: '-0.02em' }}
            >
              {step === 1 && 'Who\'s making the pledge?'}
              {step === 2 && 'Where and how long?'}
              {step === 3 && 'Pick your warrior emoji.'}
            </h1>
            <p className="mt-2 text-sm" style={{ color: '#666' }}>
              {step === 1 && 'Your name goes on the leaderboard. Own it.'}
              {step === 2 && 'Your city matters. Delhi NCR has the most cheaters.'}
              {step === 3 && 'This is your public identity. Choose wisely.'}
            </p>
          </motion.div>

          {/* Steps */}
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
              >
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-2 tracking-wider uppercase"
                      style={{ color: '#888', fontFamily: 'var(--font-space-grotesk)' }}>
                      Your Name
                    </label>
                    <input
                      autoFocus
                      type="text"
                      value={name}
                      onChange={e => { setName(e.target.value); setNameError('') }}
                      onKeyDown={e => e.key === 'Enter' && handleStep1()}
                      placeholder="e.g. Rahul Sharma"
                      maxLength={30}
                      className="w-full px-4 py-4 text-base bg-[#141414] border border-[#252525] text-white placeholder-[#444] outline-none focus:border-[#FF5200] transition-colors duration-200"
                      style={{ fontFamily: 'var(--font-inter)' }}
                    />
                    {nameError && (
                      <p className="text-xs mt-2" style={{ color: '#E23744' }}>{nameError}</p>
                    )}
                  </div>

                  <button
                    onClick={handleStep1}
                    disabled={!name.trim()}
                    className="w-full py-4 text-base font-black text-black press-effect transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ background: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}
                  >
                    CONTINUE →
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
              >
                <div className="space-y-6">
                  {/* City */}
                  <div>
                    <label className="block text-xs font-semibold mb-3 tracking-wider uppercase"
                      style={{ color: '#888', fontFamily: 'var(--font-space-grotesk)' }}>
                      Your City
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {CITIES.map(c => (
                        <button
                          key={c}
                          onClick={() => setCity(c)}
                          className="px-4 py-3 text-sm font-semibold text-left transition-all press-effect"
                          style={{
                            background: city === c ? 'rgba(255,82,0,0.1)' : '#141414',
                            border: `1px solid ${city === c ? '#FF5200' : '#252525'}`,
                            color: city === c ? '#FF5200' : '#888',
                            fontFamily: 'var(--font-space-grotesk)',
                          }}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Pledge days */}
                  <div>
                    <label className="block text-xs font-semibold mb-1 tracking-wider uppercase"
                      style={{ color: '#888', fontFamily: 'var(--font-space-grotesk)' }}>
                      Pledge Duration
                    </label>
                    <p className="text-xs mb-4" style={{ color: '#444' }}>
                      How long can you actually hold? Be honest.
                    </p>

                    <div className="grid grid-cols-4 gap-2 mb-4">
                      {PLEDGE_OPTIONS.map(d => (
                        <button
                          key={d}
                          onClick={() => setPledgeDays(d)}
                          className="py-3 text-sm font-black transition-all press-effect"
                          style={{
                            background: pledgeDays === d ? '#FF5200' : '#141414',
                            border: `1px solid ${pledgeDays === d ? '#FF5200' : '#252525'}`,
                            color: pledgeDays === d ? '#000' : '#888',
                            fontFamily: 'var(--font-space-grotesk)',
                          }}
                        >
                          {d}d
                        </button>
                      ))}
                    </div>

                    {/* Pledge difficulty label */}
                    <div className="text-center text-xs" style={{ color: '#555' }}>
                      {pledgeDays === 7 && '👶 Beginner. Warm-up round.'}
                      {pledgeDays === 14 && '💪 Solid. This is where people crack.'}
                      {pledgeDays === 21 && '🔥 Ambitious. We respect it.'}
                      {pledgeDays === 30 && '💀 Delusional. Love the confidence.'}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setStep(1)}
                      className="px-6 py-4 text-sm font-semibold press-effect"
                      style={{ border: '1px solid #252525', color: '#888', fontFamily: 'var(--font-space-grotesk)' }}
                    >
                      ← BACK
                    </button>
                    <button
                      onClick={handleStep2}
                      disabled={!city}
                      className="flex-1 py-4 text-base font-black text-black press-effect disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ background: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}
                    >
                      CONTINUE →
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
              >
                <div className="space-y-6">
                  {/* Avatar grid */}
                  <div>
                    <label className="block text-xs font-semibold mb-3 tracking-wider uppercase"
                      style={{ color: '#888', fontFamily: 'var(--font-space-grotesk)' }}>
                      Choose Your Avatar
                    </label>
                    <div className="grid grid-cols-6 gap-2">
                      {EMOJI_AVATARS.map(e => (
                        <button
                          key={e}
                          onClick={() => setAvatar(e)}
                          className="aspect-square flex items-center justify-center text-2xl transition-all press-effect"
                          style={{
                            background: avatar === e ? 'rgba(255,82,0,0.12)' : '#141414',
                            border: `1px solid ${avatar === e ? '#FF5200' : '#252525'}`,
                            transform: avatar === e ? 'scale(1.1)' : 'scale(1)',
                          }}
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preview card */}
                  <div
                    className="nss-card p-5"
                    style={{ border: '1px solid rgba(255,82,0,0.2)' }}
                  >
                    <div className="text-xs font-bold mb-4 tracking-widest uppercase" style={{ color: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>
                      YOUR STREAK PAGE PREVIEW
                    </div>
                    <div className="flex items-center gap-4">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                        style={{ background: 'rgba(255,82,0,0.1)', border: '1px solid rgba(255,82,0,0.3)' }}
                      >
                        {avatar}
                      </div>
                      <div>
                        <div className="font-bold text-base" style={{ fontFamily: 'var(--font-space-grotesk)' }}>{name || 'Your Name'}</div>
                        <div className="text-xs" style={{ color: '#555' }}>{city || 'Your City'} · {pledgeDays} day pledge</div>
                      </div>
                      <div className="ml-auto text-right">
                        <div className="streak-number text-4xl font-black" style={{ color: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}>0</div>
                        <div className="text-[10px] uppercase tracking-widest" style={{ color: '#444' }}>days</div>
                      </div>
                    </div>
                  </div>

                  {/* Pledge oath */}
                  <div
                    className="p-4 text-sm leading-relaxed"
                    style={{ background: '#141414', border: '1px solid #1E1E1E', color: '#666' }}
                  >
                    <span style={{ color: '#FF5200' }}>I, {name || '___'}</span>, hereby pledge to avoid Swiggy and Zomato for{' '}
                    <span style={{ color: '#FF5200' }}>{pledgeDays} days</span>. I understand that caving means public humiliation,
                    a skull emoji, and a very judgy leaderboard. Starting today.
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setStep(2)}
                      className="px-6 py-4 text-sm font-semibold press-effect"
                      style={{ border: '1px solid #252525', color: '#888', fontFamily: 'var(--font-space-grotesk)' }}
                    >
                      ← BACK
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="flex-1 py-4 text-base font-black text-black press-effect relative overflow-hidden"
                      style={{ background: '#FF5200', fontFamily: 'var(--font-space-grotesk)' }}
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                          CREATING...
                        </span>
                      ) : (
                        'I PLEDGE. START MY STREAK →'
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
