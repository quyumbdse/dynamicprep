import { createClient } from '@/lib/core/supabase'
import { type Recipe } from '@/components/recipes/RecipeCard'

export type { Recipe }

export async function getDishRecipes(restaurantId: string): Promise<Recipe[]> {
  const supabase = createClient()
  const { data } = await supabase
    .from('recipes')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('dish_name', { ascending: true })

  return (data as Recipe[]) || []
}

export async function deleteDishRecipe(id: string): Promise<string | null> {
  const supabase = createClient()
  const { error } = await supabase.from('recipes').delete().eq('id', id)
  return error ? error.message : null
}
