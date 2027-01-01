import { createClient } from '@/lib/core/supabase'
import { type CategoryOption } from '@/lib/services/prepItemService'
import { CATEGORY_ICONS } from '@/lib/config/iconRegistry'

export async function ensureAndCreateCategory(
  restaurantId: string,
  catName: string,
  icon?: string
): Promise<CategoryOption | null> {
  const cleanName = catName.trim()
  const cleanIcon = (icon || '').trim() || CATEGORY_ICONS[cleanName] || '📦'

  try {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        restaurantId,
        name: cleanName,
        icon: cleanIcon,
      }),
    })
    if (res.ok) {
      const data = await res.json()
      return { name: data.name || cleanName, icon: data.icon || cleanIcon }
    }
  } catch {
    // Fallback if offline
  }

  return { name: cleanName, icon: cleanIcon }
}

export async function insertNewPrepItem(params: {
  restaurantId: string
  name: string
  category: string
  unit: string
  costPerUnit: number
  defaultParLevel: number | null
  shelfLifeDays: number
}): Promise<{ item?: any; error?: string }> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('prep_items')
    .insert({
      restaurant_id: params.restaurantId,
      name: params.name.trim(),
      category: params.category,
      unit: params.unit,
      cost_per_unit: params.costPerUnit,
      default_par_level: params.defaultParLevel,
      shelf_life_days: Math.max(1, Math.round(params.shelfLifeDays || 3)),
    })
    .select('*')
    .single()

  if (error) {
    if (error.code === '23505' || error.message.includes('unique')) {
      return { error: 'DUPLICATE' }
    }
    return { error: error.message }
  }

  return { item: data }
}
