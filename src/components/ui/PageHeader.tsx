'use client'

import { type ReactNode } from 'react'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { UI } from '@/lib/core/uiClasses'

export function PageHeader({
  logo,
  actions,
}: {
  logo: ReactNode
  actions?: ReactNode
}) {
  const { activeRestaurant, loading } = useRestaurant()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
      {logo}
      <div className="flex flex-wrap items-center gap-2">
        <span className={`hidden sm:inline-block ${UI.pillBadge}`}>
          📍 {loading ? '...' : activeRestaurant.name}
        </span>
        {actions}
      </div>
    </div>
  )
}
