import type { Metadata } from 'next'
import './globals.css'
import { LanguageProvider } from '@/lib/context/LanguageContext'
import { AuthProvider } from '@/lib/context/AuthContext'
import { RestaurantProvider } from '@/lib/context/RestaurantContext'
import { NavActionProvider } from '@/lib/context/NavActionContext'
import { AppShell } from '@/components/layout/AppShell'

export const metadata: Metadata = {
  title: 'DynamicPrep | Zero-Waste Kitchen OS',
  description: 'Copenhagen Kitchen Intelligence, Food Waste Tracker & EU 14 Allergen Cards',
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
          <AuthProvider>
            <RestaurantProvider>
              <NavActionProvider>
                <AppShell>{children}</AppShell>
              </NavActionProvider>
            </RestaurantProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}
