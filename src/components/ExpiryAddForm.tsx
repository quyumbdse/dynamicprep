'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { useRestaurant } from '@/lib/RestaurantContext'
import { useLanguage } from '@/lib/LanguageContext'
import { useAuth } from '@/lib/AuthContext'
import { getPermissions } from '@/lib/permissions'
import { STORAGE_ZONES, mergeUniqueOptions } from '@/lib/kitchenConfig'
import {
  getStorageIcon,
  extractLeadingIcon,
  suggestIconForText,
  getBatchPresetsFromRegistry,
  type RegistryBatchPreset,
} from '@/lib/iconRegistry'
import { DynamicSelect } from '@/components/DynamicSelect'

function getFutureDate(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + Math.max(1, days))
  return d.toISOString().split('T')[0]
}

export function ExpiryAddForm({ onAdded }: { onAdded: () => void }) {
  const supabase = createClient()
  const { activeRestaurant } = useRestaurant()
  const { lang } = useLanguage()

  const { role } = useAuth()
  const isLoggedIn = getPermissions(role).canAccessDashboard




  const [presets, setPresets] = useState<RegistryBatchPreset[]>([])
  const [presetMenuOpen, setPresetMenuOpen] = useState(false)

  const [itemName, setItemName] = useState('')
  const [quantity, setQuantity] = useState('2')
  const [unit, setUnit] = useState('kg')
  const [valueDkk, setValueDkk] = useState('')
  const [expiryDate, setExpiryDate] = useState(() => getFutureDate(3))

  const [storageOptions, setStorageOptions] = useState<string[]>(() => [...STORAGE_ZONES])
  const [storageLocation, setStorageLocation] = useState<string>(STORAGE_ZONES[0])
  const [addingZone, setAddingZone] = useState(false)
  const [newZoneDraft, setNewZoneDraft] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isLoggedIn) return

    async function loadDynamicPresets() {
      const [registryPresets, formulasRes] = await Promise.all([
        getBatchPresetsFromRegistry(activeRestaurant.id, lang),
        supabase
          .from('prep_formulas')
          .select('name, shelf_life_days, storage_zone')
          .eq('restaurant_id', activeRestaurant.id)
          .order('name', { ascending: true }),
      ])

      const formulaPresets: RegistryBatchPreset[] = (formulasRes.data || []).map((f) => {
        const { icon, cleanName } = extractLeadingIcon(f.name, '🍲')
        return {
          name: cleanName,
          icon,
          storage: f.storage_zone || 'Walk-in Fridge',
          shelfLifeDays: Number(f.shelf_life_days) || 3,
        }
      })

      const seen = new Set<string>()
      const merged: RegistryBatchPreset[] = []
      for (const item of [...formulaPresets, ...registryPresets]) {
        const key = item.name.toLowerCase()
        if (!seen.has(key)) {
          seen.add(key)
          merged.push(item)
        }
      }
      setPresets(merged)
    }

    loadDynamicPresets()
  }, [activeRestaurant.id, lang, supabase, isLoggedIn])

  const filteredPresets = useMemo(() => {
    const q = itemName.toLowerCase().trim()
    if (!q) return presets
    const matches = presets.filter((p) => p.name.toLowerCase().includes(q))
    return matches.length > 0 ? matches : presets
  }, [presets, itemName])

  const activeIcon = useMemo(() => {
    const exact = presets.find((p) => p.name.toLowerCase() === itemName.trim().toLowerCase())
    return exact?.icon || suggestIconForText(itemName, '📦')
  }, [presets, itemName])

  if (!isLoggedIn) {
    return (
      <section className="bg-slate-900/90 p-4 sm:p-5 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="space-y-0.5">
          <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
            🔒 {lang === 'da' ? 'Log ind for at tilføje nye batches' : 'Log in to add new batches'}
          </h2>
          <p className="text-xs text-slate-400">
            {lang === 'da'
              ? 'Kun personale og ledere med login kan registrere varer i Holdbarhedsradar.'
              : 'Only signed-in kitchen staff and managers can log incoming batches.'}
          </p>
        </div>

        <Link
          href="/login"
          className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition shrink-0"
        >
          {lang === 'da' ? 'Log ind →' : 'Log in →'}
        </Link>
      </section>
    )
  }

  function handleSelectPreset(preset: RegistryBatchPreset) {
    setItemName(preset.name)
    setExpiryDate(getFutureDate(preset.shelfLifeDays))
    setStorageOptions((prev) => mergeUniqueOptions(prev, [preset.storage]))
    setStorageLocation(preset.storage)
    setPresetMenuOpen(false)
  }

  function handleAddZone() {
    const clean = newZoneDraft.trim()
    if (!clean) return
    setStorageOptions((prev) => mergeUniqueOptions(prev, [clean]))
    setStorageLocation(clean)
    setNewZoneDraft('')
    setAddingZone(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isLoggedIn || !itemName.trim() || !expiryDate || saving) return
    setSaving(true)

    await supabase.from('inventory_batches').insert({
      restaurant_id: activeRestaurant.id,
      item_name: itemName.trim(),
      quantity: parseFloat(quantity) || 1,
      unit,
      total_value_dkk: parseFloat(valueDkk) || 0,
      expiry_date: expiryDate,
      storage_location: storageLocation,
      status: 'active',
    })

    setItemName('')
    setQuantity('2')
    setValueDkk('')
    setExpiryDate(getFutureDate(3))
    setSaving(false)
    onAdded()
  }

  return (
    <section className="bg-slate-900 p-4 sm:p-6 rounded-2xl border border-slate-800 no-print">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-sm sm:text-base font-bold text-emerald-400">
          +{' '}
          {lang === 'da'
            ? 'Registrer Ny Batch i Holdbarhedsradar'
            : 'Log New Incoming Batch to Expiry Radar'}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
          {/* 1. Batch Name driven dynamically by iconRegistry */}
          <div className="sm:col-span-2 lg:col-span-3 relative">
            <span className="block text-xs text-slate-400 mb-1">
              {lang === 'da' ? 'Batch navn *' : 'Batch Name *'}
            </span>
            <div className="flex items-center rounded-xl bg-slate-800 border border-slate-700 focus-within:border-emerald-500 transition">
              <span className="pl-3 text-base shrink-0 select-none">{activeIcon}</span>
              <input
                type="text"
                required
                placeholder={
                  lang === 'da' ? 'Vælg eller skriv navn...' : 'Pick default or type...'
                }
                value={itemName}
                onFocus={() => setPresetMenuOpen(true)}
                onBlur={() => setTimeout(() => setPresetMenuOpen(false), 160)}
                onChange={(e) => {
                  setItemName(e.target.value)
                  if (!presetMenuOpen) setPresetMenuOpen(true)
                }}
                className="w-full min-w-0 p-2.5 sm:p-3 bg-transparent text-white text-sm font-semibold focus:outline-none"
              />
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  setPresetMenuOpen((prev) => !prev)
                }}
                title={lang === 'da' ? 'Vis standardnavne' : 'Show default batch names'}
                className={`px-3 py-2.5 text-[10px] text-slate-400 transition-transform ${
                  presetMenuOpen ? 'rotate-180 text-emerald-400' : ''
                }`}
              >
                ▼
              </button>
            </div>

            {presetMenuOpen && filteredPresets.length > 0 && (
              <div className="absolute left-0 right-0 mt-1 z-30 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden max-h-56 overflow-y-auto divide-y divide-slate-800/60">
                <div className="px-3 py-1 bg-slate-950/90 flex items-center justify-between text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                  <span>
                    {lang === 'da' ? 'Standard & StamOpskrifter' : 'Registry & House Recipes'}
                  </span>
                  <span className="text-emerald-400">{presets.length}</span>
                </div>
                {filteredPresets.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault()
                      handleSelectPreset(preset)
                    }}
                    className="w-full px-3 py-2 flex items-center justify-between text-xs text-slate-200 hover:bg-slate-800 transition text-left"
                  >
                    <span className="flex items-center gap-2 truncate font-semibold">
                      <span>{preset.icon}</span>
                      <span className="truncate">{preset.name}</span>
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 shrink-0 ml-2">
                      {getStorageIcon(preset.storage)} +{preset.shelfLifeDays}d
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

                    {/* 2. Quantity & Unit */}
          <div className="sm:col-span-1 lg:col-span-2">
            <span className="block text-xs text-slate-400 mb-1">
              {lang === 'da' ? 'Mængde *' : 'Qty *'}
            </span>
            <div className="flex gap-1.5">
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full min-w-0 p-2.5 sm:p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm text-center font-bold focus:outline-none focus:border-emerald-500"
              />
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-20 shrink-0 p-2.5 sm:p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-bold"
              >
                <option value="kg">kg</option>
                <option value="pcs">pcs</option>
                <option value="L">L</option>
                <option value="trays">trays</option>
              </select>
            </div>
          </div>

          {/* 3. Batch Value (DKK) */}
          <div className="sm:col-span-1 lg:col-span-2">
            <span className="block text-xs text-slate-400 mb-1">
              {lang === 'da' ? 'Batch Værdi (DKK)' : 'Batch Value (DKK)'}
            </span>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="e.g., 450"
              value={valueDkk}
              onChange={(e) => setValueDkk(e.target.value)}
              className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* 4. Expiry Date */}
          <div className="sm:col-span-1 lg:col-span-2">
            <span className="block text-xs text-slate-400 mb-1">
              {lang === 'da' ? 'Udløbsdato *' : 'Expiry Date *'}
            </span>
            <input
              type="date"
              required
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full p-2.5 sm:p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* 5. Storage Location with Dynamic Icons & Inline + New */}
          <div className="sm:col-span-1 lg:col-span-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400">
                {lang === 'da' ? 'Opbevaringssted' : 'Storage Location'}
              </span>
              <button
                type="button"
                onClick={() => setAddingZone((prev) => !prev)}
                className="text-[11px] font-bold text-emerald-400 hover:underline"
              >
                {addingZone
                  ? lang === 'da'
                    ? 'Annuller'
                    : 'Cancel'
                  : lang === 'da'
                  ? '+ Ny zone'
                  : '+ New zone'}
              </button>
            </div>

            {addingZone ? (
              <div className="flex gap-1.5">
                <input
                  type="text"
                  autoFocus
                  placeholder="e.g., Dry Pantry"
                  value={newZoneDraft}
                  onChange={(e) => setNewZoneDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddZone()
                    }
                  }}
                  className="w-full min-w-0 p-2.5 sm:p-3 rounded-xl bg-slate-800 border border-emerald-400 text-sm text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddZone}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs shrink-0"
                >
                  ✓
                </button>
              </div>
            ) : (
              <DynamicSelect
                value={storageLocation}
                onChange={(e) => setStorageLocation(e.target.value)}
              >
                {storageOptions.map((zone) => (
                  <option key={zone} value={zone} className="bg-slate-900 text-white">
                    {getStorageIcon(zone)} {zone}
                  </option>
                ))}
              </DynamicSelect>
            )}
          </div>
        </div>

        {/* Full-Width Mobile / Right-Aligned Desktop Submit Action */}
        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto py-3 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition disabled:opacity-40"
          >
            {saving
              ? lang === 'da'
                ? 'Tilføjer...'
                : 'Adding...'
              : lang === 'da'
              ? '+ Tilføj Batch'
              : '+ Add Batch'}
          </button>
        </div>
      </form>
    </section>
  )
}

