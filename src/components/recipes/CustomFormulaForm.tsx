'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { KITCHEN_STATIONS, STORAGE_ZONES } from '@/lib/config/kitchenConfig'
import {
  RECIPE_ICON_POOL,
  RECIPE_ICON_SUGGESTIONS,
  findUniqueConflict,
  getAvailableIcons,
  extractLeadingIcon,
} from '@/lib/config/iconRegistry'
import { getUnifiedKitchenIngredients, type UnifiedIngredient } from '@/lib/services/kitchenIngredients'
import {
  buildInitialIngredientRows,
  calculateFormulaTotals,
  saveHouseFormula,
  type EditableFormula,
  type RatioRow,
  type SimpleIngredientRow,
} from '@/lib/services/formulaService'
import { IconNameCombobox } from '@/components/shared/IconNameCombobox'
import { FormulaIngredientsEditor } from '@/components/recipes/FormulaIngredientsEditor'
import { KitchenStationPicker, FormulaStorageFields } from '@/components/recipes/FormulaStorageFields'
import { FormField } from '@/components/ui/FormField'
import { UI } from '@/lib/core/uiClasses'

export type { EditableFormula, RatioRow }

export function CustomFormulaForm({
  lang = 'en',
  initialData,
  existingFormulas = [],
  onSaved,
  onCancel,
}: {
  lang?: 'en' | 'da'
  initialData?: EditableFormula | null
  existingFormulas?: Array<{ id: string; name: string }>
  onSaved: () => void
  onCancel: () => void
}) {
  const { activeRestaurant } = useRestaurant()
  const isEditing = !!initialData

  const [unifiedIngredients, setUnifiedIngredients] = useState<UnifiedIngredient[]>([])

  useEffect(() => {
    getUnifiedKitchenIngredients(activeRestaurant.id, lang).then(setUnifiedIngredients)
  }, [activeRestaurant.id, lang])

  const peerFormulas = useMemo(
    () =>
      existingFormulas.map((f) => {
        const { icon, cleanName } = extractLeadingIcon(f.name, '🍲')
        return { id: f.id, name: cleanName, icon }
      }),
    [existingFormulas]
  )

  const availableIcons = useMemo(
    () => getAvailableIcons(RECIPE_ICON_POOL, peerFormulas, initialData?.id),
    [peerFormulas, initialData?.id]
  )

  const parsed = extractLeadingIcon(initialData?.name || '', availableIcons[0] || '🍲')
  const [selectedIcon, setSelectedIcon] = useState(parsed.icon)
  const [name, setName] = useState(parsed.cleanName)
  const [category, setCategory] = useState(initialData?.category || KITCHEN_STATIONS[0])
  const [storageZone, setStorageZone] = useState(initialData?.storageZone || STORAGE_ZONES[0])
  const [shelfLifeDays, setShelfLifeDays] = useState(String(initialData?.shelfLifeDays || '3'))
  const [marinateHours, setMarinateHours] = useState(initialData?.marinateHours || '')
  const [ingredients, setIngredients] = useState<SimpleIngredientRow[]>(() =>
    buildInitialIngredientRows(initialData)
  )
  const [stepsText, setStepsText] = useState(
    initialData?.steps && initialData.steps.length > 0 ? initialData.steps.join('\n') : ''
  )
  const [saving, setSaving] = useState(false)

  const conflict = useMemo(
    () => findUniqueConflict(peerFormulas, name, selectedIcon, initialData?.id),
    [peerFormulas, name, selectedIcon, initialData?.id]
  )

  const { totalGrams, autoTotalKg } = useMemo(
    () => calculateFormulaTotals(ingredients, unifiedIngredients),
    [ingredients, unifiedIngredients]
  )

  const hasUnselectedIngredient = useMemo(() => {
    return ingredients.some((row) => {
      if (!row.item.trim() && row.amount <= 0) return false
      const q = row.item.trim().toLowerCase()
      return !unifiedIngredients.some(
        (u) => u.id === row.prepItemId || u.name.toLowerCase() === q
      )
    })
  }, [ingredients, unifiedIngredients])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const validRows = ingredients.filter((r) => r.item.trim() && r.amount > 0)
    if (
      !name.trim() ||
      validRows.length === 0 ||
      autoTotalKg <= 0 ||
      hasUnselectedIngredient ||
      conflict.duplicateName ||
      conflict.duplicateIcon
    ) {
      return
    }

    setSaving(true)
    await saveHouseFormula({
      id: initialData?.id,
      restaurantId: activeRestaurant.id,
      fullName: `${selectedIcon} ${name.trim()}`,
      category,
      autoTotalKg,
      shelfLifeDays: parseInt(shelfLifeDays, 10) || 3,
      marinateHours,
      storageZone,
      validRows,
      steps: stepsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    })
    setSaving(false)
    onSaved()
  }

  return (
    <div className={`${UI.subPanel} p-4 sm:p-6 border-2 border-emerald-500/40 space-y-5 no-print`}>
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-400">
          {isEditing
            ? lang === 'da'
              ? '✏️ Rediger StamOpskrift'
              : '✏️ Edit House Recipe'
            : lang === 'da'
            ? '+ Opret Ny StamOpskrift'
            : '+ Create House Recipe'}
        </h3>
        <button type="button" onClick={onCancel} className={UI.btnGhost}>
          ✕ {lang === 'da' ? 'Luk' : 'Close'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <FormField
            label={lang === 'da' ? 'Ikon & Opskriftsnavn *' : 'Icon & Recipe Name *'}
            className="md:col-span-7"
          >
            <IconNameCombobox
              scope="recipe"
              basePool={RECIPE_ICON_POOL}
              baseSuggestions={RECIPE_ICON_SUGGESTIONS}
              existingItems={peerFormulas}
              ignoreId={initialData?.id}
              selectedIcon={selectedIcon}
              nameValue={name}
              placeholder={lang === 'da' ? 'F.eks. Surdejsbrød' : 'e.g., Sourdough Bread'}
              onSelectIcon={setSelectedIcon}
              onChangeName={setName}
            />
          </FormField>

          <div className="md:col-span-5">
            <KitchenStationPicker value={category} onChange={setCategory} />
          </div>
        </div>

        <FormulaIngredientsEditor
          lang={lang}
          ingredients={ingredients}
          unifiedIngredients={unifiedIngredients}
          totalGrams={totalGrams}
          autoTotalKg={autoTotalKg}
          hasUnselectedIngredient={hasUnselectedIngredient}
          onChangeIngredients={setIngredients}
          onCatalogUpdated={setUnifiedIngredients}
        />

        <FormulaStorageFields
          shelfLifeDays={shelfLifeDays}
          marinateHours={marinateHours}
          storageZone={storageZone}
          onChangeShelfLife={setShelfLifeDays}
          onChangeMarinateHours={setMarinateHours}
          onChangeStorageZone={setStorageZone}
        />

        <FormField
          label={lang === 'da' ? 'Fremgangsmåde (én linje pr. trin)' : 'Prep Steps (one per line)'}
        >
          <textarea
            rows={3}
            placeholder={
              lang === 'da'
                ? '1. Vej alle ingredienser af...'
                : '1. Weigh and mix all ingredients...'
            }
            value={stepsText}
            onChange={(e) => setStepsText(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-400 transition"
          />
        </FormField>

        <button
          type="submit"
          disabled={
            saving ||
            autoTotalKg <= 0 ||
            hasUnselectedIngredient ||
            conflict.duplicateName ||
            conflict.duplicateIcon
          }
          className={`w-full sm:w-auto ${UI.btnPrimary}`}
        >
          {saving
            ? lang === 'da'
              ? 'Gemmer...'
              : 'Saving...'
            : isEditing
            ? lang === 'da'
              ? `✓ Opdater Opskrift (${autoTotalKg} kg)`
              : `✓ Update Recipe (${autoTotalKg} kg)`
            : lang === 'da'
            ? `✓ Gem StamOpskrift (${autoTotalKg} kg)`
            : `✓ Save House Recipe (${autoTotalKg} kg)`}
        </button>
      </form>
    </div>
  )
}
