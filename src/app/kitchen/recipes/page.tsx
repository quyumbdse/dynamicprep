'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { usePageNavAction } from '@/lib/NavActionContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { type Recipe } from '@/components/RecipeCard'
import { RecipeCardsSection } from '@/components/RecipeCardsSection'
import { BatchPrepCalculator } from '@/components/BatchPrepCalculator'
import { RecipeCardLogo } from '@/components/RecipeCardLogo'
import { HouseRecipeLogo } from '@/components/HouseRecipeLogo'

export default function AllergenRecipePage() {
  const supabase = createClient()
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [showRecipeCards, setShowRecipeCards] = useState(true)
  const [showHouseRecipe, setShowHouseRecipe] = useState(false)

  usePageNavAction(
    <Link
      href="/kitchen/recipes/book"
      className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition whitespace-nowrap"
    >
      📖 {lang === 'da' ? 'Opskriftsbog' : 'Recipe Book'}
    </Link>,
    [lang]
  )

  const fetchRecipes = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('recipes')
      .select('*')
      .eq('restaurant_id', RESTAURANT_ID)
      .order('dish_name', { ascending: true })

    setRecipes(data || [])
    setLoading(false)
  }, [supabase, RESTAURANT_ID])

  useEffect(() => {
    fetchRecipes()
  }, [fetchRecipes])

  async function handleDeleteRecipe(id: string) {
    await supabase.from('recipes').delete().eq('id', id)
    setRecipes((prev) => prev.filter((r) => r.id !== id))
  }

  return (
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:px-6 md:px-8 space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 p-3.5 sm:p-4 rounded-2xl border border-slate-800 no-print">
        <div className="flex flex-wrap items-center gap-2.5">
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
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-block px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-bold text-slate-300">
            📍 {activeRestaurant.name}
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition"
          >
            🖨️ {lang === 'da' ? 'Print' : 'Print'}
          </button>
        </div>
      </div>

      {showHouseRecipe && <BatchPrepCalculator lang={lang} />}

      {showRecipeCards && (
        <RecipeCardsSection
          recipes={recipes}
          loading={loading}
          lang={lang}
          onSaved={fetchRecipes}
          onDelete={handleDeleteRecipe}
        />
      )}
    </main>
  )
}
