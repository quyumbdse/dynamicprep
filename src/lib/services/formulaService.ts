import { createClient } from '@/lib/core/supabase'
import { type UnifiedIngredient } from '@/lib/services/kitchenIngredients'

export type RatioRow = {
  item: string
  gramsPerKg: number
  unit: 'g' | 'ml'
}

export type EditableFormula = {
  id: string
  name: string
  category?: string
  baseIngredient: string
  defaultWeightKg: number
  shelfLifeDays: number
  marinateHours?: string
  storageZone: string
  ratios: RatioRow[]
  steps: string[]
}

export type SimpleIngredientRow = {
  id: string
  item: string
  amount: number
  unit: 'g' | 'ml'
  prepItemId?: string
  costPerKgOrL?: number
}

export function createIngredientRow(partial?: Partial<SimpleIngredientRow>): SimpleIngredientRow {
  return {
    id: Math.random().toString(36).slice(2, 9),
    item: '',
    amount: 0,
    unit: 'g',
    ...partial,
  }
}

export function buildInitialIngredientRows(initialData?: EditableFormula | null): SimpleIngredientRow[] {
  if (!initialData?.ratios || initialData.ratios.length === 0) {
    return [createIngredientRow()]
  }

  const baseKg = Number(initialData.defaultWeightKg || 1)
  const list: SimpleIngredientRow[] = initialData.ratios.map((r) =>
    createIngredientRow({
      item: r.item,
      amount: Math.round(r.gramsPerKg * baseKg),
      unit: r.unit === 'ml' ? 'ml' : 'g',
    })
  )

  if (
    initialData.baseIngredient &&
    initialData.baseIngredient !== 'Total Batch' &&
    !list.some((x) => x.item.toLowerCase() === initialData.baseIngredient.toLowerCase())
  ) {
    list.unshift(
      createIngredientRow({
        item: initialData.baseIngredient,
        amount: Math.round(baseKg * 1000),
        unit: 'g',
      })
    )
  }

  return list
}

export function calculateFormulaTotals(
  ingredients: SimpleIngredientRow[],
  unifiedIngredients: UnifiedIngredient[]
): { totalGrams: number; autoTotalKg: number; estimatedCostDKK: number } {
  let grams = 0
  let cost = 0

  for (const row of ingredients) {
    const amt = Number(row.amount) || 0
    grams += amt
    if (amt > 0) {
      const matched =
        unifiedIngredients.find((c) => c.id === row.prepItemId) ||
        unifiedIngredients.find((c) => c.name.toLowerCase() === row.item.trim().toLowerCase())

      if (matched && matched.costPerUnit && matched.costPerUnit > 0) {
        const factor = matched.catalogUnit === 'g' ? amt : amt / 1000
        cost += factor * matched.costPerUnit
      }
    }
  }

  return {
    totalGrams: grams,
    autoTotalKg: Number((grams / 1000).toFixed(2)),
    estimatedCostDKK: cost,
  }
}

export async function saveHouseFormula(params: {
  id?: string
  restaurantId: string
  fullName: string
  category: string
  autoTotalKg: number
  shelfLifeDays: number
  marinateHours: string
  storageZone: string
  validRows: SimpleIngredientRow[]
  steps: string[]
}): Promise<string | null> {
  const supabase = createClient()

  const normalizedRatios: RatioRow[] = params.validRows.map((r) => ({
    item: r.item.trim(),
    gramsPerKg: Number((r.amount / params.autoTotalKg).toFixed(3)),
    unit: r.unit,
  }))

  const payload = {
    restaurant_id: params.restaurantId,
    name: params.fullName,
    category: params.category,
    base_ingredient: 'Total Batch',
    default_weight_kg: params.autoTotalKg,
    shelf_life_days: params.shelfLifeDays || 3,
    marinate_hours: params.marinateHours.trim() || null,
    storage_zone: params.storageZone,
    ratios: normalizedRatios,
    steps: params.steps,
  }

  const { error } = params.id
    ? await supabase.from('prep_formulas').update(payload).eq('id', params.id)
    : await supabase.from('prep_formulas').insert(payload)

  return error ? error.message : null
}

export function hasUnselectedIngredients(
  ingredients: SimpleIngredientRow[],
  unifiedIngredients: UnifiedIngredient[]
): boolean {
  return ingredients.some((row) => {
    if (!row.item.trim() && row.amount <= 0) return false
    const q = row.item.trim().toLowerCase()
    return !unifiedIngredients.some(
      (u) => u.id === row.prepItemId || u.name.toLowerCase() === q
    )
  })
}

export function calculateTotalYield(ingredients: SimpleIngredientRow[]): {
  totalGrams: number
  autoTotalKg: number
} {
  const totalGrams = ingredients.reduce((sum, row) => sum + (Number(row.amount) || 0), 0)
  return {
    totalGrams,
    autoTotalKg: Number((totalGrams / 1000).toFixed(2)),
  }
}
