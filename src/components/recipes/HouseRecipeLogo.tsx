export function HouseRecipeLogo({
  lang = 'en',
  compact = false,
  count,
}: {
  lang?: 'en' | 'da'
  compact?: boolean
  count?: number
}) {
  if (compact) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-amber-400 to-emerald-500 flex items-center justify-center shrink-0">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#020617"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 10v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9" />
            <path d="M8 16h8" />
            <path d="M8.5 16a3.5 3.5 0 0 1 7 0" />
          </svg>
        </span>
        <span>{lang === 'da' ? 'StamOpskrift' : 'House Recipe'}</span>
      </span>
    )
  }

  return (
    <div className="flex items-start gap-3.5 min-w-0">
      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#020617"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 10v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9" />
          <path d="M8 16h8" />
          <path d="M8.5 16a3.5 3.5 0 0 1 7 0" />
          <circle cx="12" cy="11.5" r="0.8" fill="#020617" />
        </svg>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-tight">
            Stam<span className="text-amber-400">Opskrift</span>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
            {lang === 'da' ? 'Husets Kode' : 'House Formula'}
          </span>
          {typeof count === 'number' && (
            <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-extrabold shrink-0">
              {count}
            </span>
          )}
        </div>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          {lang === 'da'
            ? 'Køkkenets faste grundopskrifter & vægtforhold'
            : 'Master Kitchen Formulas & Precision Weight Ratios'}
        </p>
      </div>
    </div>
  )
}
