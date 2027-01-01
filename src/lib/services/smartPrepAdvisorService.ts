import { createClient } from '@/lib/core/supabase'
import { resolveWasteItemIcon } from '@/lib/services/wasteLogService'

export type ParLevelSuggestion = {
  itemId: string
  itemName: string
  icon: string
  unit: string
  costPerUnit: number
  currentPar: number
  suggestedPar: number
  totalOverPrep7d: number
  overPrepEvents: number
  estWeeklySavingsDkk: number
}

export async function fetchSmartPrepSuggestions(
  restaurantId: string
): Promise<ParLevelSuggestion[]> {
  const supabase = createClient()
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

  const [itemsRes, wasteRes] = await Promise.all([
    supabase
      .from('prep_items')
      .select('id, name, unit, cost_per_unit, default_par_level')
      .eq('restaurant_id', restaurantId),
    supabase
      .from('waste_logs')
      .select('item_id, quantity, total_cost')
      .eq('restaurant_id', restaurantId)
      .eq('reason', 'over_prep')
      .gte('logged_at', sevenDaysAgo)
      .not('item_id', 'is', null),
  ])

  const items = itemsRes.data || []
  const wasteRows = wasteRes.data || []
  if (items.length === 0 || wasteRows.length === 0) return []

  const wasteByItem = new Map<
    string,
    { totalQty: number; totalCost: number; count: number }
  >()

  for (const row of wasteRows) {
    if (!row.item_id) continue
    const prev = wasteByItem.get(row.item_id) || { totalQty: 0, totalCost: 0, count: 0 }
    wasteByItem.set(row.item_id, {
      totalQty: prev.totalQty + Number(row.quantity || 0),
      totalCost: prev.totalCost + Number(row.total_cost || 0),
      count: prev.count + 1,
    })
  }

  const suggestions: ParLevelSuggestion[] = []

  for (const item of items) {
    const stats = wasteByItem.get(item.id)
    const currentPar = Number(item.default_par_level || 0)
    if (!stats || currentPar <= 0 || stats.totalQty <= 0) continue

    const avgDailyOverPrep = stats.totalQty / 7
    const step = item.unit === 'pcs' ? 1 : 0.25
    const rawSuggested = Math.max(step, currentPar - avgDailyOverPrep)
    const suggestedPar =
      item.unit === 'pcs'
        ? Math.max(1, Math.round(rawSuggested))
        : Number((Math.round(rawSuggested / step) * step).toFixed(2))

    if (suggestedPar >= currentPar) continue

    const reductionPerDay = currentPar - suggestedPar
    const estWeeklySavingsDkk = Math.round(
      reductionPerDay * 7 * Number(item.cost_per_unit || 0)
    )

    suggestions.push({
      itemId: item.id,
      itemName: item.name,
      icon: resolveWasteItemIcon(item.name),
      unit: item.unit || 'kg',
      costPerUnit: Number(item.cost_per_unit || 0),
      currentPar,
      suggestedPar,
      totalOverPrep7d: Number(stats.totalQty.toFixed(2)),
      overPrepEvents: stats.count,
      estWeeklySavingsDkk,
    })
  }

  return suggestions.sort((a, b) => b.estWeeklySavingsDkk - a.estWeeklySavingsDkk)
}

export async function applySuggestedParLevel(
  itemId: string,
  newParLevel: number
): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase
    .from('prep_items')
    .update({ default_par_level: newParLevel })
    .eq('id', itemId)

  return error ? error.message : null
}
