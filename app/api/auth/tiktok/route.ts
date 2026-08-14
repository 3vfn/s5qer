import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  SITE_URL,
  TIKTOK_AUTH_URL,
  TIKTOK_CLIENT_KEY,
  TIKTOK_REDIRECT_URI,
  TIKTOK_SCOPES,
} from '@/lib/tiktok/config'

// يبدأ تدفق OAuth: يتحقق من تسجيل الدخول أولاً، ثم يحول المستخدم لتيك توك
export async function GET() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    // مصحّح: نستخدم SITE_URL (عنوان موقعنا) وليس TIKTOK_REDIRECT_URI
    return NextResponse.redirect(
      new URL('/auth/login?next=/creator/tiktok', SITE_URL)
    )
  }

  // state يمنع CSRF ويربط الـ callback بجلسة المستخدم
  const state = randomBytes(16).toString('hex')

  const authUrl = new URL(TIKTOK_AUTH_URL)
  authUrl.searchParams.set('client_key', TIKTOK_CLIENT_KEY)
  authUrl.searchParams.set('scope', TIKTOK_SCOPES.join(','))
  authUrl.searchParams.set('response_type', 'code')
  authUrl.searchParams.set('redirect_uri', TIKTOK_REDIRECT_URI)
  authUrl.searchParams.set('state', state)

  const response = NextResponse.redirect(authUrl)

  response.cookies.set('tiktok_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 10,
  })

  return response
}
