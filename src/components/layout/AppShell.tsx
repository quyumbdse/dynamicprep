'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { TopAppNav } from '@/components/layout/TopAppNav'
import { useAuth } from '@/lib/context/AuthContext'
import { getPermissions } from '@/lib/core/permissions'

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { role, loading } = useAuth()

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  const perms = getPermissions(role)
  const isProtectedDashboardRoute = pathname?.startsWith('/dashboard')
  const isSuperAdminRoute = pathname?.startsWith('/admin')

  useEffect(() => {
    if (loading) return

    if (isSuperAdminRoute && !perms.isSuperAdmin) {
      router.replace('/login')
      return
    }

    if (isProtectedDashboardRoute && !perms.canAccessDashboard) {
      router.replace('/login')
    }
  }, [loading, isSuperAdminRoute, isProtectedDashboardRoute, perms.isSuperAdmin, perms.canAccessDashboard, router])

  if ((isSuperAdminRoute && (loading || !perms.isSuperAdmin)) || (isProtectedDashboardRoute && (loading || !perms.canAccessDashboard))) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center text-sm">
        Checking access permissions...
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
