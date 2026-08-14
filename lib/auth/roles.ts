import { createClient } from '@/lib/supabase/server'

export type AppRole =
  | 'viewer'
  | 'creator'
  | 'admin'

export async function getCurrentUserRole(): Promise<AppRole | null> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle()

  if (
    data?.role === 'admin' ||
    data?.role === 'creator' ||
    data?.role === 'viewer'
  ) {
    return data.role
  }

  return 'viewer'
}

export async function requireRole(
  allowedRoles: AppRole[]
) {
  const role = await getCurrentUserRole()

  if (!role) {
    throw new Error('Unauthorized')
  }

  if (!allowedRoles.includes(role)) {
    throw new Error('Forbidden')
  }

  return role
}
