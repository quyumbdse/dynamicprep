import { createClient } from '@/lib/core/supabase'
import { type MenuProduct } from '@/components/products/DishMarginCard'
import { type PrepOption } from '@/components/products/DishAddForm'

export type DishWasteEntry = {
  total_cost: number
  custom_item_name: string | null
  prep_items: { name: string } | null
}

export async function fetchDishMarginPageData(restaurantId: string): Promise<{
  products: MenuProduct[]
  wasteLogs: DishWasteEntry[]
  prepItems: PrepOption[]
}> {
  const supabase = createClient()

  const [prodRes, wasteRes, itemsRes] = await Promise.all([
    supabase
      .from('menu_products')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('selling_price_dkk', { ascending: false }),
    supabase
      .from('waste_logs')
      .select('total_cost, custom_item_name, prep_items(name)')
      .eq('restaurant_id', restaurantId),
    supabase
      .from('prep_items')
      .select('id, name, unit, cost_per_unit')
      .eq('restaurant_id', restaurantId)
      .order('name', { ascending: true }),
  ])

  return {
    products: (prodRes.data as MenuProduct[]) || [],
    wasteLogs: (wasteRes.data as unknown as DishWasteEntry[]) || [],
    prepItems: (itemsRes.data as PrepOption[]) || [],
  }
}

export async function deleteMenuProductById(id: string): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase.from('menu_products').delete().eq('id', id)
  return error ? error.message : null
}

export function computeLinkedWasteDkk(
  wasteLogs: DishWasteEntry[],
  linkedName: string
): number {
  if (!linkedName) return 0
  const lower = linkedName.toLowerCase()
  return wasteLogs
    .filter((w) => {
      const item = (w.prep_items?.name || w.custom_item_name || '').toLowerCase()
      return item.includes(lower)
    })
    .reduce((sum, w) => sum + Number(w.total_cost || 0), 0)
}
