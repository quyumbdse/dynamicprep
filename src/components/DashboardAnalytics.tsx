'use client'

import { useState, useMemo } from 'react'
import { useLanguage } from '@/lib/LanguageContext'

export type CostlyItemStat = {
  name: string
  cost: number
  qty: number
  unit: string
}

export type SmartPrepSuggestion = {
  id: string
  name: string
  unit: string
  normalPar: number
  suggestedPrep: number
  reduction: number
  savedDKK: number
  isAdjusted: boolean
}

export function DashboardAnalytics({
  totalLossDKK,
  overPrepLossDKK,
  expiredLossDKK,
  logCount,
  topItems,
  prepPlan,
}: {
  totalLossDKK: number
  overPrepLossDKK: number
  expiredLossDKK: number
  logCount: number
  topItems: CostlyItemStat[]
  prepPlan: SmartPrepSuggestion[]
}) {
  const { lang } = useLanguage()

  const [onlyAdjusted, setOnlyAdjusted] = useState(false)
  const [prepSearch, setPrepSearch] = useState('')
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({})

  const totalSmartPrepSavingsDKK = prepPlan.reduce((sum, item) => sum + item.savedDKK, 0)
  const adjustedCount = prepPlan.filter((p) => p.isAdjusted).length
  const maxItemCost = topItems.length > 0 ? Math.max(...topItems.map((i) => i.cost)) : 1

  // Dynamic Waste Breakdown Percentages
  const mistakeLossDKK = Math.max(0, totalLossDKK - overPrepLossDKK - expiredLossDKK)
  const overPrepPct = totalLossDKK > 0 ? Math.round((overPrepLossDKK / totalLossDKK) * 100) : 0
  const expiredPct = totalLossDKK > 0 ? Math.round((expiredLossDKK / totalLossDKK) * 100) : 0
  const mistakePct = totalLossDKK > 0 ? Math.max(0, 100 - overPrepPct - expiredPct) : 0

  const visiblePrepPlan = useMemo(() => {
    return prepPlan.filter((item) => {
      const matchesToggle = !onlyAdjusted || item.isAdjusted
      const matchesSearch =
        !prepSearch || item.name.toLowerCase().includes(prepSearch.toLowerCase())
      return matchesToggle && matchesSearch
    })
  }, [prepPlan, onlyAdjusted, prepSearch])

  const completedPrepCount = prepPlan.filter((item) => checkedIds[item.id]).length

  function toggleChecked(id: string) {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Responsive 4-Card KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-800 min-w-0">
          <p className="text-xs text-slate-400 font-semibold truncate">
            {lang === 'da' ? 'Samlet Madspild' : 'Total Waste Loss'}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-rose-400 mt-1.5 truncate">
            -{totalLossDKK.toLocaleString('da-DK', { maximumFractionDigits: 0 })} DKK
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {logCount} {lang === 'da' ? 'registreringer' : 'logged entries'}
          </p>
        </div>

        <div className="bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-800 min-w-0">
          <p className="text-xs text-slate-400 font-semibold truncate">
            {lang === 'da' ? 'Overproduktion Tab' : 'Over-Prep Loss'}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-400 mt-1.5 truncate">
            -{overPrepLossDKK.toLocaleString('da-DK', { maximumFractionDigits: 0 })} DKK
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {overPrepPct}% {lang === 'da' ? 'af samlet spild' : 'of total waste'}
          </p>
        </div>

        <div className="bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-800 min-w-0">
          <p className="text-xs text-slate-400 font-semibold truncate">
            {lang === 'da' ? 'Udløbet Råvaretab' : 'Expired Loss'}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-orange-400 mt-1.5 truncate">
            -{expiredLossDKK.toLocaleString('da-DK', { maximumFractionDigits: 0 })} DKK
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {expiredPct}% {lang === 'da' ? 'af samlet spild' : 'of total waste'}
          </p>
        </div>

        <div className="bg-gradient-to-br from-emerald-950/60 to-slate-900 p-4 sm:p-5 rounded-2xl border border-emerald-500/30 min-w-0">
          <p className="text-xs text-emerald-300 font-bold truncate">
            {lang === 'da' ? 'Smart Prep Besparelse / Dag' : 'Daily Smart Prep Savings'}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1.5 truncate">
            +{totalSmartPrepSavingsDKK.toLocaleString('da-DK')} DKK
          </p>
          <p className="text-[11px] text-emerald-200/70 mt-1">
            ~{(totalSmartPrepSavingsDKK * 30).toLocaleString('da-DK')} DKK / {lang === 'da' ? 'md.' : 'mo'}
          </p>
        </div>
      </section>

      {/* 2. Interactive Split Section: Cost Drivers + Interactive Smart Prep Board */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 5 Cols: Top Costly Items & Dynamic Waste Breakdown Bar */}
        <div className="lg:col-span-5 bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-5 min-w-0">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h2 className="text-sm sm:text-base font-extrabold text-white">
              🔥 {lang === 'da' ? 'Top Dyreste Madspild' : 'Top Costly Waste Items'}
            </h2>
            <span className="text-[11px] text-slate-400">DKK</span>
          </div>

          {/* Stacked Reason Breakdown Bar */}
          {totalLossDKK > 0 && (
            <div className="space-y-2 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-amber-400">Over-Prep {overPrepPct}%</span>
                <span className="text-orange-400">Expired {expiredPct}%</span>
                <span className="text-rose-400">Drop/Err {mistakePct}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden flex">
                {overPrepPct > 0 && (
                  <div className="bg-amber-400 h-full" style={{ width: `${overPrepPct}%` }} />
                )}
                {expiredPct > 0 && (
                  <div className="bg-orange-500 h-full" style={{ width: `${expiredPct}%` }} />
                )}
                {mistakeLossDKK > 0 && (
                  <div className="bg-rose-500 h-full" style={{ width: `${mistakePct}%` }} />
                )}
              </div>
            </div>
          )}

          {topItems.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              {lang === 'da' ? 'Ingen spilddata i valgte periode.' : 'No waste recorded in this period.'}
            </p>
          ) : (
            <div className="space-y-3.5">
              {topItems.map((item) => {
                const widthPct = Math.max(8, Math.round((item.cost / maxItemCost) * 100))
                return (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex justify-between items-baseline gap-2 text-xs">
                      <span className="font-bold text-slate-200 truncate">{item.name}</span>
                      <span className="font-extrabold text-rose-400 shrink-0">
                        -{item.cost.toFixed(0)} DKK ({item.qty} {item.unit})
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right 7 Cols: Interactive Tomorrow's Smart Prep Checklist */}
        <div className="lg:col-span-7 bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-4 min-w-0 print-card">
          <div className="flex flex-wrap justify-between items-start gap-3 border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-emerald-400">
                  ⚡ {lang === 'da' ? 'I Morgens Smart Prep Plan' : "Tomorrow's Smart Prep Plan"}
                </h2>
                {prepPlan.length > 0 && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px] font-bold">
                    {completedPrepCount}/{prepPlan.length}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {lang === 'da'
                  ? 'Tryk på en vare for at markere som klar til service'
                  : 'Tap items as prepped • Auto-adjusted from recent over-prep'}
              </p>
            </div>

            {/* Filter Toggle: Adjusted Only vs All */}
            <div className="inline-flex bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1 no-print">
              <button
                type="button"
                onClick={() => setOnlyAdjusted(false)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  !onlyAdjusted ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'da' ? `Alle (${prepPlan.length})` : `All (${prepPlan.length})`}
              </button>
              <button
                type="button"
                                onClick={() => setOnlyAdjusted(true)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  onlyAdjusted ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'da' ? `Justeret (${adjustedCount})` : `Adjusted (${adjustedCount})`}
              </button>
            </div>
          </div>

          {/* Instant Search Input */}
          {prepPlan.length > 0 && (
            <input
              type="text"
              placeholder={lang === 'da' ? '🔍 Søg i prep-listen...' : '🔍 Filter prep items...'}
              value={prepSearch}
              onChange={(e) => setPrepSearch(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500 no-print"
            />
          )}

          {visiblePrepPlan.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              {prepPlan.length === 0
                ? lang === 'da'
                  ? 'Tilføj råvarer under Varer & Priser.'
                  : 'Add kitchen items in Items & Prices.'
                : lang === 'da'
                ? 'Ingen prep-varer matcher dit filter.'
                : 'No prep items match your current filter.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-800 max-h-[380px] overflow-y-auto pr-1">
              {visiblePrepPlan.map((row) => {
                const isDone = !!checkedIds[row.id]
                return (
                  <div
                    key={row.id}
                    onClick={() => toggleChecked(row.id)}
                    className={`py-3 px-2 rounded-xl cursor-pointer transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
                      isDone ? 'opacity-50 bg-emerald-950/10' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center font-bold shrink-0 transition ${
                          isDone
                            ? 'bg-emerald-500 text-slate-950'
                            : 'border border-slate-600 text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`font-extrabold text-sm truncate ${
                            isDone ? 'line-through text-slate-400' : 'text-white'
                          }`}
                        >
                          {row.name}
                        </p>
                        <p className="text-slate-400">
                          {lang === 'da' ? 'Normal par:' : 'Normal par:'} {row.normalPar} {row.unit}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 pl-8 sm:pl-0">
                      <span
                        className={`px-3 py-1 rounded-xl font-extrabold text-xs ${
                          row.isAdjusted
                            ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {lang === 'da' ? 'Prep:' : 'Prep:'} {row.suggestedPrep} {row.unit}
                      </span>

                      {row.isAdjusted && (
                        <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-300 font-bold text-[11px]">
                          -{row.reduction} {row.unit} (+{row.savedDKK} DKK)
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
