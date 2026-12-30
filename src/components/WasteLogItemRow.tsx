'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/AuthContext'
import { useLanguage } from '@/lib/LanguageContext'
import { getPermissions } from '@/lib/permissions'
import {
  resolveWasteItemIcon,
  updateWasteLogEntry,
  deleteWasteLogEntry,
  type WasteLogEntry,
  type WasteReasonCode,
} from '@/lib/wasteLogService'

export type { WasteLogEntry }

export function WasteLogItemRow({
  entry,
  onUpdated,
  onDeleted,
}: {
  entry: WasteLogEntry
  onUpdated: (updated: WasteLogEntry) => void
  onDeleted: (id: string) => void
}) {
  const { role } = useAuth()
  const { lang } = useLanguage()

  const perms = getPermissions(role)
  const canManageWaste = perms.canEditWasteLog || perms.canDeleteWasteLog

  const displayName = entry.prep_items?.name || entry.custom_item_name || 'Logged Item'
  const displayUnit = entry.prep_items?.unit || ''
  const itemIcon = resolveWasteItemIcon(displayName)

  const unitCost =
    entry.prep_items?.cost_per_unit ??
    (entry.quantity > 0 ? Number(entry.total_cost || 0) / Number(entry.quantity) : 0)

  const [editing, setEditing] = useState(false)
  const [qty, setQty] = useState(String(entry.quantity))
  const [reason, setReason] = useState<WasteReasonCode>(entry.reason)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const reasonLabels: Record<WasteReasonCode, string> = {
    over_prep: lang === 'da' ? '📊 Overproduktion' : '📊 Over-Prep',
    expired: lang === 'da' ? '⏳ Udløbet' : '⏳ Expired',
    dropped_mistake: lang === 'da' ? '💥 Fejl / Tabt' : '💥 Mistake / Drop',
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault()
    const numQty = parseFloat(qty)
    if (isNaN(numQty) || numQty <= 0) return

    setSaving(true)
    const newTotalCost = Number((numQty * unitCost).toFixed(2))
    const err = await updateWasteLogEntry(entry.id, {
      quantity: numQty,
      reason,
      total_cost: newTotalCost,
    })
    setSaving(false)

    if (!err) {
      onUpdated({
        ...entry,
        quantity: numQty,
        reason,
        total_cost: newTotalCost,
      })
      setEditing(false)
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      lang === 'da'
        ? `Slet madspildspost for "${displayName}"?`
        : `Delete waste log entry for "${displayName}"?`
    )
    if (!confirmed) return

    setDeleting(true)
    const err = await deleteWasteLogEntry(entry.id)
    setDeleting(false)

    if (!err) {
      onDeleted(entry.id)
    }
  }

  if (editing && perms.canEditWasteLog) {
    return (
      <form
        onSubmit={handleSaveEdit}
        className="bg-slate-950/90 border border-amber-400/50 rounded-2xl p-3.5 space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
            <span>✏️ {lang === 'da' ? 'Rediger' : 'Edit'}:</span>
            <span>{itemIcon}</span>
            <span>{displayName}</span>
          </span>
          <span className="text-xs font-bold text-rose-400">
            -{Math.round((parseFloat(qty) || 0) * unitCost)} DKK
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="w-full p-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-extrabold"
            />
            {displayUnit && (
              <span className="text-xs font-bold text-slate-400 shrink-0">{displayUnit}</span>
            )}
          </div>

          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as WasteReasonCode)}
            className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold"
          >
            <option value="over_prep">{reasonLabels.over_prep}</option>
            <option value="expired">{reasonLabels.expired}</option>
            <option value="dropped_mistake">{reasonLabels.dropped_mistake}</option>
          </select>

          <div className="flex items-center justify-end gap-1.5">
            <button
              type="submit"
              disabled={saving}
              className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
            >
              {saving ? '...' : lang === 'da' ? '✓ Gem' : '✓ Save'}
            </button>
            <button
              type="button"
              onClick={() => {
                setQty(String(entry.quantity))
                setReason(entry.reason)
                setEditing(false)
              }}
              className="px-2.5 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
            >
              ✕
            </button>
          </div>
        </div>
      </form>
    )
  }

  return (
    <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <span className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-base shrink-0 select-none">
          {itemIcon}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-extrabold text-white text-sm truncate">{displayName}</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px] font-bold">
              {entry.quantity} {displayUnit}
            </span>
            <span className="text-[11px] text-amber-300/90 font-semibold">
              • {reasonLabels[entry.reason] || entry.reason}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {entry.logged_by || 'Chef'} •{' '}
            {new Date(entry.logged_at).toLocaleString('da-DK', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="text-xs font-extrabold text-rose-400 mr-1">
          -{Math.round(Number(entry.total_cost || 0))} DKK
        </span>

        {canManageWaste && (
          <div className="flex items-center gap-1">
            {perms.canEditWasteLog && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                title={lang === 'da' ? 'Rediger post' : 'Edit entry'}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-amber-500/20 border border-slate-700 hover:border-amber-400/50 text-amber-300 text-xs transition"
              >
                ✏️
              </button>
            )}

            {perms.canDeleteWasteLog && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                title={lang === 'da' ? 'Slet post' : 'Delete entry'}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 border border-slate-700 hover:border-rose-400/50 text-rose-300 text-xs transition disabled:opacity-40"
              >
                🗑️
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
