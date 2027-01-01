'use client'

import { useLanguage } from '@/lib/context/LanguageContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { UI } from '@/lib/core/uiClasses'

export function HqGroupPulseCard({ hqTotals }: { hqTotals: Record<string, number> }) {
  const { lang } = useLanguage()
  const { restaurants, activeRestaurant, setActiveRestaurantId } = useRestaurant()

  if (restaurants.length <= 1) return null

  const combinedHq7dLoss = Object.values(hqTotals).reduce((sum, val) => sum + val, 0)

  return (
    <section
      className={`${UI.card} bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/30 border-emerald-500/30 p-4 sm:p-5 space-y-3 no-print`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-extrabold uppercase">
            🏢{' '}
            {lang === 'da'
              ? `HQ Overblik (${restaurants.length} Restauranter)`
              : `HQ Group Pulse (${restaurants.length} Locations)`}
          </span>
          <span className="text-xs text-slate-400">
            {lang === 'da' ? 'Samlet 7-dages spild:' : 'Combined 7-day waste:'}{' '}
            <strong className="text-rose-400">
              -{Math.round(combinedHq7dLoss).toLocaleString('da-DK')} DKK
            </strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {restaurants.map((rest) => {
          const isSelected = rest.id === activeRestaurant.id
          const restLoss = Math.round(hqTotals[rest.id] || 0)

          return (
            <button
              key={rest.id}
              type="button"
              onClick={() => setActiveRestaurantId(rest.id)}
              className={`p-3 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                isSelected
                  ? 'bg-emerald-500/15 border-emerald-400 shadow-lg shadow-emerald-500/10'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="min-w-0">
                <p className="font-extrabold text-white text-xs sm:text-sm truncate">
                  📍 {rest.name}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {rest.city || 'København'}
                </p>
              </div>
              <span className="font-extrabold text-rose-400 text-xs sm:text-sm shrink-0">
                -{restLoss.toLocaleString('da-DK')} DKK
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
