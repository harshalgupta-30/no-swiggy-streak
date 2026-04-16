import type { Metadata, Viewport } from 'next'
import { Space_Grotesk, Inter } from 'next/font/google'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'No Swiggy Streak — Resist. Survive. Flex.',
  description:
    'Stop feeding the algorithm. Track your streak of resisting Swiggy and Zomato. Compete with friends. Who lasts longest?',
  metadataBase: new URL('https://noswiggystreak.vercel.app'),
  openGraph: {
    title: 'No Swiggy Streak — Resist. Survive. Flex.',
    description:
      'Stop feeding the algorithm. Track your streak with friends. Who caves first?',
    type: 'website',
    siteName: 'No Swiggy Streak',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'No Swiggy Streak',
    description: 'Stop feeding the algorithm. Who caves first?',
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'NoStreak',
  },
}

export const viewport: Viewport = {
  themeColor: '#0D0D0D',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
<body className="bg-[#0D0D0D] text-white antialiased grain">{children}</body>
    </html>
  )
}
