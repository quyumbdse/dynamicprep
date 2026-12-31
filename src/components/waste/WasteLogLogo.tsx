export function WasteLogLogo({
  lang = 'en',
  compact = false,
}: {
  lang?: 'en' | 'da'
  compact?: boolean
}) {
  if (compact) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shrink-0">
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
            <path d="M12 3v18" />
            <path d="M5 7h14" />
            <path d="M3 12l2-5 2 5" />
            <path d="M17 12l2-5 2 5" />
            <path d="M8 21h8" />
          </svg>
        </span>
        <span>{lang === 'da' ? 'Madspild Log' : 'Waste Log'}</span>
      </span>
    )
  }

  return (
    <div className="inline-flex items-center gap-3.5">
      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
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
          <path d="M12 3v18" />
          <path d="M5 7h14" />
          <path d="M3 12l2-5 2 5" />
          <path d="M17 12l2-5 2 5" />
          <path d="M8 21h8" />
        </svg>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <span className="text-xl font-extrabold tracking-tight text-white leading-none">
            {lang === 'da' ? 'Madspild' : 'Waste'}
            <span className="text-emerald-400">Log</span>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider">
            5-Sec Tap
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          {lang === 'da'
            ? 'Hurtig registrering af madspild under service'
            : 'Fast 5-Second Kitchen Food Waste Logger'}
        </p>
      </div>
    </div>
  )
}
