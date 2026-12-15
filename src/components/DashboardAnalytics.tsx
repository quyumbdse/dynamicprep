'use client'

import { useState } from 'react'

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

export type CostlyItemStat = {
  name: string
  unit: string
  qty: number
  cost: number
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
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  const dailySavings = prepPlan.reduce((sum, item) => sum + item.savedDKK, 0)
  const yearlySavings = dailySavings * 300 // ~300 operating days/year
  const maxItemCost = topItems[0]?.cost || 1

  return (
    <div className="space-y-8">
      {/* 1. Executive KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 print-card">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Total Waste Loss
          </p>
          <p className="text-3xl font-extrabold text-rose-400 mt-2">
            {totalLossDKK.toFixed(0)} DKK
          </p>
          <p className="text-xs text-slate-500 mt-2">From {logCount} kitchen entries</p>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 print-card">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Over-Prep Waste
          </p>
          <p className="text-3xl font-extrabold text-amber-400 mt-2">
            {overPrepLossDKK.toFixed(0)} DKK
          </p>
          <p className="text-xs text-slate-500 mt-2">
            {totalLossDKK > 0 ? Math.round((overPrepLossDKK / totalLossDKK) * 100) : 0}% preventable
          </p>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 print-card">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Expired / Spoiled
          </p>
          <p className="text-3xl font-extrabold text-orange-400 mt-2">
            {expiredLossDKK.toFixed(0)} DKK
          </p>
          <p className="text-xs text-slate-500 mt-2">FIFO &amp; storage indicator</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-950/60 to-slate-900 p-6 rounded-2xl border border-emerald-500/40 print-card">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Est. Yearly Savings
          </p>
          <p className="text-3xl font-extrabold text-emerald-400 mt-2">
            +{yearlySavings.toLocaleString('da-DK')} DKK
          </p>
          <p className="text-xs text-emerald-300/80 mt-2">
            ~{dailySavings} DKK saved per prep cycle
          </p>
        </div>
      </div>

      {/* 2. Side-by-Side Visual Bars + Interactive Smart Prep Board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 Columns: Where Money Is Lost */}
        <div className="lg:col-span-5 bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-5 print-card">
          <div>
            <h2 className="text-lg font-bold text-white">🔥 Top Costly Waste Items</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Highest DKK loss by ingredient
            </p>
          </div>

          {topItems.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No waste logged in this period yet.
            </p>
          ) : (
            <div className="space-y-4">
              {topItems.map((item) => {
                const pct = Math.max(8, Math.round((item.cost / maxItemCost) * 100))
                return (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-slate-200">
                        {item.name}{' '}
                        <span className="text-xs text-slate-500">
                          ({item.qty} {item.unit})
                        </span>
                      </span>
                      <span className="font-bold text-rose-400">{item.cost.toFixed(0)} DKK</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-rose-500 to-amber-400 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right 7 Columns: Tomorrow's Smart Prep Action Board */}
        <div className="lg:col-span-7 bg-slate-900 p-6 rounded-2xl border border-amber-500/30 space-y-4 print-card">
          <div className="flex justify-between items-start gap-4">
            <div>
              <h2 className="text-lg font-bold text-amber-400">
                📋 Tomorrow&apos;s Smart Prep Sheet
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Auto-adjusted targets based on over-prep history (tap to check off)
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-bold text-slate-300 shrink-0 no-print">
              {Object.values(checked).filter(Boolean).length}/{prepPlan.length} Done
            </span>
          </div>

          {prepPlan.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              Add kitchen items in &quot;Items &amp; Prices&quot; to generate your prep sheet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {prepPlan.map((item) => {
                const isDone = !!checked[item.id]
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                    className={`w-full p-4 rounded-xl border text-left transition flex justify-between items-center ${
                      isDone
                        ? 'bg-emerald-950/20 border-emerald-500/30 opacity-50'
                        : item.isAdjusted
                        ? 'bg-slate-800/90 border-amber-500/40 hover:border-amber-400'
                        : 'bg-slate-800/40 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold no-print ${
                          isDone
                            ? 'bg-emerald-500 text-slate-950'
                            : 'border border-slate-500 text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <div>
                        <p className={`font-bold text-sm ${isDone ? 'line-through text-slate-400' : 'text-white'}`}>
                          {item.name}
                        </p>
                        {item.isAdjusted ? (
                          <p className="text-xs text-amber-400">
                            ↓ Cut by {item.reduction} {item.unit} • Saves ~{item.savedDKK} DKK
                          </p>
                        ) : (
                          <p className="text-xs text-slate-500">Standard par level</p>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      {item.isAdjusted && (
                        <p className="text-[11px] text-slate-400 line-through">
                          {item.normalPar} {item.unit}
                        </p>
                      )}
                      <p
                        className={`text-sm font-extrabold ${
                          item.isAdjusted ? 'text-emerald-400' : 'text-slate-200'
                        }`}
                      >
                        {item.suggestedPrep > 0 ? `${item.suggestedPrep} ${item.unit}` : 'As needed'}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
