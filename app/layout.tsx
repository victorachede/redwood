import type { Metadata, Viewport } from 'next'
import { Gabarito, Geist_Mono } from 'next/font/google'
import './globals.css'
import { ServiceWorker } from '@/components/ServiceWorker'
import { CapacitorBridge } from '@/components/CapacitorBridge'

const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

// One face everywhere. Nothing heavier than 700 is loaded, on purpose.
const bodyFace = Gabarito({ variable: '--font-body-face', subsets: ['latin'], weight: ['400', '500', '700'], display: 'swap' })
const displayFace = Gabarito({ variable: '--font-display-face', subsets: ['latin'], weight: ['500', '700'], display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'EWIN — learn one idea, then prove it', template: '%s · EWIN' },
  description:
    'An AI tutor that teaches one idea, then checks you got it. Built for Nigerian secondary students preparing for JAMB.',
  applicationName: 'EWIN',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'EWIN', statusBarStyle: 'default' },
  keywords: ['JAMB', 'UTME', 'AI tutor', 'Nigeria', 'exam prep', 'EWIN'],
  authors: [{ name: 'EWIN Academy' }],
  metadataBase: new URL('https://ewin.academy'),
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    siteName: 'EWIN',
    title: 'EWIN — learn one idea, then prove it',
    description: 'AI tutor for JAMB. Free to start.',
  },
  twitter: { card: 'summary_large_image' },
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
}


/** Site-wide identity — every page is part of the same EducationalOrganization,
 *  so this lives in the root layout rather than being repeated per page. */
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'EWIN',
  url: 'https://ewin.academy',
  logo: 'https://ewin.academy/icon-512.png',
  description:
    'An AI tutor that teaches one idea, then checks you got it. Built for Nigerian secondary students preparing for JAMB.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bodyFace.variable} ${geistMono.variable} ${displayFace.variable}`}
    >
      <body>
        {children}
        <ServiceWorker />
        <CapacitorBridge />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </body>
    </html>
  )
}
