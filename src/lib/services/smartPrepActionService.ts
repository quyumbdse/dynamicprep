import { createClient } from '@/lib/core/supabase'
import { inferPresetStorage } from '@/lib/config/iconRegistry'

export function getTomorrowDateStr(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
}

export async function fetchTomorrowPrepStatuses(
  restaurantId: string
): Promise<Record<string, boolean>> {
  const supabase = createClient()
  const tomorrow = getTomorrowDateStr()

  const { data } = await supabase
    .from('daily_preps')
    .select('item_id, actual_prepped_qty')
    .eq('restaurant_id', restaurantId)
    .eq('prep_date', tomorrow)

  const map: Record<string, boolean> = {}
  for (const row of data || []) {
    if (row.item_id && Number(row.actual_prepped_qty || 0) > 0) {
      map[row.item_id] = true
    }
  }
  return map
}

export async function toggleTomorrowPrepAction(params: {
  restaurantId: string
  itemId: string
  itemName: string
  unit: string
  recommendedQty: number
  completed: boolean
  autoCreateBatch?: boolean
}): Promise<string | null> {
  const supabase = createClient()
  const tomorrow = getTomorrowDateStr()

  const { error } = await supabase.from('daily_preps').upsert(
    {
      restaurant_id: params.restaurantId,
      item_id: params.itemId,
      prep_date: tomorrow,
      recommended_qty: params.recommendedQty,
      actual_prepped_qty: params.completed ? Math.max(0.01, params.recommendedQty) : 0,
    },
    { onConflict: 'restaurant_id,item_id,prep_date' }
  )

  if (error) return error.message

  // Auto-log fresh batch into Expiry Radar using prep_items.shelf_life_days
  if (params.completed && params.autoCreateBatch && params.recommendedQty > 0) {
    const { data: itemData } = await supabase
      .from('prep_items')
      .select('cost_per_unit, shelf_life_days')
      .eq('id', params.itemId)
      .single()

    const { storage, shelfLifeDays: fallbackDays } = inferPresetStorage(params.itemName)
    const activeShelfLife =
      itemData?.shelf_life_days != null && Number(itemData.shelf_life_days) > 0
        ? Number(itemData.shelf_life_days)
        : fallbackDays

    const expDate = new Date()
    expDate.setDate(expDate.getDate() + 1 + activeShelfLife)

    const totalValueDkk = Number(
      ((Number(itemData?.cost_per_unit) || 0) * params.recommendedQty).toFixed(2)
    )

    const { error: batchError } = await supabase.from('inventory_batches').insert({
      restaurant_id: params.restaurantId,
      item_name: params.itemName,
      quantity: params.recommendedQty,
      unit: params.unit,
      total_value_dkk: totalValueDkk,
      expiry_date: expDate.toISOString().split('T')[0],
      storage_location: storage,
      status: 'active',
    })

    if (batchError) return `Batch Radar Error: ${batchError.message}`
  }

  return null
}

export async function lockAdjustedParLevel(
  itemId: string,
  newPar: number
): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase
    .from('prep_items')
    .update({ default_par_level: newPar })
    .eq('id', itemId)

  return error ? error.message : null
}
