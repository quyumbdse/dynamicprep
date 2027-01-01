'use client'

import { useState } from 'react'
import { createClient } from '@/lib/core/supabase'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export const EU_ALLERGENS = [
  'Gluten',
  'Krebsdyr (Crustaceans)',
  'Æg (Eggs)',
  'Fisk (Fish)',
  'Jordnødder (Peanuts)',
  'Soja (Soy)',
  'Mælk (Milk)',
  'Nødder (Nuts)',
  'Selleri (Celery)',
  'Sennep (Mustard)',
  'Sesam (Sesame)',
  'Sulfitter (Sulphites)',
  'Lupin',
  'Bløddyr (Molluscs)',
]

export function RecipeAddForm({
  lang,
  onSaved,
}: {
  lang: 'en' | 'da'
  onSaved: () => void
}) {
  const supabase = createClient()
  const [dishName, setDishName] = useState('')
  const [category, setCategory] = useState('Main Course')
  const [prepTime, setPrepTime] = useState('15')
  const [ingredients, setIngredients] = useState('')
  const [platingSteps, setPlatingSteps] = useState('')
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  function toggleAllergen(item: string) {
    setSelectedAllergens((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!dishName || !ingredients) return
    setSaving(true)

    await supabase.from('recipes').insert({
      restaurant_id: RESTAURANT_ID,
      dish_name: dishName.trim(),
      category,
      prep_time_mins: parseInt(prepTime) || 15,
      ingredients: ingredients.trim(),
      plating_steps: platingSteps.trim(),
      allergens: selectedAllergens,
    })

    setDishName('')
    setIngredients('')
    setPlatingSteps('')
    setSelectedAllergens([])
    setSaving(false)
    onSaved()
  }

  return (
    <div className="bg-slate-900 p-6 rounded-2xl border border-emerald-500/40 space-y-5 no-print">
      <h2 className="text-base font-bold text-emerald-400">
        {lang === 'da'
          ? '+ Opret Nyt Opskrifts- & Allergenkort'
          : '+ Create Recipe & Allergen Card'}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <span className="block text-xs text-slate-400 mb-1">Dish Name *</span>
            <input
              type="text"
              required
              placeholder="e.g., Tartare of Danish Beef"
              value={dishName}
              onChange={(e) => setDishName(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          </div>

          <div>
            <span className="block text-xs text-slate-400 mb-1">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            >
              <option value="Starter">Starter</option>
              <option value="Main Course">Main Course</option>
              <option value="Dessert">Dessert</option>
              <option value="Sauce / Prep">Sauce / Prep</option>
            </select>
          </div>

          <div>
            <span className="block text-xs text-slate-400 mb-1">Prep Time (mins)</span>
            <input
              type="number"
              value={prepTime}
              onChange={(e) => setPrepTime(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="block text-xs text-slate-400 mb-1">
              Ingredients &amp; Weights * (e.g. 180g, 50ml, 2pcs)
            </span>
            <textarea
              rows={3}
              required
              placeholder="150g Beef Tenderloin, 20g Egg Yolk, 10g Capers..."
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          </div>

          <div>
            <span className="block text-xs text-slate-400 mb-1">Plating &amp; Line Instructions</span>
            <textarea
              rows={3}
              placeholder="1. Hand-chop beef cold. 2. Mix with seasoning..."
              value={platingSteps}
              onChange={(e) => setPlatingSteps(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs text-slate-400 mb-2">
            Select Allergens Present (EU 14 Standard):
          </span>
          <div className="flex flex-wrap gap-2">
            {EU_ALLERGENS.map((allergen) => {
              const active = selectedAllergens.includes(allergen)
              return (
                <button
                  key={allergen}
                  type="button"
                  onClick={() => toggleAllergen(allergen)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                    active
                      ? 'bg-rose-500 text-slate-950 border-rose-400'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {active ? `⚠️ ${allergen}` : allergen}
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
        >
          {saving ? 'Saving...' : '+ Save Recipe Card'}
        </button>
      </form>
    </div>
  )
}
