export const UI = {
  // Surfaces & Containers
  card: 'bg-slate-900/90 border border-slate-800 rounded-2xl shadow-xl',
  cardRound: 'bg-slate-900 border border-slate-800 rounded-3xl shadow-xl',
  subPanel: 'bg-slate-950/70 border border-slate-800/90 rounded-2xl',

  // Uniform 42px Form Controls
  input:
    'w-full h-[42px] px-3 rounded-xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white font-bold focus:outline-none focus:border-emerald-400 transition',
  inputCompact:
    'w-full h-[42px] px-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white font-bold text-center xl:text-left focus:outline-none focus:border-emerald-400 transition',
  labelRow: 'h-4 flex items-center justify-between mb-1',
  labelText: 'text-xs text-slate-400 truncate',

  // Buttons
  btnPrimary:
    'h-[42px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm whitespace-nowrap transition disabled:opacity-40',
  btnAmber:
    'h-[42px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm whitespace-nowrap transition disabled:opacity-40',
  btnGhost:
    'px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-extrabold text-xs transition disabled:opacity-40',
  btnEdit:
    'px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-amber-500/20 border border-slate-700 text-amber-300 text-xs font-extrabold transition',
  btnDelete:
    'px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-extrabold transition disabled:opacity-40',

  // Status Banners & Badges
  bannerSuccess:
    'px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-extrabold text-emerald-300',
  bannerError:
    'px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-extrabold text-rose-300',
  pillBadge:
    'px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs font-extrabold',
} as const
