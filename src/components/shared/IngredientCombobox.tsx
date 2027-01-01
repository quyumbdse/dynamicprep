'use client'

import { useState, useRef, useMemo } from 'react'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { useAuth } from '@/lib/context/AuthContext'
import { getPermissions } from '@/lib/core/permissions'
import {
  addCustomKitchenIngredient,
  deleteCustomKitchenIngredient,
  type UnifiedIngredient,
} from '@/lib/services/kitchenIngredients'
import { isLabelSimilar } from '@/lib/config/iconRegistry'

export function IngredientCombobox({
  items,
  value,
  selectedId,
  placeholder,
  sharePct,
  inputRef,
  onChangeValue,
  onSelectIngredient,
  onCatalogUpdated,
}: {
  items: UnifiedIngredient[]
  value: string
  selectedId?: string
  placeholder?: string
  sharePct?: number
  inputRef?: (el: HTMLInputElement | null) => void
  onChangeValue: (val: string) => void
  onSelectIngredient: (ing: UnifiedIngredient) => void
  onCatalogUpdated: (updated: UnifiedIngredient[]) => void
}) {
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()
  const { role } = useAuth()
  const perms = getPermissions(role)

  const [open, setOpen] = useState(false)
  const [newIcon, setNewIcon] = useState('🥄')
  const [newUnit, setNewUnit] = useState<'g' | 'ml'>('g')
  const [saving, setSaving] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)

  const matched = useMemo(() => {
    if (selectedId) {
      const byId = items.find((i) => i.id === selectedId)
      if (byId) return byId
    }
    const q = value.toLowerCase().trim()
    return items.find((i) => i.name.toLowerCase() === q)
  }, [items, value, selectedId])

  const isInvalidText = Boolean(value.trim() && !matched)

  const filtered = useMemo(() => {
    const q = value.toLowerCase().trim()
    if (!q || matched) return items
    return items.filter((i) => i.name.toLowerCase().includes(q))
  }, [items, value, matched])

  const canSaveNew = useMemo(() => {
    const clean = value.trim()
    if (!clean) return false
    return !items.some((i) => isLabelSimilar(i.name, clean))
  }, [items, value])

  async function handleSaveNewIngredient() {
    const clean = value.trim()
    if (!clean || !canSaveNew || saving) return

    setSaving(true)
    const { item } = await addCustomKitchenIngredient(activeRestaurant.id, {
      name: clean,
      icon: newIcon,
      defaultUnit: newUnit,
    })
    setSaving(false)

    if (item) {
      onCatalogUpdated([item, ...items])
      onSelectIngredient(item)
      setOpen(false)
    }
  }

  async function handleDeleteCustom(ing: UnifiedIngredient) {
    const err = await deleteCustomKitchenIngredient(ing.id)
    if (!err) {
      onCatalogUpdated(items.filter((i) => i.id !== ing.id))
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`flex items-center gap-2 px-2.5 py-2 rounded-xl bg-slate-800 border transition ${
          isInvalidText
            ? 'border-amber-500 ring-2 ring-amber-500/20'
            : open
            ? 'border-emerald-400 ring-2 ring-emerald-500/20'
            : 'border-slate-700'
        }`}
      >
        <span className="text-sm shrink-0 select-none">{matched?.icon || '🥄'}</span>

        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setTimeout(() => {
              setOpen(false)
              // Auto-snap exact case-insensitive match if user typed exact ingredient name
              if (value.trim() && !selectedId) {
                const exact = items.find(
                  (i) => i.name.toLowerCase() === value.trim().toLowerCase()
                )
                if (exact) onSelectIngredient(exact)
              }
            }, 180)
          }}
          onChange={(e) => {
            onChangeValue(e.target.value)
            if (!open) setOpen(true)
          }}
          className="w-full bg-transparent text-xs text-white font-semibold focus:outline-none placeholder:text-slate-500"
        />

        {isInvalidText && (
          <span className="text-[10px] font-extrabold text-amber-400 shrink-0">
            {lang === 'da' ? 'Vælg' : 'Pick'}
          </span>
        )}

        {!isInvalidText && typeof sharePct === 'number' && sharePct > 0 && (
          <span className="px-1.5 py-0.5 rounded bg-slate-700/80 text-[10px] font-bold text-teal-300 shrink-0">
            {sharePct}%
          </span>
        )}

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault()
            setOpen((prev) => !prev)
          }}
          className={`text-[9px] text-slate-400 transition-transform ${
            open ? 'rotate-180 text-emerald-400' : ''
          }`}
        >
          ▼
        </button>
      </div>

      {open && (
        <div className="absolute left-0 right-0 mt-1 z-30 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
          <div className="px-3 py-1 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-slate-400">
            <span>{lang === 'da' ? 'Køkken-ingredienser' : 'Kitchen Ingredients'}</span>
            <span className="text-emerald-400">{items.length}</span>
          </div>

          <div className="max-h-48 overflow-y-auto divide-y divide-slate-800/60">
            {filtered.length === 0 ? (
              <div className="px-3 py-2.5 text-xs text-slate-400">
                {lang === 'da'
                  ? 'Ingen match — gem den herunder.'
                  : 'No match — save it below.'}
              </div>
            ) : (
              filtered.map((ing) => (
                <div
                  key={ing.id}
                  className="flex items-center justify-between px-3 py-2 text-xs text-slate-200 hover:bg-slate-800 transition"
                >
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault()
                      onSelectIngredient(ing)
                      setOpen(false)
                    }}
                    className="flex-1 flex items-center justify-between gap-2 text-left min-w-0"
                  >
                    <span className="flex items-center gap-2 truncate font-semibold">
                      <span>{ing.icon}</span>
                      <span className="truncate">{ing.name}</span>
                    </span>

                                      <span className="text-[10px] font-bold text-slate-400 shrink-0">
                    {ing.defaultUnit}
                  </span>

                  </button>

                  {perms.canAccessDashboard && ing.source === 'custom' && (
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault()
                        handleDeleteCustom(ing)
                      }}
                      title={lang === 'da' ? 'Slet ingrediens' : 'Delete ingredient'}
                      className="ml-2 text-slate-400 hover:text-rose-400 font-extrabold text-xs px-1"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          {perms.canAccessDashboard && canSaveNew && (
            <div
              onMouseDown={(e) => e.preventDefault()}
              className="p-2 bg-slate-950 border-t border-slate-800 flex items-center gap-1.5"
            >
              <input
                type="text"
                maxLength={4}
                value={newIcon}
                onChange={(e) => setNewIcon(e.target.value)}
                className="w-9 py-1 px-1 rounded bg-slate-800 border border-slate-700 text-center text-xs"
              />
              <select
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value as 'g' | 'ml')}
                className="py-1 px-1.5 rounded bg-slate-800 border border-slate-700 text-[11px] font-bold text-white"
              >
                <option value="g">g</option>
                <option value="ml">ml</option>
              </select>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveNewIngredient}
                className="flex-1 py-1 px-2.5 rounded-lg bg-teal-400 hover:bg-teal-300 text-slate-950 font-extrabold text-[11px] truncate transition"
              >
                {saving
                  ? '...'
                  : lang === 'da'
                  ? `+ Gem "${value.trim()}"`
                  : `+ Save "${value.trim()}"`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
