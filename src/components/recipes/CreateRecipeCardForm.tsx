'use client'

import { useState } from 'react'
import { createClient } from '@/lib/core/supabase'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { DynamicSelect } from '@/components/shared/DynamicSelect'
import { FormField } from '@/components/ui/FormField'
import { UI } from '@/lib/core/uiClasses'

export const EU_ALLERGENS = [
  'Gluten',
  'Crustaceans',
  'Eggs',
  'Fish',
  'Peanuts',
  'Soybeans',
  'Milk / Lactose',
  'Nuts',
  'Celery',
  'Mustard',
  'Sesame',
  'Sulphites',
  'Lupin',
  'Molluscs',
] as const

export function CreateRecipeCardForm({
  lang = 'en',
  onSaved,
}: {
  lang?: 'en' | 'da'
  onSaved: () => void
}) {
  const supabase = createClient()
  const { activeRestaurant } = useRestaurant()

  const [dishName, setDishName] = useState('')
  const [category, setCategory] = useState('Main Course')
  const [ingredientsText, setIngredientsText] = useState('')
  const [prepStepsText, setPrepStepsText] = useState('')
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  function toggleAllergen(name: string) {
    setSelectedAllergens((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    )
  }

  async function handleCreateRecipe(e: React.FormEvent) {
    e.preventDefault()
    if (!dishName.trim() || saving) return
    setSaving(true)

    const ingredientsList = ingredientsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    await supabase.from('recipes').insert({
      restaurant_id: activeRestaurant.id,
      dish_name: dishName.trim(),
      category,
      ingredients: ingredientsList,
      allergens: selectedAllergens,
      prep_steps: prepStepsText.trim(),
    })

    setDishName('')
    setIngredientsText('')
    setPrepStepsText('')
    setSelectedAllergens([])
    setSaving(false)
    onSaved()
  }

  return (
    <form
      onSubmit={handleCreateRecipe}
      className={`w-full ${UI.card} p-4 sm:p-6 border-2 border-sky-500/40 space-y-4 no-print`}
    >
      <h3 className="text-xs sm:text-sm font-extrabold text-sky-400 uppercase tracking-wider">
        +{' '}
        {lang === 'da'
          ? 'Opret EU 14 Allergen Opskriftskort'
          : 'Create EU 14 Allergen Recipe Card'}{' '}
        — <span className="text-white">{activeRestaurant.name}</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <FormField
          label={lang === 'da' ? 'Retnavn *' : 'Dish Name *'}
          className="sm:col-span-2"
        >
          <input
            type="text"
            required
            placeholder="e.g., Smørrebrød med Rødspætte"
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
            className={UI.input}
          />
        </FormField>

        <FormField label={lang === 'da' ? 'Kategori' : 'Category'}>
          <DynamicSelect
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-[42px] py-0 text-xs sm:text-sm"
          >
            <option value="Starter" className="bg-slate-900 text-white">Starter</option>
            <option value="Main Course" className="bg-slate-900 text-white">Main Course</option>
            <option value="Dessert" className="bg-slate-900 text-white">Dessert</option>
            <option value="Sauce & Base" className="bg-slate-900 text-white">Sauce &amp; Base</option>
          </DynamicSelect>
        </FormField>
      </div>

      <div>
        <span className="block text-xs text-slate-400 mb-2">
          {lang === 'da' ? 'Vælg EU 14 allergener i retten:' : 'Select EU 14 Allergens Present:'}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {EU_ALLERGENS.map((al) => {
            const active = selectedAllergens.includes(al)
            return (
              <button
                key={al}
                type="button"
                onClick={() => toggleAllergen(al)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                  active
                    ? 'bg-rose-500 text-white border-rose-400'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                {al}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <FormField label={lang === 'da' ? 'Ingredienser (én pr. linje)' : 'Ingredients (one per line)'}>
          <textarea
            rows={4}
            placeholder={'150g Plaice fillet\n1 slice Rugbrød\n30g Remoulade'}
            value={ingredientsText}
            onChange={(e) => setIngredientsText(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs sm:text-sm focus:outline-none focus:border-sky-400 transition"
          />
        </FormField>

        <FormField label={lang === 'da' ? 'Anretning & Prep-noter' : 'Plating & Prep Notes'}>
          <textarea
            rows={4}
            placeholder="Pan-fry plaice in clarified butter until golden..."
            value={prepStepsText}
            onChange={(e) => setPrepStepsText(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs sm:text-sm focus:outline-none focus:border-sky-400 transition"
          />
        </FormField>
      </div>

      <button
        type="submit"
        disabled={saving || !dishName.trim()}
        className="w-full sm:w-auto h-[42px] px-6 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs sm:text-sm transition disabled:opacity-40"
      >
        {saving
          ? lang === 'da'
            ? 'Gemmer...'
            : 'Saving...'
          : lang === 'da'
          ? '✓ Gem Opskriftskort'
          : '✓ Save Recipe Card'}
      </button>
    </form>
  )
}
