import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { verifyPinToken } from '@/lib/pinSession'

const SUPER_ADMIN_EMAILS = ['admin@dynamicprep.dk', 'founder@dynamicprep.dk']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isDashboardRoute = pathname.startsWith('/dashboard')
  const isAdminRoute = pathname.startsWith('/admin')

  if (!isDashboardRoute && !isAdminRoute) {
    return NextResponse.next()
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // 1. /admin/* strictly requires a verified Supabase Auth user in SUPER_ADMIN_EMAILS
  if (isAdminRoute) {
    const email = user?.email?.toLowerCase() || ''
    if (!user || !SUPER_ADMIN_EMAILS.includes(email)) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = '/login'
      return NextResponse.redirect(loginUrl)
    }
    return response
  }

  // 2. /dashboard/* requires either a verified Supabase Auth user OR a cryptographically signed PIN cookie
  if (isDashboardRoute) {
    const pinCookie = request.cookies.get('dp_pin_session')?.value
    const pinSession = await verifyPinToken(pinCookie)

    if (!user && !pinSession) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = '/login'
      return NextResponse.redirect(loginUrl)
    }
  }

  return response
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*'],
}
