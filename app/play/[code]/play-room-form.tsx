'use client'

import { useState } from 'react'
import {
  ArrowLeft,
  Gamepad2,
  Link2,
  MessageSquare,
  ShieldCheck,
  Users,
} from 'lucide-react'

type Room = {
  id: string
  code: string
  title: string
  status: string
  max_players: number
}

type Settings = {
  entry_mode: 'link' | 'comment'
  comment_code: string | null
  require_creator_follow: boolean
}

export default function PlayRoomForm({
  room,
  settings,
}: {
  room: Room
  settings: Settings
}) {
  const [nickname, setNickname] = useState('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const requiresCode =
    settings.entry_mode === 'comment'

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    setError('')

    const cleanName = nickname.trim()
    const cleanCode = code.trim()

    if (!cleanName) {
      setError('اكتب اسمك داخل اللعبة')
      return
    }

    if (cleanName.length > 30) {
      setError('اسم اللاعب طويل جدًا')
      return
    }

    if (requiresCode && !cleanCode) {
      setError('اكتب رمز التعليقات')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/play/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomCode: room.code,
          nickname: cleanName,
          entryCode: cleanCode,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.error || 'تعذر دخول اللعبة'
        )
      }

      window.location.href =
        result.redirectUrl ||
        `/play/${room.code}`
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'تعذر دخول اللعبة'
      )
      setLoading(false)
    }
  }

  return (
    <section className="w-full overflow-hidden rounded-[2rem] border border-border/60 bg-background shadow-2xl">
      <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 p-5 text-center sm:p-7">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:size-16">
          <Gamepad2 className="size-7 sm:size-8" />
        </div>

        <h1 className="mt-4 break-words font-display text-2xl font-black text-foreground sm:text-3xl">
          {room.title}
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          {room.status === 'live'
            ? 'اللعبة مباشرة الآن'
            : 'الغرفة جاهزة للدخول'}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1.5 font-mono text-xs font-bold text-foreground">
            {room.code}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs font-semibold text-muted-foreground">
            <Users className="size-3.5" />
            حتى {room.max_players.toLocaleString('ar-SA')}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
            {requiresCode ? (
              <>
                <MessageSquare className="size-3.5" />
                رمز التعليقات
              </>
            ) : (
              <>
                <Link2 className="size-3.5" />
                دخول بالرابط
              </>
            )}
          </span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 p-5 sm:p-7"
      >
        <div>
          <label
            htmlFor="nickname"
            className="text-sm font-semibold text-foreground"
          >
            اسمك داخل اللعبة
          </label>

          <input
            id="nickname"
            value={nickname}
            onChange={(event) =>
              setNickname(event.target.value)
            }
            maxLength={30}
            required
            autoComplete="nickname"
            placeholder="مثال: عبدالعزيز"
            className="mt-2 h-12 w-full rounded-xl border border-border bg-muted/20 px-4 text-sm text-foreground outline-none transition focus:border-primary/60"
          />
        </div>

        {requiresCode ? (
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MessageSquare className="size-4" />
              </span>

              <div className="min-w-0 flex-1">
                <label
                  htmlFor="entryCode"
                  className="text-sm font-bold text-foreground"
                >
                  رمز التعليقات
                </label>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  اكتب الرمز الذي طلبه صانع المحتوى في
                  تعليقات البث.
                </p>

                <input
                  id="entryCode"
                  value={code}
                  onChange={(event) =>
                    setCode(event.target.value)
                  }
                  maxLength={40}
                  minLength={1}
                  required
                  dir="auto"
                  autoComplete="off"
                  placeholder="اكتب الرمز"
                  className="mt-3 h-12 w-full rounded-xl border border-border bg-background px-4 text-sm font-bold text-foreground outline-none transition focus:border-primary/60"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-border/60 bg-muted/10 p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Link2 className="size-4" />
              </span>

              <div>
                <p className="text-sm font-bold text-foreground">
                  دخول مباشر
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  لا يوجد رمز مطلوب. هذا الرابط هو رابط
                  دخول الغرفة فقط.
                </p>
              </div>
            </div>
          </div>
        )}

        {settings.require_creator_follow && (
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />

              <div>
                <p className="text-sm font-bold text-foreground">
                  متابعة صانع المحتوى مطلوبة
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  هذه الغرفة تتطلب متابعة صانع المحتوى على
                  TikTok. سيتم التحقق الفعلي عبر تكامل TikTok
                  عند تفعيله.
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm font-semibold text-destructive">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:pointer-events-none disabled:opacity-50"
        >
          {loading
            ? 'جارٍ الدخول...'
            : 'دخول اللعبة'}

          <ArrowLeft className="size-4" />
        </button>
      </form>
    </section>
  )
}
