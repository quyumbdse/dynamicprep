'use client'

import { useState } from 'react'
import { type BatchItem } from '@/components/ExpiryBatchCard'
import { useLanguage } from '@/lib/LanguageContext'

function getChefSpecialIdea(itemName: string, valueDkk: number) {
  const lower = itemName.toLowerCase()
  const estRevenue = Math.round(valueDkk * 2.6)

  if (lower.includes('salmon') || lower.includes('laks') || lower.includes('fish')) {
    return { dish: 'Pan-Seared Salmon, Dill Velouté & Pickled Cucumber', estRevenue }
  }
  if (lower.includes('beef') || lower.includes('tenderloin') || lower.includes('steak') || lower.includes('okse')) {
    return { dish: 'Grilled Medallions, Tarragon Bearnaise & Roasted Roots', estRevenue }
  }
  if (lower.includes('chicken') || lower.includes('kylling')) {
    return { dish: 'Herb-Roasted Chicken Supreme & Mushroom Jus', estRevenue }
  }
  if (lower.includes('cream') || lower.includes('fløde') || lower.includes('milk')) {
    return { dish: 'Creamy Truffle & Herb Risotto / Panna Cotta Special', estRevenue }
  }
  return { dish: `Chef's Evening Special featuring ${itemName}`, estRevenue }
}

export function ExpirySpotlight({
  batch,
  daysLeft,
  onMarkUsed,
}: {
  batch: BatchItem
  daysLeft: number
  onMarkUsed: (batch: BatchItem) => void
}) {
  const { t } = useLanguage()
  const [pushed, setPushed] = useState(false)

  const special = getChefSpecialIdea(batch.item_name, Number(batch.total_value_dkk))
  const ringRadius = 54
  const ringCircumference = 2 * Math.PI * ringRadius
  const clampedDays = Math.max(0, Math.min(7, daysLeft))
  const ringOffset = ringCircumference - (clampedDays / 7) * ringCircumference
  const ringColor = daysLeft <= 0 ? '#f43f5e' : daysLeft <= 2 ? '#f59e0b' : '#10b981'
  const ringTextColor = daysLeft <= 0 ? 'text-rose-400' : daysLeft <= 2 ? 'text-amber-400' : 'text-emerald-400'
  const ringLabel = daysLeft < 0 ? 'EXP' : daysLeft === 0 ? 'TODAY' : `${daysLeft}d`

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-2xl">
      <div className="lg:col-span-5 flex items-center gap-6 bg-slate-950/60 p-5 rounded-2xl border border-slate-800">
        <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r={ringRadius} fill="transparent" stroke="#1e293b" strokeWidth="10" />
            <circle
              cx="64"
              cy="64"
              r={ringRadius}
              fill="transparent"
              stroke={ringColor}
              strokeWidth="10"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className={`text-2xl font-extrabold leading-none ${ringTextColor}`}>
              {ringLabel}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-400 mt-1">
              {daysLeft < 0 ? 'Overdue' : 'Left'}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
            {t.priorityBatch}
          </span>
          <h2 className="text-xl font-extrabold text-white leading-tight">
            {batch.item_name}
          </h2>
          <p className="text-xs text-slate-400">
            {batch.quantity} {batch.unit} • {batch.storage_location}
          </p>
          <p className="text-base font-extrabold text-rose-400 pt-1">
            {Number(batch.total_value_dkk).toFixed(0)} {t.atRisk}
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-between bg-slate-950/60 p-5 rounded-2xl border border-emerald-500/20 space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              👨‍🍳 {t.dagensRetTitle}
            </span>
            <span className="text-xs font-bold text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
              ~{special.estRevenue} DKK
            </span>
          </div>
          <p className="text-lg font-bold text-white pt-1">
            &ldquo;{special.dish}&rdquo;
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => setPushed(true)}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition"
          >
            {pushed ? '✅ Active!' : `⚡ ${t.featureSpecial}`}
          </button>
          <button
            type="button"
            onClick={() => onMarkUsed(batch)}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
          >
            ✓ {t.batchUsed} ({Number(batch.total_value_dkk).toFixed(0)} DKK)
          </button>
        </div>
      </div>
    </section>
  )
}
