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

export function PrepItemMobileCards({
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
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
      {items.map((item) => {
        const isEditing = ctrl.editingId === item.id
        const isConfirmingDelete = ctrl.confirmDeleteId === item.id
        const catIcon = ctrl.resolveCategoryIcon(item.category)
        const itemIcon = ctrl.resolveItemIcon(item)
        const shelfLife = ctrl.resolveShelfLife(item)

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
                  {catIcon} {item.category}
                </span>
                <h3 className="text-base font-extrabold text-white flex items-center gap-1.5 min-w-0 mt-0.5">
                  <span className="shrink-0 select-none">{itemIcon}</span>
                  <span className="truncate">{item.name}</span>
                </h3>
              </div>

              {!isEditing && !isConfirmingDelete && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => ctrl.startEdit(item)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-amber-500/20 border border-slate-700 text-amber-300 text-xs font-extrabold transition"
                  >
                    ✏️ {lang === 'da' ? 'Ret' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => ctrl.setConfirmDeleteId(item.id)}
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
                    disabled={ctrl.deleting}
                    onClick={() => ctrl.handleConfirmDelete(item)}
                    className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 text-xs font-extrabold transition"
                  >
                    {ctrl.deleting ? '...' : lang === 'da' ? 'Ja, slet' : 'Yes, Remove'}
                  </button>
                  <button
                    type="button"
                    onClick={() => ctrl.setConfirmDeleteId(null)}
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
                      value={ctrl.editCategory}
                      onChange={(e) => ctrl.setEditCategory(e.target.value)}
                      className="py-2 text-xs"
                    >
                      {ctrl.dropdownCategories.map((cat) => (
                        <option key={cat.name} value={cat.name} className="bg-slate-900 text-white">
                          {cat.icon} {cat.name}
                        </option>
                      ))}
                    </DynamicSelect>
                  </div>

                  <div className="col-span-5">
                    <span className="block text-[10px] text-slate-400 mb-1">{labels.unit}</span>
                    <DynamicSelect
                      value={ctrl.editUnit}
                      onChange={(e) => ctrl.setEditUnit(e.target.value)}
                      className="py-2 text-xs"
                    >
                      {ITEM_UNITS.map((u) => (
                        <option key={u} value={u} className="bg-slate-900 text-white">
                          {UNIT_ICONS[u] || '⚖️'} {u}
                        </option>
                      ))}
                    </DynamicSelect>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="block text-[10px] text-slate-400 mb-1">
                      {labels.price}
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={ctrl.editCost}
                      onChange={(e) => ctrl.setEditCost(e.target.value)}
                      className="w-full p-2 rounded-xl bg-slate-800 border border-amber-400/50 text-white text-xs font-extrabold"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 mb-1">
                      {labels.target}
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      value={ctrl.editPar}
                      onChange={(e) => ctrl.setEditPar(e.target.value)}
                      className="w-full p-2 rounded-xl bg-slate-800 border border-amber-400/50 text-white text-xs font-extrabold"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 mb-1">
                      {lang === 'da' ? 'Holdb. (d)' : 'Life (d)'}
                    </span>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      value={ctrl.editShelfLife}
                      onChange={(e) => ctrl.setEditShelfLife(e.target.value)}
                      className="w-full p-2 rounded-xl bg-slate-800 border border-amber-400/50 text-white text-xs font-extrabold"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => ctrl.setEditingId(null)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 font-bold"
                  >
                    {lang === 'da' ? 'Annuller' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={() => ctrl.saveEdit(item)}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-extrabold"
                  >
                    ✓ {lang === 'da' ? 'Gem' : 'Save'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-xs">
                <div className="bg-slate-950/60 rounded-xl p-2">
                  <span className="block text-[10px] text-slate-400">{labels.price}</span>
                  <span className="font-extrabold text-emerald-300">
                    {item.cost_per_unit} DKK/{item.unit}
                  </span>
                </div>
                <div className="bg-slate-950/60 rounded-xl p-2">
                  <span className="block text-[10px] text-slate-400">{labels.target}</span>
                  <span className="font-extrabold text-white">
                    {item.default_par_level} {item.unit}
                  </span>
                </div>
                <div className="bg-slate-950/60 rounded-xl p-2">
                  <span className="block text-[10px] text-slate-400">
                    {lang === 'da' ? 'Holdbarhed' : 'Shelf Life'}
                  </span>
                  <span className="font-extrabold text-amber-300">
                    ⏳ {shelfLife} {lang === 'da' ? 'd' : 'd'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
