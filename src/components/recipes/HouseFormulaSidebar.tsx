'use client'

import { useState, useMemo } from 'react'
import { KITCHEN_STATIONS, mergeUniqueOptions } from '@/lib/config/kitchenConfig'
import { DynamicSelect } from '@/components/shared/DynamicSelect'
import { UI } from '@/lib/core/uiClasses'

export type SidebarFormula = {
  id: string
  name: string
  category: string
  baseIngredient: string
  defaultWeightKg: number
}

export const HOUSE_CATEGORIES = ['All', ...KITCHEN_STATIONS]

export function HouseFormulaSidebar({
  formulas,
  selectedId,
  lang = 'en',
  onSelect,
}: {
  formulas: SidebarFormula[]
  selectedId: string
  lang?: 'en' | 'da'
  onSelect: (formula: SidebarFormula) => void
}) {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  const dynamicStations = useMemo(() => {
    return ['All', ...mergeUniqueOptions(KITCHEN_STATIONS, formulas.map((f) => f.category))]
  }, [formulas])

  const filtered = useMemo(() => {
    return formulas.filter((f) => {
      const q = search.toLowerCase()
      const matchSearch =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.baseIngredient.toLowerCase().includes(q)
      const matchCat = activeCategory === 'All' || f.category === activeCategory
      return matchSearch && matchCat
    })
  }, [formulas, search, activeCategory])

  return (
    <aside className={`${UI.subPanel} p-4 space-y-3 no-print`}>
      <div className="flex justify-between items-center">
        <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
          📚 {lang === 'da' ? 'Vælg Opskrift' : 'Select Formula'}
        </span>
        <span className={UI.pillBadge}>
          {filtered.length} / {formulas.length}
        </span>
      </div>

      {/* Instant Search Input */}
      <input
        type="text"
        placeholder={lang === 'da' ? '🔍 Søg blandt opskrifter...' : '🔍 Search 50+ recipes...'}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={`${UI.input} bg-slate-900`}
      />

      {/* Dynamic Station Category Filter */}
      <DynamicSelect
        value={activeCategory}
        onChange={(e) => setActiveCategory(e.target.value)}
        className="h-[42px] py-0 text-xs bg-slate-900"
      >
        {dynamicStations.map((cat) => (
          <option key={cat} value={cat} className="bg-slate-900 text-white">
            {cat === 'All' ? (lang === 'da' ? 'Alle Stationer (All)' : 'All Stations') : cat}
          </option>
        ))}
      </DynamicSelect>

      {/* Scrollable Compact List */}
      <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            {lang === 'da' ? 'Ingen matchende opskrifter.' : 'No matching formulas.'}
          </p>
        ) : (
          filtered.map((f) => {
            const isSelected = f.id === selectedId
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onSelect(f)}
                className={`w-full text-left p-3 rounded-xl border transition flex justify-between items-center gap-2 ${
                  isSelected
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                    : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold truncate">{f.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {f.category} • {f.baseIngredient}
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-300 shrink-0">
                  {f.defaultWeightKg}kg
                </span>
              </button>
            )
          })
        )}
      </div>
    </aside>
  )
}
