'use client'

import { useState } from 'react'
import { KITCHEN_STATIONS, STORAGE_ZONES, mergeUniqueOptions } from '@/lib/config/kitchenConfig'
import { getStorageIcon, getStationIcon } from '@/lib/config/iconRegistry'
import { DynamicSelect } from '@/components/shared/DynamicSelect'
import { FormField } from '@/components/ui/FormField'
import { UI } from '@/lib/core/uiClasses'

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
    <FormField
      label="Kitchen Station"
      badge={
        <button
          type="button"
          onClick={() => setAdding((prev) => !prev)}
          className="text-[11px] font-bold text-amber-400 hover:underline leading-none"
        >
          {adding ? 'Cancel' : '+ New Station'}
        </button>
      }
    >
      {adding ? (
        <div className="flex gap-1.5">
          <input
            type="text"
            autoFocus
            placeholder="e.g., Bakery / Hot Grill"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAdd()
              }
            }}
            className={`${UI.input} border-amber-400`}
          />
          <button
            type="button"
            onClick={handleAdd}
            className={`${UI.btnAmber} px-3.5 shrink-0`}
          >
            ✓
          </button>
        </div>
      ) : (
        <DynamicSelect
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[42px] py-0 text-xs sm:text-sm"
        >
          {options.map((st) => (
            <option key={st} value={st} className="bg-slate-900 text-white">
              {getStationIcon(st)} {st}
            </option>
          ))}
        </DynamicSelect>
      )}
    </FormField>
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
      <FormField label="Shelf Life (Days)">
        <input
          type="number"
          min="1"
          value={shelfLifeDays}
          onChange={(e) => onChangeShelfLife(e.target.value)}
          className={UI.input}
        />
      </FormField>

      <FormField label="Rest / Proof Time">
        <input
          type="text"
          placeholder="e.g., Overnight cold proof"
          value={marinateHours}
          onChange={(e) => onChangeMarinateHours(e.target.value)}
          className={UI.input}
        />
      </FormField>

      <FormField
        label="Storage Location"
        badge={
          <button
            type="button"
            onClick={() => setAdding((prev) => !prev)}
            className="text-[11px] font-bold text-emerald-400 hover:underline leading-none"
          >
            {adding ? 'Cancel' : '+ New'}
          </button>
        }
      >
        {adding ? (
          <div className="flex gap-1.5">
            <input
              type="text"
              autoFocus
              placeholder="e.g., Dry Pantry / Freezer"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAdd()
                }
              }}
              className={`${UI.input} border-emerald-400`}
            />
            <button
              type="button"
              onClick={handleAdd}
              className={`${UI.btnPrimary} px-3.5 shrink-0`}
            >
              ✓
            </button>
          </div>
        ) : (
          <DynamicSelect
            value={storageZone}
            onChange={(e) => onChangeStorageZone(e.target.value)}
            className="h-[42px] py-0 text-xs sm:text-sm"
          >
            {options.map((zone) => (
              <option key={zone} value={zone} className="bg-slate-900 text-white">
                {getStorageIcon(zone)} {zone}
              </option>
            ))}
          </DynamicSelect>
        )}
      </FormField>
    </div>
  )
}
