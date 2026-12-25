'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import { DishMarginLogo } from '@/components/DishMarginLogo'
import { useLanguage } from '@/lib/LanguageContext'
import { usePageNavAction } from '@/lib/NavActionContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { DishMarginCard, type MenuProduct } from '@/components/DishMarginCard'
import { DishAddForm, type PrepOption } from '@/components/DishAddForm'

type WasteEntry = {
  total_cost: number
  custom_item_name: string | null
  prep_items: { name: string } | null
}

export default function BossProductMatrixPage() {
  const supabase = createClient()
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [products, setProducts] = useState<MenuProduct[]>([])
  const [wasteLogs, setWasteLogs] = useState<WasteEntry[]>([])
  const [prepItems, setPrepItems] = useState<PrepOption[]>([])
  const [loading, setLoading] = useState(true)
  const [includeMoms, setIncludeMoms] = useState(true)

  usePageNavAction(
    <button
      type="button"
      onClick={() => setIncludeMoms((prev) => !prev)}
      className={`px-2.5 py-1.5 rounded-xl border text-xs font-extrabold transition whitespace-nowrap ${
        includeMoms
          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
          : 'bg-slate-900 border-slate-700 text-slate-400'
      }`}
    >
      🇩🇰 {includeMoms ? 'Ex. 25% Moms' : 'Incl. Moms'}
    </button>,
    [includeMoms]
  )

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

    setProducts(prodRes.data || [])
    setWasteLogs((wasteRes.data as unknown as WasteEntry[]) || [])
    setPrepItems(itemsRes.data || [])
    setLoading(false)
  }, [supabase, RESTAURANT_ID])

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
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:px-6 md:px-8 space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <DishMarginLogo lang={lang} />
          <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
            📍 {activeRestaurant.name}
          </span>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition no-print"
        >
          🖨️ Print
        </button>
      </div>

      <DishAddForm prepItems={prepItems} includeMoms={includeMoms} onSaved={fetchData} />

      {loading ? (
        <p className="text-slate-400">Calculating dish margins...</p>
      ) : products.length === 0 ? (
        <p className="text-slate-500 bg-slate-900 p-6 rounded-2xl border border-slate-800 text-sm">
          {lang === 'da'
            ? `Ingen retter tilføjet for ${activeRestaurant.name} endnu.`
            : `No menu dishes added for ${activeRestaurant.name} yet.`}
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
    </main>
  )
}
