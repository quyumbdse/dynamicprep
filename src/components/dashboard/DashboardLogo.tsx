'use client'

import { useRestaurant } from '@/lib/context/RestaurantContext'

export function DashboardLogo({
  lang = 'en',
  compact = false,
  restaurantName,
}: {
  lang?: 'en' | 'da'
  compact?: boolean
  restaurantName?: string
}) {
  const { activeRestaurant } = useRestaurant()
  const displayName = restaurantName || activeRestaurant.name

  if (compact) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center shrink-0">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#020617"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 20h16" />
            <path d="M7 16v-4" />
            <path d="M12 16V9" />
            <path d="M17 16V6" />
            <path d="M6 10l5-4 6-2" />
          </svg>
        </span>
        <span>{lang === 'da' ? 'Overblik' : 'Dashboard'}</span>
      </span>
    )
  }

  return (
    <div className="flex items-start gap-3.5 min-w-0">
      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-400 to-sky-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#020617"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 20h16" />
          <path d="M7 16v-4" />
          <path d="M12 16V9" />
          <path d="M17 16V6" />
          <path d="M6 10l5-4 6-2" />
        </svg>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-tight">
            {displayName}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
            {lang === 'da' ? 'Økonomi & ROI' : 'Executive ROI'}
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          {lang === 'da'
            ? 'Køkkenøkonomi, Madspild & Smart Prep Overblik'
            : 'Executive Kitchen Intelligence & Smart Prep Analytics'}
        </p>
      </div>
    </div>
  )
}
