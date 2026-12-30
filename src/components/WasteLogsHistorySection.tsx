'use client'

import { useState, useMemo } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { WasteLogItemRow } from '@/components/WasteLogItemRow'
import { type WasteLogEntry, type WasteReasonCode } from '@/lib/wasteLogService'

export function WasteLogsHistorySection({
  logs,
  onSwitchToLog,
  onUpdated,
  onDeleted,
}: {
  logs: WasteLogEntry[]
  onSwitchToLog: () => void
  onUpdated: (updated: WasteLogEntry) => void
  onDeleted: (deletedId: string) => void
}) {
  const { lang } = useLanguage()
  const [reasonFilter, setReasonFilter] = useState<'ALL' | WasteReasonCode>('ALL')

  const filteredLogs = useMemo(() => {
    if (reasonFilter === 'ALL') return logs
    return logs.filter((l) => l.reason === reasonFilter)
  }, [logs, reasonFilter])

  return (
    <section className="bg-slate-900 rounded-3xl border border-slate-800 p-4 sm:p-6 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-white">
            📋 {lang === 'da' ? 'Madspildslogs' : 'Waste Logs History'} ({filteredLogs.length})
          </h2>
          <p className="text-[11px] text-slate-400">
            {lang === 'da'
              ? 'Ejer, Admin & Køkkenchef kan redigere eller slette poster'
              : 'Owner, Admin & Head Chef can edit or delete entries'}
          </p>
        </div>

        <button
          type="button"
          onClick={onSwitchToLog}
          className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
        >
          + {lang === 'da' ? 'Ny Registrering' : 'Log New Item'}
        </button>
      </div>

      {/* Reason Filter Pills */}
      {logs.length > 0 && (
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
      )}

      {filteredLogs.length === 0 ? (
        <p className="text-xs text-slate-500 py-6 text-center">
          {lang === 'da' ? 'Ingen logs registreret endnu.' : 'No waste logs recorded yet.'}
        </p>
      ) : (
        <div className="space-y-2.5">
          {filteredLogs.map((entry) => (
            <WasteLogItemRow
              key={entry.id}
              entry={entry}
              onUpdated={onUpdated}
              onDeleted={onDeleted}
            />
          ))}
        </div>
      )}
    </section>
  )
}
