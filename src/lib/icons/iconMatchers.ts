
import {
  CATEGORY_ICONS,
  RECIPE_ICON_SUGGESTIONS,
  CATEGORY_ICON_SUGGESTIONS,
  EXTRA_ICON_SUGGESTIONS,
} from '@/lib/icons/iconPools'

export type IconNamedItem = {
  id?: string
  name: string
  icon: string
}

type KeywordRule<T> = { keywords: string[]; value: T }

const CATEGORY_RULES: KeywordRule<string>[] = [
  { keywords: ['fish', 'seafood', 'shellfish', 'fisk', 'skaldyr', 'laks'], value: '🐟' },
  { keywords: ['meat', 'poultry', 'protein', 'beef', 'pork', 'kød', 'fjerkræ', 'okse', 'svin'], value: '🥩' },
  { keywords: ['cheese', 'ost'], value: '🧀' },
  { keywords: ['dairy', 'milk', 'cream', 'egg', 'mejeri', 'mælk', 'fløde', 'æg'], value: '🥛' },
  { keywords: ['produce', 'herb', 'veg', 'fruit', 'grønt', 'urter', 'frugt', 'salat'], value: '🥬' },
  { keywords: ['bakery', 'pastry', 'bread', 'dough', 'bageri', 'konditor', 'brød'], value: '🥖' },
  { keywords: ['dry', 'grain', 'flour', 'pasta', 'rice', 'tør', 'korn', 'mel', 'ris'], value: '🌾' },
  { keywords: ['sauce', 'stock', 'oil', 'vinegar', 'condiment', 'fond', 'olie', 'eddike'], value: '🫙' },
  { keywords: ['spice', 'salt', 'staple', 'seasoning', 'krydderi', 'basis'], value: '🧂' },
  { keywords: ['mushroom', 'forag', 'wild', 'svamp', 'vildt'], value: '🍄' },
  { keywords: ['chocolate', 'dessert', 'sweet', 'chokolade', 'kage'], value: '🍫' },
  { keywords: ['coffee', 'tea', 'kaffe', 'te'], value: '☕' },
  { keywords: ['beverage', 'bar', 'wine', 'drink', 'drikke', 'vin'], value: '🍷' },
  { keywords: ['frozen', 'freezer', 'frost', 'fryser'], value: '🧊' },
]

export function getCategoryIcon(catName: string, fallback = '📦'): string {
  const clean = (catName || '').trim()
  if (!clean) return fallback
  if (CATEGORY_ICONS[clean]) return CATEGORY_ICONS[clean]
  return matchRules(clean, CATEGORY_RULES, fallback)
}


const KEYWORD_GROUPS = {
  frozen: ['freezer', 'frozen', 'frost', 'fryser', 'frys', 'ice', 'sorbet', 'gelato', 'is'],
  protein: ['fish', 'seafood', 'meat', 'poultry', 'salmon', 'laks', 'fisk', 'kød', 'skaldyr', 'beef', 'okse', 'chicken', 'kylling', 'pork', 'svin', 'duck', 'and', 'sushi'],
  dry: ['dry', 'pantry', 'shelf', 'rack', 'spice', 'flour', 'mel', 'sugar', 'sukker', 'krydderi', 'salt', 'oil', 'olie', 'tør', 'tørlager', 'lager', 'reol'],
  bakery: ['bakery', 'bread', 'dough', 'bageri', 'brød', 'surdej'],
  pastry: ['pastry', 'dessert', 'sweet', 'cake', 'konditor', 'kage'],
  hot: ['grill', 'hot', 'roast', 'saute', 'fry', 'oven', 'varm', 'steg'],
  cold: ['cold', 'garde', 'salad', 'raw', 'herb', 'kold', 'salat'],
  sauce: ['sauce', 'stock', 'marinade', 'rub', 'fond', 'glace'],
  bar: ['bar', 'drink', 'beverage', 'coffee', 'espresso', 'kaffe', 'vin', 'wine'],
  fridge: ['fridge', 'cooler', 'chill', 'walk-in', 'walkin', 'køl', 'køleskab'],
  prep: ['prep', 'station', 'counter', 'line', 'bord'],
}

