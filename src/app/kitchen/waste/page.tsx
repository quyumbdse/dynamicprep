'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { WasteLogLogo } from '@/components/WasteLogLogo'
import { RecipeCardLogo } from '@/components/RecipeCardLogo'
import { ExpiryRadarLogo } from '@/components/ExpiryRadarLogo'
import { DashboardLogo } from '@/components/DashboardLogo'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'

type PrepItem = {
  id: string
  name: string
  category: string
  unit: string
  cost_per_unit: number
}

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export default function KitchenWastePage() {
  const supabase = createClient()
  const { lang } = useLanguage()

  const [items, setItems] = useState<PrepItem[]>([])
  const [selectedItemId, setSelectedItemId] = useState<string>('')
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false)
  const [customItemName, setCustomItemName] = useState<string>('')
  const [customUnit, setCustomUnit] = useState<string>('kg')
  const [customCostPerUnit, setCustomCostPerUnit] = useState<string>('65')

  const [quantity, setQuantity] = useState<number>(0)
  const [reason, setReason] = useState<'over_prep' | 'expired' | 'dropped_mistake'>('over_prep')
  const [chefName, setChefName] = useState<string>('Head Chef')
  const [loading, setLoading] = useState<boolean>(true)
  const [submitting, setSubmitting] = useState<boolean>(false)
  const [successMsg, setSuccessMsg] = useState<string>('')

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('prep_items')
      .select('*')
      .eq('restaurant_id', RESTAURANT_ID)
      .order('name', { ascending: true })

    if (data && data.length > 0) {
      setItems(data)
      if (!selectedItemId) setSelectedItemId(data[0].id)
    }
    setLoading(false)
  }, [supabase, selectedItemId])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  const selectedItem = items.find((i) => i.id === selectedItemId)
  const activeUnit = isCustomMode ? customUnit : selectedItem?.unit || 'kg'
  const activeCost = isCustomMode
    ? parseFloat(customCostPerUnit) || 0
    : Number(selectedItem?.cost_per_unit || 0)

  const estimatedLossDKK = Number((quantity * activeCost).toFixed(0))

  const quickButtons = activeUnit === 'pcs' ? [1, 2, 5, 10] : [0.25, 0.5, 1.0, 2.5]

  async function handleLogWaste(e: React.FormEvent) {
    e.preventDefault()
    if (quantity <= 0) return
    if (isCustomMode && !customItemName.trim()) return

    setSubmitting(true)
    setSuccessMsg('')

    await supabase.from('waste_logs').insert({
      restaurant_id: RESTAURANT_ID,
      item_id: isCustomMode ? null : selectedItemId,
      custom_item_name: isCustomMode ? `${customItemName.trim()} (${customUnit})` : null,
      quantity,
      total_cost: Number((quantity * activeCost).toFixed(2)),
      reason,
      logged_by: chefName,
    })

    const loggedLabel = isCustomMode ? customItemName.trim() : selectedItem?.name || 'Item'
    setSuccessMsg(
      lang === 'da'
        ? `✅ Registreret ${quantity} ${activeUnit} ${loggedLabel} (-${estimatedLossDKK} DKK)`
        : `✅ Logged ${quantity} ${activeUnit} ${loggedLabel} (-${estimatedLossDKK} DKK)`
    )
    setQuantity(0)
    if (isCustomMode) setCustomItemName('')
    setSubmitting(false)
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Top Header with Unified Modular Logos */}
        <header className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div className="flex flex-wrap items-center gap-5">
            <AppLogo size="sm" />
            <div className="hidden sm:block h-8 w-px bg-slate-800" />
            <WasteLogLogo lang={lang} />
          </div>

          <nav className="flex flex-wrap items-center gap-2 no-print">
            <LanguageToggle />

            <Link
              href="/kitchen/recipes"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 font-bold text-xs transition"
            >
              <RecipeCardLogo lang={lang} compact />
            </Link>

            <Link
              href="/kitchen/expiry"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-rose-300 font-bold text-xs transition"
            >
              <ExpiryRadarLogo lang={lang} compact />
            </Link>

            <Link
              href="/dashboard"
              className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-extrabold text-xs transition"
            >
              <DashboardLogo lang={lang} compact />
            </Link>
          </nav>
        </header>

        {/* Main 5-Second Tap Waste Logger Card */}
        <form
          onSubmit={handleLogWaste}
          className="bg-slate-900 rounded-3xl border border-slate-800 p-6 md:p-8 space-y-6 shadow-2xl"
        >
          {/* Step 1: Select Item or Unlisted Item */}
          <div className="space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                1. {lang === 'da' ? 'Vælg Vare' : 'Select Wasted Item'}
              </span>

              <button
                type="button"
                onClick={() => {
                  setIsCustomMode((prev) => !prev)
                  setQuantity(0)
                }}
                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-amber-300 transition"
              >
                {isCustomMode
                  ? lang === 'da'
                    ? '← Vælg fra fast liste'
                    : '← Back to Kitchen List'
                  : lang === 'da'
                  ? '+ Anden / Ikke-listet vare'
                  : '+ Unlisted / Custom Item'}
              </button>
            </div>

            {isCustomMode ? (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-2xl bg-slate-950/70 border border-amber-500/30">
                <input
                  type="text"
                  required
                  placeholder={lang === 'da' ? 'Varenavn (f.eks. Frisk Laks)' : 'Item name (e.g., Fresh Halibut)'}
                  value={customItemName}
                  onChange={(e) => setCustomItemName(e.target.value)}
                  className="sm:col-span-6 p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-bold"
                />
                <select
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value)}
                  className="sm:col-span-3 p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                >
                  <option value="kg">kg</option>
                  <option value="pcs">pcs</option>
                  <option value="liters">liters</option>
                </select>
                <div className="sm:col-span-3 flex items-center gap-1.5">
                  <input
                    type="number"
                    step="1"
                    value={customCostPerUnit}
                    onChange={(e) => setCustomCostPerUnit(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-bold"
                  />
                  <span className="text-xs text-slate-400 shrink-0">DKK</span>
                </div>
              </div>
            ) : loading ? (
              <p className="text-sm text-slate-400">Loading kitchen items...</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {items.map((item) => {
                  const active = item.id === selectedItemId
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedItemId(item.id)
                        setQuantity(0)
                      }}
                      className={`p-3.5 rounded-2xl border text-left transition ${
                        active
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/15'
                          : 'bg-slate-800/70 text-slate-200 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <p className="font-extrabold text-sm truncate">{item.name}</p>
                      <p className={`text-[11px] mt-0.5 ${active ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                        {item.cost_per_unit} DKK / {item.unit}
                      </p>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Step 2: Tap Quantity */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                2. {lang === 'da' ? `Mængde (${activeUnit})` : `Tap Quantity (${activeUnit})`}
              </span>
                            {quantity > 0 && (
                <button
                  type="button"
                  onClick={() => setQuantity(0)}
                  className="text-xs text-rose-400 font-bold hover:underline"
                >
                  Reset (0)
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {quickButtons.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setQuantity((prev) => Number((prev + amt).toFixed(2)))}
                  className="px-5 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-extrabold text-base transition active:scale-95"
                >
                  +{amt} {activeUnit}
                </button>
              ))}

              <div className="ml-auto flex items-baseline gap-2 bg-slate-950 px-5 py-3 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400">Total:</span>
                <span className="text-2xl font-extrabold text-white">
                  {quantity} {activeUnit}
                </span>
                {estimatedLossDKK > 0 && (
                  <span className="text-sm font-extrabold text-rose-400">
                    (-{estimatedLossDKK} DKK)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Step 3: Reason & Chef */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-slate-800">
            <div className="md:col-span-8 space-y-2">
              <span className="block text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                3. {lang === 'da' ? 'Årsag' : 'Waste Reason'}
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'over_prep', label: lang === 'da' ? 'Overproduktion' : 'Over-Prep' },
                  { id: 'expired', label: lang === 'da' ? 'Udløbet' : 'Expired' },
                  { id: 'dropped_mistake', label: lang === 'da' ? 'Fejl / Tabt' : 'Mistake / Drop' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setReason(r.id as 'over_prep' | 'expired' | 'dropped_mistake')}
                    className={`py-3 px-3 rounded-xl border text-xs font-extrabold transition ${
                      reason === r.id
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-4 space-y-2">
              <span className="block text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                {lang === 'da' ? 'Kok' : 'Logged By'}
              </span>
              <select
                value={chefName}
                onChange={(e) => setChefName(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold"
              >
                <option value="Head Chef">Head Chef</option>
                <option value="Chef 1">Chef 1</option>
                <option value="Chef 2">Chef 2</option>
                <option value="Prep Team">Prep Team</option>
              </select>
            </div>
          </div>

          {successMsg && (
            <p className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-sm font-bold text-center">
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || quantity <= 0}
            className="w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base transition shadow-xl shadow-emerald-500/20 disabled:opacity-40"
          >
            {submitting
              ? 'Logging...'
              : lang === 'da'
              ? `✓ Gem Madspild (${quantity} ${activeUnit} • -${estimatedLossDKK} DKK)`
              : `✓ Log Food Waste (${quantity} ${activeUnit} • -${estimatedLossDKK} DKK)`}
          </button>
        </form>
      </div>
    </main>
  )
}


