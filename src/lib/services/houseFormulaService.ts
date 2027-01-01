import { createClient } from '@/lib/core/supabase'
import { type ActiveFormula } from '@/components/recipes/HouseFormulaWorkspace'

export const DEFAULT_HOUSE_FORMULAS: ActiveFormula[] = [
  {
    id: 'house-sourdough',
    name: '🍞 House Sourdough (Tipo & Øland)',
    category: 'Sourdough & Bakery',
    baseIngredient: 'Total Batch',
    defaultWeightKg: 3.57,
    shelfLifeDays: 3,
    marinateHours: '12–16 hours cold proof',
    storageZone: 'Walk-in Fridge',
    ratios: [
      { item: 'Tipo 00 Flour', gramsPerKg: 378.15, unit: 'g' },
      { item: 'Øland Flour', gramsPerKg: 126.05, unit: 'g' },
      { item: 'Water', gramsPerKg: 420.17, unit: 'ml' },
      { item: 'Surdej', gramsPerKg: 56.02, unit: 'g' },
      { item: 'Gær', gramsPerKg: 4.2, unit: 'g' },
      { item: 'Fine Sea Salt', gramsPerKg: 15.41, unit: 'g' },
    ],
    steps: [
      '1. Weigh and mix flours, water, surdej, and gær; autolyse 30 min.',
      '2. Fold in salt, bulk ferment with 4 coil folds, and shape.',
      '3. Cold proof overnight and label batch with date and expiry.',
    ],
  },
]

export async function fetchHouseFormulas(restaurantId: string): Promise<ActiveFormula[]> {
  const supabase = createClient()
  const { data } = await supabase
    .from('prep_formulas')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: true })

  if (data && data.length > 0) {
    return data.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category || 'Prep & Sauces',
      baseIngredient: row.base_ingredient || 'Total Batch',
      defaultWeightKg: Number(row.default_weight_kg || 5),
      shelfLifeDays: Number(row.shelf_life_days || 3),
      marinateHours: row.marinate_hours || '',
      storageZone: row.storage_zone || 'Walk-in Fridge',
      ratios: Array.isArray(row.ratios) ? row.ratios : [],
      steps: Array.isArray(row.steps) ? row.steps : [],
    }))
  }

  return DEFAULT_HOUSE_FORMULAS
}

export async function checkFormulaRadarBatch(
  restaurantId: string,
  formulaName: string
): Promise<{ quantity: number; expiry_date: string } | null> {
  const supabase = createClient()
  const { data } = await supabase
    .from('inventory_batches')
    .select('quantity, expiry_date')
    .eq('restaurant_id', restaurantId)
    .eq('status', 'active')
    .ilike('item_name', `%${formulaName}%`)
    .limit(1)

  return data && data.length > 0 ? data[0] : null
}

export async function logFormulaBatchToRadar(params: {
  restaurantId: string
  formula: ActiveFormula
  targetKg: number
}): Promise<string | null> {
  const supabase = createClient()
  const expDate = new Date()
  expDate.setDate(expDate.getDate() + (params.formula.shelfLifeDays || 3))

  const { error } = await supabase.from('inventory_batches').insert({
    restaurant_id: params.restaurantId,
    item_name: params.formula.name,
    quantity: params.targetKg,
    unit: 'kg',
    total_value_dkk: Math.round(params.targetKg * 65),
    storage_location: params.formula.storageZone || 'Walk-in Fridge',
    expiry_date: expDate.toISOString().split('T')[0],
    status: 'active',
  })

  return error ? error.message : null
}

export async function deleteHouseFormulaById(id: string): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase.from('prep_formulas').delete().eq('id', id)
  return error ? error.message : null
}
