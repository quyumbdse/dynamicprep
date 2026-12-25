'use client'

import { TopAppNav } from '@/components/TopAppNav'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-white">
      <TopAppNav />
      <div className="pb-20 md:pb-8">{children}</div>
    </div>
  )
}
