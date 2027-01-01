'use client'

import { useLanguage } from '@/lib/context/LanguageContext'
import { DynamicSelect } from '@/components/shared/DynamicSelect'
import { FormField } from '@/components/ui/FormField'
import { UI } from '@/lib/core/uiClasses'
import { UNIT_ICONS } from '@/lib/config/iconRegistry'
import {
  ITEM_UNITS,
  ITEM_FIELD_LABELS,
  type PrepItem,
  type CategoryOption,
} from '@/lib/services/prepItemService'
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

  const compactInput =
    'w-full p-2 rounded-xl bg-slate-800 border border-amber-400/50 text-white text-xs font-extrabold focus:outline-none focus:border-amber-300'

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
                  <button type="button" onClick={() => ctrl.startEdit(item)} className={UI.btnEdit}>
                    ✏️ {lang === 'da' ? 'Ret' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => ctrl.setConfirmDeleteId(item.id)}
                    className={UI.btnDelete}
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
                    className={UI.btnGhost}
                  >
                    {lang === 'da' ? 'Annuller' : 'Cancel'}
                  </button>
                </div>
              </div>
            ) : isEditing ? (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="grid grid-cols-12 gap-2">
                  <FormField label={labels.category} className="col-span-7">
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
                  </FormField>

                  <FormField label={labels.unit} className="col-span-5">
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
                  </FormField>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <FormField label={labels.price}>
                    <input
                      type="number"
                      step="0.01"
                      value={ctrl.editCost}
                      onChange={(e) => ctrl.setEditCost(e.target.value)}
                      className={compactInput}
                    />
                  </FormField>

                  <FormField label={labels.target}>
                    <input
                      type="number"
                      step="0.5"
                      value={ctrl.editPar}
                      onChange={(e) => ctrl.setEditPar(e.target.value)}
                      className={compactInput}
                    />
                  </FormField>

                  <FormField label={lang === 'da' ? 'Holdb. (d)' : 'Life (d)'}>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      value={ctrl.editShelfLife}
                      onChange={(e) => ctrl.setEditShelfLife(e.target.value)}
                      className={compactInput}
                    />
                  </FormField>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => ctrl.setEditingId(null)}
                    className={UI.btnGhost}
                  >
                    {lang === 'da' ? 'Annuller' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={() => ctrl.saveEdit(item)}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition"
                  >
                    ✓ {lang === 'da' ? 'Gem' : 'Save'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-xs">
                <div className={`${UI.subPanel} p-2`}>
                  <span className="block text-[10px] text-slate-400">{labels.price}</span>
                  <span className="font-extrabold text-emerald-300">
                    {item.cost_per_unit} DKK/{item.unit}
                  </span>
                </div>
                <div className={`${UI.subPanel} p-2`}>
                  <span className="block text-[10px] text-slate-400">{labels.target}</span>
                  <span className="font-extrabold text-white">
                    {item.default_par_level} {item.unit}
                  </span>
                </div>
                <div className={`${UI.subPanel} p-2`}>
                  <span className="block text-[10px] text-slate-400">
                    {lang === 'da' ? 'Holdbarhed' : 'Shelf Life'}
                  </span>
                  <span className="font-extrabold text-amber-300">⏳ {shelfLife} d</span>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
