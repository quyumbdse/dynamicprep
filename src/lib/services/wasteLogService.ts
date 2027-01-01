import { createClient } from '@/lib/core/supabase'
import { suggestIconForText, getCategoryIcon } from '@/lib/config/iconRegistry'

export type WasteReasonCode = 'over_prep' | 'expired' | 'dropped_mistake'

export type WastePrepItem = {
  id: string
  name: string
  category: string
  unit: string
  cost_per_unit: number
}

export type WasteLogEntry = {
  id: string
  item_id: string | null
  custom_item_name: string | null
  quantity: number
  total_cost: number
  reason: WasteReasonCode
  logged_by: string | null
  logged_at: string
  prep_items?: {
    name: string
    category?: string | null
    unit: string
    cost_per_unit: number
  } | null
}

export function resolveWasteItemIcon(name: string, category?: string | null): string {
  const fallback = category ? getCategoryIcon(category, '📦') : '📦'
  return suggestIconForText(name, fallback)
}

export async function fetchWastePageData(restaurantId: string): Promise<{
  items: WastePrepItem[]
  logs: WasteLogEntry[]
}> {
  const supabase = createClient()
  const [itemsRes, logsRes] = await Promise.all([
    supabase
      .from('prep_items')
      .select('id, name, category, unit, cost_per_unit')
      .eq('restaurant_id', restaurantId)
      .order('name', { ascending: true }),
    supabase
      .from('waste_logs')
      .select('*, prep_items(name, category, unit, cost_per_unit)')
      .eq('restaurant_id', restaurantId)
      .order('logged_at', { ascending: false })
      .limit(30),
  ])

  return {
    items: (itemsRes.data as WastePrepItem[]) || [],
    logs: (logsRes.data as WasteLogEntry[]) || [],
  }
}

export async function createWasteLogEntry(params: {
  restaurantId: string
  itemId: string | null
  customItemName: string | null
  quantity: number
  totalCost: number
  reason: WasteReasonCode
  loggedBy: string
}): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase.from('waste_logs').insert({
    restaurant_id: params.restaurantId,
    item_id: params.itemId,
    custom_item_name: params.customItemName,
    quantity: params.quantity,
    total_cost: params.totalCost,
    reason: params.reason,
    logged_by: params.loggedBy,
  })
  return error ? error.message : null
}

export async function updateWasteLogEntry(
  id: string,
  patch: { quantity: number; reason: WasteReasonCode; total_cost: number }
): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase.from('waste_logs').update(patch).eq('id', id)
  return error ? error.message : null
}

export async function deleteWasteLogEntry(id: string): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase.from('waste_logs').delete().eq('id', id)
  return error ? error.message : null
}
