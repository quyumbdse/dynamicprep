// Central Kitchen Configuration — Edit here once to update the whole app

export const KITCHEN_STATIONS = [
  'Marinades & Rubs',
  'Sauces & Stocks',
  'Sourdough & Bakery',
  'Curing & Pickles',
  'Prep & Pastry',
] as const

export const STORAGE_ZONES = [
  'Fish / Meat Cooler',
  'Walk-in Fridge',
  'Freezer',
  'Dry Store',
  'Prep Fridge',
] as const

export const FOOD_EMOJIS = [
  '🍗', '🥩', '🐟', '🍞', '🍲', '🥗', '🥣', '🥚', '🧄', '🍋', '🍅', '🫛', '🧆', '🧁', '🌶️',
] as const

// Keyword -> Emoji mapping (Add any new keyword once here)
const EMOJI_KEYWORDS: { emoji: string; words: string[] }[] = [
  { emoji: '🐟', words: ['salmon', 'laks', 'fish', 'fisk', 'cod', 'torsk'] },
  { emoji: '🥩', words: ['beef', 'okse', 'pork', 'svin', 'steak', 'lamb', 'lam'] },
  { emoji: '🍞', words: ['bread', 'sourdough', 'surdej', 'brød', 'rugbrød', 'bun'] },
  { emoji: '🥗', words: ['caesar', 'romaine', 'salad', 'salat'] },
  { emoji: '🥣', words: ['tartar', 'mayo', 'aioli', 'remoulade', 'dressing', 'sauce', 'dip'] },
  { emoji: '🧆', words: ['hummus', 'humus', 'chickpea', 'falafel'] },
  { emoji: '🍅', words: ['tomato', 'tomat'] },
  { emoji: '🫛', words: ['pea', 'ært'] },
  { emoji: '🍲', words: ['soup', 'suppe', 'stock', 'fond', 'jus', 'velout'] },
  { emoji: '🧄', words: ['garlic', 'hvidløg'] },
  { emoji: '🍋', words: ['lemon', 'citron', 'lime'] },
  { emoji: '🧁', words: ['cake', 'dessert', 'cream', 'fløde', 'mousse'] },
  { emoji: '🌶️', words: ['chili', 'spicy', 'harissa'] },
]

export function detectSmartEmoji(text: string): string | null {
  const lower = text.toLowerCase()
  for (const group of EMOJI_KEYWORDS) {
    if (group.words.some((w) => lower.includes(w))) {
      return group.emoji
    }
  }
  return null
}

// Helper to merge defaults + any custom values already saved in Supabase
export function mergeUniqueOptions(defaults: readonly string[], extra: (string | null | undefined)[]) {
  const set = new Set<string>(defaults)
  for (const item of extra) {
    if (item && item.trim()) set.add(item.trim())
  }
  return Array.from(set)
}
