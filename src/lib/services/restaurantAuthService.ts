import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/core/supabase'

export type RegisterOwnerInput = {
  restaurantName: string
  city: string
  email: string
  password: string
  ownerPin?: string
}

const STARTER_ITEMS = [
  { name: 'Fresh Salmon Fillet', category: 'Protein & Fish', unit: 'kg', cost_per_unit: 145, default_par_level: 5 },
  { name: 'Chicken Breast', category: 'Protein & Fish', unit: 'kg', cost_per_unit: 78, default_par_level: 8 },
  { name: 'Organic Whole Milk', category: 'Dairy & Eggs', unit: 'liters', cost_per_unit: 14, default_par_level: 12 },
  { name: 'Tipo 00 Flour', category: 'Bakery & Dry', unit: 'kg', cost_per_unit: 16, default_par_level: 25 },
  { name: 'Fresh Mixed Herbs', category: 'Produce & Herbs', unit: 'kg', cost_per_unit: 110, default_par_level: 2 },
]

export async function registerOwnerAndRestaurant(input: RegisterOwnerInput): Promise<{
  error: string | null
  restaurantId?: string
}> {
  const supabase = createClient()
  const cleanName = input.restaurantName.trim()
  const cleanCity = input.city.trim() || 'København'
  const cleanEmail = input.email.trim().toLowerCase()
  const cleanPin = /^\d{4}$/.test(input.ownerPin || '') ? input.ownerPin! : '1234'

  if (!cleanName || !cleanEmail || input.password.length < 6) {
    return { error: 'Enter restaurant name, email, and a password (min 6 characters).' }
  }

  const { error: authError } = await supabase.auth.signUp({
    email: cleanEmail,
    password: input.password,
    options: { data: { restaurant_name: cleanName } },
  })

  if (authError) {
    return { error: authError.message }
  }

  const { data: restaurant, error: restError } = await supabase
    .from('restaurants')
    .insert({
      name: cleanName,
      city: cleanCity,
      owner_email: cleanEmail,
      owner_pin: cleanPin,
    })
    .select('id')
    .single()

  if (restError || !restaurant) {
    return { error: restError?.message || 'Failed to create restaurant.' }
  }

  await supabase.from('prep_items').insert(
    STARTER_ITEMS.map((item) => ({
      ...item,
      restaurant_id: restaurant.id,
    }))
  )

  return { error: null, restaurantId: restaurant.id }
}

export async function verifyRestaurantPin(restaurantId: string, pin: string): Promise<boolean> {
  if (!/^\d{4}$/.test(pin)) return false
  const supabase = createClient()

  const { data } = await supabase
    .from('restaurants')
    .select('owner_pin')
    .eq('id', restaurantId)
    .single()

  const expectedPin = data?.owner_pin || '1234'
  return pin === expectedPin
}

export async function updateRestaurantPin(
  restaurantId: string,
  newPin: string
): Promise<string | null> {
  if (!/^\d{4}$/.test(newPin)) {
    return 'PIN must be exactly 4 digits (e.g., 4829).'
  }
  const supabase = createClient()

  const { error } = await supabase
    .from('restaurants')
    .update({ owner_pin: newPin })
    .eq('id', restaurantId)

  return error ? error.message : null
}

export async function provisionBranchManager(input: {
  restaurantId: string
  managerEmail: string
  managerPassword?: string
  managerPin: string
}): Promise<string | null> {
  const supabase = createClient()
  const cleanEmail = input.managerEmail.trim().toLowerCase()

  if (!/^\d{4}$/.test(input.managerPin)) {
    return 'Manager PIN must be exactly 4 digits.'
  }

  if (cleanEmail && input.managerPassword) {
    if (input.managerPassword.length < 6) {
      return 'Manager password must be at least 6 characters.'
    }

    const tempClient = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    const { error: signUpError } = await tempClient.auth.signUp({
      email: cleanEmail,
      password: input.managerPassword,
      options: { data: { role: 'branch_manager', restaurant_id: input.restaurantId } },
    })

    if (signUpError && !signUpError.message.toLowerCase().includes('already registered')) {
      return signUpError.message
    }
  }

  const { error: updateError } = await supabase
    .from('restaurants')
    .update({
      manager_email: cleanEmail || null,
      manager_pin: input.managerPin,
    })
    .eq('id', input.restaurantId)

  return updateError ? updateError.message : null
}

export async function removeBranchManager(restaurantId: string): Promise<string | null> {
  const supabase = createClient()

  // 1. Try secure RPC (clears branch assignment + deletes auth user + rotates PIN)
  const { error: rpcError } = await supabase.rpc('remove_branch_manager_account', {
    target_restaurant_id: restaurantId,
  })

  if (!rpcError) return null

  // 2. Fallback if RPC wasn't created yet: clear manager_email & rotate manager_pin
  const randomPin = String(Math.floor(1000 + Math.random() * 9000))
  const { error: updateError } = await supabase
    .from('restaurants')
    .update({
      manager_email: null,
      manager_pin: randomPin,
    })
    .eq('id', restaurantId)

  return updateError ? updateError.message : null
}
