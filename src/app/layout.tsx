import type { Metadata, Viewport } from 'next'
import { Lora, Inter } from 'next/font/google'
import './globals.css'
import { AnalyticsProvider } from '@/components/providers/AnalyticsProvider'
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister'

// Serifa nos títulos, sem serifa no corpo: a serifa dá o tom de receita de
// família que o produto vende, e o corpo fica neutro para ler no celular.
const serif = Lora({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-serif',
  display: 'swap',
})

const sans = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Neuro Miel',
  description: 'Tu protocolo de miel y romero: 21 días, 15 minutos al día.',
  manifest: '/manifest.json',
  applicationName: 'Neuro Miel',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Neuro Miel',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#2D5440',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <AnalyticsProvider>{children}</AnalyticsProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
