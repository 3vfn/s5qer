import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function PlatformPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login?next=/platform')
  }

  redirect('/platform/profile')
}
