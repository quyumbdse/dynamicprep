'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { CustomFormulaForm, type EditableFormula } from '@/components/CustomFormulaForm'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

type HouseFormula = {
  id: string
  name: string
  baseIngredient: string
  defaultWeightKg: number
  shelfLifeDays: number
  marinateHours: string
  storageZone: string
  ratios: { item: string; gramsPerKg: number; unit?: string }[]
  steps: string[]
}

export function BatchPrepCalculator({ lang = 'en' }: { lang?: 'en' | 'da' }) {
  const supabase = createClient()
  const [formulas, setFormulas] = useState<HouseFormula[]>([])
  const [selectedId, setSelectedId] = useState<string>('')
  const [actualWeightKg, setActualWeightKg] = useState<string>('10')
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({})
  const [savingToRadar, setSavingToRadar] = useState(false)
  const [batchLogged, setBatchLogged] = useState(false)
  const [activeBatch, setActiveBatch] = useState<{ quantity: number; expiry_date: string } | null>(null)
  const [savedMsg, setSavedMsg] = useState('')
  const [loading, setLoading] = useState(true)
  const [showBuilder, setShowBuilder] = useState(false)
  const [editingFormula, setEditingFormula] = useState<EditableFormula | null>(null)

  const fetchHouseFormulas = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('prep_formulas')
      .select('*')
      .eq('restaurant_id', RESTAURANT_ID)
      .order('created_at', { ascending: false })

    if (data) {
      const mapped: HouseFormula[] = data.map((row) => ({
        id: row.id,
        name: row.name,
        baseIngredient: row.base_ingredient,
        defaultWeightKg: Number(row.default_weight_kg || 10),
        shelfLifeDays: Number(row.shelf_life_days || 3),
        marinateHours: row.marinate_hours || '',
        storageZone: row.storage_zone || 'Fish / Meat Cooler',
        ratios: Array.isArray(row.ratios) ? row.ratios : [],
        steps: Array.isArray(row.steps) ? row.steps : [],
      }))
      setFormulas(mapped)
      if (mapped.length > 0 && !mapped.some((f) => f.id === selectedId)) {
        setSelectedId(mapped[0].id)
        setActualWeightKg(String(mapped[0].defaultWeightKg))
      }
    }
    setLoading(false)
  }, [supabase, selectedId])

  useEffect(() => {
    fetchHouseFormulas()
  }, [fetchHouseFormulas])

  const formula = formulas.find((f) => f.id === selectedId) || formulas[0] || null

  useEffect(() => {
    async function checkExistingActiveBatch() {
      if (!formula) {
        setActiveBatch(null)
        setBatchLogged(false)
        return
      }

      const { data } = await supabase
        .from('inventory_batches')
        .select('quantity, expiry_date')
        .eq('restaurant_id', RESTAURANT_ID)
        .eq('item_name', `${formula.name} (Prepped Batch)`)
        .eq('status', 'active')
        .limit(1)

      if (data && data.length > 0) {
        setActiveBatch(data[0])
        setBatchLogged(true)
      } else {
        setActiveBatch(null)
        setBatchLogged(false)
      }
    }

    checkExistingActiveBatch()
  }, [formula, supabase])

  async function handleDeleteFormula(id: string) {
    await supabase.from('prep_formulas').delete().eq('id', id)
    const remaining = formulas.filter((item) => item.id !== id)
    setFormulas(remaining)
    setSavedMsg('')
    if (remaining.length > 0) {
      setSelectedId(remaining[0].id)
      setActualWeightKg(String(remaining[0].defaultWeightKg))
    } else {
      setSelectedId('')
    }
  }

  const weightKg = Math.max(0.1, parseFloat(actualWeightKg) || 0)
  const expiryDateObj = new Date()
  expiryDateObj.setDate(expiryDateObj.getDate() + (formula?.shelfLifeDays || 3))
  const expiryStr = expiryDateObj.toISOString().split('T')[0]

  async function handleLogPrepToRadar() {
    if (!formula || batchLogged) return
    setSavingToRadar(true)
    setSavedMsg('')

    await supabase.from('inventory_batches').insert({
      restaurant_id: RESTAURANT_ID,
      item_name: `${formula.name} (Prepped Batch)`,
      quantity: weightKg,
      unit: 'kg',
      total_value_dkk: Math.round(weightKg * 85),
      expiry_date: expiryStr,
      storage_location: formula.storageZone,
      status: 'active',
    })

    setSavingToRadar(false)
    setActiveBatch({ quantity: weightKg, expiry_date: expiryStr })
    setBatchLogged(true)
    setSavedMsg(
      lang === 'da'
        ? `✅ Tilføjet ${weightKg} kg til Udløbsradar (Udløber: ${expiryStr})`
        : `✅ Sent ${weightKg} kg batch to Expiry Radar (Exp: ${expiryStr})`
    )
  }

  return (
    <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 md:p-8 space-y-6 shadow-2xl">
      <div className="flex flex-wrap justify-between items-start gap-4 border-b border-slate-800 pb-5">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            ⚡ {lang === 'da' ? 'Husets Opskrift & Prep Beregner' : 'House Recipe & Prep Scaler'}
          </span>
          <h2 className="text-2xl font-extrabold text-white mt-1">
            {formula ? formula.name : lang === 'da' ? 'Ingen husets opskrifter endnu' : 'No House Recipes Yet'}
          </h2>
          {formula && (
            <div className="mt-1.5 space-y-2">
              <p className="text-xs text-slate-400">
                {formula.marinateHours && (
                  <span>
                    {lang === 'da' ? 'Trækketid / Hviletid:' : 'Marinate / Rest Time:'}{' '}
                    <strong className="text-amber-300">{formula.marinateHours}</strong> •{' '}
                  </span>
                )}
                {lang === 'da' ? 'Holdbarhed:' : 'Shelf Life:'}{' '}
                <strong className="text-white">{formula.shelfLifeDays} days</strong> ({expiryStr})
              </p>

              <div className="flex flex-wrap gap-2 pt-1 no-print">
                <button
                  type="button"
                  onClick={() => {
                    setEditingFormula({
                      id: formula.id,
                      name: formula.name,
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
                    setShowBuilder(true)
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold transition"
                >
                  ✏️ {lang === 'da' ? 'Rediger' : 'Edit House Recipe'}
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteFormula(formula.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold transition"
                >
                  🗑️ {lang === 'da' ? 'Slet' : 'Delete'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 no-print">
          {formulas.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setSelectedId(f.id)
                setActualWeightKg(String(f.defaultWeightKg))
                setCheckedSteps({})
                setSavedMsg('')
                setShowBuilder(false)
                setEditingFormula(null)
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                formula?.id === f.id
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {f.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setEditingFormula(null)
              setShowBuilder((prev) => !prev)
            }}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition"
          >
            {showBuilder ? '✕ Close' : lang === 'da' ? '+ Husets Opskrift' : '+ House Recipe'}
          </button>
        </div>
      </div>

      {showBuilder && (
        <CustomFormulaForm
          lang={lang}
          initialData={editingFormula}
          onCancel={() => {
            setShowBuilder(false)
            setEditingFormula(null)
          }}
          onSaved={() => {
            setShowBuilder(false)
            setEditingFormula(null)
            fetchHouseFormulas()
          }}
        />
      )}

            {loading ? (
        <p className="text-sm text-slate-400">Loading house recipes...</p>
      ) : !formula ? (
        <div className="p-8 rounded-2xl bg-slate-950/60 border border-slate-800 text-center space-y-3">
          <p className="text-sm text-slate-300 font-semibold">
            {lang === 'da'
              ? 'Klik på "+ Husets Opskrift" ovenfor for at oprette jeres egen opskrift.'
              : 'Click "+ House Recipe" above to add your kitchen’s first custom recipe or prep ratio.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-slate-950/70 p-5 rounded-2xl border border-emerald-500/30">
            <div className="md:col-span-5 space-y-1.5">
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
                  onChange={(e) => setActualWeightKg(e.target.value)}
                  className="w-36 p-3.5 rounded-xl bg-slate-800 border-2 border-emerald-500 text-white text-2xl font-extrabold text-center focus:outline-none"
                />
                <span className="text-lg font-extrabold text-slate-300">kg</span>
              </div>
            </div>

            <div className="md:col-span-7 flex flex-wrap gap-2 no-print">
              {[2.5, 5, 10, 15, 20].map((presetKg) => (
                <button
                  key={presetKg}
                  type="button"
                  onClick={() => setActualWeightKg(String(presetKg))}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-3">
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
                    <div key={r.item} className="flex justify-between items-center p-3.5 text-sm">
                      <span className="text-slate-200 font-medium">{r.item}</span>
                      <span className="font-extrabold text-emerald-400 text-base">{displayAmount}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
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
                            done
                              ? 'bg-emerald-500 text-slate-950'
                              : 'border border-slate-500 text-transparent'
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

              <div className="pt-3 border-t border-slate-800 space-y-2.5 no-print">
                {savedMsg && (
                  <p className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl">
                    {savedMsg}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleLogPrepToRadar}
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
          </div>
        </div>
      )}
    </div>
  )
}
