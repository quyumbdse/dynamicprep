'use client'

import { useState, useEffect, useCallback } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import {
  fetchSmartPrepSuggestions,
  applySuggestedParLevel,
  type ParLevelSuggestion,
} from '@/lib/smartPrepAdvisorService'

export function SmartPrepAdvisorCard() {
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()

  const [suggestions, setSuggestions] = useState<ParLevelSuggestion[]>([])
  const [loading, setLoading] = useState(true)
  const [applyingId, setApplyingId] = useState<string | null>(null)
  const [appliedToast, setAppliedToast] = useState('')

  const loadSuggestions = useCallback(async () => {
    setLoading(true)
    const list = await fetchSmartPrepSuggestions(activeRestaurant.id)
    setSuggestions(list)
    setLoading(false)
  }, [activeRestaurant.id])

  useEffect(() => {
    loadSuggestions()
  }, [loadSuggestions])

  async function handleApply(sug: ParLevelSuggestion) {
    setApplyingId(sug.itemId)
    const err = await applySuggestedParLevel(sug.itemId, sug.suggestedPar)
    setApplyingId(null)

    if (!err) {
      setSuggestions((prev) => prev.filter((item) => item.itemId !== sug.itemId))
      setAppliedToast(
        lang === 'da'
          ? `✅ Opdateret ${sug.itemName}: Ny par-level er ${sug.suggestedPar} ${sug.unit}`
          : `✅ Updated ${sug.itemName}: New par level set to ${sug.suggestedPar} ${sug.unit}`
      )
      setTimeout(() => setAppliedToast(''), 3500)
    }
  }

  const totalWeeklySavings = suggestions.reduce(
    (sum, s) => sum + s.estWeeklySavingsDkk,
    0
  )

  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-6 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3.5">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
            🧠{' '}
            {lang === 'da'
              ? 'Smart Prep Par-Level Rådgiver'
              : 'Smart Prep Par-Level Advisor'}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {lang === 'da'
              ? 'Beregnet ud fra de seneste 7 dages Overproduktion-logs (ekskl. tab/fejl)'
              : 'Calculated from last 7 days of Over-Prep waste logs (excludes accidental drops)'}
          </p>
        </div>

        {totalWeeklySavings > 0 && (
          <span className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-extrabold text-emerald-300">
            💰 ~{totalWeeklySavings.toLocaleString('da-DK')} DKK /{' '}
            {lang === 'da' ? 'uge' : 'wk'}
          </span>
        )}
      </div>

      {appliedToast && (
        <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-extrabold text-emerald-300">
          {appliedToast}
        </div>
      )}

      {loading ? (
        <p className="text-xs text-slate-400 py-3">
          {lang === 'da' ? 'Analyserer madspild...' : 'Analyzing over-prep waste logs...'}
        </p>
      ) : suggestions.length === 0 ? (
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-400 flex items-center gap-2">
          <span>✨</span>
          <span>
            {lang === 'da'
              ? 'Ingen overproduktion fundet de seneste 7 dage — dine par-levels er skarpe!'
              : 'No repeated over-prep waste in the last 7 days — your par levels are dialed in!'}
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {suggestions.map((sug) => (
            <div
              key={sug.itemId}
              className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-base shrink-0">
                    {sug.icon}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-white truncate">
                      {sug.itemName}
                    </h3>
                    <p className="text-[11px] text-amber-300/90 font-semibold">
                      📊 {sug.totalOverPrep7d} {sug.unit}{' '}
                      {lang === 'da' ? 'overproduceret (7d)' : 'over-prepped (7d)'}
                    </p>
                  </div>
                </div>

                {sug.estWeeklySavingsDkk > 0 && (
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 text-[11px] font-extrabold shrink-0">
                    +{sug.estWeeklySavingsDkk} DKK/wk
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <div className="text-xs flex items-center gap-2">
                  <span className="text-slate-400 line-through">
                    {sug.currentPar} {sug.unit}
                  </span>
                  <span className="text-slate-500">→</span>
                  <span className="font-extrabold text-emerald-300">
                    {sug.suggestedPar} {sug.unit}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={applyingId === sug.itemId}
                  onClick={() => handleApply(sug)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition disabled:opacity-40"
                >
                  {applyingId === sug.itemId
                    ? '...'
                    : lang === 'da'
                    ? '✓ Anvend Ny Par'
                    : '✓ Apply New Par'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
