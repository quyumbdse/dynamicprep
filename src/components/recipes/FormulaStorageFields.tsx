'use client'

import { useState } from 'react'
import { KITCHEN_STATIONS, STORAGE_ZONES, mergeUniqueOptions } from '@/lib/kitchenConfig'
import { getStorageIcon, getStationIcon } from '@/lib/iconRegistry'
import { DynamicSelect } from '@/components/DynamicSelect'

export function KitchenStationPicker({
  value,
  onChange,
}: {
  value: string
  onChange: (next: string) => void
}) {
  const [options, setOptions] = useState<string[]>(() =>
    mergeUniqueOptions(KITCHEN_STATIONS, [value])
  )
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')

  function handleAdd() {
    const clean = draft.trim()
    if (!clean) return
    setOptions((prev) => mergeUniqueOptions(prev, [clean]))
    onChange(clean)
    setDraft('')
    setAdding(false)
  }

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs text-slate-400">Kitchen Station</span>
        <button
          type="button"
          onClick={() => setAdding((prev) => !prev)}
          className="text-[11px] font-bold text-amber-400 hover:underline"
        >
          {adding ? 'Cancel' : '+ New Station'}
        </button>
      </div>
      {adding ? (
        <div className="flex gap-1.5">
          <input
            type="text"
            placeholder="e.g., Bakery / Hot Grill"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-amber-400 text-sm text-white"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs shrink-0"
          >
            ✓
          </button>
        </div>
      ) : (
        <DynamicSelect value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((st) => (
            <option key={st} value={st} className="bg-slate-900 text-white">
              {getStationIcon(st)} {st}
            </option>
          ))}
        </DynamicSelect>
      )}
    </div>
  )
}

export function FormulaStorageFields({
  shelfLifeDays,
  marinateHours,
  storageZone,
  onChangeShelfLife,
  onChangeMarinateHours,
  onChangeStorageZone,
}: {
  shelfLifeDays: string
  marinateHours: string
  storageZone: string
  onChangeShelfLife: (v: string) => void
  onChangeMarinateHours: (v: string) => void
  onChangeStorageZone: (v: string) => void
}) {
  const [options, setOptions] = useState<string[]>(() =>
    mergeUniqueOptions(STORAGE_ZONES, [storageZone])
  )
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')

  function handleAdd() {
    const clean = draft.trim()
    if (!clean) return
    setOptions((prev) => mergeUniqueOptions(prev, [clean]))
    onChangeStorageZone(clean)
    setDraft('')
    setAdding(false)
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
      <div>
        <span className="block text-xs text-slate-400 mb-1">Shelf Life (Days)</span>
        <input
          type="number"
          min="1"
          value={shelfLifeDays}
          onChange={(e) => onChangeShelfLife(e.target.value)}
          className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
        />
      </div>

      <div>
        <span className="block text-xs text-slate-400 mb-1">Rest / Proof Time</span>
        <input
          type="text"
          placeholder="e.g., Overnight cold proof"
          value={marinateHours}
          onChange={(e) => onChangeMarinateHours(e.target.value)}
          className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-slate-400">Storage Location</span>
          <button
            type="button"
            onClick={() => setAdding((prev) => !prev)}
            className="text-[11px] font-bold text-emerald-400 hover:underline"
          >
            {adding ? 'Cancel' : '+ New'}
          </button>
        </div>
        {adding ? (
          <div className="flex gap-1.5">
            <input
              type="text"
              placeholder="e.g., Dry Pantry / Freezer"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-emerald-400 text-xs text-white"
            />
            <button
              type="button"
              onClick={handleAdd}
              className="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs shrink-0"
            >
              ✓
            </button>
          </div>
        ) : (
          <DynamicSelect value={storageZone} onChange={(e) => onChangeStorageZone(e.target.value)}>
            {options.map((zone) => (
              <option key={zone} value={zone} className="bg-slate-900 text-white">
                {getStorageIcon(zone)} {zone}
              </option>
            ))}
          </DynamicSelect>
        )}
      </div>
    </div>
  )
}
