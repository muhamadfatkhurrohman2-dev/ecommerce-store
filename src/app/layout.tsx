import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'TokoKita - Belanja Online Terpercaya, Mudah & Cepat',
    template: '%s | TokoKita',
  },
  description: 'Toko online terpercaya dengan jutaan produk berkualitas. Gratis ongkir, retur 30 hari, garansi resmi, dan pembayaran aman. Belanja sekarang!',
  keywords: ['belanja online', 'toko online', 'ecommerce', 'indonesia', 'murah', 'gratis ongkir'],
  authors: [{ name: 'TokoKita' }],
  creator: 'TokoKita',
  publisher: 'TokoKita',
  formatDetection: {
    email: 'false',
    address: 'false',
    telephone: 'false',
  },
  metadataBase: new URL('https://tokokita.com'),
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: 'https://tokokita.com',
    siteName: 'TokoKita',
    title: 'TokoKita - Belanja Online Terpercaya, Mudah & Cepat',
    description: 'Toko online terpercaya dengan jutaan produk berkualitas. Gratis ongkir, retur 30 hari, garansi resmi.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'TokoKita - Belanja Online Terpercaya',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TokoKita - Belanja Online Terpercaya',
    description: 'Toko online terpercaya dengan jutaan produk berkualitas.',
    images: ['/og-image.jpg'],
    creator: '@tokokita',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" className={`${inter.variable} h-full antialiased`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-gray-50">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}