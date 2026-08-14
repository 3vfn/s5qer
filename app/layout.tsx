import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'منصة صقر | SAQR — منصة الألعاب التفاعلية المباشرة',
  description:
    'منصة صقر هي منصة SaaS متكاملة للألعاب التفاعلية المباشرة لصنّاع محتوى تيك توك — أدر بثك، تفاعل مع جمهورك، وحلّل أداءك بأدوات احترافية.',
  generator: 'v0.app',
  keywords: [
    'صقر',
    'تيك توك',
    'ألعاب مباشرة',
    'بث مباشر',
    'تفاعل',
    'SAQR',
    'TikTok live games',
  ],
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#171423',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className="dark"
    >
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}

        {process.env.NODE_ENV === 'production' && (
          <Analytics />
        )}
      </body>
    </html>
  )
}
