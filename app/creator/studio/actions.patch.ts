// ============================================================
// تعديل على app/creator/studio/actions.ts — دالة createRoom فقط.
// باقي الملف (getRooms, updateRoomDetails, rotateRoomCode,
// setCustomRoomCode, deleteRoom) يبقى كما هو بدون تغيير.
// ============================================================
//
// أضف هذا الاستيراد أعلى الملف:
//
//   import { canCreatorUseGame } from '@/lib/games/access'
//
// ثم استبدل دالة createRoom الحالية بهذي:

export async function createRoom(formData: FormData) {
  const { supabase, user } = await requireCreator()

  const title =
    String(formData.get('title') ?? '').trim() || 'غرفة جديدة'

  const gameId = String(formData.get('gameId') ?? '').trim()

  if (title.length > 80) {
    throw new Error('اسم الغرفة طويل جدًا')
  }

  if (!gameId) {
    throw new Error('اختر لعبة للغرفة أولاً')
  }

  // === هذا هو الفحص الأمني الفعلي — مو الواجهة ===
  // حتى لو تلاعب أحد بالطلب وأرسل gameId للعبة مقفولة، يُرفض هنا
  const allowed = await canCreatorUseGame(supabase, user.id, gameId)

  if (!allowed) {
    throw new Error(
      'لا تملك صلاحية تشغيل هذه اللعبة. اشترك لفتحها أولاً.'
    )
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
        game_id: gameId, // ربط الغرفة باللعبة
        status: 'waiting',
        max_players: 500,
      })
      .select('id, code, title, status, max_players, game_id, created_at')
      .single()

    if (!error) {
      room = data
      break
    }

    if (error.code !== '23505') {
      throw new Error(`تعذر إنشاء الغرفة: ${error.message}`)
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
      { onConflict: 'room_id' }
    )

  if (settingsError) {
    throw new Error(`تعذر إنشاء إعدادات الغرفة: ${settingsError.message}`)
  }

  revalidatePath('/creator')
  revalidatePath('/creator/studio')

  redirect(`/creator/studio?room=${room.id}`)
}

// ============================================================
// أيضًا عدّل getRooms لإرجاع game_id + game_name (عشان room-card
// يقدر يعرض اسم اللعبة زي ما طلبت في نقطة 10). أضف للـ select:
//
//   games(name)
//
// وفي الـ .map() في النهاية أضف:
//
//   game_id: room.game_id,
//   game_name: (room.games as any)?.name ?? null,
// ============================================================
