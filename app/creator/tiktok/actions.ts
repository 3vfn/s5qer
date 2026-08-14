'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function disconnectTikTok() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  // service role لازم — العميل ما يملك صلاحية delete على هذا الجدول
  const admin = createAdminClient()

  const { error } = await admin
    .from('creator_tiktok_accounts')
    .delete()
    .eq('user_id', user.id)

  if (error) {
    throw new Error(`تعذر فصل الحساب: ${error.message}`)
  }

  revalidatePath('/creator/tiktok')
}
