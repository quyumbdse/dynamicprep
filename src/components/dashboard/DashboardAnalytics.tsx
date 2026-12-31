'use client'

import { useLanguage } from '@/lib/LanguageContext'
import { suggestIconForText } from '@/lib/iconRegistry'

export type CostlyItemStat = {
  name: string
  cost: number
  qty: number
  unit: string
}

export function DashboardAnalytics({
  totalLossDKK,
  overPrepLossDKK,
  expiredLossDKK,
  dailySavingsDKK,
  logCount,
  topItems,
}: {
  totalLossDKK: number
  overPrepLossDKK: number
  expiredLossDKK: number
  dailySavingsDKK: number
  logCount: number
  topItems: CostlyItemStat[]
}) {
  const { lang } = useLanguage()

  const maxItemCost = topItems.length > 0 ? Math.max(...topItems.map((i) => i.cost)) : 1

  const mistakeLossDKK = Math.max(0, totalLossDKK - overPrepLossDKK - expiredLossDKK)
  const overPrepPct = totalLossDKK > 0 ? Math.round((overPrepLossDKK / totalLossDKK) * 100) : 0
  const expiredPct = totalLossDKK > 0 ? Math.round((expiredLossDKK / totalLossDKK) * 100) : 0
  const mistakePct = totalLossDKK > 0 ? Math.max(0, 100 - overPrepPct - expiredPct) : 0

  return (
    <div className="space-y-6">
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
            +{dailySavingsDKK.toLocaleString('da-DK')} DKK
          </p>
          <p className="text-[11px] text-emerald-200/70 mt-1">
            ~{(dailySavingsDKK * 30).toLocaleString('da-DK')} DKK / {lang === 'da' ? 'md.' : 'mo'}
          </p>
        </div>
      </section>

      {/* 2. Top Costly Waste Items & Reason Breakdown */}
      <section className="bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-5 min-w-0">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h2 className="text-sm sm:text-base font-extrabold text-white">
            🔥 {lang === 'da' ? 'Top Dyreste Madspild' : 'Top Costly Waste Items'}
          </h2>
          <span className="text-[11px] text-slate-400">DKK</span>
        </div>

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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topItems.map((item) => {
              const widthPct = Math.max(8, Math.round((item.cost / maxItemCost) * 100))
              const itemIcon = suggestIconForText(item.name, '📦')
              return (
                <div key={item.name} className="space-y-1.5 bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
                  <div className="flex justify-between items-baseline gap-2 text-xs">
                    <span className="font-bold text-slate-200 truncate flex items-center gap-1.5">
                      <span>{itemIcon}</span>
                      <span className="truncate">{item.name}</span>
                    </span>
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
      </section>
    </div>
  )
}
