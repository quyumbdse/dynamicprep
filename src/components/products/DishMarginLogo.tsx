export function DishMarginLogo({
  lang = 'en',
  compact = false,
}: {
  lang?: 'en' | 'da'
  compact?: boolean
}) {
  // Compact mode for navigation links on the Dashboard
  if (compact) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-emerald-400 to-amber-400 flex items-center justify-center shrink-0">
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
            {/* Pie Chart / Plate Margin Emblem */}
            <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
            <path d="M22 12A10 10 0 0 0 12 2v10z" />
          </svg>
        </span>
        <span>{lang === 'da' ? 'Dækningsbidrag' : 'Dish Margins'}</span>
      </span>
    )
  }

  // Full executive badge mode for /dashboard/products header
    return (
    <div className="flex items-start gap-3.5 min-w-0">
      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-400 to-amber-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#020617"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
          <path d="M22 12A10 10 0 0 0 12 2v10z" />
        </svg>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-tight">
            {lang === 'da' ? 'Dæknings' : 'Dish'}
            <span className="text-emerald-400">{lang === 'da' ? 'Bidrag' : 'Margins'}</span>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
            {lang === 'da' ? 'Ex. 25% Moms' : 'Menu Engineering'}
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          {lang === 'da'
            ? 'Råvareprocent, dansk moms & reel nettofortjeneste i DKK'
            : 'True Plate Profitability After Waste & 25% Danish Moms'}
        </p>
      </div>
    </div>
  )
}