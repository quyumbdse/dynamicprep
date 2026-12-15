'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'

type PrepItem = {
  id: string
  name: string
  unit: string
  cost_per_unit: number
}

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export default function KitchenWastePage() {
  const supabase = createClient()
  const { t, lang } = useLanguage()

  const [items, setItems] = useState<PrepItem[]>([])
  const [selectedItem, setSelectedItem] = useState<PrepItem | null>(null)
  const [quantity, setQuantity] = useState<number>(0.5)
  const [reason, setReason] = useState<'over_prep' | 'expired' | 'dropped_mistake'>('over_prep')
  const [chefName, setChefName] = useState<string>('Chef 1')
  const [loading, setLoading] = useState<boolean>(false)
  const [fetching, setFetching] = useState<boolean>(true)
  const [message, setMessage] = useState<string>('')

  useEffect(() => {
    async function fetchItems() {
      setFetching(true)
      const { data, error } = await supabase
        .from('prep_items')
        .select('id, name, unit, cost_per_unit')
        .eq('restaurant_id', RESTAURANT_ID)
        .order('name', { ascending: true })

      if (data) setItems(data)
      if (error) console.error('Error fetching items:', error)
      setFetching(false)
    }
    fetchItems()
  }, [supabase])

  async function handleSaveWaste() {
    if (!selectedItem || quantity <= 0) return
    setLoading(true)
    setMessage('')

    const totalCost = quantity * selectedItem.cost_per_unit

    const { error } = await supabase.from('waste_logs').insert({
      restaurant_id: RESTAURANT_ID,
      item_id: selectedItem.id,
      quantity: quantity,
      total_cost: totalCost,
      reason: reason,
      logged_by: chefName,
    })

    setLoading(false)

    if (error) {
      setMessage('❌ Error: ' + error.message)
    } else {
      const savedPrefix = lang === 'da' ? '✅ Gemt:' : '✅ Saved:'
      setMessage(`${savedPrefix} ${quantity} ${selectedItem.unit} ${selectedItem.name} (${totalCost.toFixed(0)} DKK)`)
      setSelectedItem(null)
      setQuantity(0.5)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Top Header: Logo + Chef Selection + Language Toggle + Dashboard */}
        <div className="flex flex-wrap justify-between items-center mb-8 gap-4 border-b border-slate-800 pb-6">
          <div>
            <AppLogo size="sm" />
            <p className="text-slate-400 text-xs mt-1.5">{t.kitchenWasteSub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['Chef 1', 'Chef 2', 'Head Chef'].map((chef) => (
              <button
                key={chef}
                type="button"
                onClick={() => setChefName(chef)}
                className={`px-3.5 py-2 rounded-xl font-semibold text-xs sm:text-sm transition ${
                  chefName === chef
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {chef}
              </button>
            ))}

            <LanguageToggle />

            <Link
              href="/dashboard"
              className="px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition"
            >
              📊 {t.dashboard}
            </Link>
          </div>
        </div>

        {/* Success or Error Banner */}
        {message && (
          <div className="mb-6 p-4 rounded-xl bg-slate-900 border border-emerald-500/50 text-base font-medium text-emerald-300">
            {message}
          </div>
        )}

        {/* 1. Item Selection Grid */}
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-semibold text-slate-300">{t.selectItem}</h2>
          <Link href="/dashboard/items" className="text-xs text-emerald-400 hover:underline">
            + {t.itemsAndPrices}
          </Link>
        </div>

        {fetching ? (
          <p className="text-slate-400 py-8">Loading...</p>
        ) : items.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3 mb-8">
            <p className="text-slate-400">
              {lang === 'da' ? 'Ingen varer fundet i køkkenlisten.' : 'No items found in the kitchen list.'}
            </p>
            <Link
              href="/dashboard/items"
              className="inline-block px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm"
            >
              + {t.itemsAndPrices}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedItem(item)
                  setQuantity(item.unit === 'pcs' ? 2 : 0.5)
                  setMessage('')
                }}
                className={`p-5 rounded-2xl text-left border-2 transition-all min-h-[115px] flex flex-col justify-between ${
                  selectedItem?.id === item.id
                    ? 'bg-emerald-600/20 border-emerald-400 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                }`}
              >
                <span className="font-bold text-lg leading-tight text-white">{item.name}</span>
                <span className="text-xs font-medium text-slate-400 mt-2">
                  {item.cost_per_unit} DKK / {item.unit}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* 2. Quantity & Reason */}
        {selectedItem && (
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-3 text-slate-300">
                {t.selectQty} ({selectedItem.unit})
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                {[0.25, 0.5, 1, 2, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setQuantity(val)}
                    className={`px-5 py-4 rounded-xl font-bold text-lg transition ${
                      quantity === val
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-white hover:bg-slate-700'
                    }`}
                  >
                    {val} {selectedItem.unit}
                  </button>
                ))}

                <div className="flex items-center gap-2 ml-2">
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={quantity}
                    onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
                    className="w-24 p-4 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold text-lg text-center focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-slate-400 font-semibold">{selectedItem.unit}</span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-3 text-slate-300">{t.selectReason}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'over_prep', label: t.overPrep },
                  { id: 'expired', label: t.expired },
                  { id: 'dropped_mistake', label: t.kitchenMistake },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setReason(r.id as 'over_prep' | 'expired' | 'dropped_mistake')}
                    className={`p-4 rounded-xl font-semibold text-center transition ${
                      reason === r.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveWaste}
              disabled={loading || quantity <= 0}
              className="w-full py-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xl transition disabled:opacity-50"
            >
              {loading
                ? '...'
                : `${t.saveWasteBtn} (${(quantity * selectedItem.cost_per_unit).toFixed(0)} DKK)`}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
