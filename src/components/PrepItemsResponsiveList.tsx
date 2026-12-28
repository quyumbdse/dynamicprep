'use client'

import { useState } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import {
  updatePrepItem,
  deletePrepItem,
  ITEM_CATEGORIES,
  type PrepItem,
} from '@/lib/prepItemService'

export function PrepItemsResponsiveList({
  items,
  restaurantName,
  onUpdated,
  onDeleted,
}: {
  items: PrepItem[]
  restaurantName: string
  onUpdated: (item: PrepItem) => void
  onDeleted: (id: string) => void
}) {
  const { lang } = useLanguage()

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editCategory, setEditCategory] = useState('')
  const [editCost, setEditCost] = useState('')
  const [editPar, setEditPar] = useState('')

  function startEdit(item: PrepItem) {
    setEditingId(item.id)
    setEditCategory(item.category || ITEM_CATEGORIES[0])
    setEditCost(String(item.cost_per_unit))
    setEditPar(String(item.default_par_level))
  }

  async function saveEdit(item: PrepItem) {
    const numCost = parseFloat(editCost)
    const numPar = parseFloat(editPar)
    if (isNaN(numCost) || numCost < 0 || isNaN(numPar) || numPar < 0) return

    const err = await updatePrepItem(item.id, {
      category: editCategory,
      cost_per_unit: numCost,
      default_par_level: numPar,
    })

    if (!err) {
      onUpdated({
        ...item,
        category: editCategory,
        cost_per_unit: numCost,
        default_par_level: numPar,
      })
      setEditingId(null)
    }
  }

  async function handleDelete(item: PrepItem) {
    const ok = window.confirm(
      lang === 'da'
        ? `Slet varen "${item.name}" fra ${restaurantName}?`
        : `Delete "${item.name}" from ${restaurantName}?`
    )
    if (!ok) return

    const err = await deletePrepItem(item.id)
    if (!err) onDeleted(item.id)
  }

  return (
    <>
      {/* MOBILE & TABLET TOUCH CARDS (< 768px) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
        {items.map((item) => {
          const isEditing = editingId === item.id
          return (
            <div
              key={item.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-400 block">
                    {item.category}
                  </span>
                  <h3 className="text-base font-extrabold text-white truncate">{item.name}</h3>
                </div>

                {!isEditing && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-amber-500/20 text-amber-300 text-xs font-bold"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-rose-300 text-xs font-bold"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <div>
                    <span className="block text-[10px] text-slate-400 mb-1">
                      {lang === 'da' ? 'Kategori' : 'Category'}
                    </span>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="w-full p-2 rounded-xl bg-slate-800 border border-amber-400/50 text-white text-xs font-bold"
                    >
                      {ITEM_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <span className="block text-[10px] text-slate-400 mb-1">DKK / {item.unit}</span>
                      <input
                        type="number"
                        step="0.01"
                        value={editCost}
                        onChange={(e) => setEditCost(e.target.value)}
                        className="w-full p-2 rounded-xl bg-slate-800 border border-amber-400/50 text-white text-xs font-extrabold"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400 mb-1">Par ({item.unit})</span>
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
                      Cancel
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
                    <span className="block text-[10px] text-slate-400">
                      {lang === 'da' ? 'Enhedspris' : 'Unit Price'}
                    </span>
                    <span className="font-extrabold text-emerald-300">
                      {item.cost_per_unit} DKK / {item.unit}
                    </span>
                  </div>
                  <div className="bg-slate-950/60 rounded-xl p-2.5">
                    <span className="block text-[10px] text-slate-400">
                      {lang === 'da' ? 'Dagligt Par' : 'Daily Par'}
                    </span>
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

      {/* DESKTOP DATA TABLE (>= 768px) */}
      <div className="hidden md:block bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/80 border-b border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              <th className="py-3.5 px-5">{lang === 'da' ? 'Vare' : 'Item'}</th>
              <th className="py-3.5 px-4">{lang === 'da' ? 'Kategori' : 'Category'}</th>
              <th className="py-3.5 px-4">{lang === 'da' ? 'Pris (DKK)' : 'Unit Price'}</th>
              <th className="py-3.5 px-4">{lang === 'da' ? 'Dagligt Par' : 'Daily Par'}</th>
              <th className="py-3.5 px-5 text-right">{lang === 'da' ? 'Handling' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-sm">
            {items.map((item) => {
              const isEditing = editingId === item.id
              return (
                <tr key={item.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3.5 px-5 font-extrabold text-white">{item.name}</td>
                  <td className="py-3.5 px-4">
                    {isEditing ? (
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="p-1.5 rounded-lg bg-slate-800 border border-amber-400 text-white text-xs font-bold"
                      >
                        {ITEM_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold">
                        {item.category}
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
                                                <span className="text-xs text-slate-400">DKK/{item.unit}</span>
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
                        <span className="text-xs text-slate-400">{item.unit}</span>
                      </div>
                    ) : (
                      <span className="font-bold text-slate-200">
                        {item.default_par_level} {item.unit}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    {isEditing ? (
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
                          title={lang === 'da' ? 'Rediger kategori, pris & par' : 'Edit category, price & par'}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-amber-500/20 border border-slate-700 hover:border-amber-400/50 text-amber-300 text-xs transition"
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          title={lang === 'da' ? 'Slet vare' : 'Delete item'}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-rose-500/20 border border-slate-700 hover:border-rose-400/50 text-rose-300 text-xs transition"
                        >
                          🗑️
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

