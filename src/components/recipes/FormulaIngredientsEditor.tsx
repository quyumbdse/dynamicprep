'use client'

import { useRef } from 'react'
import { type UnifiedIngredient } from '@/lib/services/kitchenIngredients'
import { createIngredientRow, type SimpleIngredientRow } from '@/lib/services/formulaService'
import { IngredientCombobox } from '@/components/shared/IngredientCombobox'
import { DynamicSelect } from '@/components/shared/DynamicSelect'
import { UI } from '@/lib/core/uiClasses'

export function FormulaIngredientsEditor({
  lang = 'en',
  ingredients,
  unifiedIngredients,
  totalGrams,
  autoTotalKg,
  hasUnselectedIngredient,
  onChangeIngredients,
  onCatalogUpdated,
}: {
  lang?: 'en' | 'da'
  ingredients: SimpleIngredientRow[]
  unifiedIngredients: UnifiedIngredient[]
  totalGrams: number
  autoTotalKg: number
  hasUnselectedIngredient: boolean
  onChangeIngredients: (next: SimpleIngredientRow[]) => void
  onCatalogUpdated: (next: UnifiedIngredient[]) => void
}) {
  const itemInputRefs = useRef<Record<string, HTMLInputElement | null>>({})

  function updateRow(id: string, patch: Partial<SimpleIngredientRow>) {
    onChangeIngredients(ingredients.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }

  function addRowAndFocus() {
    const newRow = createIngredientRow()
    onChangeIngredients([...ingredients, newRow])
    setTimeout(() => {
      itemInputRefs.current[newRow.id]?.focus()
    }, 20)
  }

  function removeRow(id: string) {
    onChangeIngredients(
      ingredients.length > 1 ? ingredients.filter((r) => r.id !== id) : [createIngredientRow()]
    )
  }

  return (
    <div className={`space-y-3 ${UI.card} p-3.5 sm:p-4`}>
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div>
          <span className="block text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            {lang === 'da'
              ? `Ingredienser (${ingredients.length})`
              : `Recipe Ingredients (${ingredients.length})`}
          </span>
          <span className="text-[11px] text-slate-400">
            {lang === 'da'
              ? 'Vælg kun fra køkkenlisten (Vand, Dild, Gær, Salt...) eller gem ny i listen'
              : 'Select from kitchen list (Water, Dill, Yeast, Salt...) or save new to list'}
          </span>
        </div>

        <button
          type="button"
          onClick={addRowAndFocus}
          className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-extrabold transition"
        >
          + {lang === 'da' ? 'Tilføj Ingrediens' : 'Add Ingredient'}
        </button>
      </div>

      <div className="space-y-2">
        {ingredients.map((row, idx) => {
          const rowSharePct =
            totalGrams > 0 && row.amount > 0 ? Math.round((row.amount / totalGrams) * 100) : 0

          return (
            <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-12 sm:col-span-6">
                <IngredientCombobox
                  items={unifiedIngredients}
                  value={row.item}
                  selectedId={row.prepItemId}
                  sharePct={rowSharePct}
                  placeholder={
                    lang === 'da'
                      ? `Vælg ingrediens #${idx + 1} (Vand, Dild, Gær, Salt...)`
                      : `Pick ingredient #${idx + 1} (Water, Dill, Yeast, Salt...)`
                  }
                  inputRef={(el) => {
                    itemInputRefs.current[row.id] = el
                  }}
                  onChangeValue={(val) => updateRow(row.id, { item: val, prepItemId: undefined })}
                  onSelectIngredient={(ing) =>
                    updateRow(row.id, {
                      item: ing.name,
                      unit: ing.defaultUnit,
                      prepItemId: ing.id,
                      costPerKgOrL: ing.costPerUnit,
                    })
                  }
                  onCatalogUpdated={onCatalogUpdated}
                />
              </div>

              <input
                type="number"
                step="0.1"
                min="0"
                placeholder={lang === 'da' ? 'Mængde' : 'Amount'}
                value={row.amount || ''}
                onChange={(e) => updateRow(row.id, { amount: parseFloat(e.target.value) || 0 })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addRowAndFocus()
                  }
                }}
                className={`col-span-5 sm:col-span-3 ${UI.input} text-center px-2`}
              />

              <div className="col-span-5 sm:col-span-2">
                <DynamicSelect
                  value={row.unit}
                  onChange={(e) => updateRow(row.id, { unit: e.target.value as 'g' | 'ml' })}
                  className="h-[42px] py-0 px-2 text-xs sm:text-sm"
                >
                  <option value="g" className="bg-slate-900 text-white">g</option>
                  <option value="ml" className="bg-slate-900 text-white">ml</option>
                </DynamicSelect>
              </div>

              <button
                type="button"
                onClick={() => removeRow(row.id)}
                title={lang === 'da' ? 'Fjern linje' : 'Remove row'}
                className={`col-span-2 sm:col-span-1 h-[42px] flex items-center justify-center ${UI.btnDelete}`}
              >
                ✕
              </button>
            </div>
          )
        })}
      </div>

      {hasUnselectedIngredient && (
        <p className="text-[11px] font-bold text-amber-400">
          ⚠️{' '}
          {lang === 'da'
            ? 'Vælg en ingrediens fra listen (eller klik "+ Gem" i dropdown-menuen) for alle linjer.'
            : 'Please pick an ingredient from the list (or click "+ Save" in the dropdown) for every row.'}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800">
        <span className="text-xs font-bold text-slate-300">
          {lang === 'da' ? 'Samlet udbytte:' : 'Total Yield:'}
        </span>
        <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-extrabold">
          ⚡ {autoTotalKg} kg ({totalGrams.toLocaleString('da-DK')} g)
        </span>
      </div>
    </div>
  )
}
