export function ExpiryRadarLogo({
  lang = 'en',
  compact = false,
}: {
  lang?: 'en' | 'da'
  compact?: boolean
}) {
  // Compact mode for navigation links and buttons
  if (compact) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center shrink-0">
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
            {/* Radar Sweep & Countdown Clock */}
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3.5 2" />
            <circle cx="12" cy="12" r="1.5" fill="#020617" />
          </svg>
        </span>
        <span>{lang === 'da' ? 'Udløbsradar' : 'Expiry Radar'}</span>
      </span>
    )
  }

  // Full executive badge mode for the Expiry Radar page header
  return (
    <div className="inline-flex items-center gap-3.5">
      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 via-rose-400 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-500/20 shrink-0">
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
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.5 2" />
          <circle cx="12" cy="12" r="1.5" fill="#020617" />
        </svg>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <span className="text-xl font-extrabold tracking-tight text-white leading-none">
            {lang === 'da' ? 'Udløbs' : 'Expiry'}
            <span className="text-rose-400">Radar</span>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[10px] font-extrabold uppercase tracking-wider">
            {lang === 'da' ? 'FIFO & Dagens Ret' : 'FIFO & Specials'}
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          {lang === 'da'
            ? 'Holdbarhedsstyring & Dagens Ret Generator'
            : 'Live Shelf-Life Radar & Daily Special Generator'}
        </p>
      </div>
    </div>
  )
}
