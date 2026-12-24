'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { DishMarginLogo } from '@/components/DishMarginLogo'
import { DashboardLogo } from '@/components/DashboardLogo'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'
import { DishMarginCard, type MenuProduct } from '@/components/DishMarginCard'
import { DishAddForm, type PrepOption } from '@/components/DishAddForm' 

type WasteEntry = {
  total_cost: number
  custom_item_name: string | null
  prep_items: { name: string } | null
}

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export default function BossProductMatrixPage() {
  const supabase = createClient()
  const { lang } = useLanguage()

  const [products, setProducts] = useState<MenuProduct[]>([])
  const [wasteLogs, setWasteLogs] = useState<WasteEntry[]>([])
  const [prepItems, setPrepItems] = useState<PrepOption[]>([])
  const [loading, setLoading] = useState(true)
  const [includeMoms, setIncludeMoms] = useState(true)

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
        .select('id, name, unit, cost_per_unit')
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
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Header with Unified Modular Logos */}
        <header className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div className="flex flex-wrap items-center gap-5">
            <AppLogo size="sm" />
            <div className="hidden sm:block h-8 w-px bg-slate-800" />
            <DishMarginLogo lang={lang} />
          </div>

          <nav className="flex flex-wrap items-center gap-2.5 no-print">
            <LanguageToggle />

            <button
              type="button"
              onClick={() => setIncludeMoms((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold transition ${
                includeMoms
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
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white transition"
            >
              <DashboardLogo lang={lang} compact />
            </Link>
          </nav>
        </header>

        {/* Live Multi-Ingredient Dish Cost & Margin Simulator */}
        <DishAddForm
          prepItems={prepItems}
          includeMoms={includeMoms}
          onSaved={fetchData}
        />

        {/* Dish Margin Cards Grid */}
        {loading ? (
          <p className="text-slate-400">Calculating dish margins...</p>
        ) : products.length === 0 ? (
          <p className="text-slate-500 bg-slate-900 p-6 rounded-2xl border border-slate-800 text-sm">
            {lang === 'da'
              ? 'Ingen retter tilføjet endnu. Brug formularen ovenfor for at beregne dækningsbidrag.'
              : 'No menu dishes added yet. Use the simulator above to calculate your first dish margin.'}
          </p>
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
    </main>
  )
}
