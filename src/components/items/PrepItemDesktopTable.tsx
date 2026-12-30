'use client'

import { useLanguage } from '@/lib/LanguageContext'
import { DynamicSelect } from '@/components/DynamicSelect'
import { UNIT_ICONS } from '@/lib/iconRegistry'
import {
  ITEM_UNITS,
  ITEM_FIELD_LABELS,
  type PrepItem,
  type CategoryOption,
} from '@/lib/prepItemService'
import { type PrepItemRowController } from '@/components/items/usePrepItemRowState'

export function PrepItemDesktopTable({
  items,
  ctrl,
}: {
  items: PrepItem[]
  categories?: CategoryOption[]
  ctrl: PrepItemRowController
}) {
  const { lang } = useLanguage()
  const labels = ITEM_FIELD_LABELS[lang]

  return (
    <div className="hidden md:block bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-950/80 border-b border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            <th className="py-3.5 px-5">{labels.name}</th>
            <th className="py-3.5 px-4">{labels.category}</th>
            <th className="py-3.5 px-4">{labels.unit}</th>
            <th className="py-3.5 px-4">{labels.price}</th>
            <th className="py-3.5 px-4">{labels.target}</th>
            <th className="py-3.5 px-4">{lang === 'da' ? 'Holdbarhed' : 'Shelf Life'}</th>
            <th className="py-3.5 px-5 text-right">{labels.actions}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/80 text-sm">
          {items.map((item) => {
            const isEditing = ctrl.editingId === item.id
            const isConfirmingDelete = ctrl.confirmDeleteId === item.id
            const catIcon = ctrl.resolveCategoryIcon(item.category)
            const itemIcon = ctrl.resolveItemIcon(item)
            const shelfLife = ctrl.resolveShelfLife(item)

            return (
              <tr
                key={item.id}
                className={`transition ${
                  isConfirmingDelete ? 'bg-rose-950/20' : 'hover:bg-slate-800/40'
                }`}
              >
                <td className="py-3.5 px-5 font-extrabold text-white">
                  <span className="inline-flex items-center gap-2">
                    <span className="text-base select-none">{itemIcon}</span>
                    <span>{item.name}</span>
                  </span>
                </td>

                <td className="py-3.5 px-4">
                  {isEditing ? (
                    <div className="min-w-[165px]">
                      <DynamicSelect
                        value={ctrl.editCategory}
                        onChange={(e) => ctrl.setEditCategory(e.target.value)}
                        className="py-1.5 text-xs"
                      >
                        {ctrl.dropdownCategories.map((cat) => (
                          <option key={cat.name} value={cat.name} className="bg-slate-900 text-white">
                            {cat.icon} {cat.name}
                          </option>
                        ))}
                      </DynamicSelect>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold">
                      <span>{catIcon}</span>
                      <span>{item.category}</span>
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-4">
                  {isEditing ? (
                    <div className="min-w-[95px]">
                      <DynamicSelect
                        value={ctrl.editUnit}
                        onChange={(e) => ctrl.setEditUnit(e.target.value)}
                        className="py-1.5 text-xs"
                      >
                        {ITEM_UNITS.map((u) => (
                          <option key={u} value={u} className="bg-slate-900 text-white">
                            {UNIT_ICONS[u] || '⚖️'} {u}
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
                        value={ctrl.editCost}
                        onChange={(e) => ctrl.setEditCost(e.target.value)}
                        className="w-20 p-1.5 rounded-lg bg-slate-800 border border-amber-400 text-white text-xs font-extrabold"
                      />
                      <span className="text-xs text-slate-400">DKK</span>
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
                        value={ctrl.editPar}
                        onChange={(e) => ctrl.setEditPar(e.target.value)}
                        className="w-16 p-1.5 rounded-lg bg-slate-800 border border-amber-400 text-white text-xs font-extrabold text-center"
                      />
                      <span className="text-xs text-slate-400">{ctrl.editUnit}</span>
                    </div>
                  ) : (
                    <span className="font-bold text-slate-200">
                      {item.default_par_level} {item.unit}
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-4">
                  {isEditing ? (
                    <div className="inline-flex items-center gap-1">
                      <input
                        type="number"
                        step="1"
                        min="1"
                        value={ctrl.editShelfLife}
                        onChange={(e) => ctrl.setEditShelfLife(e.target.value)}
                        className="w-16 p-1.5 rounded-lg bg-slate-800 border border-amber-400 text-white text-xs font-extrabold text-center"
                      />
                      <span className="text-xs text-slate-400">d</span>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-extrabold">
                      ⏳ {shelfLife}d
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-5 text-right">
                  {isConfirmingDelete ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={ctrl.deleting}
                        onClick={() => ctrl.handleConfirmDelete(item)}
                        className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 font-extrabold text-xs transition"
                      >
                        {ctrl.deleting
                          ? '...'
                          : lang === 'da'
                          ? '⚠️ Bekræft Slet'
                          : '⚠️ Confirm Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => ctrl.setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
                      >
                        {lang === 'da' ? 'Annuller' : 'Cancel'}
                      </button>
                    </div>
                  ) : isEditing ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => ctrl.saveEdit(item)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
                      >
                        ✓ {lang === 'da' ? 'Gem' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => ctrl.setEditingId(null)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => ctrl.startEdit(item)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500/20 border border-slate-700 text-amber-300 text-xs font-extrabold transition"
                      >
                        ✏️ {lang === 'da' ? 'Ret' : 'Edit'}
                      </button>
                      <button
                        type="button"
                                                onClick={() => ctrl.setConfirmDeleteId(item.id)}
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
  )
}
