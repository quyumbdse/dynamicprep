import { createClient } from '@/lib/supabase'

export type PrepItem = {
  id: string
  restaurant_id: string
  name: string
  category: string
  unit: string
  cost_per_unit: number
  default_par_level: number
}

export const ITEM_CATEGORIES = [
  'Protein & Fish',
  'Dairy & Eggs',
  'Produce & Herbs',
  'Bakery & Dry',
  'Sauces & Oils',
  'Beverages',
  'Veges',
]

export async function getPrepItems(restaurantId: string): Promise<PrepItem[]> {
  const supabase = createClient()
  const { data } = await supabase
    .from('prep_items')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('name', { ascending: true })

  return (data as PrepItem[]) || []
}

export async function createPrepItem(input: {
  restaurant_id: string
  name: string
  category: string
  unit: string
  cost_per_unit: number
  default_par_level: number
}): Promise<{ data?: PrepItem; error?: string }> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('prep_items')
    .insert(input)
    .select('*')
    .single()

  return error ? { error: error.message } : { data: data as PrepItem }
}

export async function updatePrepItem(
  id: string,
  updates: { category: string; cost_per_unit: number; default_par_level: number }
): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase.from('prep_items').update(updates).eq('id', id)
  return error ? error.message : null
}

export async function deletePrepItem(id: string): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase.from('prep_items').delete().eq('id', id)
  return error ? error.message : null
}
