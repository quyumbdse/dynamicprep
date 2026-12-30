'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import {
  getPrepItems,
  createPrepItem,
  getRestaurantCategories,
  ITEM_CATEGORIES,
  CATEGORY_ICONS,
  type PrepItem,
  type CategoryOption,
} from '@/lib/prepItemService'
import { getCategoryIcon } from '@/lib/iconRegistry'
import { ItemsLogo } from '@/components/ItemsLogo'
import { AddPrepItemForm } from '@/components/AddPrepItemForm'
import { PrepItemsResponsiveList } from '@/components/PrepItemsResponsiveList'
import { DynamicSelect } from '@/components/DynamicSelect'

export default function ItemsAndPricePage() {
  const { lang } = useLanguage()
  const { activeRestaurant, loading: restaurantLoading } = useRestaurant()

  const [items, setItems] = useState<PrepItem[]>([])
  const [categories, setCategories] = useState<CategoryOption[]>(
    ITEM_CATEGORIES.map((name) => ({ name, icon: CATEGORY_ICONS[name] || '📦' }))
  )
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [showAddForm, setShowAddForm] = useState(false)

  // 6-second Undo Toast state
  const [deletedItem, setDeletedItem] = useState<PrepItem | null>(null)
  const [restoring, setRestoring] = useState(false)
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const load = useCallback(async () => {
    if (restaurantLoading) return

    setLoading(true)
    const [itemsData, catsData] = await Promise.all([
      getPrepItems(activeRestaurant.id),
      getRestaurantCategories(activeRestaurant.id),
    ])
    setItems(itemsData)
    setCategories(catsData)
    setLoading(false)
  }, [activeRestaurant.id, restaurantLoading])

  useEffect(() => {
    load()
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    }
  }, [load])

  function handleCategoryAdded(newCat: CategoryOption) {
    setCategories((prev) => {
      const exists = prev.find((c) => c.name.toLowerCase() === newCat.name.toLowerCase())
      if (exists) {
        return prev.map((c) => (c.name.toLowerCase() === newCat.name.toLowerCase() ? newCat : c))
      }
      return [...prev, newCat]
    })
  }

  function handleItemDeleted(item: PrepItem) {
    setItems((prev) => prev.filter((i) => i.id !== item.id))
    setDeletedItem(item)

    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    undoTimerRef.current = setTimeout(() => {
      setDeletedItem(null)
    }, 6000)
  }

  async function handleUndoDelete() {
    if (!deletedItem || restoring) return
    setRestoring(true)

        const { data } = await createPrepItem({
      restaurant_id: deletedItem.restaurant_id,
      name: deletedItem.name,
      category: deletedItem.category,
      unit: deletedItem.unit,
      cost_per_unit: deletedItem.cost_per_unit,
      default_par_level: deletedItem.default_par_level ?? 0,
      ...(deletedItem.shelf_life_days != null
        ? { shelf_life_days: deletedItem.shelf_life_days }
        : {}),
    })


    setRestoring(false)
    if (data) {
      setItems((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)))
      setDeletedItem(null)
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    }
  }

  // Only show categories that actually have items in your list (with live item counts)
  const activeFilterCategories = useMemo(() => {
    const counts = new Map<string, { name: string; icon: string; count: number }>()

    for (const item of items) {
      const cleanName = (item.category || '').trim()
      if (!cleanName) continue
      const key = cleanName.toLowerCase()
      const existing = counts.get(key)
      if (existing) {
        existing.count += 1
      } else {
        const storedIcon = categories.find((c) => c.name.toLowerCase() === key)?.icon
        const icon =
          storedIcon && storedIcon !== '📦' ? storedIcon : getCategoryIcon(cleanName)
        counts.set(key, { name: cleanName, icon, count: 1 })
      }
    }

    return Array.from(counts.values()).sort((a, b) => a.name.localeCompare(b.name))
  }, [items, categories])

  const filteredItems = useMemo(() => {
    const q = search.toLowerCase().trim()
    return items.filter((item) => {
      const matchesCat =
        selectedCategory === 'ALL' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase()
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
            📍 {restaurantLoading ? '...' : activeRestaurant.name}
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
          categories={categories}
          onCategoryAdded={handleCategoryAdded}
          onCategoryDeleted={(deletedName) => {
            setCategories((prev) => prev.filter((c) => c.name !== deletedName))
            if (selectedCategory === deletedName) setSelectedCategory('ALL')
          }}
          onCreated={(newItem) => {
            setItems((prev) => [...prev, newItem].sort((a, b) => a.name.localeCompare(b.name)))
            setShowAddForm(false)
          }}
        />
      )}

      {/* Compact Search + Clean Active-Only Category Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <input
            type="text"
            placeholder={lang === 'da' ? '🔍 Søg efter vare...' : '🔍 Search item or category...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:max-w-xs p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-teal-400"
          />

          <div className="w-full sm:w-60">
            <DynamicSelect
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="py-2 text-xs bg-slate-900 border-slate-800"
            >
              <option value="ALL" className="bg-slate-900 text-white">
                🗂️{' '}
                {lang === 'da'
                  ? `Alle kategorier (${items.length})`
                  : `All Categories (${items.length})`}
              </option>
              {activeFilterCategories.map((cat) => (
                <option key={cat.name} value={cat.name} className="bg-slate-900 text-white">
                  {cat.icon} {cat.name} ({cat.count})
                </option>
              ))}
            </DynamicSelect>
          </div>
        </div>

        <span className="text-xs font-bold text-slate-400 self-end sm:self-center">
          {filteredItems.length} {lang === 'da' ? 'varer' : 'items'}
        </span>
      </div>

      {/* Modular Responsive List */}
      {loading || restaurantLoading ? (
        <p className="text-sm text-slate-400">
          {lang === 'da' ? 'Indlæser varer...' : 'Loading items...'}
        </p>
      ) : filteredItems.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-xs text-slate-400">
          {lang === 'da' ? 'Ingen varer fundet.' : 'No items found.'}
        </div>
      ) : (
        <PrepItemsResponsiveList
          items={filteredItems}
          categories={categories}
          restaurantName={activeRestaurant.name}
          onUpdated={(updated) =>
            setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
          }
          onDeleted={handleItemDeleted}
        />
      )}

      {/* Floating 6-Second Undo Delete Banner */}
      {deletedItem && (
        <div className="fixed bottom-20 md:bottom-6 inset-x-4 sm:inset-x-auto sm:right-6 z-50 bg-slate-900 border border-rose-500/50 rounded-2xl px-4 py-3 shadow-2xl flex items-center justify-between gap-4">
          <span className="text-xs font-bold text-slate-200 truncate">
            🗑️ {lang === 'da' ? 'Slettet:' : 'Removed:'}{' '}
            <strong className="text-white">{deletedItem.name}</strong>
          </span>

          <button
            type="button"
            disabled={restoring}
            onClick={handleUndoDelete}
            className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs shrink-0 transition"
          >
            {restoring ? '...' : lang === 'da' ? '↩️ Fortryd' : '↩️ Undo'}
          </button>
        </div>
      )}
    </main>
  )
}
