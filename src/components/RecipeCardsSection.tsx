'use client'

import { useState, useMemo } from 'react'
import { RecipeCard, type Recipe } from '@/components/RecipeCard'
import { RecipeAddForm, EU_ALLERGENS } from '@/components/RecipeAddForm'
import { RecipeCardLogo } from '@/components/RecipeCardLogo'


export function RecipeCardsSection({
  recipes,
  loading,
  lang,
  onSaved,
  onDelete,
}: {
  recipes: Recipe[]
  loading: boolean
  lang: 'en' | 'da'
  onSaved: () => void
  onDelete: (id: string) => void
}) {
  const [showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [excludeAllergen, setExcludeAllergen] = useState('')

  const visibleRecipes = useMemo(() => {
    return recipes.filter((r) => {
      const matchesSearch =
        !searchQuery ||
        r.dish_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.ingredients.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesCategory = categoryFilter === 'All' || r.category === categoryFilter
      const matchesAllergen = !excludeAllergen || !(r.allergens || []).includes(excludeAllergen)

      return matchesSearch && matchesCategory && matchesAllergen
    })
  }, [recipes, searchQuery, categoryFilter, excludeAllergen])

  return (
    <section className="space-y-6">
      {/* Section Header with + New Recipe Card Button */}
            {/* Section Header with Modular Logo & + New Recipe Card Button */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <RecipeCardLogo lang={lang} count={visibleRecipes.length} />

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition shadow-lg shadow-emerald-500/15 no-print"
        >
          {showForm ? '✕ Close' : lang === 'da' ? '+ Ny Opskrift' : '+ New Recipe Card'}
        </button>
      </div>


      {showForm && (
        <RecipeAddForm
          lang={lang}
          onSaved={() => {
            setShowForm(false)
            onSaved()
          }}
        />
      )}

      {/* Search & Allergen Filter Bar */}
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
          {['All', 'Sourdough & Bakery', 'Starter', 'Main Course', 'Dessert', 'Sauce / Prep'].map((cat) => (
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

      {/* Cards Grid */}
      {loading ? (
        <p className="text-slate-400">Loading recipe cards...</p>
      ) : visibleRecipes.length === 0 ? (
        <p className="text-slate-500 bg-slate-900 p-6 rounded-2xl border border-slate-800 text-sm">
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
              onDelete={onDelete}
              onUpdated={onSaved}
            />
          ))}
        </div>
      )}
    </section>
  )
}
