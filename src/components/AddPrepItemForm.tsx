'use client'

import { useState } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useAuth } from '@/lib/AuthContext'
import { getPermissions } from '@/lib/permissions'
import { DynamicSelect } from '@/components/DynamicSelect'
import { CategoryCombobox } from '@/components/CategoryCombobox'
import {
  createPrepItem,
  addRestaurantCategory,
  deleteRestaurantCategory,
  ITEM_UNITS,
  UNIT_META,
  ITEM_FIELD_LABELS,
  type PrepItem,
  type CategoryOption,
} from '@/lib/prepItemService'

export function AddPrepItemForm({
  restaurantId,
  categories,
  onCategoryAdded,
  onCategoryDeleted,
  onCreated,
}: {
  restaurantId: string
  categories: CategoryOption[]
  onCategoryAdded: (cat: CategoryOption) => void
  onCategoryDeleted: (name: string) => void
  onCreated: (item: PrepItem) => void
}) {
  const { lang } = useLanguage()
  const { role } = useAuth()
  const perms = getPermissions(role)
  const labels = ITEM_FIELD_LABELS[lang]

  const [name, setName] = useState('')
  const [category, setCategory] = useState(categories[0]?.name || 'Meat & Poultry')
  const [unit, setUnit] = useState<string>('kg')
  const [costPerUnit, setCostPerUnit] = useState('')
  const [parLevel, setParLevel] = useState('5')
  const [saving, setSaving] = useState(false)

  async function handleCreateCategory(newName: string, icon: string) {
    const { option } = await addRestaurantCategory(restaurantId, newName, icon)
    if (option) {
      onCategoryAdded(option)
      setCategory(option.name)
    }
  }

  async function handleDeleteCategory(catName: string) {
    const err = await deleteRestaurantCategory(restaurantId, catName)
    if (!err) {
      onCategoryDeleted(catName)
      if (category === catName) {
        const fallback = categories.find((c) => c.name !== catName)?.name || ''
        setCategory(fallback)
      }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const cleanName = name.trim()
    const numCost = parseFloat(costPerUnit)
    const numPar = parseFloat(parLevel) || 0

    if (!cleanName || isNaN(numCost) || numCost < 0) return

    setSaving(true)
    const { data } = await createPrepItem({
      restaurant_id: restaurantId,
      name: cleanName,
      category,
      unit,
      cost_per_unit: numCost,
      default_par_level: numPar,
    })
    setSaving(false)

    if (data) {
      onCreated(data)
      setName('')
      setCostPerUnit('')
      setParLevel('5')
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-lg"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-end">
        {/* Item Name */}
        <div className="lg:col-span-3">
          <span className="block text-[11px] font-medium text-slate-400 mb-1">
            {labels.name} *
          </span>
          <input
            type="text"
            required
            placeholder={lang === 'da' ? 'F.eks. Frisk Laks' : 'e.g., Fresh Salmon'}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full py-2 px-3 rounded-xl bg-slate-800/80 border border-slate-700/80 focus:border-emerald-400 text-white text-xs sm:text-sm font-semibold focus:outline-none transition"
          />
        </div>

        {/* Dynamic Search-or-Create Category Combobox */}
        <div className="lg:col-span-3">
          <span className="block text-[11px] font-medium text-slate-400 mb-1">
            {labels.category}
          </span>
          <CategoryCombobox
            categories={categories}
            value={category}
            onChange={setCategory}
            canManage={perms.canAccessDashboard}
            onCreateCategory={handleCreateCategory}
            onDeleteCategory={handleDeleteCategory}
            placeholder={lang === 'da' ? 'Søg eller opret...' : 'Search or type new...'}
          />
        </div>

        {/* Unit */}
        <div className="lg:col-span-2">
          <span className="block text-[11px] font-medium text-slate-400 mb-1">
            {labels.unit}
          </span>
          <DynamicSelect
            leadingIcon={UNIT_META[unit]?.icon || '⚖️'}
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="py-2 text-xs sm:text-sm"
          >
            {ITEM_UNITS.map((u) => (
              <option key={u} value={u} className="bg-slate-900 text-white">
                {u}
              </option>
            ))}
          </DynamicSelect>
        </div>

        {/* Unit Price */}
        <div className="lg:col-span-2">
          <span className="block text-[11px] font-medium text-slate-400 mb-1">
            {labels.price} *
          </span>
          <div className="relative flex items-center">
            <input
              type="number"
              step="0.01"
              min="0"
              required
              placeholder="145"
              value={costPerUnit}
              onChange={(e) => setCostPerUnit(e.target.value)}
              className="w-full py-2 pl-3 pr-10 rounded-xl bg-slate-800/80 border border-slate-700/80 focus:border-emerald-400 text-white text-xs sm:text-sm font-bold focus:outline-none transition"
            />
            <span className="absolute right-2.5 text-[10px] font-extrabold text-emerald-400 pointer-events-none">
              DKK
            </span>
          </div>
        </div>

        {/* Daily Target + Inline Save Button */}
        <div className="sm:col-span-2 lg:col-span-2 flex items-end gap-2">
          <div className="w-20 shrink-0">
            <span className="block text-[11px] font-medium text-slate-400 mb-1 truncate">
              {labels.target}
            </span>
            <input
              type="number"
              step="0.5"
              min="0"
              value={parLevel}
              onChange={(e) => setParLevel(e.target.value)}
              className="w-full py-2 px-2 rounded-xl bg-slate-800/80 border border-slate-700/80 focus:border-emerald-400 text-white text-xs sm:text-sm font-semibold text-center focus:outline-none transition"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm transition whitespace-nowrap"
          >
            {saving ? '...' : lang === 'da' ? '✓ Gem' : '✓ Save'}
          </button>
        </div>
      </div>
    </form>
  )
}
