import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Bricolage_Grotesque } from 'next/font/google'
import './globals.css'
import { site } from '@/lib/site'

const font = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap' })
const display = Bricolage_Grotesque({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Student & Job Consultancy`,
    template: `%s | ${site.name}`,
  },
  description: site.tagline,
  openGraph: {
    title: site.name,
    description: site.tagline,
    url: site.url,
    siteName: site.name,
    locale: 'en_IN',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="bg-[#0e2347]">
      <body
        className={`${font.className} ${display.variable} flex min-h-screen flex-col text-gray-900 antialiased`}
      >
        {children}
      </body>
    </html>
  )
}