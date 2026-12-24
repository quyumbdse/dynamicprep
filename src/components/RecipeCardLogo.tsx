export function RecipeCardLogo({
  lang = 'en',
  compact = false,
  count,
}: {
  lang?: 'en' | 'da'
  compact?: boolean
  count?: number
}) {
  // Compact mode for inside the top navigation toggle button
  if (compact) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center shrink-0">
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
            {/* Recipe Card + Cloche Emblem */}
            <rect x="4" y="3" width="16" height="18" rx="3" />
            <path d="M8 14h8" />
            <path d="M8.5 14a3.5 3.5 0 0 1 7 0" />
            <path d="M8 17.5h8" />
          </svg>
        </span>
        <span>{lang === 'da' ? 'Opskriftskort' : 'Recipe Cards'}</span>
      </span>
    )
  }

  // Full header badge mode for RecipeCardsSection
  return (
    <div className="inline-flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center shadow-lg shadow-sky-500/20 shrink-0">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#020617"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="4" y="3" width="16" height="18" rx="3" />
          <path d="M8 14h8" />
          <path d="M8.5 14a3.5 3.5 0 0 1 7 0" />
          <path d="M8 17.5h8" />
        </svg>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-extrabold tracking-tight text-white leading-none">
            {lang === 'da' ? 'Opskriftskort' : 'Recipe Cards'}
          </h2>
          {typeof count === 'number' && (
            <span className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-extrabold">
              {count}
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-400 mt-1">
          {lang === 'da'
            ? 'Anretning, vægt & EU 14 allergener'
            : 'Plating Blueprints, Weights & EU 14 Allergens'}
        </p>
      </div>
    </div>
  )
}
