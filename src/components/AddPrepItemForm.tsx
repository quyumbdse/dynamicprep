'use client'

import { useState, useEffect, useMemo } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useAuth } from '@/lib/AuthContext'
import { getPermissions } from '@/lib/permissions'
import { deleteRestaurantCategory, type CategoryOption } from '@/lib/prepItemService'
import {
  CATEGORY_ICONS,
  UNIT_ICONS,
  suggestIconForText,
  inferItemCategory,
  inferPresetStorage,
  getBatchPresetsFromRegistry,
  type RegistryBatchPreset,
} from '@/lib/iconRegistry'
import { ensureAndCreateCategory, insertNewPrepItem } from '@/lib/itemFormService'
import { ItemNameAutocomplete } from '@/components/ItemNameAutocomplete'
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
  const { lang } = useLanguage()
  const { role } = useAuth()
  const perms = getPermissions(role)

  const [presets, setPresets] = useState<RegistryBatchPreset[]>([])
  const [name, setName] = useState('')
  const [category, setCategory] = useState(categories[0]?.name || 'Protein & Seafood')
  const [categoryManuallySet, setCategoryManuallySet] = useState(false)
  const [unit, setUnit] = useState<string>('kg')
  const [costPerUnit, setCostPerUnit] = useState('')
  const [parLevel, setParLevel] = useState('')
  const [shelfLifeDays, setShelfLifeDays] = useState('3')
  const [shelfLifeManuallySet, setShelfLifeManuallySet] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    getBatchPresetsFromRegistry(restaurantId, lang).then(setPresets)
  }, [restaurantId, lang])

  const activeIcon = useMemo(() => {
    const exact = presets.find((p) => p.name.toLowerCase() === name.trim().toLowerCase())
    const catIcon = categories.find((c) => c.name === category)?.icon || CATEGORY_ICONS[category]
    return exact?.icon || suggestIconForText(name, catIcon || '📦')
  }, [presets, name, category, categories])

  function applyAutoCategory(targetName: string, suggestedCat?: string) {
    const detected = suggestedCat || inferItemCategory(targetName, '')
    if (!detected) return
    const existing = categories.find((c) => c.name.toLowerCase() === detected.toLowerCase())
    setCategory(existing ? existing.name : detected)
  }

  function applyAutoShelfLife(targetName: string, presetDays?: number) {
    if (shelfLifeManuallySet) return
    const inferred = presetDays ?? inferPresetStorage(targetName).shelfLifeDays
    if (inferred > 0) setShelfLifeDays(String(inferred))
  }

  async function handleCreateCategory(catName: string, icon: string): Promise<void> {
    const created = await ensureAndCreateCategory(restaurantId, catName, icon)
    if (created) {
      onCategoryAdded(created)
      setCategory(created.name)
      setCategoryManuallySet(true)
    }
  }

  async function handleDeleteCategory(catName: string): Promise<void> {
    const err = await deleteRestaurantCategory(restaurantId, catName)
    if (!err) onCategoryDeleted(catName)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || saving) return
    setSaving(true)
    setErrorMsg('')

    const parsedLife = parseInt(shelfLifeDays, 10)
    const res = await insertNewPrepItem({
      restaurantId,
      name,
      category,
      unit,
      costPerUnit: parseFloat(costPerUnit) || 0,
      defaultParLevel: parLevel.trim() !== '' ? parseFloat(parLevel) || 0 : 0,
      shelfLifeDays: !isNaN(parsedLife) && parsedLife > 0 ? parsedLife : 3,
    })

    setSaving(false)
    if (res.error) {
      setErrorMsg(
        res.error === 'DUPLICATE'
          ? lang === 'da'
            ? `⚠️ "${name.trim()}" findes allerede på listen. Klik på "Ret" ved varen for at ændre prisen.`
            : `⚠️ "${name.trim()}" already exists in your list. Click "Edit" on that item to update its price.`
          : `⚠️ ${res.error}`
      )
      return
    }

    if (res.item) {
      setName('')
      setCostPerUnit('')
      setParLevel('')
      setShelfLifeDays('3')
      setCategoryManuallySet(false)
      setShelfLifeManuallySet(false)
      onCreated(res.item)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 no-print"
    >
      <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-400">
        + {lang === 'da' ? 'Tilføj Ny Vare & Pris' : 'Add New Item & Price'}
      </h2>

      {/* Mobile: 12-col stacked | Tablet/Laptop: 2-row balanced grid | XL Desktop: 1 aligned flex row */}
      <div className="grid grid-cols-12 gap-2.5 xl:flex xl:items-end xl:gap-2">
        {/* 1. Item Name */}
        <div className="col-span-12 sm:col-span-6 xl:flex-[2.4] min-w-0">
          <div className="h-4 flex items-center mb-1">
            <span className="text-xs text-slate-400">
              {lang === 'da' ? 'Varenavn *' : 'Item Name *'}
            </span>
          </div>
          <div className="h-[42px] [&_input]:h-[42px] [&_input]:py-0">
            <ItemNameAutocomplete
              value={name}
              activeIcon={activeIcon}
              presets={presets}
              onChange={(nextName) => {
                setName(nextName)
                setErrorMsg('')
                if (nextName.trim().length >= 2) {
                  if (!categoryManuallySet) applyAutoCategory(nextName)
                  applyAutoShelfLife(nextName)
                }
              }}
              onSelectPreset={(preset) => {
                setName(preset.name)
                setErrorMsg('')
                setCategoryManuallySet(false)
                setShelfLifeManuallySet(false)
                applyAutoCategory(preset.name, preset.suggestedCategory)
                applyAutoShelfLife(preset.name, preset.shelfLifeDays)
              }}
            />
          </div>
        </div>

        {/* 2. Category (Uniform 42px height + clean mobile/tablet/desktop width) */}
        <div className="col-span-12 sm:col-span-6 xl:flex-[2.1] min-w-0">
          <div className="h-4 flex items-center justify-between mb-1">
            <span className="text-xs text-slate-400">
              {lang === 'da' ? 'Kategori' : 'Category'}
            </span>
            {!categoryManuallySet && name.trim().length >= 2 && (
              <span className="text-[10px] font-bold text-emerald-400 leading-none">✨ Auto</span>
            )}
          </div>
          <div className="h-[42px] [&>div]:space-y-0 [&>div]:h-full [&_button]:h-[42px] [&_button]:min-h-[42px] [&_button]:max-h-[42px] [&_button]:py-0 [&_input]:h-[42px] [&_input]:py-0">
            <CategoryCombobox
              categories={categories}
              value={category}
              onChange={(val) => {
                setCategory(val)
                setCategoryManuallySet(true)
              }}
              canManage={perms.canAccessDashboard}
              onCreateCategory={handleCreateCategory}
              onDeleteCategory={handleDeleteCategory}
              lang={lang}
            />
          </div>
        </div>

        {/* 3. Unit (2-per-row on mobile, 4-per-row on tablet, fixed w-24 on xl) */}
        <div className="col-span-6 sm:col-span-3 xl:w-24 shrink-0">
          <div className="h-4 flex items-center mb-1">
            <span className="text-xs text-slate-400">
              {lang === 'da' ? 'Enhed' : 'Unit'}
            </span>
          </div>
          <DynamicSelect
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="h-[42px] py-0 px-2 text-xs sm:text-sm"
          >
            {UNITS.map((u) => (
              <option key={u} value={u} className="bg-slate-900 text-white">
                {UNIT_ICONS[u] || '⚖️'} {u}
              </option>
            ))}
          </DynamicSelect>
        </div>

        {/* 4. Cost (DKK) */}
        <div className="col-span-6 sm:col-span-3 xl:w-24 shrink-0">
          <div className="h-4 flex items-center mb-1">
            <span className="text-xs text-slate-400 truncate">
              {lang === 'da' ? 'Pris (DKK)' : 'Cost (DKK)'}
            </span>
          </div>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={costPerUnit}
            onChange={(e) => setCostPerUnit(e.target.value)}
            className="w-full h-[42px] px-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white font-bold text-center xl:text-left focus:outline-none focus:border-emerald-400"
          />
        </div>

        {/* 5. Daily Target */}
        <div className="col-span-6 sm:col-span-3 xl:w-24 shrink-0">
          <div className="h-4 flex items-center mb-1">
            <span className="text-xs text-slate-400 truncate">
              {lang === 'da' ? `Mål (${unit})` : `Target (${unit})`}
            </span>
          </div>
          <input
            type="number"
            step="0.5"
            min="0"
            placeholder="5"
            value={parLevel}
            onChange={(e) => setParLevel(e.target.value)}
            className="w-full h-[42px] px-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white font-bold text-center xl:text-left focus:outline-none focus:border-emerald-400"
          />
        </div>

               {/* 6. Shelf Life (Days) */}
        <div className="col-span-6 sm:col-span-3 xl:w-24 shrink-0">
          <div className="h-4 flex items-center mb-1">
            <span className="text-xs text-slate-400 truncate">
              {lang === 'da' ? 'Holdb. (d)' : 'Life (days)'}
            </span>
          </div>
          <input
            type="number"
            step="1"
            min="1"
            placeholder="3"
            value={shelfLifeDays}
            onChange={(e) => {
              setShelfLifeDays(e.target.value)
              setShelfLifeManuallySet(true)
            }}
            className="w-full h-[42px] px-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white font-bold text-center xl:text-left focus:outline-none focus:border-emerald-400"
          />
        </div>

        {/* 7. Responsive Submit Button */}
        <div className="col-span-12 xl:w-auto shrink-0">
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="w-full xl:w-auto h-[42px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm whitespace-nowrap transition disabled:opacity-40"
          >
            {saving ? '...' : lang === 'da' ? '+ Tilføj Vare' : '+ Add Item'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <p className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 px-3 py-2 rounded-xl">
          {errorMsg}
        </p>
      )}
    </form>
  )
}
