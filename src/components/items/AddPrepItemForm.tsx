'use client'

import { useState, useEffect, useMemo } from 'react'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useAuth } from '@/lib/context/AuthContext'
import { getPermissions } from '@/lib/core/permissions'
import { deleteRestaurantCategory, type CategoryOption } from '@/lib/services/prepItemService'
import {
  CATEGORY_ICONS,
  UNIT_ICONS,
  getCategoryIcon,
  suggestIconForText,
  inferItemCategory,
  inferPresetStorage,
  getBatchPresetsFromRegistry,
  type RegistryBatchPreset,
} from '@/lib/config/iconRegistry'
import { ensureAndCreateCategory, insertNewPrepItem } from '@/lib/services/itemFormService'
import { ItemNameAutocomplete } from '@/components/shared/ItemNameAutocomplete'
import { CategoryCombobox } from '@/components/shared/CategoryCombobox'
import { DynamicSelect } from '@/components/shared/DynamicSelect'
import { FormField } from '@/components/ui/FormField'
import { UI } from '@/lib/core/uiClasses'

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
  const [category, setCategory] = useState(categories[0]?.name || 'Meat & Poultry')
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

  const resolvedCategories = useMemo(() => {
    if (!category || categories.some((c) => c.name.toLowerCase() === category.toLowerCase())) {
      return categories
    }
    return [
      ...categories,
      { name: category, icon: CATEGORY_ICONS[category] || getCategoryIcon(category), isCustom: false },
    ]
  }, [categories, category])

  const activeIcon = useMemo(() => {
    const exact = presets.find((p) => p.name.toLowerCase() === name.trim().toLowerCase())
    const catIcon =
      resolvedCategories.find((c) => c.name.toLowerCase() === category.toLowerCase())?.icon ||
      CATEGORY_ICONS[category] ||
      getCategoryIcon(category)
    return exact?.icon || suggestIconForText(name, catIcon || '🧂')
  }, [presets, name, category, resolvedCategories])

  function applyAutoCategory(targetName: string, suggestedCat?: string) {
    const detected = suggestedCat || inferItemCategory(targetName, 'Kitchen Staples')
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
    <form onSubmit={handleSubmit} className={`${UI.card} p-4 sm:p-5 space-y-3 no-print`}>
      <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-400">
        + {lang === 'da' ? 'Tilføj Ny Vare & Pris' : 'Add New Item & Price'}
      </h2>

      <div className="grid grid-cols-12 gap-2.5 xl:flex xl:items-end xl:gap-2">
        <FormField
          label={lang === 'da' ? 'Varenavn *' : 'Item Name *'}
          className="col-span-12 sm:col-span-6 xl:flex-[2.4] min-w-0"
        >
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
        </FormField>

        <FormField
          label={lang === 'da' ? 'Kategori' : 'Category'}
          badge={
            !categoryManuallySet && name.trim().length >= 2 ? (
              <span className="text-[10px] font-bold text-emerald-400 leading-none">✨ Auto</span>
            ) : undefined
          }
          className="col-span-12 sm:col-span-6 xl:flex-[2.1] min-w-0"
        >
          <CategoryCombobox
            categories={resolvedCategories}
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
        </FormField>

        <FormField
          label={lang === 'da' ? 'Enhed' : 'Unit'}
          className="col-span-6 sm:col-span-3 xl:w-24 shrink-0"
        >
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
        </FormField>

        <FormField
          label={lang === 'da' ? 'Pris (DKK)' : 'Cost (DKK)'}
          className="col-span-6 sm:col-span-3 xl:w-24 shrink-0"
        >
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={costPerUnit}
            onChange={(e) => setCostPerUnit(e.target.value)}
            className={UI.inputCompact}
          />
        </FormField>

        <FormField
          label={lang === 'da' ? `Mål (${unit})` : `Target (${unit})`}
          className="col-span-6 sm:col-span-3 xl:w-24 shrink-0"
        >
          <input
            type="number"
            step="0.5"
            min="0"
            placeholder="5"
            value={parLevel}
            onChange={(e) => setParLevel(e.target.value)}
            className={UI.inputCompact}
          />
        </FormField>

        <FormField
          label={lang === 'da' ? 'Holdb. (d)' : 'Life (days)'}
          className="col-span-6 sm:col-span-3 xl:w-24 shrink-0"
        >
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
            className={UI.inputCompact}
          />
        </FormField>

        <div className="col-span-12 xl:w-auto shrink-0">
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className={`w-full xl:w-auto ${UI.btnPrimary}`}
          >
            {saving ? '...' : lang === 'da' ? '+ Tilføj Vare' : '+ Add Item'}
          </button>
        </div>
      </div>

      {errorMsg && <p className={UI.bannerError}>{errorMsg}</p>}
    </form>
  )
}
