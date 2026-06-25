import type { Metadata } from 'next'
import { Open_Sans } from 'next/font/google'
import '@lucifer91299/ui/styles/components.css'
import './globals.css'
import { Providers } from '@/providers'

const openSans = Open_Sans({ subsets: ['latin'], variable: '--font-sans' })

export const metadata: Metadata = {
  title: 'Portal Demo — @lucifer91299/ui',
  description: 'Live preview of every SDK component',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={openSans.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
