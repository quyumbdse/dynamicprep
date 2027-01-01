'use client'

import { getStorageIcon } from '@/lib/config/iconRegistry'

export type BatchItem = {
  id: string
  item_name: string
  quantity: number
  unit: string
  total_value_dkk: number
  expiry_date: string
  storage_location: string
  status: string
}

export function ExpiryBatchCard({
  batch,
  daysLeft,
  onMarkStatus,
}: {
  batch: BatchItem
  daysLeft: number
  onMarkStatus: (batch: BatchItem, status: 'used' | 'expired') => void
}) {
  const isExpired = daysLeft < 0
  const isUrgent = daysLeft >= 0 && daysLeft <= 2
  const progressPct = Math.max(8, Math.min(100, (daysLeft / 7) * 100))

  return (
    <div
      className={`p-4 sm:p-5 rounded-2xl border flex flex-col justify-between gap-4 transition ${
        isExpired
          ? 'bg-rose-950/30 border-rose-500/80'
          : isUrgent
          ? 'bg-amber-950/20 border-amber-500/60'
          : 'bg-slate-900 border-slate-800'
      }`}
    >
      <div className="space-y-3 min-w-0">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase shrink-0 ${
              isExpired
                ? 'bg-rose-500 text-slate-950'
                : isUrgent
                ? 'bg-amber-400 text-slate-950'
                : 'bg-emerald-500/20 text-emerald-400'
            }`}
          >
            {isExpired
              ? `EXPIRED (${Math.abs(daysLeft)}d ago)`
              : daysLeft === 0
              ? 'EXPIRES TODAY'
              : `${daysLeft} DAYS LEFT`}
          </span>

          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800/90 border border-slate-700/80 text-[11px] text-slate-200 font-bold max-w-full truncate">
            {getStorageIcon(batch.storage_location)} {batch.storage_location}
          </span>
        </div>

        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-bold text-white break-words leading-snug">
            {batch.item_name}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {batch.quantity} {batch.unit} • Exp: {batch.expiry_date}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Batch Value</span>
            <span className="font-extrabold text-white">
              {Number(batch.total_value_dkk).toFixed(0)} DKK
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                isExpired
                  ? 'bg-rose-500'
                  : isUrgent
                  ? 'bg-amber-400'
                  : 'bg-emerald-400'
              }`}
              style={{ width: `${isExpired ? 100 : progressPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
        <button
          type="button"
          onClick={() => onMarkStatus(batch, 'used')}
          className="flex-1 min-w-[130px] py-2.5 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-xs transition"
        >
          ✓ Used (Save DKK)
        </button>
        <button
          type="button"
          onClick={() => onMarkStatus(batch, 'expired')}
          className="py-2.5 px-3.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-xs transition shrink-0"
        >
          ✕ Expired
        </button>
      </div>
    </div>
  )
}
