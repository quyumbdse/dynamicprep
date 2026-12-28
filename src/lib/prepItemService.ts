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

export const CATEGORY_ICONS: Record<string, string> = {
  'Meat & Poultry': '🥩',
  'Fish & Seafood': '🐟',
  'Snacks & Sweets': '🍪',
  'Frozen Foods': '❄️',
  'Condiments & Spices': '🧂',
  'Canned Goods': '🥫',
  'Dairy & Eggs': '🥛',
  'Produce & Herbs': '🌿',
  'Bakery & Dry': '🌾',
  'Sauces & Oils': '🫒',
  Beverages: '🍷',
  Veges: '🥦',
}

export const CUSTOM_ICON_CHOICES = [
  '📦',
  '🥩',
  '🐟',
  '🥦',
  '🥛',
  '🌿',
  '🌾',
  '🫒',
  '🍷',
  '🍪',
  '❄️',
  '🧂',
  '🥫',
  '🧀',
  '🍄',
  '🍋',
  '🌶️',
  '🥖',
  '🍯',
  '☕',
]

export const ICON_SUGGESTIONS: Record<string, { en: string[]; da: string[] }> = {
  '📦': { en: ['Dry Storage', 'Packaging & Supplies'], da: ['Tørvarer', 'Emballage'] },
  '🥩': { en: ['Meat & Poultry', 'Charcuterie & Deli'], da: ['Kød & Fjerkræ', 'Pålæg'] },
  '🐟': { en: ['Fish & Seafood', 'Shellfish'], da: ['Fisk & Skaldyr', 'Fersk Fisk'] },
  '🥦': { en: ['Organic Greens', 'Root Vegetables'], da: ['Økologisk Grønt', 'Rodfrugter'] },
  '🥛': { en: ['Dairy & Eggs', 'Plant-Based Milk'], da: ['Mejeri & Æg', 'Plantemælk'] },
  '🌿': { en: ['Fresh Herbs', 'Microgreens & Garnish'], da: ['Friske Krydderurter', 'Pynt & Spirer'] },
  '🌾': { en: ['Grains & Flour', 'Pasta & Rice'], da: ['Mel & Korn', 'Pasta & Ris'] },
  '🫒': { en: ['Oils & Vinegars', 'Olives & Pickles'], da: ['Olie & Eddike', 'Syltet & Oliven'] },
  '🍷': { en: ['Wine & Spirits', 'Craft Beer & Cider'], da: ['Vin & Spiritus', 'Øl & Cider'] },
  '🍪': { en: ['Pastry & Desserts', 'Bakery Sweets'], da: ['Konditori & Dessert', 'Sødt Bagværk'] },
  '❄️': { en: ['Frozen Seafood', 'Ice Cream & Sorbet'], da: ['Frostvarer', 'Is & Sorbet'] },
  '🧂': { en: ['Spices & Seasonings', 'Salts & Rubs'], da: ['Krydderier', 'Salt & Rubs'] },
  '🥫': { en: ['Canned & Preserved', 'Tomato & Stocks'], da: ['Konserves', 'Tomat & Fond'] },
  '🧀': { en: ['Artisan Cheese', 'Imported Cheeses'], da: ['Specialoste', 'Ostebord'] },
  '🍄': { en: ['Wild Mushrooms', 'Truffles & Fungi'], da: ['Vilde Svampe', 'Trøffel & Svampe'] },
  '🍋': { en: ['Citrus & Exotic Fruit', 'Seasonal Berries'], da: ['Citrus & Frugt', 'Friske Bær'] },
  '🌶️': { en: ['Chili & Hot Sauces', 'Asian Pantry'], da: ['Chili & Stærkt', 'Asiatisk Kolonial'] },
  '🥖': { en: ['Sourdough & Bread', 'Artisan Bakery'], da: ['Surdej & Brød', 'Bageri'] },
  '🍯': { en: ['Honey & Syrups', 'Jams & Spreads'], da: ['Honning & Sirup', 'Marmelade'] },
  '☕': { en: ['Coffee & Tea', 'Barista Supplies'], da: ['Kaffe & Te', 'Barista'] },
}

export const ITEM_UNITS = ['kg', 'pcs', 'liters', 'g'] as const

export const UNIT_META: Record<string, { icon: string; label: string }> = {
  kg: { icon: '⚖️', label: 'kg' },
  pcs: { icon: '🔢', label: 'pcs' },
  liters: { icon: '💧', label: 'liters' },
  g: { icon: '🧪', label: 'g' },
}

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
    (data || [])
      .filter((r) => r.is_hidden)
      .map((r) => r.name.toLowerCase())
  )

  const defaults: CategoryOption[] = ITEM_CATEGORIES.filter(
    (name) => !hiddenSet.has(name.toLowerCase())
  ).map((name) => ({
    name,
    icon: CATEGORY_ICONS[name] || '📦',
    isCustom: false,
  }))

  if (!data || data.length === 0) return defaults

  const merged = [...defaults]
  for (const row of data) {
    if (row.is_hidden) continue
    const existing = merged.find((c) => c.name.toLowerCase() === row.name.toLowerCase())
    if (existing) {
      existing.icon = row.icon || existing.icon
    } else {
      merged.push({ name: row.name, icon: row.icon || '📦', isCustom: true })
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
  updates: Partial<
    Pick<PrepItem, 'name' | 'category' | 'unit' | 'cost_per_unit' | 'default_par_level'>
  >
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
