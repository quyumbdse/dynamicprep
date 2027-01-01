export type AppRole = 'guest_kitchen' | 'branch_manager' | 'owner' | 'super_admin'

export type AppPermissions = {
  // Kitchen line permissions
  canReadRecipes: boolean
  canScaleBatches: boolean
  canLogBatchToRadar: boolean

  // Branch manager + Owner + Super Admin permissions
  canAccessDashboard: boolean
  canCreateRecipe: boolean
  canEditRecipe: boolean
  canDeleteRecipe: boolean
  canEditWasteLog: boolean
  canDeleteWasteLog: boolean

  // Multi-branch Owner + Super Admin permissions
  canViewAllOwnerBranches: boolean
  canCreateBranch: boolean
  canManagePins: boolean

  // DynamicPrep SaaS Super Admin permissions
  isSuperAdmin: boolean
  canViewAllPlatformTenants: boolean
  canDeleteAnyTenant: boolean
  
}

export function getPermissions(role: AppRole): AppPermissions {
  const isSuperAdmin = role === 'super_admin'
  const isOwner = role === 'owner' || isSuperAdmin
  const isManagerOrAbove = role === 'branch_manager' || isOwner

  return {
    canReadRecipes: true,
    canScaleBatches: true,
    canLogBatchToRadar: true,

    canAccessDashboard: isManagerOrAbove,
    canCreateRecipe: isManagerOrAbove,
    canEditRecipe: isManagerOrAbove,
    canDeleteRecipe: isManagerOrAbove,
    canEditWasteLog: isManagerOrAbove,
  canDeleteWasteLog: isManagerOrAbove,

    canViewAllOwnerBranches: isOwner,
    canCreateBranch: isOwner,
    canManagePins: isOwner,

    isSuperAdmin,
    canViewAllPlatformTenants: isSuperAdmin,
    canDeleteAnyTenant: isSuperAdmin,
  }
}

// Backward-compatible alias for OwnerOnly & existing recipe components
export type RecipePermissions = AppPermissions
export const getRecipePermissions = getPermissions
