'use client'

import { useState, useCallback, useMemo } from 'react'
import { getCategoryIcon, suggestIconForText, inferPresetStorage } from '@/lib/config/iconRegistry'
import {
  updatePrepItem,
  deletePrepItem,
  type PrepItem,
  type CategoryOption,
} from '@/lib/services/prepItemService'

export function usePrepItemRowState({
  items,
  categories,
  onUpdated,
  onDeleted,
}: {
  items: PrepItem[]
  categories: CategoryOption[]
  onUpdated: (item: PrepItem) => void
  onDeleted: (deletedItem: PrepItem) => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [editCategory, setEditCategory] = useState('')
  const [editUnit, setEditUnit] = useState('kg')
  const [editCost, setEditCost] = useState('')
  const [editPar, setEditPar] = useState('')
  const [editShelfLife, setEditShelfLife] = useState('3')

  const resolveCategoryIcon = useCallback(
    (catName: string) => {
      const custom = categories.find(
        (c) => c.name.toLowerCase() === (catName || '').toLowerCase()
      )?.icon
      if (custom && custom !== '📦') return custom
      return getCategoryIcon(catName)
    },
    [categories]
  )

  const resolveItemIcon = useCallback(
    (item: PrepItem) => suggestIconForText(item.name, resolveCategoryIcon(item.category)),
    [resolveCategoryIcon]
  )

  const resolveShelfLife = useCallback((item: PrepItem) => {
    if (item.shelf_life_days != null && Number(item.shelf_life_days) > 0) {
      return Number(item.shelf_life_days)
    }
    return inferPresetStorage(item.name).shelfLifeDays
  }, [])

  const dropdownCategories = useMemo(() => {
    const seen = new Set<string>()
    const filtered: CategoryOption[] = []

    const activeNames = [...items.map((i) => i.category), editCategory]

    for (const rawName of activeNames) {
      const cleanName = (rawName || '').trim()
      const key = cleanName.toLowerCase()
      if (!key || seen.has(key)) continue
      seen.add(key)
      filtered.push({
        name: cleanName,
        icon: resolveCategoryIcon(cleanName),
      })
    }

    return filtered
  }, [items, editCategory, resolveCategoryIcon])

  function startEdit(item: PrepItem) {
    setConfirmDeleteId(null)
    setEditingId(item.id)
    setEditCategory(item.category || categories[0]?.name || 'Meat & Poultry')
    setEditUnit(item.unit || 'kg')
    setEditCost(String(item.cost_per_unit))
    setEditPar(String(item.default_par_level ?? 0))
    setEditShelfLife(String(resolveShelfLife(item)))
  }

  async function saveEdit(item: PrepItem) {
    const numCost = parseFloat(editCost)
    const numPar = parseFloat(editPar)
    const numLife = parseInt(editShelfLife, 10)
    if (isNaN(numCost) || numCost < 0 || isNaN(numPar) || numPar < 0) return

    const validLife = !isNaN(numLife) && numLife > 0 ? numLife : resolveShelfLife(item)

    const err = await updatePrepItem(item.id, {
      name: item.name,
      category: editCategory,
      unit: editUnit,
      cost_per_unit: numCost,
      default_par_level: numPar,
      shelf_life_days: validLife,
    })

    if (!err) {
      onUpdated({
        ...item,
        category: editCategory,
        unit: editUnit,
        cost_per_unit: numCost,
        default_par_level: numPar,
        shelf_life_days: validLife,
      })
      setEditingId(null)
    }
  }

  async function handleConfirmDelete(item: PrepItem) {
    setDeleting(true)
    const err = await deletePrepItem(item.id)
    setDeleting(false)

    if (!err) {
      setConfirmDeleteId(null)
      onDeleted(item)
    }
  }

  return {
    editingId,
    setEditingId,
    confirmDeleteId,
    setConfirmDeleteId,
    deleting,
    editCategory,
    setEditCategory,
    editUnit,
    setEditUnit,
    editCost,
    setEditCost,
    editPar,
    setEditPar,
    editShelfLife,
    setEditShelfLife,
    dropdownCategories,
    resolveCategoryIcon,
    resolveItemIcon,
    resolveShelfLife,
    startEdit,
    saveEdit,
    handleConfirmDelete,
  }
}

export type PrepItemRowController = ReturnType<typeof usePrepItemRowState>
