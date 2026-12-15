import Link from 'next/link'

export function AppLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10'
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl'

  return (
    <Link
      href="/"
      title="Go to Home Page"
      className="inline-flex items-center gap-3 select-none group transition-opacity hover:opacity-90"
    >
      <div
        className={`${iconSize} rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 p-2 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-full h-full text-slate-950"
        >
          <path d="M4 16h16" />
          <path d="M5 16a7 7 0 0 1 14 0" />
          <path d="M12 7v2" />
          <circle cx="12" cy="6" r="1" fill="currentColor" />
          <path d="M3 20h18" />
        </svg>
      </div>

      <div className="flex flex-col">
        <span className={`${textSize} font-extrabold tracking-tight text-white leading-none`}>
          Dynamic<span className="text-emerald-400">Prep</span>
        </span>

        <span className="text-[11px] font-medium text-slate-400 tracking-wider uppercase mt-0.5">
          Kitchen Intelligence
        </span>
      </div>
    </Link>
  )
}
