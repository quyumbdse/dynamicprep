'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { ItemsLogo } from '@/components/ItemsLogo'
import { DashboardLogo } from '@/components/DashboardLogo'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'

type PrepItem = {
  id: string
  name: string
  category: string
  unit: string
  cost_per_unit: number
  default_par_level: number
}

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export default function ItemsAndPricesPage() {
  const supabase = createClient()
  const { lang } = useLanguage()

  const [items, setItems] = useState<PrepItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')

  // Add new item states
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Protein & Fish')
  const [unit, setUnit] = useState('kg')
  const [costPerUnit, setCostPerUnit] = useState('')
  const [parLevel, setParLevel] = useState('5')
  const [saving, setSaving] = useState(false)

  // Inline edit state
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

    if (data) setItems(data)
    setLoading(false)
  }, [supabase])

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
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Header with Unified Modular Logos */}
        <header className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div className="flex flex-wrap items-center gap-5">
            <AppLogo size="sm" />
            <div className="hidden sm:block h-8 w-px bg-slate-800" />
            <ItemsLogo lang={lang} />
          </div>

          <nav className="flex flex-wrap items-center gap-2.5 no-print">
            <LanguageToggle />
            <Link
              href="/dashboard"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white transition"
            >
              <DashboardLogo lang={lang} compact />
            </Link>
          </nav>
        </header>

        {/* Add New Kitchen Ingredient Form */}
        <section className="bg-slate-900 p-6 rounded-2xl border border-slate-800 no-print">
          <h2 className="text-base font-bold text-emerald-400 mb-4">
            + {lang === 'da' ? 'Tilføj Råvare & Indkøbspris (DKK)' : 'Add Ingredient & DKK Unit Price'}
          </h2>

          <form onSubmit={handleAddItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
            <div className="lg:col-span-2">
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
              <div className="flex-1">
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
              <div className="w-20">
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

            <div className="flex items-end">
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

        {/* Search & Category Filter */}
        <div className="flex flex-wrap justify-between items-center gap-3 bg-slate-900/70 p-4 rounded-2xl border border-slate-800 no-print">
          <input
            type="text"
            placeholder={lang === 'da' ? '🔍 Søg råvare...' : '🔍 Search ingredient...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 min-w-[200px] p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500"
          />

          <div className="flex flex-wrap gap-1.5">
            {['All', 'Protein & Fish', 'Dairy & Eggs', 'Produce & Herbs', 'Bakery & Dry', 'Prep & Sauces'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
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

        {/* Ingredients & DKK Price Table */}
        <section className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex justify-between items-center">
            <h2 className="text-base font-bold text-white">
              {lang === 'da' ? 'Registrerede Råvarer' : 'Kitchen Ingredients'} ({visibleItems.length})
            </h2>
          </div>

                    {loading ? (
            <p className="p-6 text-slate-400">Loading items...</p>
          ) : visibleItems.length === 0 ? (
            <p className="p-6 text-slate-500 text-sm">No ingredients match your filter.</p>
          ) : (
            <div className="divide-y divide-slate-800">
              {visibleItems.map((item) => {
                const isEditing = editingId === item.id
                return (
                  <div
                    key={item.id}
                    className="grid grid-cols-2 md:grid-cols-12 items-center gap-3 p-4 text-sm hover:bg-slate-800/30"
                  >
                    <div className="md:col-span-4 font-bold text-white">{item.name}</div>

                    <div className="md:col-span-2">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300">
                        {item.category}
                      </span>
                    </div>

                    {isEditing ? (
                      <>
                        <div className="md:col-span-2 flex items-center gap-1">
                          <input
                            type="number"
                            step="0.01"
                            value={editCost}
                            onChange={(e) => setEditCost(e.target.value)}
                            className="w-20 p-1.5 rounded-lg bg-slate-800 border border-amber-400 text-xs text-white font-bold"
                          />
                          <span className="text-xs text-slate-400">DKK/{item.unit}</span>
                        </div>

                        <div className="md:col-span-2 flex items-center gap-1">
                          <span className="text-xs text-slate-400">Par:</span>
                          <input
                            type="number"
                            step="0.5"
                            value={editPar}
                            onChange={(e) => setEditPar(e.target.value)}
                            className="w-16 p-1.5 rounded-lg bg-slate-800 border border-amber-400 text-xs text-white font-bold"
                          />
                        </div>

                        <div className="md:col-span-2 flex justify-end gap-1.5 no-print">
                          <button
                            type="button"
                            onClick={() => handleSaveInlineEdit(item.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-xs font-extrabold"
                          >
                            ✓
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-2 py-1 rounded-lg bg-slate-800 text-slate-400 text-xs"
                          >
                            ✕
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="md:col-span-2 font-extrabold text-emerald-400">
                          {Number(item.cost_per_unit).toFixed(2)} DKK / {item.unit}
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
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500/20 text-amber-300 text-xs font-bold"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item.id)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 text-xs"
                          >
                            ✕
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

