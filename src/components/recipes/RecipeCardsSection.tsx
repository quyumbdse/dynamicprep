'use client'

import { useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import { useRestaurant } from '@/lib/RestaurantContext'
import { OwnerOnly } from '@/components/OwnerOnly'
import { RecipeCard, type Recipe } from '@/components/RecipeCard'

const EU_ALLERGENS = [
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
]

export function RecipeCardsSection({
  recipes,
  loading,
  lang = 'en',
  onSaved,
  onDelete,
}: {
  recipes: Recipe[]
  loading: boolean
  lang?: 'en' | 'da'
  onSaved: () => void
  onDelete: (id: string) => void
}) {
  const supabase = createClient()
  const { activeRestaurant } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [search, setSearch] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)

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
    if (!dishName.trim()) return
    setSaving(true)

    const ingredientsList = ingredientsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    await supabase.from('recipes').insert({
      restaurant_id: RESTAURANT_ID,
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
    setShowAddForm(false)
    setSaving(false)
    onSaved()
  }

  const filteredRecipes = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return recipes
    return recipes.filter(
      (r) =>
        r.dish_name.toLowerCase().includes(q) ||
        r.category?.toLowerCase().includes(q) ||
        (Array.isArray(r.allergens) && r.allergens.some((a) => a.toLowerCase().includes(q)))
    )
  }, [recipes, search])

  return (
    <section className="w-full space-y-5 sm:space-y-6">
      {/* Full-Width Search & Role-Protected Action Bar */}
      <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <input
          type="text"
          placeholder={
            lang === 'da'
              ? '🔍 Søg ret eller allergen (f.eks. Gluten, Mælk)...'
              : '🔍 Search dish or EU allergen (e.g., Gluten, Milk)...'
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:flex-1 sm:max-w-lg p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-400"
        />

        <OwnerOnly
          permission="canCreateRecipe"
          fallback={
            <span className="w-full sm:w-auto text-center px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-bold text-slate-400 shrink-0">
              🔒{' '}
              {lang === 'da'
                ? 'Kun læsning (Log ind som ejer for at redigere)'
                : 'Read-Only (Owner login required to edit)'}
            </span>
          }
        >
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="w-full sm:w-auto px-4 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs transition shrink-0 text-center"
          >
            {showAddForm
              ? lang === 'da'
                ? '✕ Luk Formular'
                : '✕ Close Form'
              : lang === 'da'
              ? '+ Tilføj Allergenkort'
              : '+ Add Recipe Card'}
          </button>
        </OwnerOnly>
      </div>

      {/* Owner-Only Create Recipe Form */}
      <OwnerOnly permission="canCreateRecipe">
        {showAddForm && (
          <form
            onSubmit={handleCreateRecipe}
            className="w-full bg-slate-900 p-4 sm:p-6 rounded-2xl border-2 border-sky-500/40 space-y-4 no-print"
          >
            <h3 className="text-sm font-extrabold text-sky-400 uppercase tracking-wider">
              +{' '}
              {lang === 'da'
                ? 'Opret EU 14 Allergen Opskriftskort'
                : 'Create EU 14 Allergen Recipe Card'}{' '}
              — <span className="text-white">{activeRestaurant.name}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <span className="block text-xs text-slate-400 mb-1">Dish Name *</span>
                <input
                  type="text"
                  required
                  placeholder="e.g., Smørrebrød med Rødspætte"
                  value={dishName}
                  onChange={(e) => setDishName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <span className="block text-xs text-slate-400 mb-1">Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                >
                  <option value="Starter">Starter</option>
                  <option value="Main Course">Main Course</option>
                  <option value="Dessert">Dessert</option>
                  <option value="Sauce & Base">Sauce &amp; Base</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs text-slate-400 mb-2">
                Select EU 14 Allergens Present:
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
              <div>
                <span className="block text-xs text-slate-400 mb-1">Ingredients (one per line)</span>
                <textarea
                  rows={4}
                  placeholder={'150g Plaice fillet\n1 slice Rugbrød\n30g Remoulade'}
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <span className="block text-xs text-slate-400 mb-1">Plating &amp; Prep Notes</span>
                <textarea
                  rows={4}
                  placeholder="Pan-fry plaice in clarified butter until golden..."
                  value={prepStepsText}
                  onChange={(e) => setPrepStepsText(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs transition"
            >
              {saving ? 'Saving...' : '✓ Save Recipe Card'}
            </button>
          </form>
        )}
      </OwnerOnly>

      {/* Full-Width Responsive Recipe Cards Grid */}
      {loading ? (
        <p className="text-slate-400 text-sm">Loading recipes...</p>
      ) : filteredRecipes.length === 0 ? (
        <p className="w-full text-slate-500 bg-slate-900 p-6 rounded-2xl border border-slate-800 text-sm">
          {lang === 'da'
            ? `Ingen opskriftskort fundet for ${activeRestaurant.name}.`
            : `No recipe cards found for ${activeRestaurant.name}.`}
        </p>
      ) : (
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {filteredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              lang={lang}
              onUpdated={onSaved}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  )
}
