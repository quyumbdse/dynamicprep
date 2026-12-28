'use client'

import { useState } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { createPrepItem, ITEM_CATEGORIES, type PrepItem } from '@/lib/prepItemService'

export function AddPrepItemForm({
  restaurantId,
  onCreated,
}: {
  restaurantId: string
  onCreated: (item: PrepItem) => void
}) {
  const { lang } = useLanguage()

  const [name, setName] = useState('')
  const [category, setCategory] = useState(ITEM_CATEGORIES[0])
  const [unit, setUnit] = useState('kg')
  const [costPerUnit, setCostPerUnit] = useState('')
  const [parLevel, setParLevel] = useState('5')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const cleanName = name.trim()
    const numCost = parseFloat(costPerUnit)
    const numPar = parseFloat(parLevel) || 0

    if (!cleanName || isNaN(numCost) || numCost < 0) return

    setSaving(true)
    const { data } = await createPrepItem({
      restaurant_id: restaurantId,
      name: cleanName,
      category,
      unit,
      cost_per_unit: numCost,
      default_par_level: numPar,
    })
    setSaving(false)

    if (data) {
      onCreated(data)
      setName('')
      setCostPerUnit('')
      setParLevel('5')
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-4 sm:p-6 space-y-4 shadow-xl"
    >
      <h2 className="text-sm font-extrabold text-emerald-300">
        ➕ {lang === 'da' ? 'Ny Vare & Pris' : 'New Item & Price'}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-4">
          <span className="block text-[11px] text-slate-400 mb-1">
            {lang === 'da' ? 'Varenavn *' : 'Item Name *'}
          </span>
          <input
            type="text"
            required
            placeholder="e.g., Fresh Salmon Fillet"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-bold"
          />
        </div>

        <div className="lg:col-span-3">
          <span className="block text-[11px] text-slate-400 mb-1">
            {lang === 'da' ? 'Kategori' : 'Category'}
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
          >
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <span className="block text-[11px] text-slate-400 mb-1">
            {lang === 'da' ? 'Enhed' : 'Unit'}
          </span>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
          >
            <option value="kg">kg</option>
            <option value="pcs">pcs</option>
            <option value="liters">liters</option>
            <option value="g">g</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <span className="block text-[11px] text-slate-400 mb-1">
            {lang === 'da' ? 'Pris (DKK) *' : 'Unit Price (DKK) *'}
          </span>
          <input
            type="number"
            step="0.01"
            min="0"
            required
            placeholder="145"
            value={costPerUnit}
            onChange={(e) => setCostPerUnit(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-extrabold"
          />
        </div>

        <div className="lg:col-span-1">
          <span className="block text-[11px] text-slate-400 mb-1">Par</span>
          <input
            type="number"
            step="0.5"
            min="0"
            value={parLevel}
            onChange={(e) => setParLevel(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-bold text-center"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
        >
          {saving ? 'Saving...' : lang === 'da' ? '✓ Gem Vare' : '✓ Save Item'}
        </button>
      </div>
    </form>
  )
}
