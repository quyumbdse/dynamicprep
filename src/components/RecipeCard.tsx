'use client'

import { useState } from 'react'

export type Recipe = {
  id: string
  dish_name: string
  category: string
  prep_time_mins: number
  ingredients: string
  plating_steps: string
  allergens: string[]
}

function scaleIngredients(text: string, multiplier: number) {
  if (multiplier === 1) return text
  return text.replace(/(\d+(\.\d+)?)\s*(g|kg|ml|l|pcs|stk)/gi, (_, num, _dec, unit) => {
    const scaled = Number((parseFloat(num) * multiplier).toFixed(1))
    return `${scaled}${unit}`
  })
}

export function RecipeCard({
  recipe,
  onDelete,
  lang = 'en',
}: {
  recipe: Recipe
  onDelete: (id: string) => void
  lang?: 'en' | 'da'
}) {
  const [multiplier, setMultiplier] = useState<number>(1)
  const hasAllergens = recipe.allergens && recipe.allergens.length > 0

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden flex flex-col justify-between shadow-xl print-card">
      <div className="h-2 w-full bg-gradient-to-r from-sky-400 via-emerald-400 to-teal-500" />

      <div className="p-6 space-y-5 flex-1">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 text-xs font-extrabold uppercase tracking-wider">
              {recipe.category}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold">
              ⏱️ {recipe.prep_time_mins} min
            </span>
          </div>

          <div className="flex items-center gap-1 no-print">
            {[1, 2, 5, 10].map((mult) => (
              <button
                key={mult}
                type="button"
                onClick={() => setMultiplier(mult)}
                className={`px-2 py-1 rounded-md text-xs font-extrabold transition ${
                  multiplier === mult
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {mult}x
              </button>
            ))}
            <button
              type="button"
              onClick={() => onDelete(recipe.id)}
              title="Delete recipe"
              className="ml-1 text-xs px-2 py-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex justify-between items-baseline gap-2">
          <h3 className="text-2xl font-extrabold text-white leading-snug">
            {recipe.dish_name}
          </h3>
          {multiplier > 1 && (
            <span className="text-xs font-extrabold text-amber-400 shrink-0">
              ({multiplier}x Batch)
            </span>
          )}
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            {lang === 'da' ? 'EU 14 Allergener' : 'EU 14 Allergens'}
          </p>
          {hasAllergens ? (
            <div className="flex flex-wrap gap-1.5">
              {recipe.allergens.map((a) => (
                <span
                  key={a}
                  className="px-2.5 py-1 rounded-md bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-extrabold"
                >
                  ⚠️ {a}
                </span>
              ))}
            </div>
          ) : (
            <span className="inline-block px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-400 text-xs font-bold">
              {lang === 'da' ? '✅ Fri for alle 14 EU-allergener' : '✅ Free from all 14 EU Allergens'}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            ⚖️ {lang === 'da' ? 'Ingredienser & Vægt' : 'Ingredients & Weights'}
          </p>
          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line bg-slate-800/50 p-3.5 rounded-xl border border-slate-800">
            {scaleIngredients(recipe.ingredients, multiplier)}
          </p>
        </div>

        {recipe.plating_steps && (
          <div className="space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
              🍽️ {lang === 'da' ? 'Anretning & Prep-guide' : 'Plating & Line Guide'}
            </p>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {recipe.plating_steps}
            </p>
          </div>
        )}
      </div>

      <div className="px-6 py-3 bg-slate-950/60 border-t border-slate-800 flex justify-between items-center text-[11px] text-slate-500">
        <span>DynamicPrep Kitchen Card</span>
        <span>Fødevarestyrelsen Ready</span>
      </div>
    </div>
  )
}
