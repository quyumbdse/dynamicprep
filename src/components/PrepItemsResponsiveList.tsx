'use client'

import { useState } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { DynamicSelect } from '@/components/DynamicSelect'
import { CATEGORY_ICONS, UNIT_ICONS } from '@/lib/iconRegistry'
import {
  updatePrepItem,
  deletePrepItem,
  ITEM_UNITS,
  ITEM_FIELD_LABELS,
  type PrepItem,
  type CategoryOption,
} from '@/lib/prepItemService'

export function PrepItemsResponsiveList({
  items,
  categories,
  onUpdated,
  onDeleted,
}: {
  items: PrepItem[]
  categories: CategoryOption[]
  restaurantName?: string
  onUpdated: (item: PrepItem) => void
  onDeleted: (deletedItem: PrepItem) => void
}) {
  const { lang } = useLanguage()
  const labels = ITEM_FIELD_LABELS[lang]

  const [editingId, setEditingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [editCategory, setEditCategory] = useState('')
  const [editUnit, setEditUnit] = useState('kg')
  const [editCost, setEditCost] = useState('')
  const [editPar, setEditPar] = useState('')

  function getCategoryIcon(catName: string) {
    return (
      categories.find((c) => c.name === catName)?.icon ||
      CATEGORY_ICONS[catName] ||
      '📦'
    )
  }

  function startEdit(item: PrepItem) {
    setConfirmDeleteId(null)
    setEditingId(item.id)
    setEditCategory(item.category || categories[0]?.name || 'Protein & Seafood')
    setEditUnit(item.unit || 'kg')
    setEditCost(String(item.cost_per_unit))
    setEditPar(String(item.default_par_level))
  }

  async function saveEdit(item: PrepItem) {
    const numCost = parseFloat(editCost)
    const numPar = parseFloat(editPar)
    if (isNaN(numCost) || numCost < 0 || isNaN(numPar) || numPar < 0) return

    const err = await updatePrepItem(item.id, {
      name: item.name,
      category: editCategory,
      unit: editUnit,
      cost_per_unit: numCost,
      default_par_level: numPar,
    })

    if (!err) {
      onUpdated({
        ...item,
        category: editCategory,
        unit: editUnit,
        cost_per_unit: numCost,
        default_par_level: numPar,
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

  return (
    <>
      {/* MOBILE & TABLET CARDS (< 768px) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
        {items.map((item) => {
          const isEditing = editingId === item.id
          const isConfirmingDelete = confirmDeleteId === item.id

          return (
            <div
              key={item.id}
              className={`bg-slate-900 border rounded-2xl p-4 space-y-3 shadow-md transition ${
                isConfirmingDelete ? 'border-rose-500/60 bg-rose-950/10' : 'border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-400 block">
                    {getCategoryIcon(item.category)} {item.category}
                  </span>
                  <h3 className="text-base font-extrabold text-white truncate">{item.name}</h3>
                </div>

                {!isEditing && !isConfirmingDelete && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-amber-500/20 border border-slate-700 text-amber-300 text-xs font-extrabold transition"
                    >
                      ✏️ {lang === 'da' ? 'Ret' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-extrabold transition"
                    >
                      🗑️ {lang === 'da' ? 'Slet' : 'Delete'}
                    </button>
                  </div>
                )}
              </div>

              {isConfirmingDelete ? (
                <div className="pt-2 border-t border-rose-500/30 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-rose-300">
                    {lang === 'da' ? 'Slet denne vare?' : 'Remove this item?'}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={() => handleConfirmDelete(item)}
                      className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 text-xs font-extrabold transition"
                    >
                      {deleting ? '...' : lang === 'da' ? 'Ja, slet' : 'Yes, Remove'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 font-bold"
                    >
                      {lang === 'da' ? 'Annuller' : 'Cancel'}
                    </button>
                  </div>
                </div>
              ) : isEditing ? (
                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-7">
                      <span className="block text-[10px] text-slate-400 mb-1">{labels.category}</span>
                      <DynamicSelect
                        leadingIcon={getCategoryIcon(editCategory)}
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="py-2 text-xs"
                      >
                        {categories.map((cat) => (
                          <option key={cat.name} value={cat.name} className="bg-slate-900 text-white">
                            {cat.name}
                          </option>
                        ))}
                      </DynamicSelect>
                    </div>

                    <div className="col-span-5">
                      <span className="block text-[10px] text-slate-400 mb-1">{labels.unit}</span>
                      <DynamicSelect
                        leadingIcon={UNIT_ICONS[editUnit] || '⚖️'}
                        value={editUnit}
                        onChange={(e) => setEditUnit(e.target.value)}
                        className="py-2 text-xs"
                      >
                        {ITEM_UNITS.map((u) => (
                          <option key={u} value={u} className="bg-slate-900 text-white">
                            {u}
                          </option>
                        ))}
                      </DynamicSelect>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <span className="block text-[10px] text-slate-400 mb-1">
                        {labels.price} ({editUnit})
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        value={editCost}
                        onChange={(e) => setEditCost(e.target.value)}
                        className="w-full p-2 rounded-xl bg-slate-800 border border-amber-400/50 text-white text-xs font-extrabold"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400 mb-1">
                        {labels.target} ({editUnit})
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        value={editPar}
                        onChange={(e) => setEditPar(e.target.value)}
                        className="w-full p-2 rounded-xl bg-slate-800 border border-amber-400/50 text-white text-xs font-extrabold"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 font-bold"
                    >
                      {lang === 'da' ? 'Annuller' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={() => saveEdit(item)}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-extrabold"
                    >
                      ✓ {lang === 'da' ? 'Gem' : 'Save'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-xs">
                  <div className="bg-slate-950/60 rounded-xl p-2.5">
                    <span className="block text-[10px] text-slate-400">{labels.price}</span>
                    <span className="font-extrabold text-emerald-300">
                      {item.cost_per_unit} DKK / {item.unit}
                    </span>
                  </div>
                                   <div className="bg-slate-950/60 rounded-xl p-2.5">
                    <span className="block text-[10px] text-slate-400">{labels.target}</span>
                    <span className="font-extrabold text-white">
                      {item.default_par_level} {item.unit}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* DESKTOP TABLE (>= 768px) */}
      <div className="hidden md:block bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/80 border-b border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              <th className="py-3.5 px-5">{labels.name}</th>
              <th className="py-3.5 px-4">{labels.category}</th>
              <th className="py-3.5 px-4">{labels.unit}</th>
              <th className="py-3.5 px-4">{labels.price}</th>
              <th className="py-3.5 px-4">{labels.target}</th>
              <th className="py-3.5 px-5 text-right">{labels.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-sm">
            {items.map((item) => {
              const isEditing = editingId === item.id
              const isConfirmingDelete = confirmDeleteId === item.id

              return (
                <tr
                  key={item.id}
                  className={`transition ${
                    isConfirmingDelete ? 'bg-rose-950/20' : 'hover:bg-slate-800/40'
                  }`}
                >
                  <td className="py-3.5 px-5 font-extrabold text-white">{item.name}</td>
                  <td className="py-3.5 px-4">
                    {isEditing ? (
                      <div className="min-w-[165px]">
                        <DynamicSelect
                          leadingIcon={getCategoryIcon(editCategory)}
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                          className="py-1.5 text-xs"
                        >
                          {categories.map((cat) => (
                            <option key={cat.name} value={cat.name} className="bg-slate-900 text-white">
                              {cat.name}
                            </option>
                          ))}
                        </DynamicSelect>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold">
                        <span>{getCategoryIcon(item.category)}</span>
                        <span>{item.category}</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    {isEditing ? (
                      <div className="min-w-[105px]">
                        <DynamicSelect
                          leadingIcon={UNIT_ICONS[editUnit] || '⚖️'}
                          value={editUnit}
                          onChange={(e) => setEditUnit(e.target.value)}
                          className="py-1.5 text-xs"
                        >
                          {ITEM_UNITS.map((u) => (
                            <option key={u} value={u} className="bg-slate-900 text-white">
                              {u}
                            </option>
                          ))}
                        </DynamicSelect>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/80 text-slate-300 text-xs font-bold">
                        <span>{UNIT_ICONS[item.unit] || '⚖️'}</span>
                        <span>{item.unit}</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    {isEditing ? (
                      <div className="inline-flex items-center gap-1.5">
                        <input
                          type="number"
                          step="0.01"
                          value={editCost}
                          onChange={(e) => setEditCost(e.target.value)}
                          className="w-24 p-1.5 rounded-lg bg-slate-800 border border-amber-400 text-white text-xs font-extrabold"
                        />
                        <span className="text-xs text-slate-400">DKK/{editUnit}</span>
                      </div>
                    ) : (
                      <span className="font-extrabold text-emerald-300">
                        {item.cost_per_unit} DKK / {item.unit}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    {isEditing ? (
                      <div className="inline-flex items-center gap-1.5">
                        <input
                          type="number"
                          step="0.5"
                          value={editPar}
                          onChange={(e) => setEditPar(e.target.value)}
                          className="w-20 p-1.5 rounded-lg bg-slate-800 border border-amber-400 text-white text-xs font-extrabold text-center"
                        />
                        <span className="text-xs text-slate-400">{editUnit}</span>
                      </div>
                    ) : (
                      <span className="font-bold text-slate-200">
                        {item.default_par_level} {item.unit}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    {isConfirmingDelete ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={() => handleConfirmDelete(item)}
                          className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 font-extrabold text-xs transition"
                        >
                          {deleting
                            ? '...'
                            : lang === 'da'
                            ? '⚠️ Bekræft Slet'
                            : '⚠️ Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
                        >
                          {lang === 'da' ? 'Annuller' : 'Cancel'}
                        </button>
                      </div>
                    ) : isEditing ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => saveEdit(item)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
                        >
                          ✓ {lang === 'da' ? 'Gem' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500/20 border border-slate-700 text-amber-300 text-xs font-extrabold transition"
                        >
                          ✏️ {lang === 'da' ? 'Ret' : 'Edit'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-extrabold transition"
                        >
                          🗑️ {lang === 'da' ? 'Slet' : 'Delete'}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
