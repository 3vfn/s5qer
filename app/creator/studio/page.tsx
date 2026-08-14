import Link from 'next/link'
import {
  Activity,
  ArrowLeft,
  ExternalLink,
  Gamepad2,
  Radio,
  Sparkles,
  Users,
} from 'lucide-react'

import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'

import {
  createRoom,
  getRooms,
} from './actions'

import CreateRoomForm from './create-room'
import RoomsList from './rooms-list'

import { createClient } from '@/lib/supabase/server'

export default async function CreatorStudioPage({
  searchParams,
}: {
  searchParams: Promise<{
    room?: string
    game?: string
  }>
}) {
  const params = await searchParams
  const rooms = await getRooms()

  const supabase = await createClient()

  const selectedGameId =
    String(params.game ?? '').trim() || null

  let selectedGame: {
    id: string
    name: string
    tier: 'free' | 'pro'
    status: 'active' | 'coming_soon'
  } | null = null

  if (selectedGameId) {
    const { data } = await supabase
      .from('games')
      .select('id, name, tier, status')
      .eq('id', selectedGameId)
      .maybeSingle()

    selectedGame = data ?? null
  }

  const activeRooms = rooms.filter(
    (room) =>
      room.status === 'waiting' ||
      room.status === 'live'
  )

  const liveRooms = rooms.filter(
    (room) => room.status === 'live'
  )

  const totalPlayers = rooms.reduce(
    (total, room) =>
      total + room.players_count,
    0
  )

  const totalCapacity = rooms.reduce(
    (total, room) =>
      total + room.max_players,
    0
  )

  return (
    <>
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden rounded-[2rem] border border-border/60 bg-gradient-to-br from-primary/10 via-background to-accent/10 p-6 sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-accent/10 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <Badge
                variant="accent"
                className="gap-2"
              >
                <Sparkles className="size-3.5" />
                Creator Studio
              </Badge>

              <h1 className="mt-5 font-display text-3xl font-black tracking-tight text-foreground sm:text-5xl">
                استوديو البث
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                أنشئ غرفك وأدر ألعابك وطريقة دخول المشاهدين من مكان واحد.
              </p>
            </div>

            <Link
              href="/creator"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background/50 px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
            >
              لوحة المبدع
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Radio className="size-5" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {rooms.length.toLocaleString('ar-SA')}
            </p>

            <p className="text-sm text-muted-foreground">
              إجمالي الغرف
            </p>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
              <Activity className="size-5" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {liveRooms.length.toLocaleString('ar-SA')}
            </p>

            <p className="text-sm text-muted-foreground">
              غرف مباشرة
            </p>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Users className="size-5" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {totalPlayers.toLocaleString('ar-SA')}
            </p>

            <p className="text-sm text-muted-foreground">
              اللاعبون
            </p>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Gamepad2 className="size-5" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {totalCapacity.toLocaleString('ar-SA')}
            </p>

            <p className="text-sm text-muted-foreground">
              السعة الإجمالية
            </p>
          </GlassCard>
        </section>

        <GlassCard
          strong
          className="p-5 sm:p-8"
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Radio className="size-5" />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-foreground">
                إنشاء غرفة جديدة
              </h2>

              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                سيتم ربط الغرفة باللعبة المختارة تلقائيًا.
              </p>
            </div>
          </div>

          <CreateRoomForm
            action={createRoom}
            gameId={selectedGame?.id}
            gameName={selectedGame?.name}
          />
        </GlassCard>

        <section>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">
                غرفك
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {activeRooms.length.toLocaleString('ar-SA')}{' '}
                نشطة من{' '}
                {rooms.length.toLocaleString('ar-SA')}
              </p>
            </div>

            <Link
              href="/platform/rooms"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              عرض الغرف
              <ExternalLink className="size-4" />
            </Link>
          </div>

          <RoomsList
            rooms={rooms}
            openRoomId={params.room}
          />
        </section>
      </main>
    </>
  )
}
