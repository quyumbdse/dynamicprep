'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { WasteLogLogo } from '@/components/WasteLogLogo'
import { WasteLogItemRow, type WasteLogEntry } from '@/components/WasteLogItemRow'

type PrepItem = {
  id: string
  name: string
  category: string
  unit: string
  cost_per_unit: number
}

export default function KitchenWastePage() {
  const supabase = createClient()
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [activeTab, setActiveTab] = useState<'log' | 'history'>('log')
  const [items, setItems] = useState<PrepItem[]>([])
  const [recentLogs, setRecentLogs] = useState<WasteLogEntry[]>([])
  const [selectedItemId, setSelectedItemId] = useState<string>('')
  const [itemSearch, setItemSearch] = useState<string>('')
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

  const fetchItemsAndLogs = useCallback(async () => {
    setLoading(true)
    const [itemsRes, logsRes] = await Promise.all([
      supabase
        .from('prep_items')
        .select('*')
        .eq('restaurant_id', RESTAURANT_ID)
        .order('name', { ascending: true }),
      supabase
        .from('waste_logs')
        .select('*, prep_items(name, unit, cost_per_unit)')
        .eq('restaurant_id', RESTAURANT_ID)
        .order('logged_at', { ascending: false })
        .limit(30),
    ])

    if (itemsRes.data && itemsRes.data.length > 0) {
      setItems(itemsRes.data)
      setSelectedItemId(itemsRes.data[0].id)
    } else {
      setItems([])
      setSelectedItemId('')
    }

    setRecentLogs((logsRes.data as WasteLogEntry[]) || [])
    setLoading(false)
  }, [supabase, RESTAURANT_ID])

  useEffect(() => {
    fetchItemsAndLogs()
  }, [fetchItemsAndLogs])

  const filteredItems = useMemo(() => {
    const q = itemSearch.toLowerCase().trim()
    if (!q) return items
    return items.filter(
      (i) => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
    )
  }, [items, itemSearch])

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
        ? `✅ Registreret (${activeRestaurant.name}): ${quantity} ${activeUnit} ${loggedLabel} (-${estimatedLossDKK} DKK)`
        : `✅ Logged (${activeRestaurant.name}): ${quantity} ${activeUnit} ${loggedLabel} (-${estimatedLossDKK} DKK)`
    )

    setQuantity(0)
    if (isCustomMode) setCustomItemName('')
    setSubmitting(false)
    fetchItemsAndLogs()
  }

  return (
    <main className="max-w-5xl mx-auto px-3.5 pt-5 sm:pt-6 sm:px-6 md:px-8 space-y-5 sm:space-y-6">
      {/* Header + Separate View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <WasteLogLogo lang={lang} />

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-slate-900 p-1 rounded-2xl border border-slate-800 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('log')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                activeTab === 'log'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              ⚖️ {lang === 'da' ? 'Registrer Vare' : 'Log Waste Item'}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition inline-flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>📋 {lang === 'da' ? 'Madspildslogs' : 'Waste Logs'}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  activeTab === 'history'
                    ? 'bg-slate-950/20 text-slate-950'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {recentLogs.length}
              </span>
            </button>
          </div>

          <span className="hidden sm:inline-block px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
            📍 {activeRestaurant.name}
          </span>
        </div>
      </div>

      {/* TAB 1: Waste Item Logger */}
      {activeTab === 'log' && (
        <form
          onSubmit={handleLogWaste}
          className="bg-slate-900 rounded-3xl border border-slate-800 p-4 sm:p-6 md:p-8 space-y-6 shadow-2xl"
        >
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                1. {lang === 'da' ? 'Vælg Vare' : 'Select Wasted Item'}
              </span>

              <button
                type="button"
                onClick={() => {
                  setIsCustomMode((prev) => !prev)
                  setQuantity(0)
                }}
                className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-amber-300 transition text-center"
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
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 sm:p-4 rounded-2xl bg-slate-950/70 border border-amber-500/30">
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
              <div className="space-y-2.5">
                {items.length > 6 && (
                  <input
                    type="text"
                    placeholder={lang === 'da' ? '🔍 Søg råvare...' : '🔍 Quick search item...'}
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                                        className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-2.5 max-h-[280px] overflow-y-auto pr-0.5">
                  {filteredItems.map((item) => {
                    const active = item.id === selectedItemId
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedItemId(item.id)
                          setQuantity(0)
                        }}
                        className={`p-3 sm:p-3.5 rounded-2xl border text-left transition min-w-0 ${
                          active
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/15'
                            : 'bg-slate-800/70 text-slate-200 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <p className="font-extrabold text-xs sm:text-sm truncate">{item.name}</p>
                        <p
                          className={`text-[10px] sm:text-[11px] mt-0.5 truncate ${
                            active ? 'text-slate-900 font-bold' : 'text-slate-400'
                          }`}
                        >
                          {item.cost_per_unit} DKK / {item.unit}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-800">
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

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                {quickButtons.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setQuantity((prev) => Number((prev + amt).toFixed(2)))}
                    className="px-4 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-extrabold text-sm sm:text-base transition active:scale-95 text-center"
                  >
                    +{amt} {activeUnit}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between lg:justify-end gap-3 bg-slate-950 px-5 py-3.5 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400">Total:</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl sm:text-2xl font-extrabold text-white">
                    {quantity} {activeUnit}
                  </span>
                  {estimatedLossDKK > 0 && (
                    <span className="text-xs sm:text-sm font-extrabold text-rose-400">
                      (-{estimatedLossDKK} DKK)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-slate-800">
            <div className="md:col-span-8 space-y-2">
              <span className="block text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                3. {lang === 'da' ? 'Årsag' : 'Waste Reason'}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'over_prep', label: lang === 'da' ? 'Overproduktion' : 'Over-Prep' },
                  { id: 'expired', label: lang === 'da' ? 'Udløbet' : 'Expired' },
                  { id: 'dropped_mistake', label: lang === 'da' ? 'Fejl / Tabt' : 'Mistake / Drop' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setReason(r.id as 'over_prep' | 'expired' | 'dropped_mistake')}
                    className={`py-3 px-3 rounded-xl border text-xs font-extrabold transition text-center ${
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
            className="w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm sm:text-base transition shadow-xl shadow-emerald-500/20 disabled:opacity-40"
          >
            {submitting
              ? 'Logging...'
              : lang === 'da'
              ? `✓ Gem Madspild (${quantity} ${activeUnit} • -${estimatedLossDKK} DKK)`
              : `✓ Log Food Waste (${quantity} ${activeUnit} • -${estimatedLossDKK} DKK)`}
          </button>
        </form>
      )}

      {/* TAB 2: Separate Waste Logs History & Audit View */}
      {activeTab === 'history' && (
        <section className="bg-slate-900 rounded-3xl border border-slate-800 p-4 sm:p-6 space-y-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white">
                📋 {lang === 'da' ? 'Madspildslogs' : 'Waste Logs History'} ({recentLogs.length})
              </h2>
              <p className="text-[11px] text-slate-400">
                {lang === 'da'
                  ? 'Ejer, Admin & Køkkenchef kan redigere eller slette poster'
                  : 'Owner, Admin & Head Chef can edit or delete entries'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('log')}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
            >
              + {lang === 'da' ? 'Ny Registrering' : 'Log New Item'}
            </button>
          </div>

          {recentLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              {lang === 'da' ? 'Ingen logs registreret endnu.' : 'No waste logs recorded yet.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentLogs.map((entry) => (
                <WasteLogItemRow
                  key={entry.id}
                  entry={entry}
                  onUpdated={(updated) =>
                    setRecentLogs((prev) =>
                      prev.map((item) => (item.id === updated.id ? updated : item))
                    )
                  }
                  onDeleted={(deletedId) =>
                    setRecentLogs((prev) => prev.filter((item) => item.id !== deletedId))
                  }
                />
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  )
}


