'use client'

import {
  Activity,
  Gamepad2,
  MessageSquare,
  ShieldCheck,
  Users,
  Radio,
} from 'lucide-react'

type Room = {
  id: string
  code: string
  title: string
  status: string
  max_players: number
  players: number
}

type Settings = {
  entry_mode: 'link' | 'comment'
  comment_code: string | null
  require_creator_follow: boolean
}

type LiveStats = {
  live_status: string
  total_comments: number
  accepted_comments: number
  rejected_comments: number
  total_joined: number
  peak_players: number
}

export default function PlayRoomView({
  room,
  settings,
  live,
}: {
  room: Room
  settings: Settings
  live: LiveStats
}) {
  const isCommentMode =
    settings.entry_mode === 'comment'

  const isLive =
    live.live_status === 'live' ||
    room.status === 'live'

  return (
    <section className="space-y-4">
      <div className="overflow-hidden rounded-[2rem] border border-border/60 bg-background shadow-xl">
        <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 p-6 text-center sm:p-8">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Gamepad2 className="size-8" />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span
              className={[
                'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold',
                isLive
                  ? 'bg-red-500/10 text-red-400'
                  : 'bg-muted text-muted-foreground',
              ].join(' ')}
            >
              <span
                className={[
                  'size-2 rounded-full',
                  isLive
                    ? 'animate-pulse bg-red-400'
                    : 'bg-muted-foreground',
                ].join(' ')}
              />
              {isLive ? 'مباشر الآن' : 'بانتظار البث'}
            </span>

            <span className="rounded-full bg-muted/60 px-3 py-1.5 font-mono text-xs font-bold text-foreground">
              {room.code}
            </span>
          </div>

          <h1 className="mt-4 break-words font-display text-2xl font-black text-foreground sm:text-4xl">
            {room.title}
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
            ادخل اللعبة من بث صانع المحتوى واستمتع
            بالتفاعل المباشر مع بقية المشاهدين.
          </p>
        </div>

        <div className="grid grid-cols-2 border-t border-border/60 sm:grid-cols-4">
          <Stat
            icon={Users}
            label="داخلون الآن"
            value={room.players}
          />

          <Stat
            icon={Activity}
            label="أعلى عدد"
            value={live.peak_players}
          />

          <Stat
            icon={MessageSquare}
            label="التعليقات"
            value={live.total_comments}
          />

          <Stat
            icon={Radio}
            label="إجمالي الداخلين"
            value={live.total_joined}
          />
        </div>
      </div>

      {isCommentMode ? (
        <div className="rounded-[2rem] border border-primary/20 bg-primary/5 p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MessageSquare className="size-5" />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-lg font-black text-foreground">
                طريقة الدخول
              </h2>

              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                افتح بث صانع المحتوى على TikTok واكتب رمز
                الدخول في التعليقات.
              </p>
            </div>
          </div>

          {settings.comment_code && (
            <div className="mt-5 rounded-2xl border border-primary/20 bg-background p-5 text-center">
              <p className="text-xs font-semibold text-muted-foreground">
                رمز الدخول
              </p>

              <p
                dir="auto"
                className="mt-2 break-all font-mono text-3xl font-black tracking-widest text-primary"
              >
                {settings.comment_code}
              </p>
            </div>
          )}

          <div className="mt-4 rounded-2xl border border-border/60 bg-background p-4 text-sm leading-7 text-muted-foreground">
            بمجرد معالجة تعليقك من تكامل TikTok، سيتم
            تسجيل دخولك إلى اللعبة باستخدام بيانات TikTok
            المرتبطة بالحدث.
          </div>
        </div>
      ) : (
        <div className="rounded-[2rem] border border-border/60 bg-muted/10 p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Radio className="size-5" />
            </div>

            <div>
              <h2 className="font-display text-lg font-black text-foreground">
                الدخول عبر الرابط
              </h2>

              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                هذه الغرفة تستخدم الرابط كطريقة الدخول.
                لا يوجد رمز تعليقات مطلوب لهذه الغرفة.
              </p>
            </div>
          </div>
        </div>
      )}

      {settings.require_creator_follow && (
        <div className="rounded-[2rem] border border-primary/20 bg-primary/5 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />

            <div>
              <p className="font-bold text-foreground">
                متابعة صانع المحتوى مطلوبة
              </p>

              <p className="mt-1 text-xs leading-6 text-muted-foreground">
                هذا الشرط مفعّل لهذه الغرفة وسيتم تطبيق
                التحقق الفعلي عندما يصبح تكامل TikTok
                المطلوب متاحًا.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-[2rem] border border-border/60 bg-background p-5 text-center">
        <p className="text-xs text-muted-foreground">
          SAQR Interactive
        </p>

        <p className="mt-1 text-sm font-bold text-foreground">
          لا تحتاج إلى إنشاء حساب للمشاركة.
        </p>
      </div>
    </section>
  )
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users
  label: string
  value: number
}) {
  return (
    <div className="min-w-0 border-l border-border/60 p-4 text-center last:border-l-0 sm:p-5">
      <Icon className="mx-auto size-4 text-primary" />

      <p className="mt-2 truncate text-lg font-black text-foreground">
        {value.toLocaleString('ar-SA')}
      </p>

      <p className="mt-1 truncate text-[11px] text-muted-foreground">
        {label}
      </p>
    </div>
  )
}
