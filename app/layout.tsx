import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import Analytics from '@/components/Analytics'
import { APP_STORE_ID, APP_STORE_URL, PRICES, SITE_URL } from '@/lib/content'

// One variable font for everything. Its width axis (62–125%) is the site's signature:
// extended for headlines, to match the logo, and normal for reading.
const archivo = localFont({
  src: './fonts/archivo-latin.woff2',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  variable: '--font-archivo',
  display: 'swap',
})

const title = 'FinalRep: gym workout tracker for iPhone and Apple Watch'
const description =
  'Track every rep. Beat every set. FinalRep logs your lifts, tells you when to add weight and which plates to load, and builds programs around the equipment you have.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: '%s | FinalRep' },
  description,
  applicationName: 'FinalRep',
  alternates: { canonical: '/' },
  // Shows Apple's own "Open in the App Store" banner in Safari on iPhone
  itunes: { appId: APP_STORE_ID },
  openGraph: {
    title: 'FinalRep. Track every rep. Beat every set.',
    description,
    url: SITE_URL,
    siteName: 'FinalRep',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'A loaded barbell and the words Track every rep. Beat every set.' }],
  },
  twitter: { card: 'summary_large_image', title: 'FinalRep. Track every rep. Beat every set.', description, images: ['/og-image.png'] },
  icons: { icon: '/favicon.ico', apple: '/icon-180.png' },
}

export const viewport: Viewport = { themeColor: '#0b0b0d' }

const appSchema = {
  '@context': 'https://schema.org',
  '@type': 'MobileApplication',
  name: 'FinalRep: Workout Tracker',
  operatingSystem: 'iOS 15.1 or later, watchOS 10.0 or later',
  applicationCategory: 'HealthApplication',
  description,
  url: SITE_URL,
  downloadUrl: APP_STORE_URL,
  offers: [
    { '@type': 'Offer', name: 'Free', price: '0', priceCurrency: 'AUD' },
    { '@type': 'Offer', name: 'Premium monthly', price: String(PRICES.AU.monthly), priceCurrency: 'AUD' },
    { '@type': 'Offer', name: 'Premium yearly', price: String(PRICES.AU.yearly), priceCurrency: 'AUD' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <Analytics />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
        {children}
      </body>
    </html>
  )
}
