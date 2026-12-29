import { createClient } from '@/lib/supabase'

export type IconNamedItem = {
  id?: string
  name: string
  icon: string
}

export type CustomIconEntry = {
  icon: string
  suggested_name: string
}

const STOP_WORDS = new Set([
  'and', 'or', 'the', 'of', 'for', 'goods', 'foods', 'items', 'house', 'signature', 'og', 'med', 'husets',
])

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

export const UNIT_ICONS: Record<string, { icon: string; label: string }> = {
  kg: { icon: '⚖️', label: 'kg' },
  pcs: { icon: '🔢', label: 'pcs' },
  liters: { icon: '💧', label: 'liters' },
  g: { icon: '🧪', label: 'g' },
}

const USED_DEFAULT_ICONS = new Set(Object.values(CATEGORY_ICONS))

const RAW_CATEGORY_ICON_POOL = [
  '📦', '🧀', '🍄', '🍋', '🌶️', '🥖', '🍯', '☕', '🍷', '🥗', '🍝', '🍨', '🥜',
  '🥩', '🐟', '🥦', '🥛', '🌿', '🌾', '🫒', '🥤', '🍪', '❄️', '🧂', '🥫',
]

export const CATEGORY_ICON_POOL: string[] = Array.from(new Set(RAW_CATEGORY_ICON_POOL)).sort(
  (a, b) => Number(USED_DEFAULT_ICONS.has(a)) - Number(USED_DEFAULT_ICONS.has(b))
)

// 4. Expanded 24-Icon House Recipe & Dish Pool
export const RECIPE_ICON_POOL: string[] = Array.from(
  new Set([
    '🍲', '🥘', '🥫', '🥣', '🥩', '🦆', '🐟', '🍤', '🥗', '🍄', '🥖', '🥐',
    '🍝', '🍜', '🍛', '🍰', '🥧', '🍨', '🧈', '🍯', '🍋', '🍹', '☕', '🧊',
  ])
)

