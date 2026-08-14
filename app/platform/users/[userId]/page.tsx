import Link from 'next/link'
import {
  User,
  Trophy,
  Gamepad2,
  ArrowLeft,
  Target,
  LogIn,
  Shield,
  EyeOff,
  Users,
  UserPlus,
  UserMinus,
  Ban,
  ShieldOff,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'

import {
  blockUser,
  followUser,
  unfollowUser,
  unblockUser,
} from '../social-actions'

type ProfileData = {
  user_id: string
  display_name: string
  avatar_url: string | null
  total_score: number | string | null
  participation_count: number | string | null
  rank: number | string | null
  profile_visible: boolean
  activity_visible: boolean
  leaderboard_visible: boolean
  follower_count: number | string
  following_count: number | string
  is_following: boolean
  is_blocked_by_me: boolean
  is_blocked_by_target: boolean
  is_owner: boolean
}

function number(value: number | string | null | undefined) {
  return Number(value || 0).toLocaleString('ar-SA')
}

function SocialActionButton({
  children,
  variant = 'primary',
  disabled = false,
}: {
  children: React.ReactNode
  variant?: 'primary' | 'danger' | 'secondary'
  disabled?: boolean
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className={[
        'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50',
        variant === 'primary'
          ? 'bg-primary text-primary-foreground hover:brightness-110'
          : variant === 'danger'
            ? 'border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/15'
            : 'border border-border bg-muted/30 text-foreground hover:bg-muted/50',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

export default async function PublicUserProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId } = await params

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <GlassCard strong className="p-8 text-center sm:p-12">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <LogIn className="size-8" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-foreground">
            تسجيل الدخول مطلوب
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            سجّل الدخول لعرض الملفات العامة للاعبين.
          </p>

          <Link
            href="/auth/login"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            تسجيل الدخول
            <ArrowLeft className="size-4" />
          </Link>
        </GlassCard>
      </main>
    )
  }

  const { data, error } = await supabase.rpc(
    'get_public_profile',
    {
      target_user_id: userId,
    }
  )

  if (error) {
    console.error('PUBLIC_PROFILE_ERROR:', error)

    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <GlassCard strong className="p-8 text-center">
          <p className="font-bold text-foreground">
            تعذر تحميل الملف
          </p>

          <p className="mt-2 text-sm text-muted-foreground">
            حاول مرة أخرى لاحقًا.
          </p>
        </GlassCard>
      </main>
    )
  }

  const profile = (data?.[0] ?? null) as ProfileData | null

  if (!profile) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <GlassCard strong className="p-8 text-center">
          <User className="mx-auto size-8 text-muted-foreground" />

          <h1 className="mt-4 font-bold text-foreground">
            المستخدم غير موجود
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            تعذر العثور على هذا الحساب.
          </p>
        </GlassCard>
      </main>
    )
  }

  const isOwner = profile.is_owner === true

  if (!isOwner && !profile.profile_visible) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <GlassCard strong className="p-8 text-center sm:p-12">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-muted/50 text-muted-foreground">
            <EyeOff className="size-8" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-foreground">
            هذا الملف خاص
          </h1>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            اختار هذا المستخدم إخفاء ملفه عن المستخدمين الآخرين.
          </p>

          <Link
            href="/platform/leaderboard"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            العودة للمتصدرين
            <ArrowLeft className="size-4" />
          </Link>
        </GlassCard>
      </main>
    )
  }

  const displayName =
    profile.display_name || 'مستخدم صقر'

  const initial =
    displayName.charAt(0) || 'ص'

  const blockedByMe =
    profile.is_blocked_by_me

  const blockedByTarget =
    profile.is_blocked_by_target

  const interactionBlocked =
    blockedByMe || blockedByTarget

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Badge variant="accent" className="w-fit gap-2">
          <User className="size-4" />
          {isOwner ? 'ملفك الشخصي' : 'ملف اللاعب'}
        </Badge>

        <h1 className="mt-5 font-display text-3xl font-black text-foreground sm:text-4xl">
          {displayName}
        </h1>

        <p className="mt-2 text-muted-foreground">
          ملف اللاعب داخل مجتمع صقر.
        </p>
      </div>

      <section className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <GlassCard strong className="p-6">
          <div className="flex flex-col items-center text-center">
            <div className="size-24 overflow-hidden rounded-full border-2 border-primary/20 bg-muted shadow-xl">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={displayName}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary to-accent text-3xl font-black text-primary-foreground">
                  {initial}
                </div>
              )}
            </div>

            <h2 className="mt-5 text-xl font-bold text-foreground">
              {displayName}
            </h2>

            <div className="mt-5 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
              لاعب صقر
            </div>
          </div>

          {!isOwner && !interactionBlocked && (
            <div className="mt-6 flex flex-col gap-2">
              <form
                action={async () => {
                  if (profile.is_following) {
                    await unfollowUser(userId)
                  } else {
                    await followUser(userId)
                  }
                }}
              >
                <SocialActionButton
                  variant={
                    profile.is_following
                      ? 'secondary'
                      : 'primary'
                  }
                >
                  {profile.is_following ? (
                    <>
                      <UserMinus className="size-4" />
                      إلغاء المتابعة
                    </>
                  ) : (
                    <>
                      <UserPlus className="size-4" />
                      متابعة
                    </>
                  )}
                </SocialActionButton>
              </form>

              <form
                action={async () => {
                  await blockUser(userId)
                }}
              >
                <SocialActionButton variant="danger">
                  <Ban className="size-4" />
                  حظر المستخدم
                </SocialActionButton>
              </form>
            </div>
          )}

          {!isOwner && blockedByMe && (
            <div className="mt-6">
              <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-center">
                <Ban className="mx-auto size-5 text-destructive" />

                <p className="mt-2 text-sm font-semibold text-foreground">
                  قمت بحظر هذا المستخدم
                </p>
              </div>

              <form
                action={async () => {
                  await unblockUser(userId)
                }}
                className="mt-3"
              >
                <SocialActionButton variant="secondary">
                  <ShieldOff className="size-4" />
                  إلغاء الحظر
                </SocialActionButton>
              </form>
            </div>
          )}

          {!isOwner && blockedByTarget && (
            <div className="mt-6 rounded-2xl border border-border/60 bg-muted/20 p-4 text-center">
              <Ban className="mx-auto size-5 text-muted-foreground" />

              <p className="mt-2 text-sm font-semibold text-foreground">
                هذا المستخدم حظرك
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                لا يمكن إنشاء تفاعل بين الحسابين.
              </p>
            </div>
          )}

          <div className="mt-6 border-t border-border/50 pt-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="size-4" />

              <span>
                {isOwner
                  ? 'هذا ملفك وتستطيع رؤية بياناتك كاملة.'
                  : 'البيانات المعروضة تخضع لإعدادات الخصوصية.'}
              </span>
            </div>
          </div>
        </GlassCard>

        <div className="grid gap-4 sm:grid-cols-2">
          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
              <Users className="size-5 text-primary" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {number(profile.follower_count)}
            </p>

            <p className="text-sm text-muted-foreground">
              المتابعون
            </p>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-accent/10">
              <UserPlus className="size-5 text-accent" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {number(profile.following_count)}
            </p>

            <p className="text-sm text-muted-foreground">
              يتابع
            </p>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
              <Trophy className="size-5 text-primary" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {number(profile.total_score)}
            </p>

            <p className="text-sm text-muted-foreground">
              مجموع النقاط
            </p>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-accent/10">
              <Gamepad2 className="size-5 text-accent" />
            </div>

            <p className="mt-4 text-2xl font-black text-foreground">
              {number(profile.participation_count)}
            </p>

            <p className="text-sm text-muted-foreground">
              المشاركات
            </p>
          </GlassCard>

          {profile.leaderboard_visible || isOwner ? (
            <GlassCard className="p-5">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
                <Target className="size-5 text-primary" />
              </div>

              <p className="mt-4 text-2xl font-black text-foreground">
                {profile.rank
                  ? `#${number(profile.rank)}`
                  : '—'}
              </p>

              <p className="text-sm text-muted-foreground">
                الترتيب
              </p>
            </GlassCard>
          ) : null}

          <GlassCard className="p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-muted/50 text-muted-foreground">
              <Shield className="size-5" />
            </div>

            <p className="mt-4 font-bold text-foreground">
              {interactionBlocked
                ? 'التفاعل متوقف'
                : 'التفاعل متاح'}
            </p>

            <p className="text-sm text-muted-foreground">
              {interactionBlocked
                ? 'توجد علاقة حظر بين الحسابين.'
                : 'يمكن للمستخدمين التفاعل مع هذا الحساب.'}
            </p>
          </GlassCard>
        </div>
      </section>

      {profile.activity_visible || isOwner ? (
        <section className="mt-6">
          <GlassCard className="p-6">
            <div className="flex items-center gap-3">
              <Gamepad2 className="size-5 text-primary" />

              <div>
                <h2 className="font-bold text-foreground">
                  النشاط
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  عدد المشاركات المسجلة:{' '}
                  {number(
                    profile.participation_count
                  )}
                </p>
              </div>
            </div>
          </GlassCard>
        </section>
      ) : (
        <section className="mt-6">
          <GlassCard className="p-6">
            <div className="flex items-center gap-3 text-muted-foreground">
              <EyeOff className="size-5" />

              <p className="text-sm">
                نشاط هذا المستخدم مخفي.
              </p>
            </div>
          </GlassCard>
        </section>
      )}

      <div className="mt-6">
        <Link
          href="/platform/leaderboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          العودة إلى المتصدرين
          <ArrowLeft className="size-4" />
        </Link>
      </div>
    </main>
  )
}
