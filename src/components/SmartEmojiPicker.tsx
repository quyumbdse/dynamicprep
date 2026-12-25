'use client'

import { useState, useMemo } from 'react'

const CULINARY_EMOJI_INDEX = [
  { emoji: '🫙', label: 'Surdej / Starter / Levain / Poolish / Biga / Ferment / Pickle' },
  { emoji: '🍞', label: 'Bread / Sourdough / Rugbrød / Brød / Loaf' },
  { emoji: '🥖', label: 'Baguette / Boller / Bun / Roll / Focaccia' },
  { emoji: '🌾', label: 'Flour / Mel / Tipo / Øland / Grain / Wheat / Rye' },
  { emoji: '🥐', label: 'Croissant / Pastry / Wienerbrød / Dough' },
  { emoji: '🍪', label: 'Cookie / Cookies / Småkager / Biscuit / Choc Chip' },
  { emoji: '🥧', label: 'Pie / Tart / Tærte / Quiche / Galette' },
  { emoji: '🍰', label: 'Cake / Kage / Cheesecake / Sponge / Lagkage' },
  { emoji: '🍫', label: 'Chocolate / Chokolade / Ganache / Brownie / Mousse' },
  { emoji: '🍨', label: 'Ice Cream / Sorbet / Gelato / Is / Parfait' },
  { emoji: '🧁', label: 'Dessert / Cream / Cupcake / Muffin' },
  { emoji: '🥗', label: 'Caesar / Ceaser / Romaine / Romain / Salad / Salat' },
  { emoji: '🥬', label: 'Leafy / Cabbage / Kale / Grønkål / Spidskål / Greens' },
  { emoji: '🥣', label: 'Mayo / Aioli / Tartar / Sauce / Dressing' },
  { emoji: '🍗', label: 'Chicken / Poultry / Kylling' },
  { emoji: '🥩', label: 'Beef / Pork / Steak / Okse / Svin' },
  { emoji: '🐟', label: 'Fish / Salmon / Cod / Laks / Fisk' },
  { emoji: '🦐', label: 'Seafood / Shrimp / Rejer' },
  { emoji: '🍲', label: 'Soup / Stock / Jus / Fond / Suppe' },
  { emoji: '🍅', label: 'Tomato / Tomat / Marinara' },
  { emoji: '🫛', label: 'Pea / Ært / Green Veg' },
  { emoji: '🧆', label: 'Hummus / Humus / Chickpea / Falafel' },
  { emoji: '🥚', label: 'Egg / Yolk / Æg / Hollandaise' },
  { emoji: '🧄', label: 'Garlic / Hvidløg / Herb' },
  { emoji: '🍋', label: 'Lemon / Citron / Citrus / Lime' },
  { emoji: '🥒', label: 'Pickle / Cucumber / Agurk / Remoulade' },
  { emoji: '🧀', label: 'Cheese / Parmesan / Ost / Dairy' },
  { emoji: '🌶️', label: 'Chili / Spicy / Harissa' },
]

export function getSmartRecipeEmoji(recipeName: string): string {
  const lower = recipeName.toLowerCase()
  const match = CULINARY_EMOJI_INDEX.find((item) =>
    item.label
      .toLowerCase()
      .split('/')
      .some((kw) => {
        const clean = kw.trim()
        return clean.length >= 3 && lower.includes(clean)
      })
  )
  return match ? match.emoji : '🍗'
}

export function extractEmojiPrefix(fullName: string) {
  const found = CULINARY_EMOJI_INDEX.find((item) => fullName.startsWith(item.emoji))
  if (found) {
    return { emoji: found.emoji, cleanName: fullName.slice(found.emoji.length).trim() }
  }
  return { emoji: '🍗', cleanName: fullName }
}

export function SmartEmojiPicker({
  value,
  onChange,
}: {
  value: string
  onChange: (emoji: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  const matches = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return CULINARY_EMOJI_INDEX
    return CULINARY_EMOJI_INDEX.filter(
      (item) => item.label.toLowerCase().includes(q) || item.emoji.includes(q)
    )
  }, [query])

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title="Click to change icon"
        className="w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-xl transition relative shrink-0"
      >
        <span>{value}</span>
        <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-slate-950 text-[9px] font-extrabold flex items-center justify-center">
          ▾
        </span>
      </button>

      {open && (
        <div className="absolute left-0 top-13 z-50 w-64 p-3 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl space-y-2.5">
          <input
            type="text"
            autoFocus
            placeholder="🔍 Search (e.g., romain, cookies, surdej)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full p-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
          />

          <div className="grid grid-cols-6 gap-1 max-h-40 overflow-y-auto">
            {matches.map((item) => (
              <button
                key={item.emoji}
                type="button"
                title={item.label}
                onClick={() => {
                  onChange(item.emoji)
                  setOpen(false)
                  setQuery('')
                }}
                className={`h-8 rounded-lg text-base flex items-center justify-center transition ${
                  value === item.emoji ? 'bg-amber-500 text-slate-950' : 'hover:bg-slate-800'
                }`}
              >
                {item.emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
