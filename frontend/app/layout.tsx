import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Kid OS PIB',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className="h-full">
      <body className="h-full">{children}</body>
    </html>
  )
}
