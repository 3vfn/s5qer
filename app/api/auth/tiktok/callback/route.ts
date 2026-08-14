import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  TIKTOK_CLIENT_KEY,
  TIKTOK_CLIENT_SECRET,
  TIKTOK_REDIRECT_URI,
  TIKTOK_TOKEN_URL,
  TIKTOK_USERINFO_URL,
} from '@/lib/tiktok/config'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  const error = url.searchParams.get('error')

  const savedState = request.headers
    .get('cookie')
    ?.match(/tiktok_oauth_state=([^;]+)/)?.[1]

  if (error) {
    return NextResponse.redirect(
      new URL('/creator/tiktok?error=denied', url.origin)
    )
  }

  if (!code || !state || state !== savedState) {
    return NextResponse.redirect(
      new URL('/creator/tiktok?error=invalid_state', url.origin)
    )
  }

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL('/auth/login', url.origin))
  }

  // 1) استبدال الكود بـ access_token
  const tokenRes = await fetch(TIKTOK_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_key: TIKTOK_CLIENT_KEY,
      client_secret: TIKTOK_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: TIKTOK_REDIRECT_URI,
    }),
  })

  const tokenData = await tokenRes.json()

  if (!tokenRes.ok || !tokenData.access_token) {
    console.error('TIKTOK_TOKEN_ERROR:', tokenData)
    return NextResponse.redirect(
      new URL('/creator/tiktok?error=token_exchange', url.origin)
    )
  }

  const { access_token, refresh_token, expires_in, open_id } = tokenData

  // 2) جلب بيانات الحساب الأساسية فقط (Login Kit — هوية الحساب،
  //    مو أحداث لايف. راجع worker/README.md للفرق)
  const userInfoRes = await fetch(
    `${TIKTOK_USERINFO_URL}?fields=open_id,username,display_name,avatar_url`,
    { headers: { Authorization: `Bearer ${access_token}` } }
  )

  const userInfoData = await userInfoRes.json()
  const info = userInfoData?.data?.user

  if (!userInfoRes.ok || !info) {
    console.error('TIKTOK_USERINFO_ERROR:', userInfoData)
    return NextResponse.redirect(
      new URL('/creator/tiktok?error=userinfo', url.origin)
    )
  }

  // 3) حفظ الربط عبر service role — الجدول ما يمنح insert/update للعميل
  //    لأن التوكنات حساسة
  const admin = createAdminClient()

  const { error: upsertError } = await admin
    .from('creator_tiktok_accounts')
    .upsert(
      {
        user_id: user.id,
        tiktok_open_id: open_id,
        tiktok_username: info.username,
        tiktok_display_name: info.display_name,
        tiktok_avatar_url: info.avatar_url,
        access_token,
        refresh_token,
        expires_at: new Date(Date.now() + expires_in * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )

  if (upsertError) {
    console.error('TIKTOK_SAVE_ERROR:', upsertError)
    return NextResponse.redirect(
      new URL('/creator/tiktok?error=save_failed', url.origin)
    )
  }

  const response = NextResponse.redirect(
    new URL('/creator/tiktok?connected=1', url.origin)
  )

  response.cookies.delete('tiktok_oauth_state')

  return response
}
