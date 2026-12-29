import {
  RECIPE_ICON_SUGGESTIONS,
  CATEGORY_ICON_SUGGESTIONS,
} from '@/lib/icons/iconPools'

export type IconNamedItem = {
  id?: string
  name: string
  icon: string
}

type KeywordRule<T> = { keywords: string[]; value: T }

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

export function suggestIconForText(text: string, fallback = '📦'): string {
  const lower = (text || '').toLowerCase().trim()
  if (!lower) return fallback

  for (const map of [RECIPE_ICON_SUGGESTIONS, CATEGORY_ICON_SUGGESTIONS]) {
    for (const [icon, langs] of Object.entries(map)) {
      const labels = [...toLabelArray(langs?.en), ...toLabelArray(langs?.da)]
      if (labels.some((label) => lower.includes(label.toLowerCase()))) return icon
    }
  }
  return fallback
}
