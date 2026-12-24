export function ItemsLogo({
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
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-slate-300 to-emerald-400 flex items-center justify-center shrink-0">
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
            {/* Price Tag & Kitchen Item Emblem */}
            <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
            <line x1="7" y1="7" x2="7.01" y2="7" />
          </svg>
        </span>
        <span>{lang === 'da' ? 'Varer & Priser' : 'Items & Prices'}</span>
      </span>
    )
  }

  // Full executive badge mode for /dashboard/items header
  return (
    <div className="inline-flex items-center gap-3.5">
      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-200 via-teal-300 to-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/15 shrink-0">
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
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
          <line x1="7" y1="7" x2="7.01" y2="7" />
        </svg>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <span className="text-xl font-extrabold tracking-tight text-white leading-none">
            {lang === 'da' ? 'Varer &' : 'Items &'}{' '}
            <span className="text-emerald-400">{lang === 'da' ? 'Priser' : 'Prices'}</span>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-extrabold uppercase tracking-wider">
            DKK &amp; Par Levels
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          {lang === 'da'
            ? 'Råvareliste, indkøbspriser i DKK & daglige par-niveauer'
            : 'Master Ingredient List, DKK Unit Costs & Daily Par Levels'}
        </p>
      </div>
    </div>
  )
}
