'use client'

import { useState, useMemo } from 'react'
import { useLanguage } from '@/lib/context/LanguageContext'
import { type RegistryBatchPreset } from '@/lib/config/iconRegistry'

export function ItemNameAutocomplete({
  value,
  activeIcon,
  presets,
  onChange,
  onSelectPreset,
}: {
  value: string
  activeIcon: string
  presets: RegistryBatchPreset[]
  onChange: (nextName: string) => void
  onSelectPreset: (preset: RegistryBatchPreset) => void
}) {
  const { lang } = useLanguage()
  const [open, setOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = value.toLowerCase().trim()
    if (!q) return presets
    const matches = presets.filter((p) => p.name.toLowerCase().includes(q))
    return matches.length > 0 ? matches : presets
  }, [presets, value])

  return (
    <div className="relative">
      <div className="flex items-center rounded-xl bg-slate-800 border border-slate-700 focus-within:border-emerald-400 transition">
        <span className="pl-3 text-base shrink-0 select-none">{activeIcon}</span>
        <input
          type="text"
          required
          placeholder={
            lang === 'da' ? 'Vælg eller skriv varenavn...' : 'Pick or type item name...'
          }
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 160)}
          onChange={(e) => {
            onChange(e.target.value)
            if (!open) setOpen(true)
          }}
          className="w-full min-w-0 p-2.5 bg-transparent text-sm text-white font-semibold focus:outline-none"
        />
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault()
            setOpen((prev) => !prev)
          }}
          className={`px-3 py-2.5 text-[10px] text-slate-400 transition-transform ${
            open ? 'rotate-180 text-emerald-400' : ''
          }`}
        >
          ▼
        </button>
      </div>

      {open && filtered.length > 0 && (
        <div className="absolute left-0 right-0 mt-1 z-30 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden max-h-56 overflow-y-auto divide-y divide-slate-800/60">
          <div className="px-3 py-1 bg-slate-950/90 flex items-center justify-between text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
            <span>{lang === 'da' ? 'Vareforslag' : 'Item Suggestions'}</span>
            <span className="text-emerald-400">{filtered.length}</span>
          </div>
          {filtered.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault()
                onSelectPreset(preset)
                setOpen(false)
              }}
              className="w-full px-3 py-2 flex items-center justify-between gap-2 text-xs text-slate-200 hover:bg-slate-800 transition text-left font-semibold"
            >
              <span className="flex items-center gap-2 truncate">
                <span>{preset.icon}</span>
                <span className="truncate">{preset.name}</span>
              </span>
              <span className="text-[10px] font-bold text-slate-400 shrink-0">
                {preset.suggestedCategory}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
