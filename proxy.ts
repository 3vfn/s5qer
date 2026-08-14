import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set({
              name,
              value,
              ...options,
            })
          })

          response = NextResponse.next({ request })

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set({
              name,
              value,
              ...options,
            })
          })
        },
      },
    }
  )

  let user = null

  try {
    const result = await supabase.auth.getUser()
    user = result.data.user
  } catch {
    user = null
  }

  const pathname = request.nextUrl.pathname

  const isProtected =
    pathname === '/platform' ||
    pathname.startsWith('/platform/') ||
    pathname === '/creator' ||
    pathname.startsWith('/creator/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname.startsWith('/room/')

  if (!isProtected) {
    return response
  }

  if (!user) {
    const loginUrl = request.nextUrl.clone()

    loginUrl.pathname = '/auth/login'
    loginUrl.search = ''
    loginUrl.searchParams.set(
      'next',
      pathname + (request.nextUrl.search || '')
    )

    return NextResponse.redirect(loginUrl)
  }

  const userId = user.id

  const { data: roleRow } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle()

  const role = roleRow?.role ?? 'viewer'

  if (
    (pathname === '/admin' ||
      pathname.startsWith('/admin/')) &&
    role !== 'admin'
  ) {
    return NextResponse.redirect(
      new URL('/platform', request.url)
    )
  }

  if (
    (pathname === '/creator' ||
      pathname.startsWith('/creator/')) &&
    role !== 'creator' &&
    role !== 'admin'
  ) {
    return NextResponse.redirect(
      new URL('/platform', request.url)
    )
  }

  return response
}

export const config = {
  matcher: [
    '/platform',
    '/platform/:path*',
    '/creator',
    '/creator/:path*',
    '/admin',
    '/admin/:path*',
    '/room/:path*',
  ],
}