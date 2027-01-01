import { createClient } from '@/lib/core/supabase'
import { isLabelSimilar } from '@/lib/config/iconRegistry'

export type UnifiedIngredient = {
  id: string
  name: string
  icon: string
  defaultUnit: 'g' | 'ml'
  source: 'custom' | 'staple'
  costPerUnit?: number
  catalogUnit?: string
}

// Built-in Danish & English Kitchen Staples available on every page
export const DEFAULT_KITCHEN_STAPLES: Array<{
  en: string
  da: string
  icon: string
  unit: 'g' | 'ml'
}> = [
  { en: 'Water', da: 'Vand', icon: '💧', unit: 'ml' },
  { en: 'Fine Sea Salt', da: 'Fint Havsalt', icon: '🧂', unit: 'g' },
  { en: 'Flaky Sea Salt', da: 'Flagesalt', icon: '🧂', unit: 'g' },
  { en: 'Sugar', da: 'Sukker', icon: '🍚', unit: 'g' },
  { en: 'Brown Sugar', da: 'Brun Farin', icon: '🍯', unit: 'g' },
  { en: 'Tipo 00 Flour', da: 'Tipo 00 Mel', icon: '🌾', unit: 'g' },
  { en: 'Øland Flour', da: 'Ølandshvedemel', icon: '🌾', unit: 'g' },
  { en: 'Rye Flour', da: 'Rugmel', icon: '🌾', unit: 'g' },
  { en: 'Yeast (Gær)', da: 'Gær', icon: '🍞', unit: 'g' },
  { en: 'Sourdough Starter (Surdej)', da: 'Surdej', icon: '🥖', unit: 'g' },
  { en: 'Fresh Dill (Dild)', da: 'Frisk Dild', icon: '🌿', unit: 'g' },
  { en: 'Fresh Parsley', da: 'Frisk Persille', icon: '🌿', unit: 'g' },
  { en: 'Fresh Chives', da: 'Purløg', icon: '🌿', unit: 'g' },
  { en: 'Fresh Thyme', da: 'Frisk Timian', icon: '🌿', unit: 'g' },
  { en: 'Lemon Juice', da: 'Citronsaft', icon: '🍋', unit: 'ml' },
  { en: 'Lime Juice', da: 'Limesaft', icon: '🍋', unit: 'ml' },
  { en: 'Apple Cider Vinegar', da: 'Æblecidereddike', icon: '🍾', unit: 'ml' },
  { en: 'White Wine Vinegar', da: 'Hvidvinseddike', icon: '🍾', unit: 'ml' },
  { en: 'Olive Oil', da: 'Olivenolie', icon: '🫒', unit: 'ml' },
  { en: 'Rapeseed Oil', da: 'Rapsolie', icon: '🫒', unit: 'ml' },
  { en: 'Unsalted Butter', da: 'Usaltet Smør', icon: '🧈', unit: 'g' },
  { en: 'Heavy Cream 38%', da: 'Piskefløde 38%', icon: '🥛', unit: 'ml' },
  { en: 'Whole Milk', da: 'Sødmælk', icon: '🥛', unit: 'ml' },
  { en: 'Egg Yolk', da: 'Æggeblomme', icon: '🥚', unit: 'g' },
  { en: 'Garlic', da: 'Hvidløg', icon: '🧄', unit: 'g' },
  { en: 'Shallots', da: 'Skalotteløg', icon: '🧅', unit: 'g' },
  { en: 'Black Pepper', da: 'Sort Peber', icon: '🌶️', unit: 'g' },
]

export async function getUnifiedKitchenIngredients(
  restaurantId: string,
  lang: 'en' | 'da' = 'en'
): Promise<UnifiedIngredient[]> {
  const supabase = createClient()

  const { data: customRows } = await supabase
    .from('restaurant_ingredients')
    .select('id, name, icon, default_unit')
    .eq('restaurant_id', restaurantId)
    .order('name', { ascending: true })

  const result: UnifiedIngredient[] = []
  const seenNames: string[] = []

  // 1. Restaurant's Custom Saved Kitchen Ingredients
  for (const c of customRows || []) {
    if (!seenNames.some((s) => isLabelSimilar(s, c.name))) {
      result.push({
        id: `custom-${c.id}`,
        name: c.name,
        icon: c.icon || '🥄',
        defaultUnit: c.default_unit === 'ml' ? 'ml' : 'g',
        source: 'custom',
      })
      seenNames.push(c.name)
    }
  }

  // 2. Built-in Kitchen Staples (Water, Dill, Gær, Salt, Lemon Juice, Flour, Sugar, etc.)
  for (const st of DEFAULT_KITCHEN_STAPLES) {
    const label = st[lang]
    if (!seenNames.some((s) => isLabelSimilar(s, label) || isLabelSimilar(s, st.en))) {
      result.push({
        id: `staple-${st.en}`,
        name: label,
        icon: st.icon,
        defaultUnit: st.unit,
        source: 'staple',
      })
      seenNames.push(label)
    }
  }

  return result
}

export async function addCustomKitchenIngredient(
  restaurantId: string,
  params: { name: string; icon?: string; defaultUnit?: 'g' | 'ml' }
): Promise<{ item?: UnifiedIngredient; error?: string }> {
  const cleanName = params.name.trim()
  if (!cleanName) return { error: 'Ingredient name is required.' }

  const supabase = createClient()
  const { data, error } = await supabase
    .from('restaurant_ingredients')
    .upsert(
      {
        restaurant_id: restaurantId,
        name: cleanName,
        icon: params.icon || '🥄',
        default_unit: params.defaultUnit || 'g',
      },
      { onConflict: 'restaurant_id,name' }
    )
    .select('id, name, icon, default_unit')
    .single()

  if (error || !data) return { error: error?.message || 'Failed to save ingredient.' }

  return {
    item: {
      id: `custom-${data.id}`,
      name: data.name,
      icon: data.icon,
      defaultUnit: data.default_unit === 'ml' ? 'ml' : 'g',
      source: 'custom',
    },
  }
}

export async function deleteCustomKitchenIngredient(customId: string): Promise<string | null> {
  const rawId = customId.replace(/^custom-/, '')
  const supabase = createClient()
  const { error } = await supabase.from('restaurant_ingredients').delete().eq('id', rawId)
  return error ? error.message : null
}
