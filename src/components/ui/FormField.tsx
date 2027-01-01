'use client'

import { type ReactNode } from 'react'
import { UI } from '@/lib/core/uiClasses'

export function FormField({
  label,
  badge,
  className = '',
  children,
}: {
  label: string
  badge?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <div className={UI.labelRow}>
        <span className={UI.labelText}>{label}</span>
        {badge}
      </div>
      {children}
    </div>
  )
}
