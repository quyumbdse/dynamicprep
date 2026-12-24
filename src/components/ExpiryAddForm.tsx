'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export function ExpiryAddForm({ onAdded }: { onAdded: () => void }) {
  const supabase = createClient()
  const [itemName, setItemName] = useState('')
  const [quantity, setQuantity] = useState('2')
  const [unit, setUnit] = useState('kg')
  const [valueDkk, setValueDkk] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [storageLocation, setStorageLocation] = useState('Walk-in Fridge')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!itemName.trim() || !expiryDate) return
    setSaving(true)

    await supabase.from('inventory_batches').insert({
      restaurant_id: RESTAURANT_ID,
      item_name: itemName.trim(),
      quantity: parseFloat(quantity) || 1,
      unit,
      total_value_dkk: parseFloat(valueDkk) || 0,
      expiry_date: expiryDate,
      storage_location: storageLocation,
      status: 'active',
    })

    setItemName('')
    setQuantity('2')
    setValueDkk('')
    setExpiryDate('')
    setSaving(false)
    onAdded()
  }

  return (
    <section className="bg-slate-900 p-6 rounded-2xl border border-slate-800 no-print">
      <h2 className="text-base font-bold text-emerald-400 mb-4">
        + Log New Incoming Batch to Expiry Radar
      </h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div className="lg:col-span-2">
          <span className="block text-xs text-slate-400 mb-1">Ingredient / Batch Name *</span>
          <input
            type="text"
            required
            placeholder="e.g., Fresh Salmon Fillets"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <span className="block text-xs text-slate-400 mb-1">Qty *</span>
            <input
              type="number"
              step="0.1"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          </div>
          <div className="w-20">
            <span className="block text-xs text-slate-400 mb-1">Unit</span>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            >
              <option value="kg">kg</option>
              <option value="pcs">pcs</option>
              <option value="L">L</option>
              <option value="trays">trays</option>
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs text-slate-400 mb-1">Batch Value (DKK)</span>
          <input
            type="number"
            placeholder="e.g., 450"
            value={valueDkk}
            onChange={(e) => setValueDkk(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
          />
        </div>

        <div>
          <span className="block text-xs text-slate-400 mb-1">Expiry Date *</span>
          <input
            type="date"
            required
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
          />
        </div>

        <div className="flex flex-col justify-end gap-1.5">
          <select
            value={storageLocation}
            onChange={(e) => setStorageLocation(e.target.value)}
            className="w-full p-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-300"
          >
            <option value="Walk-in Fridge">Walk-in Fridge</option>
            <option value="Fish / Meat Cooler">Fish / Meat Cooler</option>
            <option value="Freezer">Freezer</option>
            <option value="Dry Store">Dry Store</option>
          </select>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
          >
            {saving ? 'Adding...' : '+ Add Batch'}
          </button>
        </div>
      </form>
    </section>
  )
}
