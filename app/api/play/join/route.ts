import { randomUUID } from 'crypto'
import { NextResponse } from 'next/server'

import { createClient } from '@/lib/supabase/server'

function normalizeEntryCode(value: string) {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const roomCode = String(
      body.roomCode ?? ''
    )
      .trim()
      .toUpperCase()

    const nickname = String(
      body.nickname ?? ''
    ).trim()

    const entryCode = normalizeEntryCode(
      String(body.entryCode ?? '')
    )

    if (!roomCode || !nickname) {
      return NextResponse.json(
        {
          error:
            'أدخل اسم اللاعب ورمز الغرفة المطلوب.',
        },
        { status: 400 }
      )
    }

    if (nickname.length > 30) {
      return NextResponse.json(
        { error: 'اسم اللاعب طويل جدًا' },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    const {
      data: room,
      error: roomError,
    } = await supabase
      .from('rooms')
      .select(
        'id, code, title, status, max_players'
      )
      .eq('code', roomCode)
      .maybeSingle()

    if (roomError || !room) {
      return NextResponse.json(
        { error: 'الغرفة غير موجودة' },
        { status: 404 }
      )
    }

    if (room.status === 'closed') {
      return NextResponse.json(
        { error: 'الغرفة مغلقة' },
        { status: 409 }
      )
    }

    const {
      data: settings,
      error: settingsError,
    } = await supabase
      .from('room_entry_settings')
      .select(
        'entry_mode, comment_code, require_creator_follow'
      )
      .eq('room_id', room.id)
      .maybeSingle()

    if (settingsError) {
      console.error(
        'PLAY_SETTINGS_ERROR:',
        settingsError
      )

      return NextResponse.json(
        { error: 'تعذر تحميل إعدادات الدخول' },
        { status: 500 }
      )
    }

    const mode =
      settings?.entry_mode ?? 'link'

    // لا يوجد دعم لـ both
    if (
      mode !== 'link' &&
      mode !== 'comment'
    ) {
      return NextResponse.json(
        { error: 'إعدادات دخول الغرفة غير صحيحة' },
        { status: 500 }
      )
    }

    // رابط فقط
    if (mode === 'link') {
      // لا نطلب ولا نستخدم رمز التعليقات
    }

    // رمز التعليقات
    if (mode === 'comment') {
      const savedCode =
        normalizeEntryCode(
          String(
            settings?.comment_code ?? ''
          )
        )

      if (!savedCode) {
        return NextResponse.json(
          {
            error:
              'لم يحدد صاحب الغرفة رمز دخول للتعليقات.',
          },
          { status: 409 }
        )
      }

      if (
        !entryCode ||
        entryCode !== savedCode
      ) {
        return NextResponse.json(
          { error: 'رمز التعليقات غير صحيح' },
          { status: 403 }
        )
      }
    }

    const {
      count,
      error: countError,
    } = await supabase
      .from('players')
      .select('id', {
        count: 'exact',
        head: true,
      })
      .eq('room_id', room.id)

    if (countError) {
      return NextResponse.json(
        {
          error:
            'تعذر التحقق من سعة الغرفة',
        },
        { status: 500 }
      )
    }

    if (
      (count ?? 0) >= room.max_players
    ) {
      return NextResponse.json(
        { error: 'الغرفة ممتلئة' },
        { status: 409 }
      )
    }

    const guestSessionId = randomUUID()

    const {
      error: playerError,
    } = await supabase
      .from('players')
      .insert({
        room_id: room.id,
        nickname,
        score: 0,
        user_id: null,
        guest_session_id: guestSessionId,
      })

    if (playerError) {
      console.error(
        'GUEST_PLAYER_INSERT_ERROR:',
        playerError
      )

      return NextResponse.json(
        {
          error:
            'تعذر إدخالك إلى اللعبة.',
        },
        { status: 500 }
      )
    }

    const response =
      NextResponse.json({
        success: true,
        roomCode: room.code,
        guestSessionId,
        redirectUrl: `/play/${room.code}`,
      })

    response.cookies.set(
      'saqr_guest_session',
      guestSessionId,
      {
        httpOnly: true,
        sameSite: 'lax',
        secure:
          process.env.NODE_ENV ===
          'production',
        path: '/',
        maxAge: 60 * 60 * 24,
      }
    )

    response.cookies.set(
      'saqr_guest_room',
      room.code,
      {
        httpOnly: true,
        sameSite: 'lax',
        secure:
          process.env.NODE_ENV ===
          'production',
        path: '/',
        maxAge: 60 * 60 * 24,
      }
    )

    return response
  } catch (error) {
    console.error(
      'GUEST_JOIN_ERROR:',
      error
    )

    return NextResponse.json(
      { error: 'حدث خطأ غير متوقع' },
      { status: 500 }
    )
  }
}
