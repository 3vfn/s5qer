import Link from 'next/link'
import {
  Trophy,
  ArrowLeft,
  Medal,
  Crown,
  LogIn,
  Users,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'

type LeaderboardRow = {
  user_id: string
  nickname: string
  avatar_url: string | null
  total_score: number | string
}

function score(value: number | string) {
  return Number(value || 0).toLocaleString('ar-SA')
}

function Avatar({
  nickname,
  avatarUrl,
  size = 'size-10',
}: {
  nickname: string
  avatarUrl: string | null
  size?: string
}) {
  return (
    <div
      className={`${size} shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-primary to-accent font-bold text-primary-foreground`}
    >
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={nickname}
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full items-center justify-center">
          {nickname.charAt(0) || 'ص'}
        </div>
      )}
    </div>
  )
}

export default async function LeaderboardPage() {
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

          <h2 className="mt-5 text-xl font-bold text-foreground">
            تسجيل الدخول مطلوب
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            سجّل الدخول لعرض لوحة المتصدرين الحقيقية.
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

  const { data, error } = await supabase.rpc('get_leaderboard')

  const players = (data ?? []) as LeaderboardRow[]

  if (error) {
    console.error('LEADERBOARD_ERROR:', error)

    return (
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <GlassCard strong className="p-8 text-center">
          <Trophy className="mx-auto size-8 text-destructive" />

          <h1 className="mt-4 font-bold text-foreground">
            تعذر تحميل لوحة المتصدرين
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            حاول مرة أخرى لاحقًا.
          </p>
        </GlassCard>
      </main>
    )
  }

  const currentPlayer = players.find(
    (player) => player.user_id === user.id
  )

  const currentRank = currentPlayer
    ? players.findIndex(
        (player) => player.user_id === user.id
      ) + 1
    : null

  const topThree = players.slice(0, 3)
  const remainingPlayers = players.slice(3)

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Badge variant="accent" className="w-fit gap-2">
          <Trophy className="size-4" />
          لوحة المتصدرين
        </Badge>

        <h1 className="mt-5 font-display text-3xl font-black text-foreground sm:text-4xl">
          أبطال صقر
        </h1>

        <p className="mt-2 max-w-2xl text-muted-foreground">
          ترتيب حقيقي مبني على مجموع النقاط وبيانات اللاعبين.
        </p>
      </div>

      {players.length === 0 ? (
        <GlassCard strong className="p-8 text-center sm:p-12">
          <Users className="mx-auto size-8 text-muted-foreground" />

          <h2 className="mt-4 font-bold text-foreground">
            لا يوجد متصدرون حتى الآن
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            ستظهر النتائج بعد تسجيل نقاط حقيقية.
          </p>

          <Link
            href="/platform/rooms"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            ابدأ اللعب
            <ArrowLeft className="size-4" />
          </Link>
        </GlassCard>
      ) : (
        <>
          {topThree.length > 0 && (
            <section className="mb-8 grid items-end gap-4 md:grid-cols-3">
              {topThree[1] && (
                <GlassCard className="order-2 p-6 text-center md:order-1">
                  <Avatar
                    nickname={topThree[1].nickname}
                    avatarUrl={topThree[1].avatar_url}
                    size="size-16 mx-auto"
                  />

                  <div className="mt-4 flex justify-center">
                    <Medal className="size-6 text-muted-foreground" />
                  </div>

                  <Link
                    href={`/platform/users/${topThree[1].user_id}`}
                    className="mt-3 block truncate font-bold text-foreground hover:text-primary"
                  >
                    {topThree[1].nickname}
                  </Link>

                  <p className="mt-2 font-mono text-lg font-black text-primary">
                    {score(topThree[1].total_score)}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    نقطة
                  </p>
                </GlassCard>
              )}

              {topThree[0] && (
                <GlassCard
                  strong
                  className="order-1 relative overflow-hidden border-primary/30 p-7 text-center shadow-xl md:order-2"
                >
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-accent/10" />

                  <div className="relative">
                    <Avatar
                      nickname={topThree[0].nickname}
                      avatarUrl={topThree[0].avatar_url}
                      size="size-24 mx-auto"
                    />

                    <div className="mt-4 flex justify-center">
                      <Crown className="size-7 text-primary" />
                    </div>

                    <Link
                      href={`/platform/users/${topThree[0].user_id}`}
                      className="mt-3 block truncate font-display text-xl font-black text-foreground hover:text-primary"
                    >
                      {topThree[0].nickname}
                    </Link>

                    <p className="mt-2 font-mono text-2xl font-black text-primary">
                      {score(topThree[0].total_score)}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      نقطة
                    </p>
                  </div>
                </GlassCard>
              )}

              {topThree[2] && (
                <GlassCard className="order-3 p-6 text-center">
                  <Avatar
                    nickname={topThree[2].nickname}
                    avatarUrl={topThree[2].avatar_url}
                    size="size-16 mx-auto"
                  />

                  <div className="mt-4 flex justify-center">
                    <Medal className="size-6 text-muted-foreground" />
                  </div>

                  <Link
                    href={`/platform/users/${topThree[2].user_id}`}
                    className="mt-3 block truncate font-bold text-foreground hover:text-primary"
                  >
                    {topThree[2].nickname}
                  </Link>

                  <p className="mt-2 font-mono text-lg font-black text-primary">
                    {score(topThree[2].total_score)}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    نقطة
                  </p>
                </GlassCard>
              )}
            </section>
          )}

          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <GlassCard strong className="overflow-hidden">
              <div className="border-b border-border/60 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-bold text-foreground">
                      الترتيب الحالي
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {players.length.toLocaleString('ar-SA')} لاعب
                    </p>
                  </div>

                  {currentPlayer && currentRank && (
                    <div className="rounded-xl bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
                      ترتيبك #{currentRank.toLocaleString('ar-SA')}
                    </div>
                  )}
                </div>
              </div>

              <div className="divide-y divide-border/50">
                {remainingPlayers.map((player, index) => {
                  const rank = index + 4

                  return (
                    <div
                      key={player.user_id}
                      className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/30"
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted/50 font-mono font-bold text-muted-foreground">
                        {rank.toLocaleString('ar-SA')}
                      </div>

                      <Link
                        href={`/platform/users/${player.user_id}`}
                      >
                        <Avatar
                          nickname={player.nickname}
                          avatarUrl={player.avatar_url}
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/platform/users/${player.user_id}`}
                          className="truncate font-semibold text-foreground transition-colors hover:text-primary"
                        >
                          {player.nickname}
                        </Link>

                        {player.user_id === user.id && (
                          <p className="text-xs text-primary">
                            أنت
                          </p>
                        )}
                      </div>

                      <div className="text-left">
                        <p className="font-mono font-bold text-primary">
                          {score(player.total_score)}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          نقطة
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </GlassCard>

            <div className="space-y-4">
              <GlassCard className="p-6 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10">
                  <Trophy className="size-8 text-primary" />
                </div>

                <h2 className="mt-4 font-bold text-foreground">
                  نافس على القمة
                </h2>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  شارك في الغرف وارفع نقاطك لتحسين ترتيبك الحقيقي.
                </p>

                {currentPlayer && currentRank && (
                  <div className="mt-5 rounded-2xl border border-border/60 bg-muted/20 p-4">
                    <p className="text-xs text-muted-foreground">
                      ترتيبك الحالي
                    </p>

                    <p className="mt-1 font-display text-2xl font-black text-primary">
                      #{currentRank.toLocaleString('ar-SA')}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {score(currentPlayer.total_score)} نقطة
                    </p>
                  </div>
                )}
              </GlassCard>

              <Link
                href="/platform/rooms"
                className="flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
              >
                ابدأ اللعب
                <ArrowLeft className="size-4" />
              </Link>
            </div>
          </div>
        </>
      )}
    </main>
  )
}