function matchRules<T>(text: string, rules: KeywordRule<T>[], fallback: T): T {
  const lower = (text || '').toLowerCase().trim()
  if (!lower) return fallback
  for (const rule of rules) {
    if (rule.keywords.some((kw) => lower.includes(kw))) return rule.value
  }
  return fallback
}

const STORAGE_RULES: KeywordRule<string>[] = [
  { keywords: KEYWORD_GROUPS.frozen, value: '🧊' },
  { keywords: KEYWORD_GROUPS.protein, value: '🥩' },
  { keywords: KEYWORD_GROUPS.fridge, value: '❄️' },
  { keywords: KEYWORD_GROUPS.bakery, value: '🥖' },
  { keywords: KEYWORD_GROUPS.dry, value: '📦' },
  { keywords: KEYWORD_GROUPS.bar, value: '🍷' },
  { keywords: KEYWORD_GROUPS.prep, value: '🔪' },
]

const STATION_RULES: KeywordRule<string>[] = [
  { keywords: KEYWORD_GROUPS.bakery, value: '🥖' },
  { keywords: KEYWORD_GROUPS.pastry, value: '🍰' },
  { keywords: KEYWORD_GROUPS.hot, value: '🔥' },
  { keywords: KEYWORD_GROUPS.cold, value: '🥗' },
  { keywords: KEYWORD_GROUPS.protein, value: '🐟' },
  { keywords: KEYWORD_GROUPS.sauce, value: '🍲' },
  { keywords: KEYWORD_GROUPS.bar, value: '🍹' },
]

const PRESET_STORAGE_RULES: KeywordRule<{ storage: string; shelfLifeDays: number }>[] = [
  { keywords: KEYWORD_GROUPS.frozen, value: { storage: 'Freezer', shelfLifeDays: 30 } },
  { keywords: KEYWORD_GROUPS.protein, value: { storage: 'Fish / Meat Cooler', shelfLifeDays: 3 } },
  { keywords: KEYWORD_GROUPS.dry, value: { storage: 'Dry Store', shelfLifeDays: 60 } },
]

export const getStorageIcon = (zoneName: string, fallback = '❄️') =>
  matchRules(zoneName, STORAGE_RULES, fallback)

export const getStationIcon = (stationName: string, fallback = '👨‍🍳') =>
  matchRules(stationName, STATION_RULES, fallback)

export const inferPresetStorage = (name: string) =>
  matchRules(name, PRESET_STORAGE_RULES, { storage: 'Walk-in Fridge', shelfLifeDays: 5 })

export function toLabelArray(val: string | string[] | undefined): string[] {
  if (!val) return []
  return Array.isArray(val) ? val : [val]
}

const ITEM_CATEGORY_RULES: KeywordRule<string>[] = [
  { keywords: KEYWORD_GROUPS.protein, value: 'Protein & Seafood' },
  { keywords: ['milk', 'cream', 'butter', 'cheese', 'egg', 'yogurt', 'fløde', 'mælk', 'smør', 'ost', 'æg', 'crème'], value: 'Dairy & Eggs' },
  { keywords: KEYWORD_GROUPS.bakery, value: 'Bakery & Pastry' },
  { keywords: KEYWORD_GROUPS.pastry, value: 'Bakery & Pastry' },
  { keywords: ['oil', 'vinegar', 'mayo', 'emulsion', 'jus', 'stock', 'glace', 'pesto', 'tapenade', 'sauce', 'olie', 'eddike', 'fond'], value: 'Sauces & Oils' },
  { keywords: ['flour', 'grain', 'rice', 'pasta', 'sugar', 'malt', 'nut', 'praline', 'mel', 'ris', 'sukker', 'nød'], value: 'Dry Goods & Grains' },
  { keywords: ['salt', 'pepper', 'spice', 'chili', 'garlic', 'herb', 'dill', 'parsley', 'tarragon', 'basil', 'onion', 'cucumber', 'lemon', 'mushroom', 'chanterelle', 'hvidløg', 'løg', 'agurk', 'citron', 'svamp', 'dild', 'persille', 'estragon', 'salt'], value: 'Produce & Herbs' },
  { keywords: KEYWORD_GROUPS.bar, value: 'Beverages & Bar' },
]

