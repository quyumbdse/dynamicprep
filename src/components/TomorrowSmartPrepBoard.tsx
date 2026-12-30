'use client'

import { useState, useEffect, useCallback } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { suggestIconForText } from '@/lib/iconRegistry'
import {
  fetchTomorrowPrepStatuses,
  toggleTomorrowPrepAction,
  lockAdjustedParLevel,
  getTomorrowDateStr,
} from '@/lib/smartPrepActionService'

export type SmartPrepPlanRow = {
  id: string
  name: string
  unit: string
  normalPar: number
  suggestedPrep: number
  reduction: number
  savedDKK: number
  isAdjusted: boolean
}

export function TomorrowSmartPrepBoard({
  prepPlan,
  onParUpdated,
}: {
  prepPlan: SmartPrepPlanRow[]
  onParUpdated?: () => void
}) {
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()

  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({})
  const [busyId, setBusyId] = useState<string | null>(null)
  const [autoBatch, setAutoBatch] = useState<boolean>(true)
  const [toastMsg, setToastMsg] = useState<string>('')
  const [errorMsg, setErrorMsg] = useState<string>('')

  const loadStatuses = useCallback(async () => {
    const map = await fetchTomorrowPrepStatuses(activeRestaurant.id)
    setCompletedMap(map)
  }, [activeRestaurant.id])

  useEffect(() => {
    loadStatuses()
  }, [loadStatuses])

  async function handleToggleCheck(row: SmartPrepPlanRow) {
    const nextDone = !completedMap[row.id]
    setBusyId(row.id)
    setErrorMsg('')
    setCompletedMap((prev) => ({ ...prev, [row.id]: nextDone }))

    const err = await toggleTomorrowPrepAction({
      restaurantId: activeRestaurant.id,
      itemId: row.id,
      itemName: row.name,
      unit: row.unit,
      recommendedQty: row.suggestedPrep,
      completed: nextDone,
      autoCreateBatch: autoBatch,
    })

    setBusyId(null)
    if (err) {
      setCompletedMap((prev) => ({ ...prev, [row.id]: !nextDone }))
      setErrorMsg(`⚠️ ${err}`)
      return
    }

    if (nextDone && autoBatch) {
      setToastMsg(
        lang === 'da'
          ? `✅ ${row.name} (${row.suggestedPrep} ${row.unit}) markeret klar + tilføjet til Holdbarhedsradar`
          : `✅ ${row.name} (${row.suggestedPrep} ${row.unit}) marked prepped + logged to Expiry Radar`
      )
      setTimeout(() => setToastMsg(''), 3500)
    }
  }

  async function handleLockPar(row: SmartPrepPlanRow) {
    setBusyId(row.id)
    setErrorMsg('')
    const err = await lockAdjustedParLevel(row.id, row.suggestedPrep)
    setBusyId(null)

    if (err) {
      setErrorMsg(`⚠️ ${err}`)
      return
    }

    setToastMsg(
      lang === 'da'
        ? `🎯 Ny fast par-level gemt for ${row.name}: ${row.suggestedPrep} ${row.unit}`
        : `🎯 Saved new default par for ${row.name}: ${row.suggestedPrep} ${row.unit}`
    )
    setTimeout(() => setToastMsg(''), 3500)
    onParUpdated?.()
  }

  const completedCount = prepPlan.filter((r) => completedMap[r.id]).length
  const totalSavings = prepPlan.reduce((sum, r) => sum + r.savedDKK, 0)

  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-6 space-y-4 shadow-xl">
      {/* Header + Auto-Expiry Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
            📋 {lang === 'da' ? 'I Morgens Smart Prep Plan' : "Tomorrow's Smart Prep Plan"}
            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-xs font-extrabold text-emerald-300">
              {completedCount}/{prepPlan.length}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {lang === 'da'
              ? `Dato: ${getTomorrowDateStr()} • Tjek af når preppet`
              : `Date: ${getTomorrowDateStr()} • Check off as prepped`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {totalSavings > 0 && (
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-extrabold text-emerald-300">
              💰 {lang === 'da' ? 'Sparer' : 'Saves'} ~{totalSavings} DKK
            </span>
          )}

          <button
            type="button"
            onClick={() => setAutoBatch((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold transition ${
              autoBatch
                ? 'bg-teal-500/15 border-teal-400/50 text-teal-300'
                : 'bg-slate-950 border-slate-800 text-slate-400'
            }`}
          >
            {autoBatch
              ? lang === 'da'
                ? '📡 Auto-tilføj til Radar: TIL'
                : '📡 Auto-Add to Radar: ON'
              : lang === 'da'
              ? '📡 Auto-tilføj til Radar: FRA'
              : '📡 Auto-Add to Radar: OFF'}
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-extrabold text-emerald-300">
          {toastMsg}
        </div>
      )}

      {errorMsg && (
        <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-extrabold text-rose-300">
          {errorMsg}
        </div>
      )}

      {prepPlan.length === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">
          {lang === 'da'
            ? 'Ingen varer med par-level fundet endnu.'
            : 'No prep items configured yet.'}
        </p>
      ) : (
        <div className="divide-y divide-slate-800/80">
          {prepPlan.map((row) => {
            const isDone = Boolean(completedMap[row.id])
            const icon = suggestIconForText(row.name, '📦')

            return (
              <div
                key={row.id}
                className={`py-3 flex flex-wrap items-center justify-between gap-3 transition ${
                  isDone ? 'opacity-60' : ''
                }`}
              >
                {/* Left: Checkbox + Item Icon & Name */}
                <button
                  type="button"
                  disabled={busyId === row.id}
                  onClick={() => handleToggleCheck(row)}
                  className="flex items-center gap-3 text-left min-w-0 flex-1 group"
                >
                  <span
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center text-xs font-extrabold shrink-0 transition ${
                      isDone
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : 'bg-slate-950 border-slate-700 group-hover:border-emerald-400 text-transparent'
                    }`}
                  >
                    ✓
                  </span>

                  <span className="text-lg shrink-0 select-none">{icon}</span>

                  <div className="min-w-0">
                    <p
                      className={`text-sm font-extrabold truncate ${
                        isDone ? 'line-through text-slate-400' : 'text-white'
                      }`}
                    >
                      {row.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {row.isAdjusted ? (
                        <>
                          <span className="line-through mr-1.5">
                            {row.normalPar} {row.unit}
                          </span>
                          <span className="text-amber-300 font-bold">
                            (-{row.reduction} {row.unit})
                          </span>
                        </>
                      ) : (
                        <span>
                          {lang === 'da' ? 'Standard mål:' : 'Standard par:'}{' '}
                          {row.normalPar} {row.unit}
                        </span>
                      )}
                    </p>
                  </div>
                </button>

                {/* Right: Target Badge + 1-Click Lock New Par Action */}
                <div className="flex items-center gap-2 shrink-0">
                  {row.isAdjusted && !isDone && (
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => handleLockPar(row)}
                      title={
                        lang === 'da'
                          ? 'Gem som ny fast par-level'
                          : 'Save as new default par level'
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 text-[11px] font-extrabold transition"
                    >
                      🎯 {lang === 'da' ? 'Gem Mål' : 'Lock Par'}
                    </button>
                  )}

                  <span
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                      isDone
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : row.isAdjusted
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-white'
                    }`}
                  >
                    {row.suggestedPrep} {row.unit}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
