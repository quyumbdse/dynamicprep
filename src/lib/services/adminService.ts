import { createClient } from '@/lib/core/supabase'

export type TenantRow = {
  id: string
  name: string
  city: string | null
  owner_email: string | null
  manager_email: string | null
  owner_pin: string | null
  manager_pin: string | null
  created_at: string
  wasteCount: number
  recipeCount: number
  batchCount: number
}

export const DEFAULT_SAMPLE_TENANT_ID = '11111111-1111-1111-1111-111111111111'

export async function fetchAllPlatformTenants(): Promise<TenantRow[]> {
  const supabase = createClient()

  const [restRes, wasteRes, recipeRes, batchRes] = await Promise.all([
    supabase
      .from('restaurants')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase.from('waste_logs').select('restaurant_id'),
    supabase.from('recipes').select('restaurant_id'),
    supabase.from('inventory_batches').select('restaurant_id'),
  ])

  const wasteCounts: Record<string, number> = {}
  ;(wasteRes.data || []).forEach((w) => {
    wasteCounts[w.restaurant_id] = (wasteCounts[w.restaurant_id] || 0) + 1
  })

  const recipeCounts: Record<string, number> = {}
  ;(recipeRes.data || []).forEach((r) => {
    recipeCounts[r.restaurant_id] = (recipeCounts[r.restaurant_id] || 0) + 1
  })

  const batchCounts: Record<string, number> = {}
  ;(batchRes.data || []).forEach((b) => {
    batchCounts[b.restaurant_id] = (batchCounts[b.restaurant_id] || 0) + 1
  })

  return (restRes.data || []).map((r) => ({
    id: r.id,
    name: r.name,
    city: r.city,
    owner_email: r.owner_email,
    manager_email: r.manager_email,
    owner_pin: r.owner_pin,
    manager_pin: r.manager_pin,
    created_at: r.created_at,
    wasteCount: wasteCounts[r.id] || 0,
    recipeCount: recipeCounts[r.id] || 0,
    batchCount: batchCounts[r.id] || 0,
  }))
}

export async function deletePlatformTenant(tenantId: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.rpc('delete_tenant_cascade', {
    target_restaurant_id: tenantId,
  })

  if (error) {
    await supabase.from('restaurants').delete().eq('id', tenantId)
  }
}