export const inferItemCategory = (name: string, fallback = 'Kitchen Staples') =>
  matchRules(name, ITEM_CATEGORY_RULES, fallback)

export function isLabelSimilar(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const cleanA = a.trim().toLowerCase()
  const cleanB = b.trim().toLowerCase()
  if (!cleanA || !cleanB) return false
  return cleanA === cleanB || cleanA.replace(/s$/, '') === cleanB.replace(/s$/, '')
}

export function findUniqueConflict(
  items: IconNamedItem[],
  candidateName?: string | null,
  candidateIcon?: string,
  ignoreId?: string
): { duplicateName: boolean; duplicateIcon: boolean } {
  const peers = ignoreId ? items.filter((i) => i.id !== ignoreId) : items
  const cleanName = typeof candidateName === 'string' ? candidateName.trim() : ''
  return {
    duplicateName: Boolean(cleanName && peers.some((p) => isLabelSimilar(p.name, cleanName))),
    duplicateIcon: Boolean(candidateIcon && peers.some((p) => p.icon === candidateIcon)),
  }
}


export function getAvailableIcons(
  pool: readonly string[],
  items: IconNamedItem[],
  ignoreId?: string
): string[] {
  const peers = ignoreId ? items.filter((i) => i.id !== ignoreId) : items
  const used = new Set(peers.map((p) => p.icon))
  const free = pool.filter((ic) => !used.has(ic))
  return free.length > 0 ? free : [...pool]
}

export function extractLeadingIcon(
  fullText: string,
  fallbackIcon = '🍲'
): { icon: string; cleanName: string } {
  const trimmed = (fullText || '').trim()
  const match = trimmed.match(/^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)\s+(.*)$/u)
  return match ? { icon: match[1], cleanName: match[2].trim() } : { icon: fallbackIcon, cleanName: trimmed }
}

