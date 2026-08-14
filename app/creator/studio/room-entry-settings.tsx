'use client'

import { useState } from 'react'
import {
  Check,
  Link2,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react'

import { updateRoomEntrySettings } from './actions'

export default function RoomEntrySettings({
  roomId,
  entryMode,
  commentCode,
  requireCreatorFollow,
}: {
  roomId: string
  entryMode: string
  commentCode: string | null
  requireCreatorFollow: boolean
}) {
  const [mode, setMode] = useState<'link' | 'comment'>(
    entryMode === 'comment'
      ? 'comment'
      : 'link'
  )

  const [code, setCode] = useState(
    commentCode ?? ''
  )

  return (
    <form
      action={updateRoomEntrySettings}
      className="w-full min-w-0 space-y-4"
    >
      <input
        type="hidden"
        name="roomId"
        value={roomId}
      />

      <input
        type="hidden"
        name="entryMode"
        value={mode}
      />

      {/* طريقة الدخول */}
      <div className="w-full min-w-0">
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
          {/* رابط فقط */}
          <button
            type="button"
            onClick={() => setMode('link')}
            className={[
              'w-full min-w-0 rounded-2xl border p-4 text-right transition-all',
              mode === 'link'
                ? 'border-primary bg-primary/10 shadow-sm'
                : 'border-border bg-background hover:border-primary/30 hover:bg-muted/20',
            ].join(' ')}
          >
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Link2 className="size-5" />
              </span>

              <div className="min-w-0">
                <p className="font-bold text-foreground">
                  رابط فقط
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  يدخل المشاهد مباشرة عبر رابط الغرفة.
                </p>
              </div>
            </div>
          </button>

          {/* رمز التعليقات */}
          <button
            type="button"
            onClick={() => setMode('comment')}
            className={[
              'w-full min-w-0 rounded-2xl border p-4 text-right transition-all',
              mode === 'comment'
                ? 'border-primary bg-primary/10 shadow-sm'
                : 'border-border bg-background hover:border-primary/30 hover:bg-muted/20',
            ].join(' ')}
          >
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MessageSquare className="size-5" />
              </span>

              <div className="min-w-0">
                <p className="font-bold text-foreground">
                  رمز التعليقات
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  يكتب المشاهد الرمز في تعليقات TikTok.
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* رابط فقط */}
      {mode === 'link' && (
        <div className="rounded-2xl border border-border/60 bg-muted/10 p-4">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Link2 className="size-4" />
            </span>

            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground">
                الدخول عبر الرابط
              </p>

              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                لا يحتاج المشاهد إلى رمز. يفتح رابط اللعبة
                مباشرة ويدخل الغرفة.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* رمز التعليقات */}
      {mode === 'comment' && (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MessageSquare className="size-4" />
            </span>

            <div className="min-w-0 flex-1">
              <label
                htmlFor={`comment-code-${roomId}`}
                className="block text-sm font-bold text-foreground"
              >
                رمز التعليقات
              </label>

              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                ضع الحرف أو الرمز الذي سيكتبه المشاهد في
                تعليقات البث قبل بدء اللعبة.
              </p>

              <input
                id={`comment-code-${roomId}`}
                name="commentCode"
                type="text"
                value={code}
                onChange={(event) =>
                  setCode(event.target.value)
                }
                minLength={1}
                maxLength={40}
                required
                dir="auto"
                autoComplete="off"
                placeholder="مثال: ص أو SAQR أو 2026"
                className="mt-3 h-12 w-full min-w-0 rounded-xl border border-border bg-background px-4 text-sm font-bold text-foreground outline-none transition focus:border-primary/60"
              />

              <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                من 1 إلى 40 حرفًا أو رقمًا عربيًا أو إنجليزيًا.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* شرط TikTok */}
      <label className="flex w-full min-w-0 items-start gap-3 rounded-2xl border border-border/60 bg-background p-4">
        <input
          type="checkbox"
          name="requireCreatorFollow"
          defaultChecked={requireCreatorFollow}
          className="mt-1 size-4 shrink-0 accent-primary"
        />

        <span className="min-w-0">
          <span className="flex items-center gap-2 text-sm font-bold text-foreground">
            <ShieldCheck className="size-4 shrink-0 text-primary" />
            يشترط متابعة صانع المحتوى على TikTok
          </span>

          <span className="mt-1 block text-xs leading-5 text-muted-foreground">
            يبقى هذا الشرط محفوظًا لهذه الغرفة.
          </span>
        </span>
      </label>

      {/* حفظ */}
      <button
        type="submit"
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:brightness-110"
      >
        <Check className="size-4" />
        حفظ إعدادات الدخول
      </button>
    </form>
  )
}
