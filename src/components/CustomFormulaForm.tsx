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

  const [baseIngredient, setBaseIngredient] = useState(initialData?.baseIngredient || '')
  const [defaultWeightKg, setDefaultWeightKg] = useState(String(initialData?.defaultWeightKg || '10'))
  const [shelfLifeDays, setShelfLifeDays] = useState(String(initialData?.shelfLifeDays || '3'))
  const [marinateHours, setMarinateHours] = useState(initialData?.marinateHours || '')

  const [ratios, setRatios] = useState<RatioRow[]>(
    initialData?.ratios && initialData.ratios.length > 0
      ? initialData.ratios
      : [
          { item: 'Olive / Rapeseed Oil', gramsPerKg: 50, unit: 'ml' },
          { item: 'Fine Sea Salt (1.8%)', gramsPerKg: 18, unit: 'g' },
        ]
  )

  const [stepsText, setStepsText] = useState(
    initialData?.steps && initialData.steps.length > 0
      ? initialData.steps.join('\n')
      : '1. Mix all ingredients thoroughly.\n2. Coat base item evenly and seal in gastro tray.\n3. Label with date & expiry and rest in cooler.'
  )
  const [saving, setSaving] = useState(false)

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

  function updateRatio(idx: number, field: keyof RatioRow, value: string | number) {
    setRatios((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)))
  }

  function addRatioRow() {
    setRatios((prev) => [...prev, { item: '', gramsPerKg: 15, unit: 'g' }])
  }

  function removeRatioRow(idx: number) {
    setRatios((prev) => prev.filter((_, i) => i !== idx))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const cleanRatios = ratios.filter((r) => r.item.trim() && r.gramsPerKg > 0)
    if (!name.trim() || !baseIngredient.trim() || cleanRatios.length === 0) return

    setSaving(true)
    const cleanSteps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload = {
      restaurant_id: RESTAURANT_ID,
      name: `${selectedEmoji} ${name.trim()}`,
      category,
      base_ingredient: baseIngredient.trim(),
      default_weight_kg: parseFloat(defaultWeightKg) || 10,
      shelf_life_days: parseInt(shelfLifeDays) || 3,
      marinate_hours: marinateHours.trim() || null,
      storage_zone: storageZone,
      ratios: cleanRatios,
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
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 space-y-1.5">
            <span className="block text-xs text-slate-400">Icon &amp; House Recipe Name *</span>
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
                placeholder="e.g., Tomat Suppe or Caesar Dressing"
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
                  placeholder="e.g., Garde Manger"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-4">
            <span className="block text-xs text-slate-400 mb-1">Base Ingredient *</span>
            <input
              type="text"
              required
              placeholder="e.g., Egg Yolk / Oil"
              value={baseIngredient}
              onChange={(e) => setBaseIngredient(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          </div>

          <div className="lg:col-span-3 grid grid-cols-2 gap-2">
            <div>
              <span className="block text-xs text-slate-400 mb-1">Default kg</span>
              <input
                type="number"
                step="0.5"
                value={defaultWeightKg}
                onChange={(e) => setDefaultWeightKg(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>
            <div>
              <span className="block text-xs text-slate-400 mb-1">Shelf Life (d)</span>
              <input
                type="number"
                min="1"
                                value={shelfLifeDays}
                onChange={(e) => setShelfLifeDays(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <span className="block text-xs text-slate-400 mb-1">Rest Time</span>
            <input
              type="text"
              placeholder="Optional"
              value={marinateHours}
              onChange={(e) => setMarinateHours(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          </div>

          <div className="lg:col-span-3">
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
                  placeholder="e.g., Cold Sauce"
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

        {/* Row 3: Responsive Ratios per 1 kg */}
        <div className="space-y-2">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <span className="text-xs font-bold text-slate-300">
              Ratios per 1 kg (1000g) of {baseIngredient || 'Base'}:
            </span>
            <button
              type="button"
              onClick={addRatioRow}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-bold"
            >
              + Add Ingredient
            </button>
          </div>

          <div className="space-y-2">
            {ratios.map((row, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Ingredient (e.g., Crushed Garlic)"
                  value={row.item}
                  onChange={(e) => updateRatio(idx, 'item', e.target.value)}
                  className="col-span-12 sm:col-span-6 p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                />
                <input
                  type="number"
                  step="0.5"
                  value={row.gramsPerKg}
                  onChange={(e) => updateRatio(idx, 'gramsPerKg', parseFloat(e.target.value) || 0)}
                  className="col-span-5 sm:col-span-3 p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white text-center font-bold"
                />
                <select
                  value={row.unit}
                  onChange={(e) => updateRatio(idx, 'unit', e.target.value as 'g' | 'ml')}
                  className="col-span-5 sm:col-span-2 p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  <option value="g">g / kg</option>
                  <option value="ml">ml / kg</option>
                </select>
                <button
                  type="button"
                  onClick={() => removeRatioRow(idx)}
                  className="col-span-2 sm:col-span-1 py-2 text-center text-xs text-slate-400 hover:text-rose-400 font-bold"
                >
                  ✕
                </button>
              </div>
            ))}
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
          disabled={saving}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
        >
          {saving ? 'Saving...' : isEditing ? '✓ Update House Recipe' : '✓ Save House Recipe'}
        </button>
      </form>
    </div>
  )
}
