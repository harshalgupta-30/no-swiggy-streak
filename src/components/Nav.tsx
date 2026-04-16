'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Nav() {
  const pathname = usePathname()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#1E1E1E]"
      style={{ background: 'rgba(13,13,13,0.85)', backdropFilter: 'blur(16px)' }}
    >
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-[#FF5200] text-xl">🍽</span>
          <span
            className="font-bold text-sm tracking-tight text-white"
            style={{ fontFamily: 'var(--font-space-grotesk)' }}
          >
            NO SWIGGY STREAK
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <NavLink href="/leaderboard" active={pathname === '/leaderboard'}>
            Leaderboard
          </NavLink>
          <Link
            href="/create"
            className="ml-2 px-3 py-1.5 text-xs font-semibold rounded-none text-black press-effect transition-all"
            style={{
              background: pathname === '/create' ? '#FF5200' : '#FF5200',
              fontFamily: 'var(--font-space-grotesk)',
              letterSpacing: '0.02em',
            }}
          >
            START STREAK
          </Link>
        </div>
      </div>
    </nav>
  )
}

function NavLink({ href, children, active }: { href: string; children: React.ReactNode; active: boolean }) {
  return (
    <Link
      href={href}
      className="px-3 py-1.5 text-xs font-medium transition-colors"
      style={{
        color: active ? '#FF5200' : '#888',
        fontFamily: 'var(--font-space-grotesk)',
        letterSpacing: '0.02em',
      }}
    >
      {children}
    </Link>
  )
}
