'use client'

import { useState, useMemo } from 'react'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { OwnerOnly } from '@/components/auth/OwnerOnly'
import { RecipeCard, type Recipe } from '@/components/recipes/RecipeCard'
import { CreateRecipeCardForm } from '@/components/recipes/CreateRecipeCardForm'
import { UI } from '@/lib/core/uiClasses'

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
  const { activeRestaurant } = useRestaurant()

  const [search, setSearch] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)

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
      {/* Search & Role-Protected Action Bar */}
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
          className={`${UI.input} sm:flex-1 sm:max-w-lg`}
        />

        <OwnerOnly
          permission="canCreateRecipe"
          fallback={
            <span className={`w-full sm:w-auto text-center px-3.5 py-2.5 ${UI.subPanel} text-[11px] font-bold text-slate-400 shrink-0`}>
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
            className="w-full sm:w-auto h-[42px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs transition shrink-0 text-center"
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

      {/* Extracted Create Recipe Form */}
      <OwnerOnly permission="canCreateRecipe">
        {showAddForm && (
          <CreateRecipeCardForm
            lang={lang}
            onSaved={() => {
              setShowAddForm(false)
              onSaved()
            }}
          />
        )}
      </OwnerOnly>

      {/* Responsive Recipe Cards Grid */}
      {loading ? (
        <p className="text-slate-400 text-sm">
          {lang === 'da' ? 'Indlæser opskrifter...' : 'Loading recipes...'}
        </p>
      ) : filteredRecipes.length === 0 ? (
        <div className={`w-full ${UI.card} p-8 text-center text-xs sm:text-sm text-slate-400`}>
          {lang === 'da'
            ? `Ingen opskriftskort fundet for ${activeRestaurant.name}.`
            : `No recipe cards found for ${activeRestaurant.name}.`}
        </div>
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
