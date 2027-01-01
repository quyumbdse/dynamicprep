'use client'

import { DEFAULT_SAMPLE_TENANT_ID, type TenantRow } from '@/lib/services/adminService'
import { UI } from '@/lib/core/uiClasses'

export function TenantCard({
  tenant,
  deleting,
  onInspect,
  onDelete,
}: {
  tenant: TenantRow
  deleting: boolean
  onInspect: (id: string) => void
  onDelete: (tenant: TenantRow) => void
}) {
  const isDefault = tenant.id === DEFAULT_SAMPLE_TENANT_ID
  const createdStr = new Date(tenant.created_at).toLocaleDateString('da-DK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  return (
    <article className={`${UI.card} p-5 flex flex-col justify-between gap-4`}>
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-white truncate">📍 {tenant.name}</h2>
              {isDefault && (
                <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px] font-extrabold shrink-0">
                  Showcase
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              {tenant.city || 'Global'} • Created {createdStr}
            </p>
          </div>
        </div>

        {/* Owner & Branch Manager Credentials Summary */}
        <div className={`${UI.subPanel} p-3 space-y-1.5 text-xs`}>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Owner:</span>
            <span className="font-bold text-slate-200 truncate">
              {tenant.owner_email || '—'} (PIN: {tenant.owner_pin || '1234'})
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Branch Manager:</span>
            <span className="font-bold text-slate-200 truncate">
              {tenant.manager_email || 'Not assigned'} (PIN: {tenant.manager_pin || '5678'})
            </span>
          </div>
        </div>

        {/* Usage Counters */}
        <div className={`grid grid-cols-3 gap-2 text-center ${UI.subPanel} p-2.5`}>
          <div>
            <span className="block text-sm font-extrabold text-amber-400">{tenant.wasteCount}</span>
            <span className="text-[10px] text-slate-400">Waste Logs</span>
          </div>
          <div>
            <span className="block text-sm font-extrabold text-sky-400">{tenant.recipeCount}</span>
            <span className="text-[10px] text-slate-400">Recipes</span>
          </div>
          <div>
            <span className="block text-sm font-extrabold text-emerald-400">
              {tenant.batchCount}
            </span>
            <span className="text-[10px] text-slate-400">Batches</span>
          </div>
        </div>
      </div>

      {/* Super Admin Actions: Inspect Dashboard | Delete Account */}
      <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
        <button
          type="button"
          onClick={() => onInspect(tenant.id)}
          className={`flex-1 ${UI.btnPrimary} h-10 text-xs`}
        >
          👁️ Inspect Kitchen &amp; Dashboard
        </button>

        {!isDefault && (
          <button
            type="button"
            disabled={deleting}
            onClick={() => onDelete(tenant)}
            className={`${UI.btnDelete} h-10 px-3.5`}
          >
            {deleting ? 'Deleting...' : '🗑️ Delete'}
          </button>
        )}
      </div>
    </article>
  )
}
