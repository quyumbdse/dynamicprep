'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { LanguageToggle } from '@/components/LanguageToggle'
import { DishMarginCard, type MenuProduct } from '@/components/DishMarginCard'
type WasteEntry = {
  total_cost: number
  custom_item_name: string | null
  prep_items: { name: string } | null
}

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export default function BossProductMatrixPage() {
  const supabase = createClient()
  const [products, setProducts] = useState<MenuProduct[]>([])
  const [wasteLogs, setWasteLogs] = useState<WasteEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [includeMoms, setIncludeMoms] = useState(true) // Default true for Danish accounting
  const [prepItems, setPrepItems] = useState<{ id: string; name: string }[]>([])


  const [dishName, setDishName] = useState('')
  const [sellPrice, setSellPrice] = useState('')
  const [ingCost, setIngCost] = useState('')
  const [weeklySold, setWeeklySold] = useState('50')
  const [linkedItem, setLinkedItem] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    const [prodRes, wasteRes, itemsRes] = await Promise.all([
      supabase
        .from('menu_products')
        .select('*')
        .eq('restaurant_id', RESTAURANT_ID)
        .order('selling_price_dkk', { ascending: false }),
      supabase
        .from('waste_logs')
        .select('total_cost, custom_item_name, prep_items(name)')
        .eq('restaurant_id', RESTAURANT_ID),
      supabase
        .from('prep_items')
        .select('id, name')
        .eq('restaurant_id', RESTAURANT_ID)
        .order('name', { ascending: true }),
    ])

    if (prodRes.data) setProducts(prodRes.data)
    if (wasteRes.data) setWasteLogs(wasteRes.data as unknown as WasteEntry[])
    if (itemsRes.data) setPrepItems(itemsRes.data)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault()
    if (!dishName || !sellPrice || !ingCost) return
    setSaving(true)

    await supabase.from('menu_products').insert({
      restaurant_id: RESTAURANT_ID,
      dish_name: dishName.trim(),
      selling_price_dkk: parseFloat(sellPrice),
      ingredient_cost_dkk: parseFloat(ingCost),
      weekly_sold_qty: parseInt(weeklySold) || 0,
      linked_item_name: linkedItem.trim(),
    })

    setDishName('')
    setSellPrice('')
    setIngCost('')
    setLinkedItem('')
    setSaving(false)
    fetchData()
  }

  async function handleDelete(id: string) {
    await supabase.from('menu_products').delete().eq('id', id)
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }

  function getLinkedWasteDkk(linkedName: string) {
    if (!linkedName) return 0
    const lower = linkedName.toLowerCase()
    return wasteLogs
      .filter((w) => {
        const item = (w.prep_items?.name || w.custom_item_name || '').toLowerCase()
        return item.includes(lower)
      })
      .reduce((sum, w) => sum + Number(w.total_cost || 0), 0)
  }

  const avgWeeklySold = useMemo(() => {
    if (products.length === 0) return 50
    const total = products.reduce((sum, p) => sum + Number(p.weekly_sold_qty || 0), 0)
    return Math.round(total / products.length)
  }, [products])

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <AppLogo size="sm" />
            <p className="text-slate-400 text-xs mt-1.5">
              Executive Menu Engineering • Danish Moms (25% VAT) &amp; True Net Margin
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <LanguageToggle />
            <button
              type="button"
              onClick={() => setIncludeMoms(!includeMoms)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold transition ${includeMoms
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
            >
              🇩🇰 {includeMoms ? 'Ex. 25% Moms (Net)' : 'Incl. Moms (Gross)'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition"
            >
              🖨️ Print
            </button>
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition"
            >
              ← Dashboard
            </Link>
          </div>
        </div>

                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 no-print">
          <h2 className="text-base font-bold text-emerald-400 mb-4">
            + Add Menu Dish to Profitability Tracker
          </h2>
          <form onSubmit={handleAddProduct} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
            <div className="lg:col-span-2">
              <span className="block text-xs text-slate-400 mb-1">Menu Dish Name *</span>
              <input
                type="text"
                required
                placeholder="e.g., Pan-Seared Salmon"
                value={dishName}
                onChange={(e) => setDishName(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <span className="block text-xs text-slate-400 mb-1">Menu Price (DKK) *</span>
              <input
                type="number"
                step="0.01"
                required
                placeholder="225"
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <span className="block text-xs text-slate-400 mb-1">Plate Cost (DKK) *</span>
              <input
                type="number"
                step="0.01"
                required
                placeholder="68"
                value={ingCost}
                onChange={(e) => setIngCost(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <span className="block text-xs text-slate-400 mb-1">Link Waste Ingredient</span>
              <select
                value={linkedItem}
                onChange={(e) => setLinkedItem(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              >
                <option value="">-- None --</option>
                {prepItems.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-end gap-1.5">
              <div>
                <span className="block text-[11px] text-slate-400 mb-1">Sold / Week</span>
                <input
                  type="number"
                  placeholder="50"
                  value={weeklySold}
                  onChange={(e) => setWeeklySold(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
              >
                {saving ? 'Saving...' : '+ Add Dish'}
              </button>
            </div>
          </form>
        </div>


        {loading ? (
          <p className="text-slate-400">Calculating dish margins...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {products.map((prod) => (
              <DishMarginCard
                key={prod.id}
                product={prod}
                wasteLossDkk={getLinkedWasteDkk(prod.linked_item_name)}
                includeMoms={includeMoms}
                avgWeeklySold={avgWeeklySold}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
