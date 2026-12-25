'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'

export type PrepOption = {
  id: string
  name: string
  unit: string
  cost_per_unit: number
}

export function DishAddForm({
  prepItems,
  includeMoms,
  onSaved,
}: {
  prepItems: PrepOption[]
  includeMoms: boolean
  onSaved: () => void
}) {
  const supabase = createClient()
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [dishName, setDishName] = useState('')
  const [sellingPrice, setSellingPrice] = useState('165')
  const [ingredientCost, setIngredientCost] = useState('42')
  const [weeklySold, setWeeklySold] = useState('60')
  const [linkedItemName, setLinkedItemName] = useState('')
  const [saving, setSaving] = useState(false)

  const grossPrice = parseFloat(sellingPrice) || 0
  const netPrice = includeMoms ? grossPrice / 1.25 : grossPrice
  const cost = parseFloat(ingredientCost) || 0
  const marginPct = netPrice > 0 ? Math.round(((netPrice - cost) / netPrice) * 100) : 0

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!dishName.trim()) return
    setSaving(true)

    await supabase.from('menu_products').insert({
      restaurant_id: RESTAURANT_ID,
      dish_name: dishName.trim(),
      selling_price_dkk: grossPrice,
      ingredient_cost_dkk: cost,
      weekly_sold_qty: parseInt(weeklySold) || 0,
      linked_item_name: linkedItemName || null,
    })

    setDishName('')
    setSaving(false)
    onSaved()
  }

  return (
    <section className="bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-800 no-print">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
        <h2 className="text-sm sm:text-base font-bold text-amber-400">
          + {lang === 'da' ? 'Tilføj Menuret & Beregn Margin' : 'Add Menu Dish & Margin Simulator'} —{' '}
          <span className="text-white">{activeRestaurant.name}</span>
        </h2>
        <span className="text-xs font-extrabold text-emerald-400">
          Est. Margin: {marginPct}% ({includeMoms ? 'Ex. 25% Moms' : 'Gross'})
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div className="sm:col-span-2">
          <span className="block text-xs text-slate-400 mb-1">Dish Name *</span>
          <input
            type="text"
            required
            placeholder="e.g., Pan-Seared Cod & Brown Butter"
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
          />
        </div>

        <div>
          <span className="block text-xs text-slate-400 mb-1">Menu Price (DKK)</span>
          <input
            type="number"
            step="1"
            value={sellingPrice}
            onChange={(e) => setSellingPrice(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
          />
        </div>

        <div>
          <span className="block text-xs text-slate-400 mb-1">Plate Cost (DKK)</span>
          <input
            type="number"
            step="0.5"
            value={ingredientCost}
            onChange={(e) => setIngredientCost(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
          />
        </div>

        <div>
          <span className="block text-xs text-slate-400 mb-1">Link Key Ingredient</span>
          <select
            value={linkedItemName}
            onChange={(e) => setLinkedItemName(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
          >
            <option value="">-- Optional --</option>
            {prepItems.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-2">
          <div className="w-20 shrink-0">
            <span className="block text-xs text-slate-400 mb-1">Sold/Wk</span>
            <input
              type="number"
              value={weeklySold}
              onChange={(e) => setWeeklySold(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition"
          >
            {saving ? '...' : '+ Add'}
          </button>
        </div>
      </form>
    </section>
  )
}
