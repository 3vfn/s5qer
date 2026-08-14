'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

async function getAuthenticatedUser() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('يجب تسجيل الدخول')
  }

  return {
    supabase,
    user,
  }
}

export async function followUser(targetUserId: string) {
  const { supabase, user } =
    await getAuthenticatedUser()

  if (user.id === targetUserId) {
    throw new Error('لا يمكنك متابعة نفسك')
  }

  const { data: blocked } = await supabase
    .from('user_blocks')
    .select('blocker_id, blocked_id')
    .or(
      `and(blocker_id.eq.${user.id},blocked_id.eq.${targetUserId}),and(blocker_id.eq.${targetUserId},blocked_id.eq.${user.id})`
    )
    .limit(1)

  if (blocked && blocked.length > 0) {
    throw new Error(
      'لا يمكن متابعة هذا المستخدم بسبب وجود حظر بين الحسابين'
    )
  }

  const { error } = await supabase
    .from('user_follows')
    .insert({
      follower_id: user.id,
      following_id: targetUserId,
    })

  if (error && error.code !== '23505') {
    console.error('FOLLOW_ERROR:', error)
    throw new Error(
      `تعذر متابعة المستخدم: ${error.message}`
    )
  }

  revalidatePath(`/platform/users/${targetUserId}`)
  revalidatePath('/platform/profile')
}

export async function unfollowUser(
  targetUserId: string
) {
  const { supabase, user } =
    await getAuthenticatedUser()

  const { error } = await supabase
    .from('user_follows')
    .delete()
    .eq('follower_id', user.id)
    .eq('following_id', targetUserId)

  if (error) {
    console.error('UNFOLLOW_ERROR:', error)
    throw new Error(
      `تعذر إلغاء المتابعة: ${error.message}`
    )
  }

  revalidatePath(`/platform/users/${targetUserId}`)
  revalidatePath('/platform/profile')
}

export async function blockUser(
  targetUserId: string
) {
  const { supabase, user } =
    await getAuthenticatedUser()

  if (user.id === targetUserId) {
    throw new Error('لا يمكنك حظر نفسك')
  }

  await supabase
    .from('user_follows')
    .delete()
    .or(
      `and(follower_id.eq.${user.id},following_id.eq.${targetUserId}),and(follower_id.eq.${targetUserId},following_id.eq.${user.id})`
    )

  const { error } = await supabase
    .from('user_blocks')
    .insert({
      blocker_id: user.id,
      blocked_id: targetUserId,
    })

  if (error && error.code !== '23505') {
    console.error('BLOCK_ERROR:', error)
    throw new Error(
      `تعذر حظر المستخدم: ${error.message}`
    )
  }

  revalidatePath(`/platform/users/${targetUserId}`)
  revalidatePath('/platform/profile')
  revalidatePath('/platform/leaderboard')
}

export async function unblockUser(
  targetUserId: string
) {
  const { supabase, user } =
    await getAuthenticatedUser()

  const { error } = await supabase
    .from('user_blocks')
    .delete()
    .eq('blocker_id', user.id)
    .eq('blocked_id', targetUserId)

  if (error) {
    console.error('UNBLOCK_ERROR:', error)
    throw new Error(
      `تعذر إلغاء الحظر: ${error.message}`
    )
  }

  revalidatePath(`/platform/users/${targetUserId}`)
  revalidatePath('/platform/profile')
  revalidatePath('/platform/leaderboard')
}