// 5. Multiple Non-Duplicate Suggestions per Recipe Icon (EN & DA)
export const RECIPE_ICON_SUGGESTIONS: Record<string, { en: string[]; da: string[] }> = {
  '🍲': { en: ['Signature Stock', 'Beef Jus', 'Chicken Broth'], da: ['Husets Fond', 'Okseglace', 'Hønsefond'] },
  '🥘': { en: ['Braised Ragout', 'Slow-Cooked Stew'], da: ['Braizeret Ragout', 'Langtidsstegt Gryde'] },
  '🥫': { en: ['House Sauce', 'Tomato Reduction', 'Demi-Glace'], da: ['Husets Sauce', 'Tomatreduktion', 'Demi-Glace'] },
  '🥣': { en: ['Daily Soup', 'Velouté', 'Bisque'], da: ['Dagens Suppe', 'Velouté', 'Bisque'] },
  '🥩': { en: ['Marinated Meat', 'Tartare Base', 'Dry-Aged Cut'], da: ['Marineret Kød', 'Tatar Base', 'Modnet Udskæring'] },
  '🦆': { en: ['Confit Duck', 'Poultry Glaze'], da: ['Confiteret And', 'Fjerkræsglace'] },
  '🐟': { en: ['Cured Salmon', 'Pickled Herring', 'Fish Fumet'], da: ['Rimmet Laks', 'Syltet Sild', 'Fiskefond'] },
  '🍤': { en: ['Shellfish Oil', 'Poached Prawns'], da: ['Skaldyrsolie', 'Pocherede Rejer'] },
  '🥗': { en: ['House Dressing', 'Herb Emulsion', 'Pickled Greens'], da: ['Husets Dressing', 'Urteemulsion', 'Syltet Grønt'] },
  '🍄': { en: ['Mushroom Duxelles', 'Pickled Fungi'], da: ['Svampeduxelles', 'Syltede Svampe'] },
  '🥖': { en: ['Sourdough Dough', 'Brioche Bun', 'Focaccia'], da: ['Surdej', 'Briochebolle', 'Focaccia'] },
  '🥐': { en: ['Laminated Pastry', 'Croissant Dough'], da: ['Wienerbrødsdej', 'Croissantdej'] },
  '🍝': { en: ['Fresh Pasta Dough', 'Ravioli Filling'], da: ['Frisk Pastadej', 'Raviolifyld'] },
  '🍜': { en: ['Ramen Tare', 'Dashi Broth'], da: ['Ramen Tare', 'Dashi Fond'] },
  '🍛': { en: ['Curry Paste', 'Spiced Marinade'], da: ['Karrypasta', 'Kryddermarinade'] },
  '🍰': { en: ['Pastry Cream', 'Chocolate Ganache', 'Sponge Cake'], da: ['Konditorcreme', 'Chokoladeganache', 'Lagkagebund'] },
  '🥧': { en: ['Tart Shell', 'Fruit Compote'], da: ['Tærtebund', 'Frugtkompot'] },
  '🍨': { en: ['Vanilla Ice Cream', 'Berry Sorbet'], da: ['Vaniljeis', 'Bærsorbet'] },
  '🧈': { en: ['Herb Compound Butter', 'Beurre Blanc Base'], da: ['Kryddersmør', 'Beurre Blanc Base'] },
  '🍯': { en: ['Fermented Honey', 'Spiced Syrup'], da: ['Fermenteret Honning', 'Kryddersirup'] },
  '🍋': { en: ['Preserved Lemons', 'Citrus Curd'], da: ['Saltede Citroner', 'Citruscurd'] },
  '🍹': { en: ['House Cordial', 'Cocktail Shrub'], da: ['Husets Saft', 'Cocktail Shrub'] },
  '☕': { en: ['Espresso Reduction', 'Cold Brew Concentrate'], da: ['Espressoreduktion', 'Cold Brew Koncentrat'] },
  '🧊': { en: ['Clarified Ice', 'Granita Base'], da: ['Klaret Is', 'Granita Base'] },
}
// 4b. Bonus Icon Suggestions for "+ Add Icon & Name" (automatically filtered against existing icons)
export const EXTRA_ICON_SUGGESTIONS: Array<{ icon: string; en: string; da: string }> = [
  { icon: '🥟', en: 'Dumplings & Gyoza', da: 'Dumplings & Gyoza' },
  { icon: '🌮', en: 'Tacos & Tortillas', da: 'Tacos & Tortillas' },
  { icon: '🍕', en: 'Pizza Dough', da: 'Pizzadej' },
  { icon: '🍣', en: 'Sushi Rice', da: 'Sushiris' },
  { icon: '🥨', en: 'Pretzels & Rolls', da: 'Kringler & Boller' },
  { icon: '🧀', en: 'Cheese Fondue', da: 'Ostefondue' },
  { icon: '🌶️', en: 'Chili Oil & Paste', da: 'Chiliolie & Pasta' },
  { icon: '🥑', en: 'Guacamole & Salsa', da: 'Guacamole & Salsa' },
  { icon: '🥓', en: 'Cured Bacon', da: 'Røget Bacon' },
  { icon: '🍔', en: 'Burger Patty Mix', da: 'Burgerfars' },
  { icon: '🥞', en: 'Crepe Batter', da: 'Pandekagedej' },
  { icon: '🍫', en: 'Chocolate Mousse', da: 'Chokolademousse' },
  { icon: '🥜', en: 'Nut Praline', da: 'Nøddepraline' },
  { icon: '🫒', en: 'Olive Tapenade', da: 'Oliventapenade' },
]



export const CATEGORY_ICON_SUGGESTIONS: Record<string, { en: string; da: string }> = {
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

const STORAGE_ICON_RULES: Array<{ keywords: string[]; icon: string }> = [
  { keywords: ['freezer', 'frozen', 'frost', 'fryser', 'frys'], icon: '🧊' },
  { keywords: ['fish', 'seafood', 'meat', 'poultry', 'fisk', 'kød', 'skaldyr'], icon: '🥩' },
  { keywords: ['fridge', 'cooler', 'cold', 'chill', 'walk-in', 'walkin', 'køl', 'køleskab'], icon: '❄️' },
  { keywords: ['bakery', 'bread', 'dough', 'pastry', 'bageri', 'brød', 'surdej'], icon: '🥖' },
  { keywords: ['dry', 'pantry', 'shelf', 'rack', 'spice', 'tør', 'tørlager', 'lager', 'reol'], icon: '📦' },
  { keywords: ['bar', 'wine', 'beverage', 'drink', 'vin', 'drikke'], icon: '🍷' },
  { keywords: ['prep', 'station', 'counter', 'line', 'bord'], icon: '🔪' },
]

export function getStorageIcon(zoneName: string, fallback = '❄️'): string {
  const lower = zoneName.toLowerCase().trim()
  if (!lower) return fallback
  for (const rule of STORAGE_ICON_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.icon
    }
  }
  return fallback
}

