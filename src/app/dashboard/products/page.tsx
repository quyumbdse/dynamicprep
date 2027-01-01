'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useLanguage } from '@/lib/context/LanguageContext'
import { usePageNavAction } from '@/lib/context/NavActionContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import {
  DishMarginLogo,
  DishMarginCard,
  DishAddForm,
  type MenuProduct,
  type PrepOption,
} from '@/components/products'
import {
  fetchDishMarginPageData,
  deleteMenuProductById,
  computeLinkedWasteDkk,
  type DishWasteEntry,
} from '@/lib/services/dishMarginService'
import { PageHeader } from '@/components/ui/PageHeader'
import { UI } from '@/lib/core/uiClasses'

export default function BossProductMatrixPage() {
  const { lang } = useLanguage()
  const { activeRestaurant, loading: restaurantLoading } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [products, setProducts] = useState<MenuProduct[]>([])
  const [wasteLogs, setWasteLogs] = useState<DishWasteEntry[]>([])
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

  const loadData = useCallback(async () => {
    if (restaurantLoading) return

    setLoading(true)
    const data = await fetchDishMarginPageData(RESTAURANT_ID)
    setProducts(data.products)
    setWasteLogs(data.wasteLogs)
    setPrepItems(data.prepItems)
    setLoading(false)
  }, [RESTAURANT_ID, restaurantLoading])

  useEffect(() => {
    loadData()
  }, [loadData])

  async function handleDelete(id: string) {
    const err = await deleteMenuProductById(id)
    if (!err) {
      setProducts((prev) => prev.filter((p) => p.id !== id))
    }
  }

  const avgWeeklySold = useMemo(() => {
    if (products.length === 0) return 50
    const total = products.reduce((sum, p) => sum + Number(p.weekly_sold_qty || 0), 0)
    return Math.round(total / products.length)
  }, [products])

  return (
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:px-6 md:px-8 space-y-6 sm:space-y-8 pb-8">
      <PageHeader
        logo={<DishMarginLogo lang={lang} />}
        actions={
          <button
            type="button"
            onClick={() => window.print()}
            className={`${UI.btnGhost} no-print`}
          >
            🖨️ {lang === 'da' ? 'Print' : 'Print'}
          </button>
        }
      />

      <DishAddForm prepItems={prepItems} includeMoms={includeMoms} onSaved={loadData} />

      {loading || restaurantLoading ? (
        <p className="text-sm text-slate-400">
          {lang === 'da' ? 'Beregner ret-marginer...' : 'Calculating dish margins...'}
        </p>
      ) : products.length === 0 ? (
        <div className={`${UI.cardRound} p-8 text-center text-xs sm:text-sm text-slate-400`}>
          {lang === 'da'
            ? `Ingen retter tilføjet for ${activeRestaurant.name} endnu.`
            : `No menu dishes added for ${activeRestaurant.name} yet.`}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {products.map((prod) => (
            <DishMarginCard
              key={prod.id}
              product={prod}
              wasteLossDkk={computeLinkedWasteDkk(wasteLogs, prod.linked_item_name)}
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
