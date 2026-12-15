'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'

type PrepItem = {
  id: string
  name: string
  category: string
  unit: string
  cost_per_unit: number
  default_par_level: number
}

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export default function ManageItemsPage() {
  const supabase = createClient()
  const [items, setItems] = useState<PrepItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)

  // নতুন আইটেম ফর্মের স্টেট
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Meat')
  const [unit, setUnit] = useState('kg')
  const [costPerUnit, setCostPerUnit] = useState('')
  const [parLevel, setParLevel] = useState('')
  const [message, setMessage] = useState('')

  // ডাটাবেস থেকে বর্তমান আইটেমগুলো লোড করা
  async function fetchItems() {
    setLoading(true)
    const { data, error } = await supabase
      .from('prep_items')
      .select('*')
      .eq('restaurant_id', RESTAURANT_ID)
      .order('name', { ascending: true })

    if (data) setItems(data)
    if (error) console.error('Error fetching items:', error)
    setLoading(false)
  }

  useEffect(() => {
    fetchItems()
  }, [])

  // নতুন আইটেম সেভ করা
  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault()
    if (!name || !costPerUnit) return

    setSaving(true)
    setMessage('')

    const { error } = await supabase.from('prep_items').insert({
      restaurant_id: RESTAURANT_ID,
      name: name.trim(),
      category,
      unit,
      cost_per_unit: parseFloat(costPerUnit),
      default_par_level: parLevel ? parseFloat(parLevel) : 0,
    })

    setSaving(false)

    if (error) {
      setMessage('❌ Error: ' + error.message)
    } else {
      setMessage(`✅ "${name}" added successfully!`)
      setName('')
      setCostPerUnit('')
      setParLevel('')
      fetchItems() // তালিকা রিফ্রেশ করা
    }
  }

  // আইটেম ডিলিট করা
  async function handleDeleteItem(id: string, itemName: string) {
    const confirmDelete = window.confirm(`Are you sure you want to delete "${itemName}"?`)
    if (!confirmDelete) return

    const { error } = await supabase.from('prep_items').delete().eq('id', id)
    if (!error) {
      fetchItems()
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* হেডার ও নেভিগেশন */}
        <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              Manage Kitchen Items & Costs
            </h1>
            <p className="text-slate-400 text-sm">
              Add prep items and ingredient costs (DKK) for accurate waste tracking
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/dashboard"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm transition"
            >
              ← Dashboard
            </Link>
            <Link
              href="/kitchen/waste"
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition"
            >
              Kitchen Log
            </Link>
          </div>
        </div>

        {/* ১. নতুন আইটেম যোগ করার ফর্ম */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <h2 className="text-lg font-bold text-emerald-400 mb-4">+ Add New Prep Item</h2>
          
          {message && (
            <div className="mb-4 p-3 rounded-xl bg-slate-800 border border-emerald-500/40 text-sm">
              {message}
            </div>
          )}

          <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs text-slate-400 mb-1">Item Name *</label>
              <input
                type="text"
                required
                placeholder="e.g., Ribeye Steak, Bearnaise Sauce"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Meat">Meat</option>
                <option value="Seafood">Seafood</option>
                <option value="Veg">Vegetables</option>
                <option value="Dairy">Dairy / Sauce</option>
                <option value="Bakery">Bakery</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="kg">kg (Kilogram)</option>
                <option value="g">g (Gram)</option>
                <option value="pcs">pcs (Pieces)</option>
                <option value="liters">liters</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Cost / Unit (DKK) *</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="e.g., 120"
                value={costPerUnit}
                onChange={(e) => setCostPerUnit(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs text-slate-400 mb-1">
                Normal Daily Prep (Par Level)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g., 10 (Optional)"
                value={parLevel}
                onChange={(e) => setParLevel(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="md:col-span-3 flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition disabled:opacity-50"
              >
                {saving ? 'Adding...' : 'Save Item to Kitchen List'}
              </button>
            </div>
          </form>
        </div>

        {/* ২. বর্তমান আইটেমগুলোর তালিকা */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
          <div className="p-6 border-b border-slate-800">
            <h2 className="text-lg font-bold">Current Kitchen Items ({items.length})</h2>
          </div>

          {loading ? (
            <p className="p-6 text-slate-400">Loading items...</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-slate-400">No items added yet. Add your first item above!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-800/50 text-slate-400 text-xs uppercase">
                    <th className="p-4">Item Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Cost (DKK)</th>
                    <th className="p-4">Normal Prep</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-sm">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/30">
                      <td className="p-4 font-bold text-white">{item.name}</td>
                      <td className="p-4 text-slate-400">{item.category}</td>
                      <td className="p-4 font-semibold text-emerald-400">
                        {item.cost_per_unit} DKK / {item.unit}
                      </td>
                      <td className="p-4 text-slate-300">
                        {item.default_par_level > 0 ? `${item.default_par_level} ${item.unit}` : '-'}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDeleteItem(item.id, item.name)}
                          className="text-xs px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