const STATION_ICON_RULES: Array<{ keywords: string[]; icon: string }> = [
  { keywords: ['bakery', 'bread', 'dough', 'bageri', 'brød', 'surdej'], icon: '🥖' },
  { keywords: ['pastry', 'dessert', 'sweet', 'cake', 'ice', 'konditor', 'kage', 'is'], icon: '🍰' },
  { keywords: ['grill', 'hot', 'roast', 'saute', 'fry', 'oven', 'varm', 'steg'], icon: '🔥' },
  { keywords: ['cold', 'garde', 'salad', 'raw', 'herb', 'kold', 'salat'], icon: '🥗' },
  { keywords: ['fish', 'seafood', 'sushi', 'raw bar', 'fisk', 'skaldyr'], icon: '🐟' },
  { keywords: ['sauce', 'stock', 'marinade', 'rub', 'fond', 'glace'], icon: '🍲' },
  { keywords: ['bar', 'drink', 'beverage', 'coffee', 'espresso', 'kaffe', 'vin'], icon: '🍹' },
]

export function getStationIcon(stationName: string, fallback = '👨‍🍳'): string {
  const lower = stationName.toLowerCase().trim()
  if (!lower) return fallback
  for (const rule of STATION_ICON_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.icon
    }
  }
  return fallback
}



export function tokenizeLabel(input: string): Set<string> {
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

export function isLabelSimilar(a: string, b: string): boolean {
  const cleanA = a.trim().toLowerCase()
  const cleanB = b.trim().toLowerCase()
  if (!cleanA || !cleanB) return false
  if (cleanA === cleanB) return true

  const tokensA = tokenizeLabel(cleanA)
  const tokensB = tokenizeLabel(cleanB)
  if (tokensA.size === 0 || tokensB.size === 0) return false

  for (const token of tokensA) {
    if (tokensB.has(token)) return true
  }
  return false
}

export function findUniqueConflict<T extends IconNamedItem>(
  existing: T[],
  candidateName: string,
  candidateIcon?: string,
  ignoreId?: string
): { duplicateName: boolean; duplicateIcon: boolean } {
  const peers = ignoreId ? existing.filter((item) => item.id !== ignoreId) : existing

  const duplicateName = peers.some((item) => isLabelSimilar(item.name, candidateName))
  const duplicateIcon = Boolean(
    candidateIcon && peers.some((item) => item.icon === candidateIcon)
  )

  return { duplicateName, duplicateIcon }
}

export function getAvailableIcons<T extends IconNamedItem>(
  pool: readonly string[],
  existing: T[],
  ignoreId?: string
): string[] {
  const peers = ignoreId ? existing.filter((item) => item.id !== ignoreId) : existing
  const used = new Set(peers.map((item) => item.icon))
  return pool.filter((icon) => !used.has(icon))
}

export function extractLeadingIcon(
  rawName: string,
  fallbackIcon = '🍲'
): { icon: string; cleanName: string } {
  const trimmed = rawName.trim()
  const match = trimmed.match(
    /^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)\s+(.*)$/u
  )
  if (match) {
    return { icon: match[1], cleanName: match[2].trim() }
  }
  return { icon: fallbackIcon, cleanName: trimmed }
}

export async function getCustomIcons(
  restaurantId: string,
  scope: 'recipe' | 'category'
): Promise<CustomIconEntry[]> {
  const supabase = createClient()
  const { data } = await supabase
    .from('restaurant_icons')
    .select('icon, suggested_name')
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
  const cleanIcon = icon.trim()
  const cleanName = suggestedName.trim()
  if (!cleanIcon || !cleanName) return { error: 'Icon and name are required.' }

  const supabase = createClient()
  const { error } = await supabase.from('restaurant_icons').upsert(
    {
      restaurant_id: restaurantId,
      scope,
      icon: cleanIcon,
      suggested_name: cleanName,
    },
    { onConflict: 'restaurant_id,scope,icon' }
  )

  if (error) return { error: error.message }
  return { entry: { icon: cleanIcon, suggested_name: cleanName } }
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
