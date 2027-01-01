import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { signPinToken } from '@/lib/core/pinSession'
import { cookies } from 'next/headers'
import { verifyPinToken } from '@/lib/core/pinSession'

export async function POST(req: Request) {
  const { pin, restaurantId } = await req.json()

  if (!/^\d{4}$/.test(pin) || !restaurantId) {
    return NextResponse.json({ error: 'Invalid PIN format' }, { status: 400 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { data: matchedRole, error } = await supabase.rpc('verify_kitchen_pin', {
    target_restaurant_id: restaurantId,
    input_pin: pin,
  })

  if (error || (matchedRole !== 'owner' && matchedRole !== 'branch_manager')) {
    return NextResponse.json({ error: 'Invalid PIN' }, { status: 401 })
  }

  const token = await signPinToken({ role: matchedRole, restaurantId })
  const res = NextResponse.json({ role: matchedRole })

  res.cookies.set('dp_pin_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 12, // 12 hours
  })

  return res
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set('dp_pin_session', '', { httpOnly: true, path: '/', maxAge: 0 })
  return res
}

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get('dp_pin_session')?.value
  const payload = await verifyPinToken(token)

  if (!payload) {
    return NextResponse.json({ role: null }, { status: 401 })
  }

  return NextResponse.json({
    role: payload.role,
    restaurantId: payload.restaurantId,
  })
}