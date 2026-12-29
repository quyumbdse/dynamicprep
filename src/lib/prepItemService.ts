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

const STOP_WORDS = new Set(['and', 'or', 'the', 'of', 'for', 'goods', 'foods', 'items', 'og', 'med'])

/**
 * Fast O(n) tokenizer: lowercases, strips punctuation, removes filler words,
 * and stems basic English/Danish plurals so "Fresh Herbs" matches "Produce & Herbs".
 */
export function tokenizeCategory(input: string): Set<string> {
  const words = input
    .toLowerCase()
    .replace(/[^a-z0-9æøå\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    .map((w) => {
      if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y'
      if (w.endsWith('es') && w.length > 4) return w.slice(0, -2)
      if (w.endsWith('s') && w.length > 3) return w.slice(0, -1)
      return w
    })

  return new Set(words)
}

/**
 * Returns true if two category names are identical, reordered, pluralized,
 * or share a primary core noun (e.g., "Fresh Herbs" vs "Produce & Herbs").
 */
export function isCategorySimilar(a: string, b: string): boolean {
  const cleanA = a.trim().toLowerCase()
  const cleanB = b.trim().toLowerCase()
  if (!cleanA || !cleanB) return false
  if (cleanA === cleanB) return true

  const tokensA = tokenizeCategory(cleanA)
  const tokensB = tokenizeCategory(cleanB)
  if (tokensA.size === 0 || tokensB.size === 0) return false

  for (const token of tokensA) {
    if (tokensB.has(token)) return true
  }
  return false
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
  Beverages: '🥤',
  Veges: '🥦',
}

const USED_DEFAULT_ICONS = new Set(Object.values(CATEGORY_ICONS))

const RAW_ICON_CHOICES = [
  '📦', '🧀', '🍄', '🍋', '🌶️', '🥖', '🍯', '☕', '🍷', '🥗', '🍝', '🍨', '🥜',
  '🥩', '🐟', '🥦', '🥛', '🌿', '🌾', '🫒', '🥤', '🍪', '❄️', '🧂', '🥫',
]

export const CUSTOM_ICON_CHOICES: string[] = Array.from(new Set(RAW_ICON_CHOICES)).sort(
  (a, b) => Number(USED_DEFAULT_ICONS.has(a)) - Number(USED_DEFAULT_ICONS.has(b))
)

// Strict 1-icon = 1-distinct-concept suggestion map
const RAW_ICON_SUGGESTIONS: Record<string, { en: string; da: string }> = {
  '📦': { en: 'Packaging & Supplies', da: 'Emballage & Tilbehør' },
  '🧀': { en: 'Artisan Cheese', da: 'Specialoste' },
  '🍄': { en: 'Wild Mushrooms', da: 'Vilde Svampe' },
  '🍋': { en: 'Citrus & Fruit', da: 'Citrus & Frugt' },
  '🌶️': { en: 'Chili & Hot Paste', da: 'Chili & Stærkt' },
  '🥖': { en: 'Sourdough & Bread', da: 'Surdej & Brød' },
  '🍯': { en: 'Honey & Syrups', da: 'Honning & Sirup' },
  '☕': { en: 'Coffee & Tea', da: 'Kaffe & Te' },
  '🍷': { en: 'Wine & Spirits', da: 'Vin & Spiritus' },
  '🥗': { en: 'Salads & Greens', da: 'Salat & Grønt' },
  '🍝': { en: 'Pasta & Noodles', da: 'Pasta & Nudler' },
  '🍨': { en: 'Ice Cream & Sorbet', da: 'Is & Sorbet' },
  '🥜': { en: 'Nuts & Seeds', da: 'Nødder & Kerner' },
}

export const ICON_SUGGESTIONS: Record<string, { en: string[]; da: string[] }> = (() => {
  const takenEn = [...ITEM_CATEGORIES]
  const takenDa: string[] = []
  const map: Record<string, { en: string[]; da: string[] }> = {}

  for (const [icon, entry] of Object.entries(RAW_ICON_SUGGESTIONS)) {
    const enOk = entry.en && !takenEn.some((t) => isCategorySimilar(t, entry.en))
    if (enOk) takenEn.push(entry.en)

    const daOk = entry.da && !takenDa.some((t) => isCategorySimilar(t, entry.da))
    if (daOk) takenDa.push(entry.da)

    map[icon] = {
      en: enOk ? [entry.en] : [],
      da: daOk ? [entry.da] : [],
    }
  }

  return map
})()

export function findCategoryConflict(
  existing: CategoryOption[],
  candidateName: string,
  candidateIcon?: string
): { duplicateName: boolean; duplicateIcon: boolean } {
  const duplicateName = existing.some((c) => isCategorySimilar(c.name, candidateName))
  const duplicateIcon = Boolean(
    candidateIcon && existing.some((c) => c.icon === candidateIcon)
  )
  return { duplicateName, duplicateIcon }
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
    (data || []).filter((r) => r.is_hidden).map((r) => r.name.toLowerCase())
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
