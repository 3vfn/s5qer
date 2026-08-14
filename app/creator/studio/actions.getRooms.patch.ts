// ============================================================
// تعديل على app/creator/studio/actions.ts — دالة getRooms فقط
// ============================================================
//
// في استعلام select الحالي، أضف games(name) بعد room_entry_settings:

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
      games(name),
      players(count),
      room_entry_settings(
        entry_mode,
        comment_code,
        require_creator_follow
      )
    `)
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`تعذر تحميل الغرف: ${error.message}`)
  }

  return (data ?? []).map((room) => {
    const settings =
      Array.isArray(room.room_entry_settings) && room.room_entry_settings[0]
        ? room.room_entry_settings[0]
        : null

    const game =
      Array.isArray(room.games) && room.games[0] ? room.games[0] : null

    return {
      id: room.id,
      code: room.code,
      title: room.title,
      status: room.status,
      max_players: room.max_players,
      created_at: room.created_at,
      game_id: room.game_id,
      game_name: game?.name ?? null,
      players_count:
        Array.isArray(room.players) && room.players[0]
          ? Number(room.players[0].count ?? 0)
          : 0,
      entry_mode: settings?.entry_mode ?? 'link',
      comment_code: settings?.comment_code ?? null,
      require_creator_follow: Boolean(settings?.require_creator_follow),
    }
  })
}

// ============================================================
// وفي room-card.tsx، أضف بعد اسم الغرفة (بجانب badge "مباشر/انتظار"):
//
//   {room.game_name && (
//     <span className="shrink-0 rounded-full bg-accent/10 px-2.5 py-1 text-[11px] font-bold text-accent">
//       {room.game_name}
//     </span>
//   )}
//
// وحدّث type Room في room-card.tsx بإضافة:
//   game_id: string | null
//   game_name: string | null
// ============================================================
