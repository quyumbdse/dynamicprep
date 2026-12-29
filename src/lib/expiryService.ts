import { createClient } from '@/lib/supabase'
import { type BatchItem } from '@/components/ExpiryBatchCard'

export function getDaysRemaining(dateStr: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const exp = new Date(dateStr)
  exp.setHours(0, 0, 0, 0)
  return Math.round((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export async function fetchExpiryRadarData(restaurantId: string): Promise<{
  batches: BatchItem[]
  savedDkkTotal: number
  savedCount: number
}> {
  const supabase = createClient()

  const [activeRes, savedRes] = await Promise.all([
    supabase
      .from('inventory_batches')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('status', 'active')
      .order('expiry_date', { ascending: true }),
    supabase
      .from('inventory_batches')
      .select('total_value_dkk')
      .eq('restaurant_id', restaurantId)
      .eq('status', 'used'),
  ])

  const batches = (activeRes.data as BatchItem[]) || []
  const savedRows = savedRes.data || []
  const savedDkkTotal = savedRows.reduce(
    (sum, row) => sum + Number(row.total_value_dkk || 0),
    0
  )

  return {
    batches,
    savedDkkTotal,
    savedCount: savedRows.length,
  }
}

export async function updateBatchAndNotify(params: {
  restaurantId: string
  restaurantName: string
  batch: BatchItem
  newStatus: 'used' | 'expired'
}): Promise<void> {
  const { restaurantId, restaurantName, batch, newStatus } = params
  const supabase = createClient()

  // 1. Update batch status
  await supabase
    .from('inventory_batches')
    .update({ status: newStatus })
    .eq('id', batch.id)

  // 2. Log expired batch to waste_logs
  if (newStatus === 'expired') {
    await supabase.from('waste_logs').insert({
      restaurant_id: restaurantId,
      custom_item_name: `${batch.item_name} (Batch Expired)`,
      quantity: batch.quantity,
      total_cost: batch.total_value_dkk,
      reason: 'expired',
      logged_by: 'Expiry Radar',
    })
  }

  // 3. Check if only 1 active batch of this item remains and alert the boss
  const { data: remaining } = await supabase
    .from('inventory_batches')
    .select('id, quantity, unit, storage_location')
    .eq('restaurant_id', restaurantId)
    .eq('status', 'active')
    .ilike('item_name', batch.item_name)

  if (remaining && remaining.length === 1) {
    const lastBatch = remaining[0]
    const alertMsg = `⚠️ LAST ONE LEFT (${restaurantName}): Only 1 batch of ${batch.item_name} (${lastBatch.quantity} ${lastBatch.unit} in ${lastBatch.storage_location}) left in stock!`

    await supabase.from('boss_notifications').insert({
      restaurant_id: restaurantId,
      item_name: batch.item_name,
      message: alertMsg,
    })

    await fetch('/api/notify-boss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemName: batch.item_name,
        quantity: lastBatch.quantity,
        unit: lastBatch.unit,
        location: lastBatch.storage_location,
        bossEmail: 'boss@restaurant.dk',
      }),
    })
  }
}
