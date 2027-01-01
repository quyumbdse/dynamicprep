import { createClient } from '@/lib/core/supabase'
import {
  RECIPE_ICON_POOL,
  RECIPE_ICON_SUGGESTIONS,
  EXTRA_ICON_SUGGESTIONS,
} from '@/lib/icons/iconPools'
import {
  inferPresetStorage,
  inferItemCategory,
  toLabelArray,
} from '@/lib/icons/iconMatchers'

export type CustomIconEntry = {
  id: string
  restaurant_id: string
  scope: 'recipe' | 'category'
  icon: string
  suggested_name: string
}

export type RegistryBatchPreset = {
  name: string
  icon: string
  storage: string
  shelfLifeDays: number
  suggestedCategory?: string
}

export async function getCustomIcons(
  restaurantId: string,
  scope: 'recipe' | 'category'
): Promise<CustomIconEntry[]> {
  const supabase = createClient()
  const { data } = await supabase
    .from('restaurant_icons')
    .select('id, restaurant_id, scope, icon, suggested_name')
    .eq('restaurant_id', restaurantId)
    .eq('scope', scope)
    .order('created_at', { ascending: true })

  return (data as CustomIconEntry[]) || []
}

export async function saveCustomIcon(
  restaurantId: string,
  scope: 'recipe' | 'category',
  icon: string,
  suggestedName: string
): Promise<{ entry?: CustomIconEntry; error?: string }> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('restaurant_icons')
    .upsert(
      {
        restaurant_id: restaurantId,
        scope,
        icon: icon.trim(),
        suggested_name: suggestedName.trim(),
      },
      { onConflict: 'restaurant_id,scope,icon' }
    )
    .select('id, restaurant_id, scope, icon, suggested_name')
    .single()

  if (error || !data) return { error: error?.message || 'Could not save icon' }
  return { entry: data as CustomIconEntry }
}

export async function deleteCustomIcon(
  restaurantId: string,
  scope: 'recipe' | 'category',
  icon: string
): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase
    .from('restaurant_icons')
    .delete()
    .eq('restaurant_id', restaurantId)
    .eq('scope', scope)
    .eq('icon', icon)

  return error ? error.message : null
}

// Item-only suggestions with auto-matched category (strictly excludes category names)
export async function getBatchPresetsFromRegistry(
  restaurantId: string,
  lang: 'en' | 'da' = 'en'
): Promise<RegistryBatchPreset[]> {
  const customItemIcons = await getCustomIcons(restaurantId, 'recipe')

  const seen = new Set<string>()
  const presets: RegistryBatchPreset[] = []

  function pushPreset(name: string, icon: string) {
    const clean = name.trim()
    const key = clean.toLowerCase()
    if (!clean || seen.has(key)) return
    seen.add(key)

    const { storage, shelfLifeDays } = inferPresetStorage(clean)
    const suggestedCategory = inferItemCategory(clean)
    presets.push({ name: clean, icon, storage, shelfLifeDays, suggestedCategory })
  }

  for (const c of customItemIcons) {
    pushPreset(c.suggested_name, c.icon)
  }

  for (const icon of RECIPE_ICON_POOL) {
    for (const label of toLabelArray(RECIPE_ICON_SUGGESTIONS[icon]?.[lang])) {
      pushPreset(label, icon)
    }
  }

  for (const extra of EXTRA_ICON_SUGGESTIONS) {
    pushPreset(extra[lang], extra.icon)
  }

  return presets
}
