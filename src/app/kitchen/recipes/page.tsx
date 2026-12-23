'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'
import { RecipeCard, type Recipe } from '@/components/RecipeCard'
import { RecipeAddForm, EU_ALLERGENS } from '@/components/RecipeAddForm'
import { BatchPrepCalculator } from '@/components/BatchPrepCalculator'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export default function AllergenRecipePage() {
  const supabase = createClient()
  const { lang } = useLanguage()

  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showMarinade, setShowMarinade] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [excludeAllergen, setExcludeAllergen] = useState('')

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

  const visibleRecipes = useMemo(() => {
    return recipes.filter((r) => {
      const matchesSearch =
        !searchQuery ||
        r.dish_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.ingredients.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesCategory = categoryFilter === 'All' || r.category === categoryFilter

      const matchesAllergen =
        !excludeAllergen || !(r.allergens || []).includes(excludeAllergen)

      return matchesSearch && matchesCategory && matchesAllergen
    })
  }, [recipes, searchQuery, categoryFilter, excludeAllergen])

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <AppLogo size="sm" />
            <p className="text-slate-400 text-xs mt-1.5">
              {lang === 'da'
                ? 'EU 14 Allergen-matrix & Køkkenkort (Fødevarestyrelsen Klar)'
                : 'EU 14 Allergen Matrix & Dynamic Kitchen Cards'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <LanguageToggle />

            {/* Tactile House Marinade Toggle Switch right after DA/EN */}
            <button
              type="button"
              role="switch"
              aria-checked={showMarinade}
              onClick={() => setShowMarinade(!showMarinade)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold transition flex items-center gap-2 ${
                showMarinade
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <span>⚡ {lang === 'da' ? 'Kogebogen' : 'Recipe Books'}</span>
              <span
                className={`w-8 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                  showMarinade ? 'bg-amber-400 justify-end' : 'bg-slate-700 justify-start'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-slate-950 block" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition"
            >
              {showForm ? '✕ Close' : lang === 'da' ? '+ Ny Opskrift' : '+ New Recipe Card'}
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
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white transition"
            >
              📊 {lang === 'da' ? 'Overblik' : 'Dashboard'}
            </Link>
          </div>
        </div>

        {/* House Marinade Scaler (Shown when toggle is ON) */}
        {showMarinade && <BatchPrepCalculator lang={lang} />}

        {showForm && (
          <RecipeAddForm
            lang={lang}
            onSaved={() => {
              setShowForm(false)
              fetchRecipes()
            }}
          />
        )}

        <div className="space-y-4 bg-slate-900/70 p-4 rounded-2xl border border-slate-800 no-print">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder={lang === 'da' ? '🔍 Søg ret eller ingrediens...' : '🔍 Search dish or ingredient...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 min-w-[220px] p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500"
            />

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase">
                {lang === 'da' ? 'Allergi-filter:' : 'Guest Allergy:'}
              </span>
              <select
                value={excludeAllergen}
                onChange={(e) => setExcludeAllergen(e.target.value)}
                className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white font-semibold"
              >
                <option value="">{lang === 'da' ? 'Vis alle retter' : 'All Dishes'}</option>
                {EU_ALLERGENS.map((a) => (
                  <option key={a} value={a}>
                    {lang === 'da' ? `Uden ${a}` : `Safe: NO ${a}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['All', 'Starter', 'Main Course', 'Dessert', 'Sauce / Prep'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  categoryFilter === cat
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-slate-400">Loading recipe cards...</p>
        ) : visibleRecipes.length === 0 ? (
          <p className="text-slate-500 bg-slate-900 p-6 rounded-2xl border border-slate-800">
            {lang === 'da'
              ? 'Ingen opskrifter matcher din søgning.'
              : 'No recipe cards match your current filter.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                lang={lang}
                onDelete={handleDeleteRecipe}
                onUpdated={fetchRecipes}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
