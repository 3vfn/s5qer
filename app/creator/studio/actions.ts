'use server'

import { randomInt } from 'crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { canCreatorUseGame } from '@/lib/games/access'

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function generateCode(length = 5) {
  let code = ''

  for (let i = 0; i < length; i++) {
    code += CODE_CHARS[randomInt(0, CODE_CHARS.length)]
  }

  return code
}

function normalizeCode(value: string) {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

async function requireCreator() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { data: roleRow } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle()

  if (
    roleRow?.role !== 'creator' &&
    roleRow?.role !== 'admin'
  ) {
    throw new Error('Forbidden')
  }

  return { supabase, user }
}

export async function createRoom(formData: FormData) {
  const { supabase, user } = await requireCreator()

  const title =
    String(formData.get('title') ?? '').trim() ||
    'غرفة جديدة'

  const gameId =
    String(formData.get('gameId') ?? '').trim()

  if (!gameId) {
    throw new Error(
      'يجب اختيار لعبة قبل إنشاء الغرفة'
    )
  }

  if (title.length > 80) {
    throw new Error('اسم الغرفة طويل جدًا')
  }

  /*
   * إذا أُرسلت لعبة، نتحقق من صلاحية المبدع عليها
   * قبل إنشاء الغرفة.
   */
  if (gameId) {
    const allowed = await canCreatorUseGame(
      supabase,
      user.id,
      gameId
    )

    if (!allowed) {
      throw new Error(
        'لا تملك صلاحية تشغيل هذه اللعبة'
      )
    }
  }

  let room = null

  for (let attempt = 0; attempt < 10; attempt++) {
    const code = generateCode()

    const { data, error } = await supabase
      .from('rooms')
      .insert({
        owner_id: user.id,
        code,
        title,
        status: 'waiting',
        max_players: 500,
        game_id: gameId,
      })
      .select(
        'id, code, title, status, max_players, game_id, created_at'
      )
      .single()

    if (!error) {
      room = data
      break
    }

    if (error.code !== '23505') {
      throw new Error(
        `تعذر إنشاء الغرفة: ${error.message}`
      )
    }
  }

  if (!room) {
    throw new Error('تعذر إنشاء كود غرفة فريد')
  }

  const { error: settingsError } = await supabase
    .from('room_entry_settings')
    .upsert(
      {
        room_id: room.id,
        entry_mode: 'link',
        comment_code: null,
        require_creator_follow: false,
      },
      {
        onConflict: 'room_id',
      }
    )

  if (settingsError) {
    throw new Error(
      `تعذر إنشاء إعدادات الغرفة: ${settingsError.message}`
    )
  }

  revalidatePath('/creator')
  revalidatePath('/creator/studio')
  revalidatePath('/creator/studio/games')

  redirect(`/creator/studio?room=${room.id}`)
}

export async function getRooms() {
  const { supabase, user } = await requireCreator()

  const { data, error } = await supabase
    .from('rooms')
    .select(`
      id,
      code,
      title,
      status,
      max_players,
      created_at,
      game_id,
      games(
        name
      ),
      players(count),
      room_entry_settings(
        entry_mode,
        comment_code,
        require_creator_follow
      )
    `)
    .eq('owner_id', user.id)
    .order('created_at', {
      ascending: false,
    })

  if (error) {
    throw new Error(
      `تعذر تحميل الغرف: ${error.message}`
    )
  }

  return (data ?? []).map((room) => {
    const settings =
      Array.isArray(room.room_entry_settings) &&
      room.room_entry_settings[0]
        ? room.room_entry_settings[0]
        : null

    const game =
      Array.isArray(room.games) &&
      room.games[0]
        ? room.games[0]
        : null

    return {
      id: room.id,
      code: room.code,
      title: room.title,
      status: room.status,
      max_players: room.max_players,
      created_at: room.created_at,

      game_id:
        room.game_id ?? null,

      game_name:
        game?.name ?? null,

      players_count:
        Array.isArray(room.players) &&
        room.players[0]
          ? Number(room.players[0].count ?? 0)
          : 0,

      entry_mode:
        settings?.entry_mode ?? 'link',

      comment_code:
        settings?.comment_code ?? null,

      require_creator_follow:
        Boolean(
          settings?.require_creator_follow
        ),
    }
  })
}

export async function updateRoomDetails(
  formData: FormData
) {
  const { supabase, user } =
    await requireCreator()

  const roomId = String(
    formData.get('roomId') ?? ''
  ).trim()

  const title = String(
    formData.get('title') ?? ''
  ).trim()

  const maxPlayers = Number(
    formData.get('maxPlayers') ?? 500
  )

  if (!roomId) {
    throw new Error('الغرفة غير محددة')
  }

  if (!title || title.length > 80) {
    throw new Error('اسم الغرفة غير صالح')
  }

  if (
    !Number.isInteger(maxPlayers) ||
    maxPlayers < 1 ||
    maxPlayers > 100000
  ) {
    throw new Error('عدد اللاعبين غير صالح')
  }

  const { error } = await supabase
    .from('rooms')
    .update({
      title,
      max_players: maxPlayers,
    })
    .eq('id', roomId)
    .eq('owner_id', user.id)

  if (error) {
    throw new Error(
      `تعذر تعديل الغرفة: ${error.message}`
    )
  }

  revalidatePath('/creator/studio')
  revalidatePath('/creator')
}

