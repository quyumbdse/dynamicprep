'use client'

import type { ReactNode } from 'react'
import { useAuth } from '@/lib/context/AuthContext'
import { getRecipePermissions, type RecipePermissions } from '@/lib/core/permissions'

export function OwnerOnly({
  permission = 'canEditRecipe',
  fallback = null,
  children,
}: {
  permission?: keyof RecipePermissions
  fallback?: ReactNode
  children: ReactNode
}) {
  const { role } = useAuth()
  const perms = getRecipePermissions(role)

  if (!perms[permission]) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
