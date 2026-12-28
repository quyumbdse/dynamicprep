'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { getPrepItems, ITEM_CATEGORIES, type PrepItem } from '@/lib/prepItemService'
import { ItemsLogo } from '@/components/ItemsLogo'
import { AddPrepItemForm } from '@/components/AddPrepItemForm'
import { PrepItemsResponsiveList } from '@/components/PrepItemsResponsiveList'

export default function ItemsAndPricePage() {
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()

  const [items, setItems] = useState<PrepItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [showAddForm, setShowAddForm] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const data = await getPrepItems(activeRestaurant.id)
    setItems(data)
    setLoading(false)
  }, [activeRestaurant.id])

  useEffect(() => {
    load()
  }, [load])

  const filteredItems = useMemo(() => {
    const q = search.toLowerCase().trim()
    return items.filter((item) => {
      const matchesCat = selectedCategory === 'ALL' || item.category === selectedCategory
      const matchesQuery =
        !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
      return matchesCat && matchesQuery
    })
  }, [items, search, selectedCategory])

  return (
    <main className="max-w-6xl mx-auto px-3.5 pt-5 sm:pt-6 sm:px-6 md:px-8 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <ItemsLogo lang={lang} />

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-block px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
            📍 {activeRestaurant.name}
          </span>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
          >
            {showAddForm
              ? lang === 'da'
                ? '✕ Luk'
                : '✕ Close'
              : lang === 'da'
              ? '+ Tilføj Vare'
              : '+ Add Item'}
          </button>
        </div>
      </div>

      {/* Modular Add Form */}
      {showAddForm && (
        <AddPrepItemForm
          restaurantId={activeRestaurant.id}
          onCreated={(newItem) => {
            setItems((prev) => [...prev, newItem].sort((a, b) => a.name.localeCompare(b.name)))
            setShowAddForm(false)
          }}
        />
      )}

      {/* Search & Category Filter Pills */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <input
            type="text"
            placeholder={lang === 'da' ? '🔍 Søg efter vare...' : '🔍 Search item or category...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:max-w-sm p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-teal-400"
          />
          <span className="text-xs font-bold text-slate-400">
            {filteredItems.length} {lang === 'da' ? 'varer' : 'items'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border transition ${
              selectedCategory === 'ALL'
                ? 'bg-teal-400 text-slate-950 border-teal-300'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {lang === 'da' ? 'Alle' : 'All'} ({items.length})
          </button>

          {ITEM_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border transition ${
                selectedCategory === cat
                  ? 'bg-teal-400 text-slate-950 border-teal-300'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Modular Responsive List */}
      {loading ? (
        <p className="text-sm text-slate-400">Loading items...</p>
      ) : filteredItems.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-xs text-slate-400">
          {lang === 'da' ? 'Ingen varer fundet.' : 'No items found.'}
        </div>
      ) : (
        <PrepItemsResponsiveList
          items={filteredItems}
          restaurantName={activeRestaurant.name}
          onUpdated={(updated) =>
            setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
          }
          onDeleted={(id) => setItems((prev) => prev.filter((i) => i.id !== id))}
        />
      )}
    </main>
  )
}