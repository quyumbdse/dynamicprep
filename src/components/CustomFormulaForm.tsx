'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import {
  KITCHEN_STATIONS,
  STORAGE_ZONES,
  mergeUniqueOptions,
} from '@/lib/kitchenConfig'
import {
  SmartEmojiPicker,
  getSmartRecipeEmoji,
  extractEmojiPrefix,
} from '@/components/SmartEmojiPicker'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export type RatioRow = {
  item: string
  gramsPerKg: number
  unit: 'g' | 'ml'
}

export type EditableFormula = {
  id: string
  name: string
  category?: string
  baseIngredient: string
  defaultWeightKg: number
  shelfLifeDays: number
  marinateHours?: string
  storageZone: string
  ratios: RatioRow[]
  steps: string[]
}

type SimpleIngredientRow = {
  item: string
  amount: number
  unit: 'g' | 'ml'
}

export function CustomFormulaForm({
  lang = 'en',
  initialData,
  onSaved,
  onCancel,
}: {
  lang?: 'en' | 'da'
  initialData?: EditableFormula | null
  onSaved: () => void
  onCancel: () => void
}) {
  const supabase = createClient()
  const isEditing = !!initialData

  const parsed = extractEmojiPrefix(initialData?.name || '')
  const [selectedEmoji, setSelectedEmoji] = useState(parsed.emoji)
  const [manualPick, setManualPick] = useState(isEditing)
  const [name, setName] = useState(parsed.cleanName)

  const [stationOptions, setStationOptions] = useState<string[]>(() =>
    mergeUniqueOptions(KITCHEN_STATIONS, [initialData?.category])
  )
  const [category, setCategory] = useState(initialData?.category || KITCHEN_STATIONS[0])
  const [addingStation, setAddingStation] = useState(false)
  const [newStationName, setNewStationName] = useState('')

  const [storageOptions, setStorageOptions] = useState<string[]>(() =>
    mergeUniqueOptions(STORAGE_ZONES, [initialData?.storageZone])
  )
  const [storageZone, setStorageZone] = useState(initialData?.storageZone || STORAGE_ZONES[0])
  const [addingStorage, setAddingStorage] = useState(false)
  const [newStorageName, setNewStorageName] = useState('')

  const [shelfLifeDays, setShelfLifeDays] = useState(String(initialData?.shelfLifeDays || '3'))
  const [marinateHours, setMarinateHours] = useState(initialData?.marinateHours || '')

  // Simple list of ingredients with exact recipe amounts (grams or ml)
  const [ingredients, setIngredients] = useState<SimpleIngredientRow[]>(() => {
    if (initialData?.ratios && initialData.ratios.length > 0) {
      const baseKg = Number(initialData.defaultWeightKg || 1)
      const list: SimpleIngredientRow[] = initialData.ratios.map((r) => ({
        item: r.item,
        amount: Math.round(r.gramsPerKg * baseKg),
        unit: r.unit === 'ml' ? 'ml' : 'g',
      }))
      // Include legacy baseIngredient if it wasn't already inside ratios
      if (
        initialData.baseIngredient &&
        initialData.baseIngredient !== 'Total Batch' &&
        !list.some((x) => x.item.toLowerCase() === initialData.baseIngredient.toLowerCase())
      ) {
        list.unshift({
          item: initialData.baseIngredient,
          amount: Math.round(baseKg * 1000),
          unit: 'g',
        })
      }
      return list
    }
    return [
      { item: 'Tipo 00 Flour', amount: 1350, unit: 'g' },
      { item: 'Øland Flour', amount: 450, unit: 'g' },
      { item: 'Water', amount: 1500, unit: 'ml' },
      { item: 'Surdej', amount: 200, unit: 'g' },
      { item: 'Gær', amount: 15, unit: 'g' },
      { item: 'Salt', amount: 55, unit: 'g' },
    ]
  })

  const [stepsText, setStepsText] = useState(
    initialData?.steps && initialData.steps.length > 0
      ? initialData.steps.join('\n')
      : '1. Weigh and mix all ingredients.\n2. Ferment / rest as required.\n3. Label tray with date and expiry.'
  )
  const [saving, setSaving] = useState(false)

  // Auto-sum total weight in kg from every ingredient entered
  const totalGrams = ingredients.reduce((sum, row) => sum + (Number(row.amount) || 0), 0)
  const autoTotalKg = Number((totalGrams / 1000).toFixed(2))

  function handleNameChange(val: string) {
    setName(val)
    if (!manualPick) {
      setSelectedEmoji(getSmartRecipeEmoji(val))
    }
  }

  function handleAddStation() {
    const clean = newStationName.trim()
    if (!clean) return
    setStationOptions((prev) => mergeUniqueOptions(prev, [clean]))
    setCategory(clean)
    setNewStationName('')
    setAddingStation(false)
  }

  function handleAddStorage() {
    const clean = newStorageName.trim()
    if (!clean) return
    setStorageOptions((prev) => mergeUniqueOptions(prev, [clean]))
    setStorageZone(clean)
    setNewStorageName('')
    setAddingStorage(false)
  }

  function updateRow(idx: number, field: keyof SimpleIngredientRow, value: string | number) {
    setIngredients((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)))
  }

  function addRow() {
    setIngredients((prev) => [...prev, { item: '', amount: 100, unit: 'g' }])
  }

  function removeRow(idx: number) {
    setIngredients((prev) => prev.filter((_, i) => i !== idx))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const validRows = ingredients.filter((r) => r.item.trim() && r.amount > 0)
    if (!name.trim() || validRows.length === 0 || autoTotalKg <= 0) return

    setSaving(true)
    const cleanSteps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    // Store normalized ratios per 1 kg of total batch so any target weight (e.g. 25 kg) scales effortlessly
    const normalizedRatios: RatioRow[] = validRows.map((r) => ({
      item: r.item.trim(),
      gramsPerKg: Number((r.amount / autoTotalKg).toFixed(3)),
      unit: r.unit,
    }))

    const payload = {
      restaurant_id: RESTAURANT_ID,
      name: `${selectedEmoji} ${name.trim()}`,
      category,
      base_ingredient: 'Total Batch',
      default_weight_kg: autoTotalKg,
      shelf_life_days: parseInt(shelfLifeDays) || 3,
      marinate_hours: marinateHours.trim() || null,
      storage_zone: storageZone,
      ratios: normalizedRatios,
      steps: cleanSteps,
    }

    if (isEditing && initialData) {
      await supabase.from('prep_formulas').update(payload).eq('id', initialData.id)
    } else {
      await supabase.from('prep_formulas').insert(payload)
    }

    setSaving(false)
    onSaved()
  }

  return (
    <div className="bg-slate-950/90 p-4 sm:p-6 rounded-2xl border-2 border-emerald-500/40 space-y-5 no-print">
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-400">
          {isEditing
            ? lang === 'da'
              ? '✏️ Rediger StamOpskrift'
              : '✏️ Edit House Recipe'
            : lang === 'da'
            ? '+ Opret Ny StamOpskrift'
            : '+ Create House Recipe'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-slate-300 hover:text-white"
        >
          ✕ {lang === 'da' ? 'Luk' : 'Close'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Row 1: SmartEmojiPicker + Recipe Name + Station */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 space-y-1.5">
            <span className="block text-xs text-slate-400">Icon &amp; Recipe Name *</span>
            <div className="flex items-center gap-2.5">
              <SmartEmojiPicker
                value={selectedEmoji}
                onChange={(em) => {
                  setSelectedEmoji(em)
                  setManualPick(true)
                }}
              />
              <input
                type="text"
                required
                placeholder="e.g., Sourdough Bread"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="md:col-span-5 space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-400">Kitchen Station</span>
              <button
                type="button"
                onClick={() => setAddingStation((prev) => !prev)}
                className="text-[11px] font-bold text-amber-400 hover:underline"
              >
                {addingStation ? 'Cancel' : '+ New Station'}
              </button>
            </div>
            {addingStation ? (
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="e.g., Bakery"
                  value={newStationName}
                  onChange={(e) => setNewStationName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-amber-400 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={handleAddStation}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs shrink-0"
                >
                  ✓
                </button>
              </div>
            ) : (
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              >
                {stationOptions.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

             {/* Row 2: Zero-Math Ingredient List (Type exact grams / ml) */}
        <div className="space-y-3 bg-slate-900/60 p-3.5 sm:p-4 rounded-2xl border border-slate-800">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div>
              <span className="block text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                {lang === 'da'
                  ? 'Indtast ingredienser direkte (ingen omregning)'
                  : 'Enter Exact Recipe Ingredients (No Math Needed)'}
              </span>
              <span className="text-[11px] text-slate-400">
                {lang === 'da'
                  ? 'Skriv dine præcise gram/ml — totalvægten beregnes automatisk'
                  : 'Type your exact grams or ml — total batch weight updates automatically'}
              </span>
            </div>

            <button
              type="button"
              onClick={addRow}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-extrabold transition"
            >
              + Add Ingredient
            </button>
          </div>

          <div className="space-y-2">
            {ingredients.map((row, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Ingredient (e.g., Tipo 00, Water, Salt)"
                  value={row.item}
                  onChange={(e) => updateRow(idx, 'item', e.target.value)}
                  className="col-span-12 sm:col-span-6 p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white font-medium"
                />
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="Amount"
                  value={row.amount || ''}
                  onChange={(e) => updateRow(idx, 'amount', parseFloat(e.target.value) || 0)}
                  className="col-span-5 sm:col-span-3 p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white text-center font-extrabold"
                />
                <select
                  value={row.unit}
                  onChange={(e) => updateRow(idx, 'unit', e.target.value as 'g' | 'ml')}
                  className="col-span-5 sm:col-span-2 p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white font-bold"
                >
                  <option value="g">g</option>
                  <option value="ml">ml</option>
                </select>
                <button
                  type="button"
                  onClick={() => removeRow(idx)}
                  className="col-span-2 sm:col-span-1 py-2 text-center text-xs text-slate-400 hover:text-rose-400 font-bold"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Live Auto-Summed Batch Weight Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800">
            <span className="text-xs font-bold text-slate-300">
              {lang === 'da' ? 'Automatisk samlet opskriftsvægt:' : 'Auto-Calculated Recipe Yield:'}
            </span>
            <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-sm font-extrabold">
              ⚡ {autoTotalKg} kg ({totalGrams.toLocaleString('da-DK')} g)
            </span>
          </div>
        </div>

        {/* Row 3: Shelf Life + Rest Time + Storage */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <span className="block text-xs text-slate-400 mb-1">Shelf Life (Days)</span>
            <input
              type="number"
              min="1"
              value={shelfLifeDays}
              onChange={(e) => setShelfLifeDays(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          </div>

          <div>
            <span className="block text-xs text-slate-400 mb-1">Rest / Proof Time</span>
            <input
              type="text"
              placeholder="e.g., Overnight cold proof"
              value={marinateHours}
              onChange={(e) => setMarinateHours(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-slate-400">Storage Location</span>
              <button
                type="button"
                onClick={() => setAddingStorage((prev) => !prev)}
                className="text-[11px] font-bold text-emerald-400 hover:underline"
              >
                {addingStorage ? 'Cancel' : '+ New'}
              </button>
            </div>
            {addingStorage ? (
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="e.g., Walk-in Fridge"
                  value={newStorageName}
                  onChange={(e) => setNewStorageName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-emerald-400 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={handleAddStorage}
                  className="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs shrink-0"
                >
                  ✓
                </button>
              </div>
            ) : (
              <select
                value={storageZone}
                onChange={(e) => setStorageZone(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              >
                {storageOptions.map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Row 4: Prep Steps */}
        <div>
          <span className="block text-xs text-slate-400 mb-1">Prep Steps (one per line)</span>
          <textarea
            rows={3}
            value={stepsText}
            onChange={(e) => setStepsText(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={saving || autoTotalKg <= 0}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition disabled:opacity-40"
        >
          {saving
            ? 'Saving...'
            : isEditing
            ? `✓ Update Recipe (${autoTotalKg} kg)`
            : `✓ Save House Recipe (${autoTotalKg} kg)`}
        </button>
      </form>
    </div>
  )
}

