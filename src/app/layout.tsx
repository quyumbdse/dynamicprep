import type { Metadata } from 'next'
import './globals.css'
import { LanguageProvider } from '@/lib/LanguageContext'
import { NavActionProvider } from '@/lib/NavActionContext'
import { AppShell } from '@/components/AppShell'

export const metadata: Metadata = {
  title: 'DynamicPrep | Kitchen Waste, Expiry Radar & Smart Prep',
  description: 'Copenhagen Kitchen Intelligence, Food Waste Tracker & EU 14 Allergen Cards',
  manifest: '/manifest.json',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'DynamicPrep',
  },
}


export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-white antialiased">
        <LanguageProvider>
          <NavActionProvider>
            <AppShell>{children}</AppShell>
          </NavActionProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}
