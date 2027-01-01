import { createClient } from '@/lib/core/supabase'
import { CATEGORY_ICONS, UNIT_ICONS, getCategoryIcon } from '@/lib/config/iconRegistry'

export type PrepItem = {
  id: string
  restaurant_id: string
  name: string
  category: string
  unit: string
  cost_per_unit: number
  default_par_level: number | null
  shelf_life_days?: number | null
}

export type CategoryOption = {
  name: string
  icon: string
  isCustom?: boolean
}

export const ITEM_CATEGORIES: string[] = [
  'Meat & Poultry',
  'Fish & Seafood',
  'Snacks & Sweets',
  'Frozen Foods',
  'Condiments & Spices',
  'Canned Goods',
  'Dairy & Eggs',
  'Produce & Herbs',
  'Bakery & Dry',
  'Sauces & Oils',
  'Beverages',
  'Veges',
]

export const ITEM_UNITS = ['kg', 'pcs', 'liters', 'g'] as const

export { CATEGORY_ICONS, UNIT_ICONS as UNIT_META }

export const ITEM_FIELD_LABELS = {
  en: {
    name: 'Item Name',
    category: 'Category',
    unit: 'Unit',
    price: 'Unit Price (DKK)',
    target: 'Daily Target',
    actions: 'Manage',
  },
  da: {
    name: 'Varenavn',
    category: 'Kategori',
    unit: 'Enhed',
    price: 'Pris (DKK)',
    target: 'Dagligt Mål',
    actions: 'Handling',
  },
} as const

export async function getRestaurantCategories(restaurantId: string): Promise<CategoryOption[]> {
  const supabase = createClient()
  const { data } = await supabase
    .from('restaurant_categories')
    .select('name, icon, is_hidden')
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: true })

  const hiddenSet = new Set(
    (data || []).filter((r) => r.is_hidden).map((r) => r.name.toLowerCase())
  )

  const defaults: CategoryOption[] = ITEM_CATEGORIES.filter(
    (name) => !hiddenSet.has(name.toLowerCase())
  ).map((name) => ({
    name,
    icon: getCategoryIcon(name),
    isCustom: false,
  }))

  if (!data || data.length === 0) return defaults

  const merged = [...defaults]
  for (const row of data) {
    if (row.is_hidden) continue
    const cleanIcon = row.icon && row.icon !== '📦' ? row.icon : getCategoryIcon(row.name)
    const existing = merged.find((c) => c.name.toLowerCase() === row.name.toLowerCase())
    if (existing) {
      existing.icon = cleanIcon
    } else {
      merged.push({ name: row.name, icon: cleanIcon, isCustom: true })
    }
  }
  return merged
}


export async function addRestaurantCategory(
  restaurantId: string,
  name: string,
  icon: string
): Promise<{ option?: CategoryOption; error?: string }> {
  const cleanName = name.trim()
  if (!cleanName) return { error: 'Category name is required.' }

  const supabase = createClient()
  const { data: sessionData } = await supabase.auth.getSession()
  const token = sessionData.session?.access_token

  const res = await fetch('/api/categories', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ restaurantId, name: cleanName, icon: icon || '📦' }),
  })

  const body = await res.json()
  if (!res.ok) return { error: body.error || 'Failed to add category.' }
  return { option: body.option }
}

export async function deleteRestaurantCategory(
  restaurantId: string,
  name: string
): Promise<string | null> {
  const supabase = createClient()
  const { data: sessionData } = await supabase.auth.getSession()
  const token = sessionData.session?.access_token

  const res = await fetch('/api/categories', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ restaurantId, name }),
  })

  if (!res.ok) {
    const body = await res.json()
    return body.error || 'Failed to delete category.'
  }
  return null
}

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
  updates: {
    name: string
    category: string
    unit: string
    cost_per_unit: number
    default_par_level: number
    shelf_life_days?: number
  }
): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase
    .from('prep_items')
    .update({
      name: updates.name,
      category: updates.category,
      unit: updates.unit,
      cost_per_unit: updates.cost_per_unit,
      default_par_level: updates.default_par_level,
      ...(updates.shelf_life_days !== undefined
        ? { shelf_life_days: Math.max(1, Math.round(updates.shelf_life_days)) }
        : {}),
    })
    .eq('id', id)

  return error ? error.message : null
}


export async function deletePrepItem(id: string): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase.from('prep_items').delete().eq('id', id)
  return error ? error.message : null
}
