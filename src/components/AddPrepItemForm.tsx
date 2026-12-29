'use client'

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import { useLanguage } from '@/lib/LanguageContext'
import { useAuth } from '@/lib/AuthContext'
import { getPermissions } from '@/lib/permissions'

import {
  deleteRestaurantCategory,
  type CategoryOption,
} from '@/lib/prepItemService'
import {
  CATEGORY_ICONS,
  UNIT_ICONS,
  suggestIconForText,
  getBatchPresetsFromRegistry,
  type RegistryBatchPreset,
} from '@/lib/iconRegistry'
import { CategoryCombobox } from '@/components/CategoryCombobox'
import { DynamicSelect } from '@/components/DynamicSelect'

const UNITS = ['kg', 'g', 'liters', 'pcs'] as const

export function AddPrepItemForm({
  restaurantId,
  categories,
  onCategoryAdded,
  onCategoryDeleted,
  onCreated,
}: {
  restaurantId: string
  categories: CategoryOption[]
  onCategoryAdded: (newCat: CategoryOption) => void
  onCategoryDeleted: (deletedName: string) => void
  onCreated: (newItem: any) => void
}) {
  const supabase = createClient()
  const { lang } = useLanguage()
  const { role } = useAuth()
  const perms = getPermissions(role)

  const [presets, setPresets] = useState<RegistryBatchPreset[]>([])
  const [menuOpen, setMenuOpen] = useState(false)

  const [name, setName] = useState('')
  const [category, setCategory] = useState(categories[0]?.name || 'Protein & Seafood')
  const [unit, setUnit] = useState<string>('kg')
  const [costPerUnit, setCostPerUnit] = useState('')
  const [parLevel, setParLevel] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getBatchPresetsFromRegistry(restaurantId, lang).then(setPresets)
  }, [restaurantId, lang])

  useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.name === category)) {
      setCategory(categories[0].name)
    }
  }, [categories, category])

  const filteredPresets = useMemo(() => {
    const q = name.toLowerCase().trim()
    if (!q) return presets
    const matches = presets.filter((p) => p.name.toLowerCase().includes(q))
    return matches.length > 0 ? matches : presets
  }, [presets, name])

  const activeIcon = useMemo(() => {
    const exact = presets.find((p) => p.name.toLowerCase() === name.trim().toLowerCase())
    const catIcon = categories.find((c) => c.name === category)?.icon || CATEGORY_ICONS[category]
    return exact?.icon || suggestIconForText(name, catIcon || '📦')
  }, [presets, name, category, categories])

      async function handleCreateCategory(catName: string, icon: string): Promise<void> {
    const cleanName = catName.trim()
    const cleanIcon = icon.trim() || '📦'
    const { data, error } = await supabase
      .from('restaurant_categories')
      .upsert(
        {
          restaurant_id: restaurantId,
          name: cleanName,
          icon: cleanIcon,
          is_hidden: false,
        },
        { onConflict: 'restaurant_id,name' }
      )
      .select('name, icon')
      .single()

    if (!error && data) {
      const newCat: CategoryOption = { name: data.name, icon: data.icon }
      onCategoryAdded(newCat)
      setCategory(newCat.name)
    }
  }


    async function handleDeleteCategory(catName: string): Promise<void> {
    const err = await deleteRestaurantCategory(restaurantId, catName)
    if (!err) {
      onCategoryDeleted(catName)
    }
  }


  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || saving) return
    setSaving(true)

    const { data, error } = await supabase
      .from('prep_items')
      .insert({
        restaurant_id: restaurantId,
        name: name.trim(),
        category,
        unit,
        cost_per_unit: parseFloat(costPerUnit) || 0,
        default_par_level: parLevel ? parseFloat(parLevel) : null,
      })
      .select('*')
      .single()

    setSaving(false)
    if (!error && data) {
      setName('')
      setCostPerUnit('')
      setParLevel('')
      onCreated(data)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 no-print"
    >
      <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-400">
        + {lang === 'da' ? 'Tilføj Ny Vare & Pris' : 'Add New Item & Price'}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
        <div className="sm:col-span-2 lg:col-span-4 relative">
          <span className="block text-xs text-slate-400 mb-1">
            {lang === 'da' ? 'Varenavn *' : 'Item Name *'}
          </span>
          <div className="flex items-center rounded-xl bg-slate-800 border border-slate-700 focus-within:border-emerald-400 transition">
            <span className="pl-3 text-base shrink-0 select-none">{activeIcon}</span>
            <input
              type="text"
              required
              placeholder={
                lang === 'da' ? 'Vælg fra listen eller skriv...' : 'Pick from registry or type...'
              }
              value={name}
              onFocus={() => setMenuOpen(true)}
              onBlur={() => setTimeout(() => setMenuOpen(false), 160)}
              onChange={(e) => {
                setName(e.target.value)
                if (!menuOpen) setMenuOpen(true)
              }}
              className="w-full min-w-0 p-2.5 bg-transparent text-sm text-white font-semibold focus:outline-none"
            />
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault()
                setMenuOpen((prev) => !prev)
              }}
              className={`px-3 py-2.5 text-[10px] text-slate-400 transition-transform ${
                menuOpen ? 'rotate-180 text-emerald-400' : ''
              }`}
            >
              ▼
            </button>
          </div>

          {menuOpen && filteredPresets.length > 0 && (
            <div className="absolute left-0 right-0 mt-1 z-30 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden max-h-56 overflow-y-auto divide-y divide-slate-800/60">
              <div className="px-3 py-1 bg-slate-950/90 flex items-center justify-between text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                <span>{lang === 'da' ? 'Standardforslag' : 'Registry Suggestions'}</span>
                <span className="text-emerald-400">{filteredPresets.length}</span>
              </div>
              {filteredPresets.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    setName(preset.name)
                    setMenuOpen(false)
                  }}
                  className="w-full px-3 py-2 flex items-center gap-2 text-xs text-slate-200 hover:bg-slate-800 transition text-left font-semibold"
                >
                  <span>{preset.icon}</span>
                  <span className="truncate">{preset.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="sm:col-span-1 lg:col-span-3">
          <span className="block text-xs text-slate-400 mb-1">
            {lang === 'da' ? 'Kategori' : 'Category'}
          </span>
          <CategoryCombobox
            categories={categories}
            value={category}
            onChange={setCategory}
            canManage={perms.canAccessDashboard}
            onCreateCategory={handleCreateCategory}
            onDeleteCategory={handleDeleteCategory}
            lang={lang}
          />
        </div>

        <div className="sm:col-span-1 lg:col-span-2">
          <span className="block text-xs text-slate-400 mb-1">
            {lang === 'da' ? 'Enhed' : 'Unit'}
          </span>
          <DynamicSelect value={unit} onChange={(e) => setUnit(e.target.value)}>
            {UNITS.map((u) => (
              <option key={u} value={u} className="bg-slate-900 text-white">
                {UNIT_ICONS[u] || '⚖️'} {u}
              </option>
            ))}
          </DynamicSelect>
        </div>

        <div className="sm:col-span-1 lg:col-span-2">
          <span className="block text-xs text-slate-400 mb-1">
            {lang === 'da' ? 'Pris (DKK)' : 'Cost (DKK)'}
          </span>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={costPerUnit}
            onChange={(e) => setCostPerUnit(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white font-bold focus:outline-none focus:border-emerald-400"
          />
        </div>

        <div className="sm:col-span-1 lg:col-span-1">
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition disabled:opacity-40"
          >
            {saving ? '...' : '+ Add'}
          </button>
        </div>
      </div>
    </form>
  )
}