export async function updateRoomEntrySettings(
  formData: FormData
) {
  const { supabase, user } =
    await requireCreator()

  const roomId = String(
    formData.get('roomId') ?? ''
  ).trim()

  const entryMode = String(
    formData.get('entryMode') ?? 'link'
  ).trim()

  const commentCode = normalizeCode(
    String(
      formData.get('commentCode') ?? ''
    )
  )

  const requireCreatorFollow =
    formData.get('requireCreatorFollow') === 'on'

  if (!roomId) {
    throw new Error('الغرفة غير محددة')
  }

  if (
    entryMode !== 'link' &&
    entryMode !== 'comment'
  ) {
    throw new Error(
      'طريقة الدخول غير صحيحة'
    )
  }

  if (entryMode === 'comment') {
    if (!commentCode) {
      throw new Error(
        'ضع حرفًا أو رمزًا للتعليقات'
      )
    }

    if (commentCode.length > 40) {
      throw new Error(
        'رمز التعليقات يجب ألا يتجاوز 40 حرفًا أو رقمًا'
      )
    }
  }

  const { data: room } = await supabase
    .from('rooms')
    .select('id')
    .eq('id', roomId)
    .eq('owner_id', user.id)
    .maybeSingle()

  if (!room) {
    throw new Error('الغرفة غير موجودة')
  }

  const { error } = await supabase
    .from('room_entry_settings')
    .upsert(
      {
        room_id: roomId,
        entry_mode: entryMode,

        /*
         * الرمز يبقى محفوظًا حتى إذا رجع المبدع
         * إلى وضع الرابط.
         */
        comment_code:
          commentCode || null,

        require_creator_follow:
          requireCreatorFollow,
      },
      {
        onConflict: 'room_id',
      }
    )

  if (error) {
    throw new Error(
      `تعذر حفظ الإعدادات: ${error.message}`
    )
  }

  revalidatePath('/creator/studio')
  revalidatePath('/play')
}

export async function rotateRoomCode(
  formData: FormData
) {
  const { supabase, user } =
    await requireCreator()

  const roomId = String(
    formData.get('roomId') ?? ''
  ).trim()

  if (!roomId) {
    throw new Error('الغرفة غير محددة')
  }

  const {
    data: room,
    error: lookupError,
  } = await supabase
    .from('rooms')
    .select('id, code')
    .eq('id', roomId)
    .eq('owner_id', user.id)
    .maybeSingle()

  if (lookupError) {
    throw new Error(
      `تعذر التحقق من الغرفة: ${lookupError.message}`
    )
  }

  if (!room) {
    throw new Error('الغرفة غير موجودة')
  }

  for (
    let attempt = 0;
    attempt < 10;
    attempt++
  ) {
    const code = generateCode()

    const { error } = await supabase
      .from('rooms')
      .update({
        code,
      })
      .eq('id', roomId)
      .eq('owner_id', user.id)

    if (!error) {
      revalidatePath('/creator/studio')
      revalidatePath('/creator')
      revalidatePath('/platform/rooms')
      revalidatePath(`/room/${room.code}`)

      return
    }

    if (error.code !== '23505') {
      throw new Error(
        `تعذر تغيير الكود: ${error.message}`
      )
    }
  }

  throw new Error('تعذر إنشاء كود جديد')
}

export async function setCustomRoomCode(
  formData: FormData
) {
  const { supabase, user } =
    await requireCreator()

  const roomId = String(
    formData.get('roomId') ?? ''
  ).trim()

  const customCode = normalizeCode(
    String(
      formData.get('customCode') ?? ''
    )
  )

  if (!customCode) {
    throw new Error(
      'اكتب الكود المخصص'
    )
  }

  if (customCode.length > 40) {
    throw new Error(
      'الكود المخصص يجب ألا يتجاوز 40 حرفًا أو رقمًا'
    )
  }

  const { data: room } =
    await supabase
      .from('rooms')
      .select('id, code')
      .eq('id', roomId)
      .eq('owner_id', user.id)
      .maybeSingle()

  if (!room) {
    throw new Error(
      'الغرفة غير موجودة'
    )
  }

  const { error } = await supabase
    .from('rooms')
    .update({
      code: customCode,
    })
    .eq('id', roomId)
    .eq('owner_id', user.id)

  if (error) {
    if (error.code === '23505') {
      throw new Error(
        'هذا الكود مستخدم لغرفة أخرى'
      )
    }

    throw new Error(
      `تعذر حفظ الكود: ${error.message}`
    )
  }

  revalidatePath('/creator/studio')
  revalidatePath('/platform/rooms')
  revalidatePath(`/room/${room.code}`)
  revalidatePath(`/room/${customCode}`)
}

export async function deleteRoom(
  formData: FormData
) {
  const { supabase } =
    await requireCreator()

  const roomId = String(
    formData.get('roomId') ?? ''
  ).trim()

  if (!roomId) {
    throw new Error(
      'الغرفة غير محددة'
    )
  }

  const { error } =
    await supabase.rpc(
      'delete_creator_room',
      {
        p_room_id: roomId,
      }
    )

  if (error) {
    throw new Error(
      `تعذر حذف الغرفة: ${error.message}`
    )
  }

  revalidatePath('/creator/studio')
  revalidatePath('/creator')
  revalidatePath('/platform/rooms')
}
