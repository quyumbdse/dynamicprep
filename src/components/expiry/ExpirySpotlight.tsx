'use client'

import { useState } from 'react'
import { type BatchItem } from '@/components/expiry/ExpiryBatchCard'
import { useLanguage } from '@/lib/context/LanguageContext'
import { getStorageIcon } from '@/lib/config/iconRegistry'

function getChefSpecialIdea(itemName: string, valueDkk: number, lang: 'en' | 'da') {
  const lower = itemName.toLowerCase()
  const estRevenue = Math.round(valueDkk * 2.6)

  if (lower.includes('salmon') || lower.includes('laks') || lower.includes('fish') || lower.includes('fisk')) {
    return {
      dish:
        lang === 'da'
          ? 'Pandestegt Laks, Dild-velouté & Syltet Agurk'
          : 'Pan-Seared Salmon, Dill Velouté & Pickled Cucumber',
      estRevenue,
    }
  }
  if (lower.includes('beef') || lower.includes('tenderloin') || lower.includes('steak') || lower.includes('okse')) {
    return {
      dish:
        lang === 'da'
          ? 'Grillede Medaljoner, Estragon-bearnaise & Bagte Rødder'
          : 'Grilled Medallions, Tarragon Bearnaise & Roasted Roots',
      estRevenue,
    }
  }
  if (lower.includes('chicken') || lower.includes('kylling')) {
    return {
      dish:
        lang === 'da'
          ? 'Urtestegt Kyllingesupreme & Svampeglace'
          : 'Herb-Roasted Chicken Supreme & Mushroom Jus',
      estRevenue,
    }
  }
  if (lower.includes('cream') || lower.includes('fløde') || lower.includes('milk') || lower.includes('mælk')) {
    return {
      dish:
        lang === 'da'
          ? 'Cremet Trøffel- & Urterisotto / Panna Cotta Special'
          : 'Creamy Truffle & Herb Risotto / Panna Cotta Special',
      estRevenue,
    }
  }
  return {
    dish:
      lang === 'da'
        ? `Køkkenchefens Aftenret med ${itemName}`
        : `Chef's Evening Special featuring ${itemName}`,
    estRevenue,
  }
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
  const { t, lang } = useLanguage()
  const [pushed, setPushed] = useState(false)

  const special = getChefSpecialIdea(batch.item_name, Number(batch.total_value_dkk), lang)
  const ringRadius = 54
  const ringCircumference = 2 * Math.PI * ringRadius
  const clampedDays = Math.max(0, Math.min(7, daysLeft))
  const ringOffset = ringCircumference - (clampedDays / 7) * ringCircumference
  const ringColor = daysLeft <= 0 ? '#f43f5e' : daysLeft <= 2 ? '#f59e0b' : '#10b981'
  const ringTextColor =
    daysLeft <= 0 ? 'text-rose-400' : daysLeft <= 2 ? 'text-amber-400' : 'text-emerald-400'
  const ringLabel =
    daysLeft < 0
      ? lang === 'da'
        ? 'UDL'
        : 'EXP'
      : daysLeft === 0
      ? lang === 'da'
        ? 'I DAG'
        : 'TODAY'
      : `${daysLeft}d`

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 bg-slate-900 p-4 sm:p-6 rounded-3xl border border-slate-800 shadow-2xl">
      <div className="lg:col-span-5 flex flex-col sm:flex-row items-center sm:items-center gap-4 sm:gap-6 bg-slate-950/60 p-4 sm:p-5 rounded-2xl border border-slate-800 text-center sm:text-left">
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={ringRadius}
              fill="transparent"
              stroke="#1e293b"
              strokeWidth="10"
            />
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
            <span className={`text-xl sm:text-2xl font-extrabold leading-none ${ringTextColor}`}>
              {ringLabel}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-400 mt-1">
              {daysLeft < 0
                ? lang === 'da'
                  ? 'Udløbet'
                  : 'Overdue'
                : lang === 'da'
                ? 'Tilbage'
                : 'Left'}
            </span>
          </div>
        </div>

        <div className="space-y-1.5 min-w-0 flex-1">
          <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
            {t.priorityBatch}
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-white leading-tight break-words">
            {batch.item_name}
          </h2>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-slate-300 pt-0.5">
            <span className="font-bold">
              {batch.quantity} {batch.unit}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 font-bold text-slate-200">
              {getStorageIcon(batch.storage_location)} {batch.storage_location}
            </span>
          </div>
          <p className="text-base font-extrabold text-rose-400 pt-1">
            {Number(batch.total_value_dkk).toFixed(0)} {t.atRisk}
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-between bg-slate-950/60 p-4 sm:p-5 rounded-2xl border border-emerald-500/20 space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              👨‍🍳 {t.dagensRetTitle}
            </span>
            {special.estRevenue > 0 && (
              <span className="text-xs font-bold text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                ~{special.estRevenue} DKK
              </span>
            )}
          </div>
          <p className="text-base sm:text-lg font-bold text-white pt-1 break-words">
            &ldquo;{special.dish}&rdquo;
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setPushed(true)}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition"
          >
            {pushed
              ? lang === 'da'
                ? '✅ Aktiv på menu!'
                : '✅ Active!'
              : `⚡ ${t.featureSpecial}`}
          </button>
          <button
            type="button"
            onClick={() => onMarkUsed(batch)}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
          >
            ✓ {t.batchUsed} ({Number(batch.total_value_dkk).toFixed(0)} DKK)
          </button>
        </div>
      </div>
    </section>
  )
}
