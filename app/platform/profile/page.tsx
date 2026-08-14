import Link from 'next/link'
import {
  User,
  Trophy,
  Gamepad2,
  ArrowLeft,
  Target,
  LogIn,
  Users,
  CalendarDays,
  Shield,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'
import ProfileControls from './profile-controls'

type PlayerRow = {
  id: string
  room_id: string
  nickname: string
  score: number
  joined_at: string
  user_id: string | null
}

type LeaderboardRow = {
  user_id: string
  nickname: string
  total_score: number | string
}

type RoomRow = {
  id: string
  code: string
  title: string
}

export default async function PlatformProfilePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <GlassCard strong className="p-8 text-center sm:p-12">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <LogIn className="size-8" />
          </div>

          <h1 className="mt-5 font-display text-2xl font-black text-foreground">
            تسجيل الدخول مطلوب
          </h1>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            سجّل الدخول لعرض ملفك وإحصائيات مشاركاتك.
          </p>

          <Link
            href="/auth/login"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            تسجيل الدخول
            <ArrowLeft className="size-4" />
          </Link>
        </GlassCard>
      </main>
    )
  }

  const [
    { data: playerRows, error: playersError },
    { data: leaderboardData, error: leaderboardError },
    { data: privacyData },
  ] = await Promise.all([
    supabase
      .from('players')
      .select('id, room_id, nickname, score, joined_at, user_id')
      .eq('user_id', user.id)
      .order('joined_at', { ascending: false }),

    supabase.rpc('get_leaderboard'),

    supabase
      .from('user_privacy_settings')
      .select('show_profile, show_activity, show_on_leaderboard')
      .eq('user_id', user.id)
      .maybeSingle(),
  ])

  if (playersError || leaderboardError) {
    console.error('PROFILE_DATA_ERROR:', {
      playersError,
      leaderboardError,
    })

    return (
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <GlassCard strong className="p-8 text-center sm:p-12">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <User className="size-8" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-foreground">
            تعذر تحميل الملف الشخصي
          </h1>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            حدث خطأ أثناء قراءة بيانات حسابك.
          </p>
        </GlassCard>
      </main>
    )
  }

  const participations = (playerRows ?? []) as PlayerRow[]
  const leaderboard = (leaderboardData ?? []) as LeaderboardRow[]

  let roomCodes = new Map<string, RoomRow>()

  if (participations.length > 0) {
    const roomIds = [
      ...new Set(participations.map((item) => item.room_id)),
    ]

    const { data: rooms } = await supabase
      .from('rooms')
      .select('id, code, title')
      .in('id', roomIds)

    roomCodes = new Map(
      ((rooms ?? []) as RoomRow[]).map((room) => [room.id, room])
    )
  }

  const totalScore = participations.reduce(
    (total, player) => total + Number(player.score || 0),
    0
  )

  const currentPlayer = leaderboard.find(
    (player) => player.user_id === user.id
  )

  const currentRank = currentPlayer
    ? leaderboard.findIndex(
        (player) => player.user_id === user.id
      ) + 1
    : null

  const displayName =
    user.user_metadata?.display_name ||
    currentPlayer?.nickname ||
    participations[0]?.nickname ||
    user.email?.split('@')[0] ||
    'مستخدم صقر'

  const avatarUrl =
    user.user_metadata?.avatar_url || ''

  const initials = displayName.trim().charAt(0) || 'ص'

  const firstJoinedAt =
    participations.length > 0
      ? participations[participations.length - 1].joined_at
      : user.created_at

  const joinedDate = firstJoinedAt
    ? new Intl.DateTimeFormat('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(new Date(firstJoinedAt))
    : '—'

  const showProfile = privacyData?.show_profile ?? true
  const showActivity = privacyData?.show_activity ?? true
  const showOnLeaderboard =
    privacyData?.show_on_leaderboard ?? true

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Badge variant="accent" className="w-fit gap-2">
          <User className="size-4" />
          الملف الشخصي
        </Badge>

        <h1 className="mt-5 font-display text-3xl font-black text-foreground sm:text-4xl">
          ملف اللاعب
        </h1>

        <p className="mt-2 text-muted-foreground">
          بياناتك وإحصائياتك الحقيقية.
        </p>
      </div>

      <section className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <GlassCard strong className="p-6">
          <div className="flex flex-col items-center text-center">
            <div className="size-24 overflow-hidden rounded-full border-2 border-primary/20 bg-muted shadow-xl">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary to-accent text-3xl font-black text-primary-foreground">
                  {initials}
                </div>
              )}
            </div>

            <h2 className="mt-5 text-xl font-bold text-foreground">
              {displayName}
            </h2>

            <p
              className="mt-1 max-w-full truncate text-sm text-muted-foreground"
              dir="ltr"
            >
              {user.email ?? '—'}
            </p>

            <div className="mt-5 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
              حسابك
            </div>
          </div>

          <div className="mt-6 border-t border-border/50 pt-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays className="size-4" />
              <span>أول مشاركة</span>
            </div>

            <p className="mt-2 font-semibold text-foreground">
              {joinedDate}
            </p>
          </div>

          <ProfileControls
            displayName={displayName}
            avatarUrl={avatarUrl}
            showProfile={showProfile}
            showActivity={showActivity}
            showOnLeaderboard={showOnLeaderboard}
          />
        </GlassCard>

        <div className="grid gap-4 sm:grid-cols-2">
          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
              <Trophy className="size-5 text-primary" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {totalScore.toLocaleString('ar-SA')}
            </p>

            <p className="text-sm text-muted-foreground">
              مجموع نقاطك
            </p>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-accent/10">
              <Gamepad2 className="size-5 text-accent" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {participations.length.toLocaleString('ar-SA')}
            </p>

            <p className="text-sm text-muted-foreground">
              مشاركاتك
            </p>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
              <Target className="size-5 text-primary" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {showOnLeaderboard && currentRank
                ? `#${currentRank.toLocaleString('ar-SA')}`
                : '—'}
            </p>

            <p className="text-sm text-muted-foreground">
              ترتيبك الحالي
            </p>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-accent/10">
              <Users className="size-5 text-accent" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {leaderboard.length.toLocaleString('ar-SA')}
            </p>

            <p className="text-sm text-muted-foreground">
              لاعبو المتصدرين
            </p>
          </GlassCard>
        </div>
      </section>

      {showActivity ? (
        <section className="mt-6">
          <GlassCard strong className="overflow-hidden">
            <div className="border-b border-border/50 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-bold text-foreground">
                    آخر مشاركاتك
                  </h2>

                  <p className="mt-1 text-xs text-muted-foreground">
                    مشاركاتك الفعلية في الغرف.
                  </p>
                </div>

                <span className="rounded-xl bg-muted/40 px-3 py-2 text-xs font-semibold text-muted-foreground">
                  {participations.length.toLocaleString('ar-SA')} مشاركة
                </span>
              </div>
            </div>

            {participations.length === 0 ? (
              <div className="p-8 text-center sm:p-10">
                <Gamepad2 className="mx-auto size-8 text-muted-foreground" />

                <p className="mt-3 font-semibold text-foreground">
                  لا توجد مشاركات حتى الآن
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  ادخل غرفة وابدأ أول مشاركة لك.
                </p>

                <Link
                  href="/platform/rooms"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  استكشف الغرف
                  <ArrowLeft className="size-4" />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {participations.slice(0, 10).map((participation) => {
                  const room = roomCodes.get(participation.room_id)

                  return (
                    <Link
                      key={participation.id}
                      href={
                        room
                          ? `/room/${room.code}`
                          : '/platform/rooms'
                      }
                      className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/30"
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Gamepad2 className="size-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-foreground">
                          {room?.title ?? 'غرفة لعب'}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {room?.code ?? 'الغرفة غير متاحة حاليًا'}
                        </p>
                      </div>

                      <div className="text-left">
                        <p className="font-mono font-bold text-primary">
                          {participation.score.toLocaleString('ar-SA')}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          نقطة
                        </p>
                      </div>

                      <ArrowLeft className="size-4 text-muted-foreground" />
                    </Link>
                  )
                })}
              </div>
            )}
          </GlassCard>
        </section>
      ) : (
        <section className="mt-6">
          <GlassCard className="p-6">
            <div className="flex items-center gap-4 text-muted-foreground">
              <Shield className="size-5" />

              <div>
                <h2 className="font-bold text-foreground">
                  نشاطك مخفي
                </h2>

                <p className="mt-1 text-sm">
                  لن يتم عرض مشاركاتك للمستخدمين الآخرين.
                </p>
              </div>
            </div>
          </GlassCard>
        </section>
      )}

      <section className="mt-6">
        <GlassCard className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-foreground">
                جاهز للمشاركة التالية؟
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                ادخل غرفة جديدة واجمع نقاطًا حقيقية.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/platform/rooms"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110"
              >
                استكشف الغرف
                <ArrowLeft className="size-4" />
              </Link>

              <Link
                href="/platform/leaderboard"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
              >
                لوحة المتصدرين
                <Trophy className="size-4" />
              </Link>
            </div>
          </div>
        </GlassCard>
      </section>
    </main>
  )
}
