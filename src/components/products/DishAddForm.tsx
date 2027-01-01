'use client'

import { useState } from 'react'
import { createClient } from '@/lib/core/supabase'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { suggestIconForText } from '@/lib/config/iconRegistry'
import { DynamicSelect } from '@/components/shared/DynamicSelect'
import { FormField } from '@/components/ui/FormField'
import { UI } from '@/lib/core/uiClasses'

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
    if (!dishName.trim() || saving) return
    setSaving(true)

    await supabase.from('menu_products').insert({
      restaurant_id: RESTAURANT_ID,
      dish_name: dishName.trim(),
      selling_price_dkk: grossPrice,
      ingredient_cost_dkk: cost,
      weekly_sold_qty: parseInt(weeklySold, 10) || 0,
      linked_item_name: linkedItemName || null,
    })

    setDishName('')
    setSaving(false)
    onSaved()
  }

  return (
    <section className={`${UI.card} p-4 sm:p-5 no-print`}>
      <div className="flex flex-wrap justify-between items-center gap-2 mb-3.5">
        <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-400">
          + {lang === 'da' ? 'Tilføj Menuret & Beregn Margin' : 'Add Menu Dish & Margin Simulator'}
        </h2>
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-xs font-extrabold text-emerald-300">
          {lang === 'da' ? 'Est. Margin:' : 'Est. Margin:'} {marginPct}% (
          {includeMoms ? 'Ex. 25% Moms' : 'Gross'})
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-12 gap-2.5 xl:flex xl:items-end xl:gap-2"
      >
        <FormField
          label={lang === 'da' ? 'Retnavn *' : 'Dish Name *'}
          className="col-span-12 sm:col-span-6 xl:flex-[2.2] min-w-0"
        >
          <input
            type="text"
            required
            placeholder="e.g., Pan-Seared Cod & Brown Butter"
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
            className={UI.input}
          />
        </FormField>

        <FormField
          label={lang === 'da' ? 'Salgspris (DKK)' : 'Menu Price (DKK)'}
          className="col-span-6 sm:col-span-3 xl:w-32 shrink-0"
        >
          <input
            type="number"
            step="1"
            min="0"
            value={sellingPrice}
            onChange={(e) => setSellingPrice(e.target.value)}
            className={UI.inputCompact}
          />
        </FormField>

        <FormField
          label={lang === 'da' ? 'Råvarepris (DKK)' : 'Plate Cost (DKK)'}
          className="col-span-6 sm:col-span-3 xl:w-32 shrink-0"
        >
          <input
            type="number"
            step="0.5"
            min="0"
            value={ingredientCost}
            onChange={(e) => setIngredientCost(e.target.value)}
            className={UI.inputCompact}
          />
        </FormField>

        <FormField
          label={lang === 'da' ? 'Kobl Nøgleråvare' : 'Link Key Ingredient'}
          className="col-span-8 sm:col-span-6 xl:flex-[1.6] min-w-0"
        >
          <DynamicSelect
            value={linkedItemName}
            onChange={(e) => setLinkedItemName(e.target.value)}
            className="h-[42px] py-0 text-xs sm:text-sm"
          >
            <option value="" className="bg-slate-900 text-white">
              {lang === 'da' ? '-- Valgfri --' : '-- Optional --'}
            </option>
            {prepItems.map((item) => (
              <option key={item.id} value={item.name} className="bg-slate-900 text-white">
                {suggestIconForText(item.name, '📦')} {item.name}
              </option>
            ))}
          </DynamicSelect>
        </FormField>

        <FormField
          label={lang === 'da' ? 'Solgt/Uge' : 'Sold/Wk'}
          className="col-span-4 sm:col-span-3 xl:w-24 shrink-0"
        >
          <input
            type="number"
            min="0"
            value={weeklySold}
            onChange={(e) => setWeeklySold(e.target.value)}
            className={UI.inputCompact}
          />
        </FormField>

        <div className="col-span-12 sm:col-span-3 xl:w-auto shrink-0">
          <button
            type="submit"
            disabled={saving || !dishName.trim()}
            className={`w-full xl:w-auto ${UI.btnAmber}`}
          >
            {saving ? '...' : lang === 'da' ? '+ Tilføj Ret' : '+ Add Dish'}
          </button>
        </div>
      </form>
    </section>
  )
}
