'use client'

import { useLanguage } from '@/lib/context/LanguageContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { UI } from '@/lib/core/uiClasses'

export function ProfileBranchesCard() {
  const { lang } = useLanguage()
  const { restaurants, activeRestaurant, setActiveRestaurantId } = useRestaurant()

  return (
    <section className={`${UI.cardRound} p-5 sm:p-6 space-y-4`}>
      <h2 className="text-sm sm:text-base font-extrabold text-white">
        🏢 {lang === 'da' ? 'Dine Afdelinger' : 'Your Branches'} ({restaurants.length})
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {restaurants.map((rest) => {
          const active = rest.id === activeRestaurant.id
          return (
            <button
              key={rest.id}
              type="button"
              onClick={() => setActiveRestaurantId(rest.id)}
              className={`p-4 rounded-2xl border text-left transition flex items-center justify-between ${
                active
                  ? 'bg-emerald-500/15 border-emerald-400'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="min-w-0">
                <p className="font-extrabold text-white text-sm truncate">📍 {rest.name}</p>
                <p className="text-xs text-slate-400 truncate">{rest.city || 'København'}</p>
              </div>
              {active && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-extrabold">
                  {lang === 'da' ? 'Aktiv' : 'Active'}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
