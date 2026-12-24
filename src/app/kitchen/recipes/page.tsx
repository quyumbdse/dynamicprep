'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'
import { type Recipe } from '@/components/RecipeCard'
import { RecipeCardsSection } from '@/components/RecipeCardsSection'
import { BatchPrepCalculator } from '@/components/BatchPrepCalculator'
import { RecipeCardLogo } from '@/components/RecipeCardLogo'
import { HouseRecipeLogo } from '@/components/HouseRecipeLogo'
import { DashboardLogo } from '@/components/DashboardLogo'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export default function AllergenRecipePage() {
  const supabase = createClient()
  const { lang } = useLanguage()

  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [showRecipeCards, setShowRecipeCards] = useState(true)
  const [showHouseRecipe, setShowHouseRecipe] = useState(false)

  const fetchRecipes = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('recipes')
      .select('*')
      .eq('restaurant_id', RESTAURANT_ID)
      .order('dish_name', { ascending: true })

    if (data) setRecipes(data)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchRecipes()
  }, [fetchRecipes])

  async function handleDeleteRecipe(id: string) {
    await supabase.from('recipes').delete().eq('id', id)
    setRecipes((prev) => prev.filter((r) => r.id !== id))
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <AppLogo size="sm" />
            <p className="text-slate-400 text-xs mt-1.5">
              {lang === 'da'
                ? 'EU 14 Allergen-matrix & Køkkenkort (Fødevarestyrelsen Klar)'
                : 'EU 14 Allergen Matrix & Dynamic Kitchen Cards'}
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-2.5 no-print">
            <LanguageToggle />

            {/* Recipe Cards Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={showRecipeCards}
              onClick={() => setShowRecipeCards((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold transition flex items-center gap-2 ${showRecipeCards
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-sky-400'
                }`}
            >
              <RecipeCardLogo lang={lang} compact />
              <span
                className={`w-8 h-4 rounded-full p-0.5 transition-colors flex items-center ${showRecipeCards ? 'bg-sky-400 justify-end' : 'bg-slate-700 justify-start'
                  }`}
              >
                <span className="w-3 h-3 rounded-full bg-slate-950 block" />
              </span>
            </button>

            {/* House Recipe (StamOpskrift) Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={showHouseRecipe}
              onClick={() => setShowHouseRecipe((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold transition flex items-center gap-2 ${showHouseRecipe
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                }`}
            >
              <HouseRecipeLogo lang={lang} compact />
              <span
                className={`w-8 h-4 rounded-full p-0.5 transition-colors flex items-center ${showHouseRecipe ? 'bg-amber-400 justify-end' : 'bg-slate-700 justify-start'
                  }`}
              >
                <span className="w-3 h-3 rounded-full bg-slate-950 block" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition"
            >
              🖨️ {lang === 'da' ? 'Print' : 'Print'}
            </button>

            <Link
              href="/dashboard"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white transition"
            >
              <DashboardLogo lang={lang} compact />
            </Link>

          </nav>
        </header>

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
      </div>
    </main>
  )
}
