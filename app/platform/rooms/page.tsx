import Link from 'next/link'
import {
  ArrowLeft,
  Gamepad2,
  Users,
  Radio,
  RefreshCw,
  LogIn,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'

type Room = {
  id: string
  code: string
  title: string
  status: string
  max_players: number
  created_at: string
}

type PlayerRow = {
  room_id: string
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'waiting':
      return 'انتظار'
    case 'live':
      return 'مباشر'
    case 'closed':
      return 'مغلقة'
    default:
      return status
  }
}

function getStatusClass(status: string) {
  switch (status) {
    case 'live':
      return 'bg-red-500/10 text-red-400'
    case 'waiting':
      return 'bg-emerald-500/10 text-emerald-400'
    case 'closed':
      return 'bg-muted text-muted-foreground'
    default:
      return 'bg-muted text-muted-foreground'
  }
}

export default async function RoomsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Badge variant="accent">الغرف</Badge>

          <h1 className="mt-4 font-display text-3xl font-black text-foreground sm:text-4xl">
            غرف اللعب
          </h1>

          <p className="mt-2 text-muted-foreground">
            سجّل دخولك لمشاهدة الغرف المتاحة والانضمام إليها.
          </p>
        </div>

        <GlassCard strong className="p-8 text-center sm:p-12">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <LogIn className="size-8" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-foreground">
            تسجيل الدخول مطلوب
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            صلاحيات قاعدة البيانات الحالية تتطلب حسابًا مسجلًا للدخول إلى بيانات الغرف واللاعبين.
          </p>

          <Link
            href="/auth/login"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110"
          >
            تسجيل الدخول
            <ArrowLeft className="size-4" />
          </Link>
        </GlassCard>
      </main>
    )
  }

  const { data: rooms, error: roomsError } = await supabase
    .from('rooms')
    .select('id, code, title, status, max_players, created_at')
    .neq('status', 'closed')
    .order('created_at', { ascending: false })
    .limit(50)

  if (roomsError) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <GlassCard strong className="p-8 text-center sm:p-12">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <RefreshCw className="size-8" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-foreground">
            تعذر تحميل الغرف
          </h1>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
            حدث خطأ أثناء الاتصال ببيانات الغرف. حاول تحديث الصفحة مرة أخرى.
          </p>
        </GlassCard>
      </main>
    )
  }

  const roomRows = (rooms ?? []) as Room[]
  const roomIds = roomRows.map((room) => room.id)

  let players: PlayerRow[] = []

  if (roomIds.length > 0) {
    const { data: playerRows, error: playersError } = await supabase
      .from('players')
      .select('room_id')
      .in('room_id', roomIds)

    if (!playersError) {
      players = (playerRows ?? []) as PlayerRow[]
    }
  }

  const playerCounts = new Map<string, number>()

  for (const player of players) {
    playerCounts.set(
      player.room_id,
      (playerCounts.get(player.room_id) ?? 0) + 1
    )
  }

  const activeRooms = roomRows.filter((room) => room.status !== 'closed')

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="accent" className="w-fit gap-2">
            <Radio className="size-4" />
            الغرف المباشرة
          </Badge>

          <h1 className="mt-4 font-display text-3xl font-black text-foreground sm:text-4xl">
            غرف اللعب
          </h1>

          <p className="mt-2 max-w-2xl text-muted-foreground">
            الغرف المعروضة هنا تأتي مباشرة من قاعدة بيانات صقر.
          </p>
        </div>

        <div className="rounded-xl border border-border/60 bg-background/50 px-4 py-3 text-sm">
          <span className="text-muted-foreground">الغرف الحالية:</span>{' '}
          <span className="font-bold text-foreground">
            {activeRooms.length.toLocaleString('ar-SA')}
          </span>
        </div>
      </div>

      {activeRooms.length === 0 ? (
        <GlassCard strong className="p-8 text-center sm:p-12">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Gamepad2 className="size-8" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-foreground">
            لا توجد غرف متاحة حاليًا
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            عندما ينشئ صناع المحتوى غرفًا جديدة ستظهر هنا تلقائيًا.
          </p>

          <Link
            href="/platform"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            العودة للرئيسية
            <ArrowLeft className="size-4" />
          </Link>
        </GlassCard>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {activeRooms.map((room) => {
            const playersCount = playerCounts.get(room.id) ?? 0
            const maxPlayers = room.max_players
            const isFull = playersCount >= maxPlayers
            const progress =
              maxPlayers > 0
                ? Math.min((playersCount / maxPlayers) * 100, 100)
                : 0

            return (
              <GlassCard
                key={room.id}
                strong
                className="group overflow-hidden p-0 transition-all hover:-translate-y-1 hover:border-primary/40"
              >
                <div className="relative overflow-hidden border-b border-border/50 bg-gradient-to-br from-primary/10 via-background to-accent/10 p-5">
                  <div className="absolute -left-12 -top-12 size-32 rounded-full bg-primary/10 blur-3xl" />

                  <div className="relative flex items-start justify-between gap-4">
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Gamepad2 className="size-6" />
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                        room.status
                      )}`}
                    >
                      {getStatusLabel(room.status)}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-xl font-bold text-foreground">
                        {room.title}
                      </h2>

                      <p className="mt-1 text-xs font-medium tracking-wider text-muted-foreground">
                        {room.code}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="size-4" />
                      <span>اللاعبون</span>
                    </div>

                    <span className="font-bold text-foreground">
                      {playersCount.toLocaleString('ar-SA')} /{' '}
                      {maxPlayers.toLocaleString('ar-SA')}
                    </span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground">
                      {isFull ? 'الغرفة ممتلئة' : 'يمكنك الانضمام الآن'}
                    </span>

                    <Link
                      href={`/room/${room.code}`}
                      aria-disabled={isFull}
                      className={[
                        'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all',
                        isFull
                          ? 'pointer-events-none bg-muted text-muted-foreground'
                          : 'bg-primary text-primary-foreground hover:brightness-110',
                      ].join(' ')}
                    >
                      {isFull ? 'ممتلئة' : 'دخول الغرفة'}
                      {!isFull && <ArrowLeft className="size-4" />}
                    </Link>
                  </div>
                </div>
              </GlassCard>
            )
          })}
        </div>
      )}
    </main>
  )
}
