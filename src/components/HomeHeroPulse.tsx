'use client'

import Link from 'next/link'

export type LivePulseStats = {
  activeBatches: number
  rescuedDkk: number
  recipeCount: number
  houseRecipeCount: number
  dishCount: number
  weeklyWasteDkk: number
}

export function HomeHeroPulse({
  lang,
  loading,
  stats,
}: {
  lang: 'en' | 'da'
  loading: boolean
  stats: LivePulseStats
}) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-5 sm:p-8 lg:p-10 rounded-3xl border border-slate-800 shadow-2xl">
      <div className="lg:col-span-7 space-y-5">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
          🇩🇰 {lang === 'da' ? 'Bygget til Københavnske Køkkener' : 'Built for Copenhagen Kitchens'}
        </span>

        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
          {lang === 'da' ? (
            <>
              Skær 25% af dit <span className="text-emerald-400">madspild</span> og styrk dit{' '}
              <span className="text-amber-400">dækningsbidrag</span>.
            </>
          ) : (
            <>
              Cut 25% of your <span className="text-emerald-400">food waste</span> and protect
              every plate’s <span className="text-amber-400">net margin</span>.
            </>
          )}
        </h1>

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
          {lang === 'da'
            ? 'Log spild på 5 sekunder under service, styr holdbarhed med Dagens Ret-forslag, skaler StamOpskrifter præcist efter vægt, og overhold alle EU 14 allergenkrav.'
            : 'Log kitchen waste in 5 seconds during service, rescue expiring batches with Dagens Ret specials, scale StamOpskrift house ratios by exact weight, and stay Fødevarestyrelsen-ready.'}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <Link
            href="/kitchen/waste"
            className="w-full sm:w-auto text-center px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition shadow-xl shadow-emerald-500/20"
          >
            + {lang === 'da' ? 'Log Madspild Nu' : 'Log Food Waste (5s)'}
          </Link>
          <Link
            href="/kitchen/recipes"
            className="w-full sm:w-auto text-center px-6 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm transition"
          >
            🍽️ {lang === 'da' ? 'Opskrifter & StamOpskrift' : 'Recipes & StamOpskrift'}
          </Link>
        </div>
      </div>

      {/* Responsive 2x2 Live Database Pulse Panel */}
      <div className="lg:col-span-5 bg-slate-950/80 p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            ● {lang === 'da' ? 'Live Køkkenstatus' : 'Live Kitchen Pulse'}
          </span>
          <span className="text-[11px] text-slate-400">Copenhagen Bistro</span>
        </div>

        {loading ? (
          <p className="text-xs text-slate-400 py-8 text-center">Syncing live kitchen data...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
              <p className="text-[11px] text-slate-400">
                {lang === 'da' ? 'Reddet Råvareværdi' : 'Rescued Value'}
              </p>
              <p className="text-lg sm:text-xl font-extrabold text-emerald-400 mt-1">
                +{stats.rescuedDkk.toLocaleString('da-DK')} DKK
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
              <p className="text-[11px] text-slate-400">
                {lang === 'da' ? '7-Dages Spild' : '7-Day Waste'}
              </p>
              <p className="text-lg sm:text-xl font-extrabold text-rose-400 mt-1">
                -{stats.weeklyWasteDkk.toLocaleString('da-DK')} DKK
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
              <p className="text-[11px] text-slate-400">
                {lang === 'da' ? 'Aktive Batches' : 'Active Radar Batches'}
              </p>
              <p className="text-lg sm:text-xl font-extrabold text-amber-300 mt-1">
                {stats.activeBatches}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
              <p className="text-[11px] text-slate-400">
                {lang === 'da' ? 'Opskrifter & Retter' : 'Recipes & Dishes'}
              </p>
              <p className="text-lg sm:text-xl font-extrabold text-sky-300 mt-1">
                {stats.recipeCount + stats.houseRecipeCount} / {stats.dishCount}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
