'use client'

import { useLanguage } from '@/lib/context/LanguageContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'

export function OwnerLocationsList() {
  const { lang } = useLanguage()
  const { restaurants, activeRestaurant, setActiveRestaurantId } = useRestaurant()

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm sm:text-base font-extrabold text-white">
          🏢{' '}
          {lang === 'da'
            ? `Dine Restauranter (${restaurants.length})`
            : `Your Restaurants (${restaurants.length})`}
        </h2>
        <span className="text-xs text-slate-400">
          {lang === 'da'
            ? 'Brug + i topbaren til at tilføje flere lokationer'
            : 'Use + in the top bar to add more locations'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {restaurants.map((rest) => {
          const isSelected = rest.id === activeRestaurant.id

          return (
            <button
              key={rest.id}
              type="button"
              onClick={() => setActiveRestaurantId(rest.id)}
              className={`p-4 rounded-2xl border text-left transition flex items-center justify-between gap-3 ${
                isSelected
                  ? 'bg-emerald-500/15 border-emerald-400 shadow-lg shadow-emerald-500/10'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="min-w-0">
                <p className="font-extrabold text-white text-sm truncate">📍 {rest.name}</p>
                <p className="text-xs text-slate-400 truncate">{rest.city || 'København'}</p>
              </div>

              {isSelected ? (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-extrabold shrink-0">
                  {lang === 'da' ? 'Aktiv' : 'Active'}
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-bold shrink-0">
                  {lang === 'da' ? 'Skift' : 'Switch'}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
