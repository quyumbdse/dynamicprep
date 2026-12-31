'use client'

import Link from 'next/link'

export function AppLogo({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  const iconBox = size === 'md' ? 'w-11 h-11 rounded-2xl' : 'w-9 h-9 rounded-xl'
  const iconSize = size === 'md' ? 24 : 20
  const titleClass = size === 'md' ? 'text-xl' : 'text-lg'

  return (
    <Link
      href="/"
      aria-label="DynamicPrep Home"
      className="inline-flex items-center gap-2.5 select-none group shrink-0"
    >
      {/* Emerald & Gold Precision Prep Emblem */}
      <div
        className={`${iconBox} bg-slate-900 border border-emerald-500/40 group-hover:border-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/15 shrink-0 transition`}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Outer Circular Waste-Zero & Expiry Radar Arc */}
          <path
            d="M20.5 12a8.5 8.5 0 1 1-4.8-7.65"
            stroke="#10b981"
            strokeWidth="2.3"
          />
          {/* Upward Margin & Profit Spark Node */}
          <circle cx="19" cy="5.5" r="2.2" fill="#fbbf24" />
          {/* Precision Chef's Blade Cutting Waste */}
          <path
            d="M8.5 15.5L15.5 8.5c1.1 1.1 1.1 3 0 4.1l-4.4 4.4-2.6-1.5z"
            fill="#34d399"
            fillOpacity="0.25"
            stroke="#34d399"
            strokeWidth="2"
          />
          <path d="M6.5 17.5l2-2" stroke="#ffffff" strokeWidth="2.3" />
        </svg>
      </div>

      {/* Brand Wordmark */}
      <div className="leading-none">
        <span className={`${titleClass} font-extrabold tracking-tight text-white`}>
          Dynamic<span className="text-emerald-400">Prep</span>
        </span>
        <span className="block text-[9px] font-extrabold uppercase tracking-[0.18em] text-amber-400/90 mt-0.5">
          Zero-Waste Kitchen OS
        </span>
      </div>
    </Link>
  )
}
