'use client'

import { useState, useMemo, useEffect } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { UNIT_ICONS } from '@/lib/iconRegistry'
import { DynamicSelect } from '@/components/DynamicSelect'
import {
  createWasteLogEntry,
  resolveWasteItemIcon,
  type WastePrepItem,
  type WasteReasonCode,
} from '@/lib/wasteLogService'

export function WasteItemLoggerForm({
  items,
  loading,
  onLogged,
}: {
  items: WastePrepItem[]
  loading: boolean
  onLogged: () => void
}) {
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()

  const [selectedItemId, setSelectedItemId] = useState<string>('')
  const [itemSearch, setItemSearch] = useState<string>('')
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false)
  const [customItemName, setCustomItemName] = useState<string>('')
  const [customUnit, setCustomUnit] = useState<string>('kg')
  const [customCostPerUnit, setCustomCostPerUnit] = useState<string>('65')

  const [quantity, setQuantity] = useState<number>(0)
  const [reason, setReason] = useState<WasteReasonCode>('over_prep')
  const [chefName, setChefName] = useState<string>('Head Chef')
  const [submitting, setSubmitting] = useState<boolean>(false)
  const [successMsg, setSuccessMsg] = useState<string>('')

  useEffect(() => {
    if (items.length > 0 && !items.some((i) => i.id === selectedItemId)) {
      setSelectedItemId(items[0].id)
    }
  }, [items, selectedItemId])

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (quantity <= 0) return
    if (isCustomMode && !customItemName.trim()) return

    setSubmitting(true)
    setSuccessMsg('')

    const err = await createWasteLogEntry({
      restaurantId: activeRestaurant.id,
      itemId: isCustomMode ? null : selectedItemId,
      customItemName: isCustomMode ? `${customItemName.trim()} (${customUnit})` : null,
      quantity,
      totalCost: Number((quantity * activeCost).toFixed(2)),
      reason,
      loggedBy: chefName,
    })

    setSubmitting(false)
    if (!err) {
      const loggedLabel = isCustomMode ? customItemName.trim() : selectedItem?.name || 'Item'
      const loggedIcon = resolveWasteItemIcon(loggedLabel)

      setSuccessMsg(
        lang === 'da'
          ? `✅ Registreret (${activeRestaurant.name}): ${loggedIcon} ${quantity} ${activeUnit} ${loggedLabel} (-${estimatedLossDKK} DKK)`
          : `✅ Logged (${activeRestaurant.name}): ${loggedIcon} ${quantity} ${activeUnit} ${loggedLabel} (-${estimatedLossDKK} DKK)`
      )

      setQuantity(0)
      if (isCustomMode) setCustomItemName('')
      onLogged()
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900 rounded-3xl border border-slate-800 p-4 sm:p-6 md:p-8 space-y-6 shadow-2xl"
    >
      {/* 1. Select Wasted Item */}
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
            <div className="sm:col-span-6 flex items-center rounded-xl bg-slate-800 border border-slate-700 focus-within:border-amber-400 transition">
              <span className="pl-3 text-base shrink-0 select-none">
                {resolveWasteItemIcon(customItemName)}
              </span>
              <input
                type="text"
                required
                placeholder={
                  lang === 'da'
                    ? 'Varenavn (f.eks. Frisk Laks)'
                    : 'Item name (e.g., Fresh Halibut)'
                }
                value={customItemName}
                onChange={(e) => setCustomItemName(e.target.value)}
                className="w-full p-3 bg-transparent text-white text-sm font-bold focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <DynamicSelect value={customUnit} onChange={(e) => setCustomUnit(e.target.value)}>
                <option value="kg" className="bg-slate-900 text-white">
                  {UNIT_ICONS.kg || '⚖️'} kg
                </option>
                <option value="pcs" className="bg-slate-900 text-white">
                  {UNIT_ICONS.pcs || '🔢'} pcs
                </option>
                <option value="liters" className="bg-slate-900 text-white">
                  {UNIT_ICONS.liters || '💧'} liters
                </option>
              </DynamicSelect>
            </div>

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
                const icon = resolveWasteItemIcon(item.name)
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
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-sm sm:text-base shrink-0 select-none">{icon}</span>
                      <p className="font-extrabold text-xs sm:text-sm truncate">{item.name}</p>
                    </div>
                    <p
                      className={`text-[10px] sm:text-[11px] mt-1 truncate ${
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

      {/* 2. Quantity */}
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

      {/* 3. Reason & Logged By */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-slate-800">
        <div className="md:col-span-8 space-y-2">
          <span className="block text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            3. {lang === 'da' ? 'Årsag' : 'Waste Reason'}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { id: 'over_prep', icon: '📊', label: lang === 'da' ? 'Overproduktion' : 'Over-Prep' },
              { id: 'expired', icon: '⏳', label: lang === 'da' ? 'Udløbet' : 'Expired' },
              { id: 'dropped_mistake', icon: '💥', label: lang === 'da' ? 'Fejl / Tabt' : 'Mistake / Drop' },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setReason(r.id as WasteReasonCode)}
                className={`py-3 px-3 rounded-xl border text-xs font-extrabold transition text-center ${
                  reason === r.id
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                {r.icon} {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-4 space-y-2">
          <span className="block text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            {lang === 'da' ? 'Kok' : 'Logged By'}
          </span>
          <DynamicSelect value={chefName} onChange={(e) => setChefName(e.target.value)}>
            <option value="Head Chef" className="bg-slate-900 text-white">
              👨‍🍳 Head Chef
            </option>
            <option value="Chef 1" className="bg-slate-900 text-white">
              🔪 Chef 1
            </option>
            <option value="Chef 2" className="bg-slate-900 text-white">
              🔪 Chef 2
            </option>
            <option value="Prep Team" className="bg-slate-900 text-white">
              🥣 Prep Team
            </option>
          </DynamicSelect>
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
  )
}
