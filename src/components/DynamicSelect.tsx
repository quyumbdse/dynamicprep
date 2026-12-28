'use client'

import type { SelectHTMLAttributes, ReactNode } from 'react'

export function DynamicSelect({
  leadingIcon,
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  leadingIcon?: ReactNode
}) {
  return (
    <div className="relative flex items-center w-full group">
      {leadingIcon && (
        <span className="absolute left-3 text-sm pointer-events-none select-none z-10">
          {leadingIcon}
        </span>
      )}

      <select
        {...props}
        className={`w-full appearance-none rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 text-white text-sm font-bold py-2.5 pr-9 ${
          leadingIcon ? 'pl-9' : 'pl-3'
        } transition cursor-pointer focus:outline-none ${className}`}
      >
        {children}
      </select>

      {/* Custom Dynamic Chevron Icon */}
      <span className="pointer-events-none absolute right-2.5 flex items-center justify-center w-5 h-5 rounded-md bg-slate-700/60 group-hover:bg-slate-700 text-slate-300 group-focus-within:text-emerald-400 group-focus-within:rotate-180 transition-all duration-200">
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </div>
  )
}
