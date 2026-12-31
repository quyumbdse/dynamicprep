'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import {
  fetchWastePageData,
  type WasteLogEntry,
  type WasteReasonCode,
} from '@/lib/wasteLogService'
import { WasteLogItemRow } from '@/components/waste/WasteLogItemRow'

export function DashboardWasteDrawerCard() {
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()

  const [isOpen, setIsOpen] = useState(false)
  const [logs, setLogs] = useState<WasteLogEntry[]>([])
  const [reasonFilter, setReasonFilter] = useState<'ALL' | WasteReasonCode>('ALL')
  const [loading, setLoading] = useState(false)

  const loadWasteLogs = useCallback(async () => {
    setLoading(true)
    const data = await fetchWastePageData(activeRestaurant.id)
    setLogs(data.logs)
    setLoading(false)
  }, [activeRestaurant.id])

  useEffect(() => {
    loadWasteLogs()
  }, [loadWasteLogs])

  const filteredLogs = useMemo(() => {
    if (reasonFilter === 'ALL') return logs
    return logs.filter((l) => l.reason === reasonFilter)
  }, [logs, reasonFilter])

  const totalLossDkk = useMemo(
    () => Math.round(logs.reduce((sum, l) => sum + Number(l.total_cost || 0), 0)),
    [logs]
  )

  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl transition">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-lg shrink-0">
            🗑️
          </span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-white flex flex-wrap items-center gap-2">
              <span>{lang === 'da' ? 'Madspildslogs' : 'Kitchen Waste Logs'}</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs font-extrabold">
                {logs.length}
              </span>
              {totalLossDkk > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-extrabold">
                  -{totalLossDkk.toLocaleString('da-DK')} DKK
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400 truncate">
              {lang === 'da'
                ? 'Klik for at åbne, filtrere og redigere seneste madspildsposter'
                : 'Click to expand, filter, and audit recent kitchen waste entries'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/kitchen/waste"
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 font-extrabold text-xs transition"
          >
            + {lang === 'da' ? 'Registrer' : 'Log Waste'}
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className={`px-4 py-2 rounded-xl font-extrabold text-xs transition flex items-center gap-1.5 ${
              isOpen
                ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20'
            }`}
          >
            <span>
              {isOpen
                ? lang === 'da'
                  ? '✕ Luk Logs'
                  : '✕ Hide Logs'
                : lang === 'da'
                ? '📋 Vis Madspildslogs'
                : '📋 Show Waste Logs'}
            </span>
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="mt-5 pt-5 border-t border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'ALL', label: lang === 'da' ? `Alle (${logs.length})` : `All (${logs.length})` },
                { id: 'over_prep', label: lang === 'da' ? '📊 Overproduktion' : '📊 Over-Prep' },
                { id: 'expired', label: lang === 'da' ? '⏳ Udløbet' : '⏳ Expired' },
                { id: 'dropped_mistake', label: lang === 'da' ? '💥 Fejl / Tabt' : '💥 Mistake / Drop' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setReasonFilter(pill.id as 'ALL' | WasteReasonCode)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                    reasonFilter === pill.id
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-950/70 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={loadWasteLogs}
              className="text-xs font-bold text-slate-400 hover:text-emerald-300 transition"
            >
              🔄 {lang === 'da' ? 'Opdater' : 'Refresh'}
            </button>
          </div>

          {loading ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              {lang === 'da' ? 'Indlæser madspildslogs...' : 'Loading waste logs...'}
            </p>
          ) : filteredLogs.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-400">
              {lang === 'da'
                ? 'Ingen madspildsposter fundet under dette filter.'
                : 'No waste log entries match this filter.'}
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-0.5">
              {filteredLogs.map((entry) => (
                <WasteLogItemRow
                  key={entry.id}
                  entry={entry}
                  onUpdated={(updated) =>
                    setLogs((prev) =>
                      prev.map((item) => (item.id === updated.id ? updated : item))
                    )
                  }
                  onDeleted={(deletedId) =>
                    setLogs((prev) => prev.filter((item) => item.id !== deletedId))
                  }
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
