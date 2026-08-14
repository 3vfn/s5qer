'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

function safeNextPath(value: string) {
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//')
  ) {
    return '/platform'
  }

  return value
}

export async function loginAction(
  _previousState: { error: string },
  formData: FormData
) {
  const email = String(
    formData.get('email') ?? ''
  ).trim()

  const password = String(
    formData.get('password') ?? ''
  )

  const next = safeNextPath(
    String(formData.get('next') ?? '')
  )

  if (!email || !password) {
    return {
      error: 'أدخل البريد الإلكتروني وكلمة المرور.',
    }
  }

  const supabase = await createClient()

  const {
    data,
    error,
  } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  console.log('LOGIN_RESULT:', {
    hasUser: Boolean(data?.user),
    hasSession: Boolean(data?.session),
    error: error
      ? {
          message: error.message,
          status: error.status,
          code: error.code,
          name: error.name,
        }
      : null,
    next,
  })

  if (error) {
    return {
      error:
        error.message ||
        'تعذر تسجيل الدخول.',
    }
  }

  if (!data.user || !data.session) {
    console.error(
      'LOGIN_NO_SESSION: Supabase returned no user/session.'
    )

    return {
      error:
        'تمت محاولة تسجيل الدخول ولكن لم يتم إنشاء جلسة صالحة.',
    }
  }

  revalidatePath('/', 'layout')

  redirect(next)
}
