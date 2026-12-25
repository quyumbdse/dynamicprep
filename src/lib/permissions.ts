export type AppRole = 'guest_kitchen' | 'owner'

export type RecipePermissions = {
  canReadRecipes: boolean
  canScaleBatches: boolean
  canLogBatchToRadar: boolean
  canCreateRecipe: boolean
  canEditRecipe: boolean
  canDeleteRecipe: boolean
}

export function getRecipePermissions(role: AppRole): RecipePermissions {
  const isOwner = role === 'owner'

  return {
    // Open to all kitchen staff without login
    canReadRecipes: true,
    canScaleBatches: true,
    canLogBatchToRadar: true,

    // Strictly restricted to logged-in Owner / Head Chef
    canCreateRecipe: isOwner,
    canEditRecipe: isOwner,
    canDeleteRecipe: isOwner,
  }
}