const ITEM_KEYWORD_ICONS: KeywordRule<string>[] = [
  { keywords: ['salmon', 'laks', 'fish', 'cod', 'torsk', 'halibut', 'shrimp', 'reje', 'tuna', 'herring', 'sild', 'seafood', 'fisk', 'skaldyr'], value: '🐟' },
  { keywords: ['beef', 'steak', 'rib', 'pork', 'bacon', 'chicken', 'duck', 'lamb', 'veal', 'meat', 'burger', 'patty', 'okse', 'svin', 'kylling', 'and', 'lam', 'kalv', 'kød', 'fars'], value: '🥩' },
  { keywords: ['bun', 'bread', 'brioche', 'sourdough', 'dough', 'croissant', 'roll', 'baguette', 'bolle', 'brød', 'surdej', 'dej'], value: '🥖' },
  { keywords: ['taco', 'tacos', 'tortilla', 'tortillas', 'burrito', 'quesadilla', 'nachos', 'wrap', 'wraps'], value: '🌮' },
  { keywords: ['cake', 'pastry', 'tart', 'pie', 'crème', 'cream puff', 'kage', 'wienerbrød'], value: '🍰' },
  { keywords: ['ice cream', 'sorbet', 'gelato', 'is'], value: '🍨' },
  { keywords: ['cheese', 'parmesan', 'mozzarella', 'cheddar', 'brie', 'ost'], value: '🧀' },
  { keywords: ['milk', 'cream', 'yogurt', 'mælk', 'fløde', 'yoghurt'], value: '🥛' },
  { keywords: ['butter', 'smør'], value: '🧈' },
  { keywords: ['egg', 'æg'], value: '🥚' },
  { keywords: ['pasta', 'spaghetti', 'ravioli', 'noodle', 'nudler'], value: '🍝' },
  { keywords: ['flour', 'rice', 'grain', 'oat', 'sugar', 'salt', 'mel', 'ris', 'korn', 'havre', 'sukker'], value: '🌾' },
  { keywords: ['oil', 'olive', 'vinegar', 'olie', 'oliven', 'eddike'], value: '🫒' },
  { keywords: ['jus', 'stock', 'glace', 'sauce', 'soup', 'stew', 'fond', 'suppe'], value: '🍲' },
  { keywords: ['mayo', 'emulsion', 'hollandaise', 'bearnaise', 'aioli', 'dressing'], value: '🥣' },
  { keywords: ['pickle', 'jar', 'jam', 'ferment', 'syltet', 'marmelade'], value: '🫙' },
  { keywords: ['honey', 'syrup', 'honning', 'sirup'], value: '🍯' },
  { keywords: ['garlic', 'hvidløg'], value: '🧄' },
  { keywords: ['onion', 'shallot', 'leek', 'løg', 'skalotteløg', 'porre'], value: '🧅' },
  { keywords: ['mushroom', 'chanterelle', 'truffle', 'svamp', 'kantarel', 'trøffel'], value: '🍄' },
  { keywords: ['lemon', 'lime', 'citrus', 'orange', 'citron', 'appelsin'], value: '🍋' },
  { keywords: ['tomato', 'tomat'], value: '🍅' },
  { keywords: ['potato', 'kartoffel', 'kartofler'], value: '🥔' },
  { keywords: ['carrot', 'gulerod', 'gulerødder'], value: '🥕' },
  { keywords: ['chili', 'pepper', 'peber', 'jalapeno'], value: '🌶️' },
  { keywords: ['avocado', 'guacamole'], value: '🥑' },
  { keywords: ['herb', 'salad', 'lettuce', 'parsley', 'dill', 'basil', 'tarragon', 'spinach', 'urt', 'salat', 'persille', 'dild', 'basilikum', 'estragon', 'spinat', 'grønt'], value: '🌿' },
  { keywords: ['chocolate', 'cocoa', 'chokolade', 'kakao'], value: '🍫' },
  { keywords: ['coffee', 'espresso', 'tea', 'kaffe', 'te'], value: '☕' },
  { keywords: ['wine', 'beer', 'juice', 'drink', 'vin', 'øl'], value: '🍷' },
]

export function suggestIconForText(text: string, fallback = '📦'): string {
  const lower = (text || '').toLowerCase().trim()
  if (!lower) return fallback

  // 1. Check exact bilingual recipe & category phrases first
  for (const map of [RECIPE_ICON_SUGGESTIONS, CATEGORY_ICON_SUGGESTIONS]) {
    for (const [icon, langs] of Object.entries(map)) {
      const labels = [...toLabelArray(langs?.en), ...toLabelArray(langs?.da)]
      if (labels.some((label) => lower.includes(label.toLowerCase()))) return icon
    }
  }

  // 2. Check EXTRA_ICON_SUGGESTIONS (Tacos & Tortillas, Pizza Dough, Sushi Rice, etc.)
  for (const extra of EXTRA_ICON_SUGGESTIONS) {
    if (
      lower.includes(extra.en.toLowerCase()) ||
      lower.includes(extra.da.toLowerCase())
    ) {
      return extra.icon
    }
  }

  // 3. Match any common kitchen ingredient keyword (English & Danish)
  return matchRules(lower, ITEM_KEYWORD_ICONS, fallback)
}
