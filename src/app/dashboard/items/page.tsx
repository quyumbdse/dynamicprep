'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import { ItemsLogo } from '@/components/ItemsLogo'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'

type PrepItem = {
  id: string
  name: string
  category: string
  unit: string
  cost_per_unit: number
  default_par_level: number
}

export default function ItemsAndPricesPage() {
  const supabase = createClient()
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [items, setItems] = useState<PrepItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')

  const [name, setName] = useState('')
  const [category, setCategory] = useState('Protein & Fish')
  const [unit, setUnit] = useState('kg')
  const [costPerUnit, setCostPerUnit] = useState('')
  const [parLevel, setParLevel] = useState('5')
  const [saving, setSaving] = useState(false)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editCost, setEditCost] = useState('')
  const [editPar, setEditPar] = useState('')

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('prep_items')
      .select('*')
      .eq('restaurant_id', RESTAURANT_ID)
      .order('name', { ascending: true })

    setItems(data || [])
    setLoading(false)
  }, [supabase, RESTAURANT_ID])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !costPerUnit) return
    setSaving(true)

    await supabase.from('prep_items').insert({
      restaurant_id: RESTAURANT_ID,
      name: name.trim(),
      category,
      unit,
      cost_per_unit: parseFloat(costPerUnit) || 0,
      default_par_level: parseFloat(parLevel) || 0,
    })

    setName('')
    setCostPerUnit('')
    setParLevel('5')
    setSaving(false)
    fetchItems()
  }

  async function handleSaveInlineEdit(id: string) {
    await supabase
      .from('prep_items')
      .update({
        cost_per_unit: parseFloat(editCost) || 0,
        default_par_level: parseFloat(editPar) || 0,
      })
      .eq('id', id)

    setEditingId(null)
    fetchItems()
  }

  async function handleDeleteItem(id: string) {
    await supabase.from('prep_items').delete().eq('id', id)
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      const matchSearch = !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchCat = categoryFilter === 'All' || item.category === categoryFilter
      return matchSearch && matchCat
    })
  }, [items, searchQuery, categoryFilter])

  return (
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:px-6 md:px-8 space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ItemsLogo lang={lang} />
        <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
          📍 {activeRestaurant.name}
        </span>
      </div>

      <section className="bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-800 no-print">
        <h2 className="text-sm sm:text-base font-bold text-emerald-400 mb-4">
          + {lang === 'da' ? 'Tilføj Råvare & Indkøbspris (DKK)' : 'Add Ingredient & DKK Unit Price'} —{' '}
          <span className="text-white">{activeRestaurant.name}</span>
        </h2>

        <form onSubmit={handleAddItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
          <div className="sm:col-span-2 lg:col-span-2">
            <span className="block text-xs text-slate-400 mb-1">Ingredient Name *</span>
            <input
              type="text"
              required
              placeholder="e.g., Fresh Salmon Fillet"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <span className="block text-xs text-slate-400 mb-1">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            >
              <option value="Protein & Fish">Protein &amp; Fish</option>
              <option value="Dairy & Eggs">Dairy &amp; Eggs</option>
              <option value="Produce & Herbs">Produce &amp; Herbs</option>
              <option value="Bakery & Dry">Bakery &amp; Dry</option>
              <option value="Prep & Sauces">Prep &amp; Sauces</option>
            </select>
          </div>

          <div className="flex gap-2">
            <div className="flex-1 min-w-0">
              <span className="block text-xs text-slate-400 mb-1">Cost (DKK) *</span>
              <input
                type="number"
                step="0.01"
                required
                placeholder="145"
                value={costPerUnit}
                onChange={(e) => setCostPerUnit(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>
            <div className="w-24 shrink-0">
              <span className="block text-xs text-slate-400 mb-1">Unit</span>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              >
                <option value="kg">kg</option>
                <option value="pcs">pcs</option>
                <option value="liters">liters</option>
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs text-slate-400 mb-1">Daily Par Level</span>
            <input
              type="number"
              step="0.5"
              value={parLevel}
              onChange={(e) => setParLevel(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
            />
          </div>

          <div className="flex items-end sm:col-span-2 lg:col-span-1">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
            >
              {saving ? 'Saving...' : '+ Add Item'}
            </button>
          </div>
        </form>
      </section>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/70 p-3.5 sm:p-4 rounded-2xl border border-slate-800 no-print">
        <input
          type="text"
          placeholder={lang === 'da' ? '🔍 Søg råvare...' : '🔍 Search ingredient...'}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full md:w-64 p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500"
        />

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {['All', 'Protein & Fish', 'Dairy & Eggs', 'Produce & Herbs', 'Bakery & Dry', 'Prep & Sauces'].map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </div>

      <section className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-sm sm:text-base font-bold text-white">
            {lang === 'da' ? 'Registrerede Råvarer' : 'Kitchen Ingredients'} ({visibleItems.length})
          </h2>
        </div>

        {loading ? (
          <p className="p-6 text-slate-400 text-sm">Loading items...</p>
        ) : visibleItems.length === 0 ? (
          <p className="p-6 text-slate-500 text-sm">
            No ingredients added for {activeRestaurant.name} yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-800">
            {visibleItems.map((item) => {
              const isEditing = editingId === item.id

              return (
                <div
                  key={item.id}
                  className="p-4 hover:bg-slate-800/30 transition flex flex-col md:grid md:grid-cols-12 md:items-center gap-3"
                >
                  <div className="flex items-center justify-between md:contents">
                    <div className="md:col-span-4 font-bold text-white text-sm truncate pr-2">
                      {item.name}
                    </div>
                    <div className="md:col-span-2 shrink-0">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-300">
                        {item.category}
                      </span>
                    </div>
                  </div>

                                   {isEditing ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 md:border-0 md:pt-0 md:contents">
                      <div className="md:col-span-2 flex items-center gap-1.5">
                        <input
                          type="number"
                          step="0.01"
                          value={editCost}
                          onChange={(e) => setEditCost(e.target.value)}
                          className="w-24 p-2 rounded-lg bg-slate-800 border border-amber-400 text-xs text-white font-bold"
                        />
                        <span className="text-xs text-slate-400">DKK/{item.unit}</span>
                      </div>

                      <div className="md:col-span-2 flex items-center gap-1.5">
                        <span className="text-xs text-slate-400">Par:</span>
                        <input
                          type="number"
                          step="0.5"
                          value={editPar}
                          onChange={(e) => setEditPar(e.target.value)}
                          className="w-20 p-2 rounded-lg bg-slate-800 border border-amber-400 text-xs text-white font-bold"
                        />
                      </div>

                      <div className="md:col-span-2 flex justify-end gap-1.5 ml-auto md:ml-0 no-print">
                        <button
                          type="button"
                          onClick={() => handleSaveInlineEdit(item.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-extrabold"
                        >
                          ✓ Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-400 text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80 md:border-0 md:pt-0 md:contents">
                      <div className="md:col-span-2 font-extrabold text-emerald-400 text-xs sm:text-sm">
                        {Number(item.cost_per_unit).toFixed(2)} DKK{' '}
                        <span className="text-slate-400 font-normal">/ {item.unit}</span>
                      </div>

                      <div className="md:col-span-2 text-slate-300 text-xs">
                        Par: <strong>{item.default_par_level}</strong> {item.unit}
                      </div>

                      <div className="md:col-span-2 flex justify-end gap-1.5 no-print">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id)
                            setEditCost(String(item.cost_per_unit))
                            setEditPar(String(item.default_par_level))
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500/20 text-amber-300 text-xs font-bold"
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}

