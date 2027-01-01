import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import { ITEM_CATEGORIES, CATEGORY_ICONS } from '@/lib/services/prepItemService'

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  return createClient(url, key)
}

async function authorizeRequest(request: Request, restaurantId: string): Promise<boolean> {
  const supabaseAdmin = getSupabaseAdmin()

  // 1. Check PIN session cookie (Head Chef / Branch Manager / Owner PIN)
  const cookieStore = await cookies()
  const pinSession = cookieStore.get('dp_pin_session')?.value
  if (pinSession) {
    try {
      const parsed = JSON.parse(pinSession)
      if (
        parsed.restaurantId === restaurantId &&
        ['owner', 'branch_manager', 'super_admin'].includes(parsed.role)
      ) {
        return true
      }
    } catch {
      // Ignore malformed cookie and fall back to Supabase JWT check
    }
  }

  // 2. Check Supabase Auth Bearer token (Logged-in Owner or Super Admin)
  const authHeader = request.headers.get('authorization')
  const token = authHeader?.replace('Bearer ', '').trim()
  if (!token) return false

  const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token)
  const email = userData.user?.email?.toLowerCase()
  if (userErr || !email) return false

  const superAdminEmail = process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL?.toLowerCase()
  if (superAdminEmail && email === superAdminEmail) return true

  const { data: rest } = await supabaseAdmin
    .from('restaurants')
    .select('owner_email')
    .eq('id', restaurantId)
    .single()

  return rest?.owner_email?.toLowerCase() === email
}

export async function POST(request: Request) {
  try {
    const { restaurantId, name, icon } = await request.json()
    const cleanName = typeof name === 'string' ? name.trim() : ''

    if (!restaurantId || !cleanName) {
      return NextResponse.json({ error: 'Missing restaurantId or category name.' }, { status: 400 })
    }

    const authorized = await authorizeRequest(request, restaurantId)
    if (!authorized) {
      return NextResponse.json({ error: 'Unauthorized category modification.' }, { status: 403 })
    }

    const supabaseAdmin = getSupabaseAdmin()
    const isBuiltIn = ITEM_CATEGORIES.some((c) => c.toLowerCase() === cleanName.toLowerCase())

    const { error } = await supabaseAdmin.from('restaurant_categories').upsert(
      {
        restaurant_id: restaurantId,
        name: cleanName,
        icon: icon || '📦',
        is_hidden: false,
      },
      { onConflict: 'restaurant_id,name' }
    )

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      option: {
        name: cleanName,
        icon: icon || '📦',
        isCustom: !isBuiltIn,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { restaurantId, name } = await request.json()
    const cleanName = typeof name === 'string' ? name.trim() : ''

    if (!restaurantId || !cleanName) {
      return NextResponse.json({ error: 'Missing restaurantId or category name.' }, { status: 400 })
    }

    const authorized = await authorizeRequest(request, restaurantId)
    if (!authorized) {
      return NextResponse.json({ error: 'Unauthorized category deletion.' }, { status: 403 })
    }

    const supabaseAdmin = getSupabaseAdmin()
    const isBuiltIn = ITEM_CATEGORIES.some((c) => c.toLowerCase() === cleanName.toLowerCase())

    if (isBuiltIn) {
      const { error } = await supabaseAdmin.from('restaurant_categories').upsert(
        {
          restaurant_id: restaurantId,
          name: cleanName,
          icon: CATEGORY_ICONS[cleanName] || '📦',
          is_hidden: true,
        },
        { onConflict: 'restaurant_id,name' }
      )
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    } else {
      const { error } = await supabaseAdmin
        .from('restaurant_categories')
        .delete()
        .eq('restaurant_id', restaurantId)
        .eq('name', cleanName)

      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ deleted: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
