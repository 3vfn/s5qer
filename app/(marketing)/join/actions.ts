'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function joinRoom(formData: FormData) {
  const code = String(formData.get('code') ?? '').trim().toUpperCase()
  const nickname = String(formData.get('nickname') ?? '').trim()

  if (!code || !nickname) {
    throw new Error('البيانات غير مكتملة')
  }

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: room, error: roomError } = await supabase
    .from('rooms')
    .select('id, code, status, max_players')
    .eq('code', code)
    .single()

  if (roomError || !room) {
    console.error('ROOM_ERROR:', JSON.stringify(roomError, null, 2))
    throw new Error(
      `خطأ الغرفة: ${roomError?.message ?? 'الغرفة غير موجودة'}`
    )
  }

  const countResult = await supabase
    .from('players')
    .select('id', { count: 'exact', head: true })
    .eq('room_id', room.id)

  console.error('PLAYER_COUNT_RESULT:', JSON.stringify({
    count: countResult.count,
    error: countResult.error,
    status: countResult.status,
    statusText: countResult.statusText,
  }, null, 2))

  if (countResult.error) {
    throw new Error(
      `PLAYER_COUNT_ERROR: ${JSON.stringify(countResult.error)}`
    )
  }

  if ((countResult.count ?? 0) >= room.max_players) {
    throw new Error('الغرفة ممتلئة')
  }

  const insertResult = await supabase
    .from('players')
    .insert({
      room_id: room.id,
      nickname,
      user_id: user?.id ?? null,
    })

  console.error('PLAYER_INSERT_RESULT:', JSON.stringify({
    error: insertResult.error,
    status: insertResult.status,
    statusText: insertResult.statusText,
  }, null, 2))

  if (insertResult.error) {
    throw new Error(
      `PLAYER_INSERT_ERROR: ${JSON.stringify(insertResult.error)}`
    )
  }

  redirect(`/room/${room.code}`)
}
