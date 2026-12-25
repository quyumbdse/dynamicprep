'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { TopAppNav } from '@/components/TopAppNav'
import { useAuth } from '@/lib/AuthContext'

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { role, loading } = useAuth()

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  const isProtectedOwnerRoute = pathname?.startsWith('/dashboard')

  useEffect(() => {
    if (!loading && isProtectedOwnerRoute && role !== 'owner') {
      router.replace('/login')
    }
  }, [loading, isProtectedOwnerRoute, role, router])

  if (isProtectedOwnerRoute && (loading || role !== 'owner')) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center text-sm">
        Checking owner access...
      </div>
    )
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-white">
      <TopAppNav />
      <div className="pb-20 md:pb-8">{children}</div>
    </div>
  )
}
