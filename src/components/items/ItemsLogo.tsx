'use client'

import { APP_SECTIONS } from '@/lib/config/appLabels'
import { ITEM_FIELD_LABELS } from '@/lib/services/prepItemService'

export function ItemsLogo({
  lang = 'en',
  compact = false,
}: {
  lang?: 'en' | 'da'
  compact?: boolean
}) {
  const section = APP_SECTIONS.owner.costs
  const title = compact ? section[lang].short : section[lang].label
  const targetLabel = ITEM_FIELD_LABELS[lang].target

  if (compact) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-teal-400 via-emerald-500 to-cyan-600 flex items-center justify-center shrink-0 shadow-sm">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#020617"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
            <circle cx="7" cy="7" r="1.2" fill="#020617" />
          </svg>
        </span>
        <span>{title}</span>
      </span>
    )
  }

  return (
    <div className="flex items-start gap-3.5 min-w-0">
      <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-400 via-emerald-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/25 shrink-0 ring-1 ring-white/15">
        <svg
          width="25"
          height="25"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#020617"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
          <circle cx="7" cy="7" r="1.3" fill="#020617" />
          <path d="M11 15l4-4" />
        </svg>
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-400 ring-2 ring-slate-900" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-tight">
            {title}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-teal-500/15 border border-teal-400/30 text-teal-300 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
            DKK &amp; {targetLabel}
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          {lang === 'da'
            ? `Råvarepriser i DKK, enheder og ${targetLabel.toLowerCase()}`
            : `DKK ingredient unit costs, units & ${targetLabel.toLowerCase()}s`}
        </p>
      </div>
    </div>
  )
}
