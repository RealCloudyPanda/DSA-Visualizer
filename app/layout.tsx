import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import './globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { SmoothScroll } from '@/components/SmoothScroll'
import { SilkPointer } from '@/components/SilkPointer'
import { TrpcProvider } from '@/lib/trpc/client'
import { LegacyMigration } from '@/components/LegacyMigration'
import { MotionPref } from '@/components/MotionPref'
import { PlanSync } from '@/components/sync/PlanSync'

export const metadata: Metadata = {
  title: { default: 'Nightshift', template: '%s · Nightshift' },
  description: 'Interview practice by solving problems: SWE, ML, AI and quant roadmaps, original pattern templates and honest self-review.',
  icons: { icon: '/icon.png', apple: '/icon.png' },
}

export const viewport: Viewport = { themeColor: '#0c0e19', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <TrpcProvider>
          <Header />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer />
          <PlanSync />
        </TrpcProvider>
        <SmoothScroll />
        <SilkPointer />
        <LegacyMigration />
        <MotionPref />
      </body>
    </html>
  )
}
