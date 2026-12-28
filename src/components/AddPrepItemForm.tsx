'use client'

import { useState } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useAuth } from '@/lib/AuthContext'
import { getPermissions } from '@/lib/permissions'
import { DynamicSelect } from '@/components/DynamicSelect'
import {
  createPrepItem,
  addRestaurantCategory,
  deleteRestaurantCategory,
  CUSTOM_ICON_CHOICES,
  ICON_SUGGESTIONS,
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

  // Dynamic Custom Category Creator (Owner, Admin, Head Chef / Manager)
  const [addingCat, setAddingCat] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newCatIcon, setNewCatIcon] = useState('🧀')
  const [wasAutoFilled, setWasAutoFilled] = useState(false)
  const [savingCat, setSavingCat] = useState(false)

  const selectedCatObj = categories.find((c) => c.name === category)
  const activeCatIcon = selectedCatObj?.icon || '📦'
  const currentSuggestions = ICON_SUGGESTIONS[newCatIcon]?.[lang] || []

  function handleSelectIcon(icon: string) {
    setNewCatIcon(icon)
    const suggestions = ICON_SUGGESTIONS[icon]?.[lang] || []
    if (suggestions.length > 0 && (!newCatName.trim() || wasAutoFilled)) {
      setNewCatName(suggestions[0])
      setWasAutoFilled(true)
    }
  }

  async function handleSaveCategory() {
    if (!newCatName.trim()) return
    setSavingCat(true)
    const { option } = await addRestaurantCategory(restaurantId, newCatName, newCatIcon)
    setSavingCat(false)

    if (option) {
      onCategoryAdded(option)
      setCategory(option.name)
      setNewCatName('')
      setWasAutoFilled(false)
      setAddingCat(false)
    }
  }

  async function handleRemoveCategory(catName: string) {
    if (categories.length <= 1) return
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
      className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-4 sm:p-6 space-y-4 shadow-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold text-emerald-300">
          ➕ {lang === 'da' ? 'Ny Vare & Pris' : 'New Item & Price'}
        </h2>
        <span className="text-[11px] font-bold text-slate-400">
          {UNIT_META[unit]?.icon} DKK / {unit}
        </span>
      </div>

      {/* Inline Custom Category Creator Drawer */}
      {perms.canAccessDashboard && addingCat && (
        <div className="bg-slate-950/90 border border-teal-500/40 rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-teal-300">
              ✨ {lang === 'da' ? 'Vælg Ikon & Kategori' : 'Pick Icon & Category'}
            </span>
            <button
              type="button"
              onClick={() => {
                setAddingCat(false)
                setWasAutoFilled(false)
              }}
              className="text-xs text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          {/* Icon Grid */}
          <div className="flex flex-wrap gap-1.5">
            {CUSTOM_ICON_CHOICES.map((icon) => (
              <button
                key={icon}
                type="button"
                onClick={() => handleSelectIcon(icon)}
                className={`w-8 h-8 rounded-lg text-base flex items-center justify-center transition ${
                  newCatIcon === icon
                    ? 'bg-teal-400 text-slate-950 ring-2 ring-teal-300 scale-105'
                    : 'bg-slate-800 hover:bg-slate-700'
                }`}
              >
                {icon}
              </button>
            ))}
          </div>

          {/* 1-Tap Category Name Suggestions */}
          {currentSuggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-400">
                {lang === 'da' ? 'Forslag:' : 'Suggestions:'}
              </span>
              {currentSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    setNewCatName(suggestion)
                    setWasAutoFilled(false)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                    newCatName === suggestion
                      ? 'bg-teal-500/20 border-teal-400 text-teal-300'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {newCatIcon} {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Input + Save */}
          <div className="flex items-center gap-2">
            <span className="text-lg px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700">
              {newCatIcon}
            </span>
            <input
              type="text"
              placeholder={lang === 'da' ? 'Skriv eller vælg kategori...' : 'Type or pick category...'}
              value={newCatName}
              onChange={(e) => {
                setNewCatName(e.target.value)
                setWasAutoFilled(false)
              }}
              className="flex-1 p-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold"
            />
            <button
              type="button"
              disabled={savingCat || !newCatName.trim()}
              onClick={handleSaveCategory}
              className="px-4 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-extrabold text-xs disabled:opacity-40"
            >
              {savingCat ? '...' : lang === 'da' ? '✓ Tilføj' : '✓ Add'}
            </button>
          </div>

          {/* All Active Categories (Removable per restaurant) */}
          {categories.length > 1 && (
            <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-400">
                {lang === 'da' ? 'Aktive kategorier:' : 'Active categories:'}
              </span>
              {categories.map((cat) => (
                <span
                  key={cat.name}
                  className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200"
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCategory(cat.name)}
                    title={lang === 'da' ? 'Fjern kategori' : 'Remove category'}
                    className="w-4 h-4 rounded bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-slate-950 text-[10px] font-extrabold inline-flex items-center justify-center transition"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-4">
          <span className="block text-[11px] text-slate-400 mb-1">{labels.name} *</span>
          <input
            type="text"
            required
            placeholder="e.g., Fresh Salmon Fillet"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800/90 border border-slate-700 focus:border-emerald-400 text-white text-sm font-bold focus:outline-none transition"
          />
        </div>

        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-slate-400">{labels.category}</span>
            {perms.canAccessDashboard && !addingCat && (
              <button
                type="button"
                onClick={() => {
                  setAddingCat(true)
                                    handleSelectIcon(newCatIcon)
                }}
                className="text-[10px] font-extrabold text-teal-400 hover:underline"
              >
                + {lang === 'da' ? 'Ny Kategori' : 'New Category'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex-1 min-w-0">
              <DynamicSelect
                leadingIcon={activeCatIcon}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat.name} value={cat.name} className="bg-slate-900 text-white">
                    {cat.name}
                  </option>
                ))}
              </DynamicSelect>
            </div>

            {perms.canAccessDashboard && categories.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemoveCategory(category)}
                title={
                  lang === 'da'
                    ? `Fjern kategori "${category}"`
                    : `Remove category "${category}"`
                }
                className="h-10 px-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-extrabold shrink-0 transition"
              >
                🗑️
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <span className="block text-[11px] text-slate-400 mb-1">{labels.unit}</span>
          <DynamicSelect
            leadingIcon={UNIT_META[unit]?.icon || '⚖️'}
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          >
            {ITEM_UNITS.map((u) => (
              <option key={u} value={u} className="bg-slate-900 text-white">
                {u}
              </option>
            ))}
          </DynamicSelect>
        </div>

        <div className="lg:col-span-2">
          <span className="block text-[11px] text-slate-400 mb-1">{labels.price} *</span>
          <div className="relative flex items-center">
            <input
              type="number"
              step="0.01"
              min="0"
              required
              placeholder="145"
              value={costPerUnit}
              onChange={(e) => setCostPerUnit(e.target.value)}
              className="w-full p-2.5 pr-12 rounded-xl bg-slate-800/90 border border-slate-700 focus:border-emerald-400 text-white text-sm font-extrabold focus:outline-none transition"
            />
            <span className="absolute right-3 text-[11px] font-extrabold text-emerald-400 pointer-events-none">
              DKK
            </span>
          </div>
        </div>

        <div className="lg:col-span-1">
          <span className="block text-[11px] text-slate-400 mb-1 truncate">{labels.target}</span>
          <input
            type="number"
            step="0.5"
            min="0"
            value={parLevel}
            onChange={(e) => setParLevel(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-slate-800/90 border border-slate-700 focus:border-emerald-400 text-white text-sm font-bold text-center focus:outline-none transition"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition shadow-lg shadow-emerald-500/20"
        >
          {saving ? 'Saving...' : lang === 'da' ? '✓ Gem Vare' : '✓ Save Item'}
        </button>
      </div>
    </form>
  )
}
