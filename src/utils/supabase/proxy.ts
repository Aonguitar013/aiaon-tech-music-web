import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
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
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Fetch user checks if token needs refreshing
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  // Self-heal expired/invalid refresh tokens on server requests by purging stale sb-* cookies
  if (
    error &&
    (error.code === 'refresh_token_not_found' ||
      error.code === 'invalid_refresh_token' ||
      error.message?.includes('Invalid Refresh Token') ||
      error.message?.includes('Refresh Token Not Found'))
  ) {
    request.cookies.getAll().forEach(({ name }) => {
      if (name.startsWith('sb-')) {
        supabaseResponse.cookies.set(name, '', { maxAge: 0, path: '/' })
      }
    })
  }

  // Protect /academy and /dashboard paths (except /dashboard/marketplace which is public catalog)
  const isPublicMarketplace = request.nextUrl.pathname.startsWith('/dashboard/marketplace')
  const isProtectedPath = !isPublicMarketplace && (
    request.nextUrl.pathname.startsWith('/academy') || request.nextUrl.pathname.startsWith('/dashboard')
  )

  if (!user && isProtectedPath) {
    // Redirect unauthenticated users to login
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Prevent logged in users from hitting /login page again
  if (user && request.nextUrl.pathname.startsWith('/login')) {
    const nextParam = request.nextUrl.searchParams.get('next')
    const safeNext =
      nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')
        ? nextParam
        : '/dashboard'
    const url = request.nextUrl.clone()
    url.pathname = safeNext
    url.search = ''
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
