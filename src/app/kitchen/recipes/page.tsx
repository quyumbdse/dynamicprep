'use client'

import { useState, useEffect, useCallback } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import {
  getDishRecipes,
  deleteDishRecipe,
  type Recipe,
} from '@/lib/recipeService'
import { RecipeCardsSection } from '@/components/recipes/RecipeCardsSection'
import { BatchPrepCalculator } from '@/components/recipes/BatchPrepCalculator'
import { RecipeCardLogo } from '@/components/recipes/RecipeCardLogo'
import { HouseRecipeLogo } from '@/components/recipes/HouseRecipeLogo'
import { UI } from '@/lib/uiClasses'

export default function AllergenRecipePage() {
  const { lang } = useLanguage()
  const { activeRestaurant, loading: restaurantLoading } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [showRecipeCards, setShowRecipeCards] = useState(false)
  const [showHouseRecipe, setShowHouseRecipe] = useState(true)

  const fetchRecipes = useCallback(async () => {
    if (restaurantLoading) return

    setLoading(true)
    const data = await getDishRecipes(RESTAURANT_ID)
    setRecipes(data)
    setLoading(false)
  }, [RESTAURANT_ID, restaurantLoading])

  useEffect(() => {
    fetchRecipes()
  }, [fetchRecipes])

  async function handleDeleteRecipe(id: string) {
    const err = await deleteDishRecipe(id)
    if (!err) {
      setRecipes((prev) => prev.filter((r) => r.id !== id))
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:px-6 md:px-8 space-y-6 sm:space-y-8 pb-8">
      <div className={`flex flex-wrap items-center justify-between gap-3 ${UI.card} p-3.5 sm:p-4 no-print`}>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={showHouseRecipe}
            onClick={() => setShowHouseRecipe((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold transition flex items-center gap-2 ${
              showHouseRecipe
                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                : 'bg-slate-950 border-slate-700 text-slate-400 hover:border-amber-400'
            }`}
          >
            <HouseRecipeLogo lang={lang} compact />
            <span
              className={`w-8 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                showHouseRecipe ? 'bg-amber-400 justify-end' : 'bg-slate-700 justify-start'
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-slate-950 block" />
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={showRecipeCards}
            onClick={() => setShowRecipeCards((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold transition flex items-center gap-2 ${
              showRecipeCards
                ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                : 'bg-slate-950 border-slate-700 text-slate-400 hover:border-sky-400'
            }`}
          >
            <RecipeCardLogo lang={lang} compact />
            <span
              className={`w-8 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                showRecipeCards ? 'bg-sky-400 justify-end' : 'bg-slate-700 justify-start'
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-slate-950 block" />
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className={`hidden sm:inline-block ${UI.pillBadge}`}>
            📍 {restaurantLoading ? '...' : activeRestaurant.name}
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className={UI.btnGhost}
          >
            🖨️ {lang === 'da' ? 'Print' : 'Print'}
          </button>
        </div>
      </div>

      {showHouseRecipe && <BatchPrepCalculator lang={lang} />}

      {showRecipeCards && (
        <RecipeCardsSection
          recipes={recipes}
          loading={loading || restaurantLoading}
          lang={lang}
          onSaved={fetchRecipes}
          onDelete={handleDeleteRecipe}
        />
      )}
    </main>
  )
}
