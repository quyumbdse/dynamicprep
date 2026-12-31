export function RecipeCardLogo({
  lang = 'en',
  compact = false,
  variant = 'toggle',
  count,
}: {
  lang?: 'en' | 'da'
  compact?: boolean
  variant?: 'nav' | 'toggle'
  count?: number
}) {
  const isNav = variant === 'nav'

  const title = isNav
    ? lang === 'da'
      ? 'Opskriftsbog'
      : 'Cookbook'
    : lang === 'da'
    ? 'Ret-Guide'
    : 'Dish Guide'

  if (compact) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-amber-400 via-sky-400 to-indigo-500 flex items-center justify-center shrink-0 shadow-sm">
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
            {isNav ? (
              <>
                <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
                <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
              </>
            ) : (
              <>
                <path d="M3 18h18" />
                <path d="M5 18a7 7 0 0 1 14 0" />
                <path d="M12 8v3" />
                <circle cx="12" cy="6.5" r="1" fill="#020617" />
              </>
            )}
          </svg>
        </span>
        <span>{title}</span>
      </span>
    )
  }

  return (
    <div className="flex items-start gap-3.5 min-w-0">
      <div
        className={`relative w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg shrink-0 ring-1 ring-white/15 ${
          isNav
            ? 'bg-gradient-to-br from-amber-400 via-sky-400 to-indigo-500 shadow-sky-500/25'
            : 'bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-600 shadow-sky-500/25'
        }`}
      >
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
          {isNav ? (
            <>
              <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
              <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
              <path d="M6 9h2" />
              <path d="M16 9h2" />
            </>
          ) : (
            <>
              <path d="M2 18h20" />
              <path d="M4 18a8 8 0 0 1 16 0" />
              <path d="M12 7v3" />
              <circle cx="12" cy="5.5" r="1" fill="#020617" />
            </>
          )}
        </svg>
        <span
          className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full ring-2 ring-slate-900 ${
            isNav ? 'bg-emerald-400' : 'bg-rose-400'
          }`}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-tight">
            {title}
          </span>
          {typeof count === 'number' && (
            <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-extrabold shrink-0">
              {count}
            </span>
          )}
          <span
            className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold uppercase tracking-wider shrink-0 ${
              isNav
                ? 'bg-sky-500/15 border-sky-400/30 text-sky-300'
                : 'bg-rose-500/15 border-rose-400/30 text-rose-300'
            }`}
          >
            {isNav
              ? lang === 'da'
                ? 'Prep & Menukort'
                : 'Prep & Menu'
              : lang === 'da'
              ? 'EU 14 Allergener'
              : 'EU 14 Allergens'}
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          {isNav
            ? lang === 'da'
              ? '1×–5× stamopskrift-skalering, anretning & allergener'
              : '1×–5× house recipe batch scaling, plating & allergens'
            : lang === 'da'
            ? 'Anretning, portionering & allergen-sikkerhed på linjen'
            : 'Plating visuals, service weights & EU 14 allergen safety'}
        </p>
      </div>
    </div>
  )
}
