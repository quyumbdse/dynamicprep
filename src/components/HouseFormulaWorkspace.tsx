'use client'

import { useState } from 'react'
import { type EditableFormula } from '@/components/CustomFormulaForm'

export type ActiveFormula = {
  id: string
  name: string
  category: string
  baseIngredient: string
  defaultWeightKg: number
  shelfLifeDays: number
  marinateHours: string
  storageZone: string
  ratios: { item: string; gramsPerKg: number; unit?: string }[]
  steps: string[]
}

export function HouseFormulaWorkspace({
  formula,
  lang = 'en',
  actualWeightKg,
  onWeightChange,
  batchLogged,
  activeBatch,
  savingToRadar,
  savedMsg,
  onLogToRadar,
  onEdit,
  onDelete,
}: {
  formula: ActiveFormula
  lang?: 'en' | 'da'
  actualWeightKg: string
  onWeightChange: (val: string) => void
  batchLogged: boolean
  activeBatch: { quantity: number; expiry_date: string } | null
  savingToRadar: boolean
  savedMsg: string
  onLogToRadar: () => void
  onEdit: (f: EditableFormula) => void
  onDelete: (id: string) => void
}) {
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({})

  const weightKg = Math.max(0.1, parseFloat(actualWeightKg) || 0)
  const expiryDateObj = new Date()
  expiryDateObj.setDate(expiryDateObj.getDate() + (formula.shelfLifeDays || 3))
  const expiryStr = expiryDateObj.toISOString().split('T')[0]

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-slate-950/60 p-4 sm:p-5 rounded-2xl border border-slate-800">
        <div className="min-w-0">
          <span className="inline-block px-2.5 py-0.5 rounded-md bg-sky-500/15 text-sky-300 text-[11px] font-extrabold uppercase">
            {formula.category}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1.5 break-words">
            {formula.name}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {formula.marinateHours && (
              <span>
                {lang === 'da' ? 'Trækketid:' : 'Rest Time:'}{' '}
                <strong className="text-amber-300">{formula.marinateHours}</strong> •{' '}
              </span>
            )}
            {lang === 'da' ? 'Holdbarhed:' : 'Shelf Life:'}{' '}
            <strong className="text-white">{formula.shelfLifeDays} days</strong> ({expiryStr})
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={() =>
              onEdit({
                id: formula.id,
                name: formula.name,
                category: formula.category,
                baseIngredient: formula.baseIngredient,
                defaultWeightKg: formula.defaultWeightKg,
                shelfLifeDays: formula.shelfLifeDays,
                marinateHours: formula.marinateHours,
                storageZone: formula.storageZone,
                ratios: formula.ratios.map((r) => ({
                  item: r.item,
                  gramsPerKg: r.gramsPerKg,
                  unit: r.unit === 'ml' ? 'ml' : 'g',
                })),
                steps: formula.steps,
              })
            }
            className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold transition"
          >
            ✏️ {lang === 'da' ? 'Rediger' : 'Edit'}
          </button>

          <button
            type="button"
            onClick={() => onDelete(formula.id)}
            className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold transition"
          >
            🗑️ {lang === 'da' ? 'Slet' : 'Delete'}
          </button>
        </div>
      </div>

      {/* 1. Responsive Weight Input & Quick Presets */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-slate-950/70 p-4 sm:p-5 rounded-2xl border border-emerald-500/30">
        <div className="md:col-span-6 space-y-1.5">
          <span className="block text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            1.{' '}
            {lang === 'da'
              ? `Indtast vægt på ${formula.baseIngredient} (kg):`
              : `Enter ${formula.baseIngredient} Weight (kg):`}
          </span>
          <div className="flex items-center gap-3">
            <input
              type="number"
              step="0.1"
              min="0.1"
              value={actualWeightKg}
              onChange={(e) => onWeightChange(e.target.value)}
              className="w-28 sm:w-32 p-3 rounded-xl bg-slate-800 border-2 border-emerald-500 text-white text-xl sm:text-2xl font-extrabold text-center focus:outline-none"
            />
            <span className="text-base font-extrabold text-slate-300">kg</span>
          </div>
        </div>

        <div className="md:col-span-6 flex flex-wrap gap-1.5 no-print">
          {[2.5, 5, 10, 15, 20].map((presetKg) => (
            <button
              key={presetKg}
              type="button"
              onClick={() => onWeightChange(String(presetKg))}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                Number(actualWeightKg) === presetKg
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              {presetKg} kg
            </button>
          ))}
        </div>
      </div>

      {/* 2. Scaled Ingredient Weights */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          2.{' '}
          {lang === 'da'
            ? `Afvej ingredienser til ${weightKg} kg:`
            : `Weigh Ingredients for ${weightKg} kg:`}
        </h3>
        <div className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-slate-950/50 overflow-hidden">
          {formula.ratios.map((r) => {
            const totalGrams = Math.round(r.gramsPerKg * weightKg)
            const displayAmount =
              totalGrams >= 1000
                ? `${(totalGrams / 1000).toFixed(2)} ${r.unit === 'ml' ? 'L' : 'kg'}`
                : `${totalGrams} ${r.unit || 'g'}`

            return (
              <div key={r.item} className="flex justify-between items-center gap-3 p-3.5 text-sm">
                <span className="text-slate-200 font-medium">{r.item}</span>
                <span className="font-extrabold text-emerald-400 text-base shrink-0">
                  {displayAmount}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. Interactive Execution Steps */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          3.{' '}
          {lang === 'da'
            ? 'Fremgangsmåde (Tryk for at afkrydse):'
            : 'Prep Execution Steps (Tap to check):'}
        </h3>
        <div className="space-y-2">
          {formula.steps.map((step, idx) => {
            const done = !!checkedSteps[idx]
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                className={`w-full p-3.5 rounded-xl border text-left text-xs flex items-start gap-3 transition ${
                  done
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-slate-500 line-through'
                    : 'bg-slate-800/60 border-slate-800 text-slate-200 hover:border-slate-700'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center font-bold shrink-0 ${
                    done ? 'bg-emerald-500 text-slate-950' : 'border border-slate-500 text-transparent'
                  }`}
                >
                  ✓
                </span>
                <span className="leading-relaxed">{step}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. Log Batch to Expiry Radar */}
      <div className="pt-2 space-y-2.5 no-print">
        {savedMsg && (
          <p className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl">
            {savedMsg}
          </p>
        )}

        <button
          type="button"
          onClick={onLogToRadar}
          disabled={savingToRadar || batchLogged || weightKg <= 0}
          className={`w-full py-3.5 px-4 rounded-xl font-extrabold text-xs sm:text-sm transition shadow-lg ${
            batchLogged
              ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 cursor-not-allowed'
              : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/15 disabled:opacity-50'
          }`}
        >
          {savingToRadar
            ? 'Logging Batch...'
            : batchLogged
            ? lang === 'da'
              ? `🔒 Aktiv på Udløbsradar (${activeBatch?.quantity || weightKg} kg • Udløber: ${activeBatch?.expiry_date || expiryStr})`
              : `🔒 Active on Expiry Radar (${activeBatch?.quantity || weightKg} kg • Exp: ${activeBatch?.expiry_date || expiryStr})`
            : lang === 'da'
            ? `🏷️ Færdig! Send ${weightKg} kg til Udløbsradar (${expiryStr})`
            : `🏷️ Done! Log ${weightKg} kg Batch to Expiry Radar (${expiryStr})`}
        </button>
      </div>
    </div>
  )
}
