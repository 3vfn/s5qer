import { notFound } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import PlayRoomView from './play-room-view'

export default async function PlayRoomPage({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const { code } = await params

  const normalizedCode = code
    .trim()
    .toUpperCase()

  const supabase = await createClient()

  const {
    data: room,
    error: roomError,
  } = await supabase
    .from('rooms')
    .select(`
      id,
      code,
      title,
      status,
      max_players,
      players(count)
    `)
    .eq('code', normalizedCode)
    .maybeSingle()

  if (roomError || !room) {
    notFound()
  }

  if (room.status === 'closed') {
    notFound()
  }

  const {
    data: settings,
  } = await supabase
    .from('room_entry_settings')
    .select(`
      entry_mode,
      comment_code,
      require_creator_follow
    `)
    .eq('room_id', room.id)
    .maybeSingle()

  const {
    data: live,
  } = await supabase
    .from('room_tiktok_live')
    .select(`
      live_status,
      total_comments,
      accepted_comments,
      rejected_comments,
      total_joined,
      peak_players
    `)
    .eq('room_id', room.id)
    .maybeSingle()

  const players =
    Array.isArray(room.players) &&
    room.players[0]
      ? Number(room.players[0].count ?? 0)
      : 0

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8"
    >
      <div className="mx-auto w-full max-w-5xl">
        <PlayRoomView
          room={{
            id: room.id,
            code: room.code,
            title: room.title,
            status: room.status,
            max_players: room.max_players,
            players,
          }}
          settings={{
            entry_mode:
              settings?.entry_mode === 'comment'
                ? 'comment'
                : 'link',
            comment_code:
              settings?.comment_code ?? null,
            require_creator_follow:
              Boolean(
                settings?.require_creator_follow
              ),
          }}
          live={{
            live_status:
              live?.live_status ?? 'offline',
            total_comments:
              Number(
                live?.total_comments ?? 0
              ),
            accepted_comments:
              Number(
                live?.accepted_comments ?? 0
              ),
            rejected_comments:
              Number(
                live?.rejected_comments ?? 0
              ),
            total_joined:
              Number(
                live?.total_joined ?? 0
              ),
            peak_players:
              Number(
                live?.peak_players ?? players
              ),
          }}
        />
      </div>
    </main>
  )
}
