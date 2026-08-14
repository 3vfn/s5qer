'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function signOut() {
  const supabase = await createClient()

  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error('SIGN_OUT_ERROR:', error)
    throw new Error(`تعذر تسجيل الخروج: ${error.message}`)
  }

  redirect('/')
}
