'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { EU_ALLERGENS } from '@/components/RecipeAddForm'
import { PlatingVisualizer } from '@/components/PlatingVisualizer'
import { polishDishPhoto } from '@/lib/polishDishPhoto'
import { OwnerOnly } from '@/components/OwnerOnly'

export type Recipe = {
  id: string
  dish_name: string
  category: string
  prep_time_mins: number
  ingredients: string
  plating_steps: string
  allergens: string[]
  photo_url?: string | null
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
  onUpdated,
  lang = 'en',
}: {
  recipe: Recipe
  onDelete: (id: string) => void
  onUpdated: () => void
  lang?: 'en' | 'da'
}) {
  const supabase = createClient()
  const [multiplier, setMultiplier] = useState<number>(1)
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)

  // 'photo' | 'blueprint' | 'hidden'
  const [visualMode, setVisualMode] = useState<'photo' | 'blueprint' | 'hidden'>(
    recipe.photo_url ? 'photo' : 'blueprint'
  )

  const [dishName, setDishName] = useState(recipe.dish_name)
  const [category, setCategory] = useState(recipe.category)
  const [prepTime, setPrepTime] = useState(String(recipe.prep_time_mins))
  const [ingredients, setIngredients] = useState(recipe.ingredients)
  const [platingSteps, setPlatingSteps] = useState(recipe.plating_steps || '')
  const [allergens, setAllergens] = useState<string[]>(recipe.allergens || [])

  function toggleAllergen(item: string) {
    setAllergens((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    )
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingPhoto(true)

    try {
      const polishedBlob = await polishDishPhoto(file)
      const fileName = `${recipe.id}-${Date.now()}.jpg`

      const { error: uploadError } = await supabase.storage
        .from('plating-photos')
        .upload(fileName, polishedBlob, { contentType: 'image/jpeg' })

      if (!uploadError) {
        const { data: urlData } = supabase.storage
          .from('plating-photos')
          .getPublicUrl(fileName)

        await supabase
          .from('recipes')
          .update({ photo_url: urlData.publicUrl })
          .eq('id', recipe.id)

        setVisualMode('photo')
        onUpdated()
      }
    } finally {
      setUploadingPhoto(false)
    }
  }

  async function handleSaveEdit() {
    if (!dishName.trim() || !ingredients.trim()) return
    setSaving(true)

    await supabase
      .from('recipes')
      .update({
        dish_name: dishName.trim(),
        category,
        prep_time_mins: parseInt(prepTime) || 15,
        ingredients: ingredients.trim(),
        plating_steps: platingSteps.trim(),
        allergens,
      })
      .eq('id', recipe.id)

    setSaving(false)
    setIsEditing(false)
    onUpdated()
  }

  function handleCancelEdit() {
    setDishName(recipe.dish_name)
    setCategory(recipe.category)
    setPrepTime(String(recipe.prep_time_mins))
    setIngredients(recipe.ingredients)
    setPlatingSteps(recipe.plating_steps || '')
    setAllergens(recipe.allergens || [])
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <OwnerOnly permission="canEditRecipe">
        <div className="bg-slate-900 rounded-2xl border-2 border-amber-500/60 p-6 space-y-4 shadow-2xl no-print">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
              ✏️ {lang === 'da' ? 'Rediger Opskriftskort' : 'Editing Recipe Card'}
            </span>
            <button
              type="button"
              onClick={handleCancelEdit}
              className="text-xs text-slate-400 hover:text-white"
            >
              ✕ {lang === 'da' ? 'Annuller' : 'Cancel'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <span className="block text-[11px] text-slate-400 mb-1">Dish Name</span>
              <input
                type="text"
                value={dishName}
                onChange={(e) => setDishName(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-bold"
              />
            </div>
            <div>
              <span className="block text-[11px] text-slate-400 mb-1">Prep Time (min)</span>
              <input
                type="number"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>
          </div>

          <div>
            <span className="block text-[11px] text-slate-400 mb-1">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
            >
              <option value="Starter">Starter</option>
              <option value="Main Course">Main Course</option>
              <option value="Dessert">Dessert</option>
              <option value="Sauce / Prep">Sauce / Prep</option>
            </select>
          </div>

          <div>
            <span className="block text-[11px] text-slate-400 mb-1">Ingredients &amp; Weights</span>
            <textarea
              rows={3}
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
            />
          </div>

          <div>
            <span className="block text-[11px] text-slate-400 mb-1">Plating &amp; Line Guide</span>
            <textarea
              rows={3}
              value={platingSteps}
              onChange={(e) => setPlatingSteps(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
            />
          </div>

          <div>
            <span className="block text-[11px] text-slate-400 mb-1.5">EU 14 Allergens</span>
            <div className="flex flex-wrap gap-1.5">
              {EU_ALLERGENS.map((item) => {
                const active = allergens.includes(item)
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAllergen(item)}
                    className={`px-2 py-1 rounded-md text-[11px] font-bold border transition ${
                      active
                        ? 'bg-rose-500 text-slate-950 border-rose-400'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {item}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={handleSaveEdit}
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
            >
              {saving ? 'Saving...' : lang === 'da' ? '✓ Gem Ændringer' : '✓ Save Changes'}
            </button>
            <button
              type="button"
              onClick={handleCancelEdit}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
            >
              {lang === 'da' ? 'Annuller' : 'Cancel'}
            </button>
          </div>
        </div>
      </OwnerOnly>
    )
  }

  const hasAllergens = recipe.allergens && recipe.allergens.length > 0

  return (
    <div className="w-full min-w-0 bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden flex flex-col justify-between shadow-xl print-card">
      <div className="h-2 w-full bg-gradient-to-r from-sky-400 via-emerald-400 to-teal-500" />

      <div className="p-4 sm:p-6 space-y-5 flex-1">
        {/* Top Row: Category, Prep Time, Multiplier & Owner-Only Edit/Delete */}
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

                       <OwnerOnly permission="canEditRecipe">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="ml-1.5 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500/20 text-amber-300 font-bold transition"
              >
                ✏️ Edit
              </button>

              <OwnerOnly permission="canDeleteRecipe">
                <button
                  type="button"
                  onClick={() => onDelete(recipe.id)}
                  className="text-xs px-2 py-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                >
                  ✕
                </button>
              </OwnerOnly>
            </OwnerOnly>
          </div>
        </div>

        <div className="flex justify-between items-baseline gap-2">
          <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug break-words">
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
          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line bg-slate-800/50 p-3.5 rounded-xl border border-slate-800 break-words">
            {scaleIngredients(recipe.ingredients, multiplier)}
          </p>
        </div>

        {recipe.plating_steps && (
          <div className="space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
              🍽️ {lang === 'da' ? 'Anretning & Prep-guide' : 'Plating & Line Guide'}
            </p>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line break-words">
              {recipe.plating_steps}
            </p>
          </div>
        )}

        {/* Plating Photo & Blueprint Visualizer */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap justify-between items-center gap-2 no-print">
            <div className="inline-flex bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
              <button
                type="button"
                onClick={() => setVisualMode('photo')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  visualMode === 'photo'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                📸 {lang === 'da' ? 'Foto' : 'Photo'}
              </button>
              <button
                type="button"
                onClick={() => setVisualMode('blueprint')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  visualMode === 'blueprint'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🎯 {lang === 'da' ? 'Skitse' : 'Blueprint'}
              </button>
              <button
                type="button"
                onClick={() => setVisualMode('hidden')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  visualMode === 'hidden'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                👁️ {lang === 'da' ? 'Skjul' : 'Hide'}
              </button>
            </div>

            <OwnerOnly permission="canEditRecipe">
              <label className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-emerald-400 cursor-pointer transition">
                {uploadingPhoto ? 'Polishing...' : '📷 Snap / Upload'}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </OwnerOnly>
          </div>

          {visualMode === 'photo' && (
            <div className="w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
              {recipe.photo_url ? (
                <img
                  src={recipe.photo_url}
                  alt={recipe.dish_name}
                  className="w-full h-auto max-h-[520px] object-contain bg-slate-950 block mx-auto"
                />
              ) : (
                <OwnerOnly
                  permission="canEditRecipe"
                  fallback={
                    <div className="w-full p-8 text-center text-xs text-slate-500">
                      📷 {lang === 'da' ? 'Intet anretningsfoto uploadet endnu' : 'No plating photo uploaded yet'}
                    </div>
                  }
                >
                  <label className="w-full flex flex-col items-center justify-center p-10 text-center cursor-pointer hover:bg-slate-900/80 transition no-print">
                    <span className="text-sm font-bold text-sky-400">
                      {uploadingPhoto ? 'Polishing photo...' : '📸 Tap to Snap Full-Size Dish Photo'}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-1">
                      Auto-polishes lighting &amp; cleans edges before upload
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </OwnerOnly>
              )}
            </div>
          )}

          {visualMode === 'blueprint' && (
            <PlatingVisualizer
              dishName={recipe.dish_name}
              ingredients={recipe.ingredients}
              lang={lang}
            />
          )}
        </div>
      </div>

      <div className="px-6 py-3 bg-slate-950/60 border-t border-slate-800 flex justify-between items-center text-[11px] text-slate-500">
        <span>DynamicPrep Kitchen Card</span>
        <span>Fødevarestyrelsen Ready</span>
      </div>
    </div>
  )
}

