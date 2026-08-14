'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  ArrowLeft,
  Clock3,
  Copy,
  ExternalLink,
  Link2,
  Pencil,
  Radio,
  Trash2,
  Users,
  X,
} from 'lucide-react'

import {
  deleteRoom,
  rotateRoomCode,
  setCustomRoomCode,
  updateRoomDetails,
} from './actions'

import RoomEntrySettings from './room-entry-settings'

type Room = {
  id: string
  code: string
  title: string
  status: string
  max_players: number
  created_at: string
  players_count: number
  entry_mode: string
  comment_code: string | null
  require_creator_follow: boolean
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('ar-SA', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export default function RoomCard({
  room,
  open,
  onToggle,
}: {
  room: Room
  open: boolean
  onToggle: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [showCustomCode, setShowCustomCode] = useState(false)

  const usage = Math.min(
    100,
    Math.round(
      (room.players_count /
        Math.max(room.max_players, 1)) *
        100
    )
  )

  async function copyLink() {
    await navigator.clipboard.writeText(
      `${window.location.origin}/play/${room.code}`
    )

    setCopied(true)

    window.setTimeout(
      () => setCopied(false),
      1500
    )
  }

  return (
    <>
      <article className="w-full min-w-0 rounded-3xl border border-border/60 bg-background/60 shadow-sm">
        {/* Header */}
        <div className="w-full min-w-0 p-4 sm:p-6">
          <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-center">
            <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:size-12">
                <Radio className="size-5" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h3 className="min-w-0 break-words text-base font-bold text-foreground sm:text-lg">
                    {room.title}
                  </h3>

                  <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                    {room.status === 'live'
                      ? 'مباشر'
                      : 'انتظار'}
                  </span>

                  <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
                    {room.entry_mode === 'comment'
                      ? 'رمز التعليقات'
                      : 'رابط'}
                  </span>
                </div>

                <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
                  <span className="font-mono font-bold tracking-[0.16em] text-foreground">
                    {room.code}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Users className="size-3.5" />
                    {room.players_count.toLocaleString(
                      'ar-SA'
                    )}{' '}
                    /{' '}
                    {room.max_players.toLocaleString(
                      'ar-SA'
                    )}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Clock3 className="size-3.5" />
                    {formatDate(room.created_at)}
                  </span>
                </div>

                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{
                      width: `${usage}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* أزرار الغرفة */}
            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 xl:w-auto xl:grid-cols-3">
              <Link
                href={`/play/${room.code}`}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted/50"
              >
                <ExternalLink className="size-4" />
                رابط اللعب
              </Link>

              <Link
                href={`/room/${room.code}`}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:brightness-110"
              >
                <ArrowLeft className="size-4" />
                الغرفة
              </Link>

              <button
                type="button"
                onClick={onToggle}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 text-sm font-semibold text-primary hover:bg-primary/10"
              >
                <Pencil className="size-4" />
                {open
                  ? 'إغلاق التعديل'
                  : 'تعديل الغرفة'}
              </button>
            </div>
          </div>
        </div>

        {open && (
          <div className="w-full min-w-0 border-t border-border/60 bg-muted/10 p-3 sm:p-5">
            {/* شريط أفقي للتنقل داخل التعديل */}
            <div className="mb-4 w-full overflow-x-auto">
              <div className="flex min-w-max gap-2 pb-1">
                <a
                  href={`#room-info-${room.id}`}
                  className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground"
                >
                  معلومات الغرفة
                </a>

                <a
                  href={`#room-entry-${room.id}`}
                  className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground"
                >
                  طريقة الدخول
                </a>

                <a
                  href={`#room-link-${room.id}`}
                  className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground"
                >
                  الرابط والكود
                </a>

                <a
                  href={`#room-danger-${room.id}`}
                  className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-2 text-xs font-bold text-destructive"
                >
                  حذف
                </a>
              </div>
            </div>

            {/* جميع الأقسام عمودية على الجوال */}
            <div className="grid min-w-0 grid-cols-1 gap-4 lg:gap-5">
              <section
                id={`room-info-${room.id}`}
                className="min-w-0 rounded-2xl border border-border/60 bg-background/80 p-4 sm:p-5"
              >
                <h4 className="font-bold text-foreground">
                  معلومات الغرفة
                </h4>

                <form
                  action={updateRoomDetails}
                  className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  <input
                    type="hidden"
                    name="roomId"
                    value={room.id}
                  />

                  <label className="min-w-0 space-y-2 sm:col-span-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                      اسم الغرفة
                    </span>

                    <input
                      name="title"
                      defaultValue={room.title}
                      maxLength={80}
                      className="h-11 w-full min-w-0 rounded-xl border border-border bg-background px-4 text-sm text-foreground outline-none focus:border-primary/60"
                    />
                  </label>

                  <label className="min-w-0 space-y-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                      الحد الأقصى للاعبين
                    </span>

                    <input
                      name="maxPlayers"
                      type="number"
                      min="1"
                      max="100000"
                      defaultValue={room.max_players}
                      className="h-11 w-full min-w-0 rounded-xl border border-border bg-background px-4 text-sm text-foreground outline-none focus:border-primary/60"
                    />
                  </label>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="h-11 w-full rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:brightness-110"
                    >
                      حفظ معلومات الغرفة
                    </button>
                  </div>
                </form>
              </section>

              <section
                id={`room-entry-${room.id}`}
                className="min-w-0 rounded-2xl border border-border/60 bg-background/80 p-4 sm:p-5"
              >
                <h4 className="font-bold text-foreground">
                  طريقة دخول المشاهد
                </h4>

                <div className="mt-4 min-w-0">
                  <RoomEntrySettings
                    roomId={room.id}
                    entryMode={room.entry_mode}
                    commentCode={room.comment_code}
                    requireCreatorFollow={
                      room.require_creator_follow
                    }
                  />
                </div>
              </section>

              <section
                id={`room-link-${room.id}`}
                className="min-w-0 rounded-2xl border border-border/60 bg-background/80 p-4 sm:p-5"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Link2 className="size-4 shrink-0 text-primary" />

                  <h4 className="font-bold text-foreground">
                    رابط الغرفة والكود
                  </h4>
                </div>

                <div className="mt-3 min-w-0 rounded-xl border border-border bg-muted/30 p-3">
                  <p className="break-all font-mono text-xs leading-6 text-foreground sm:text-sm">
                    /play/{room.code}
                  </p>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={copyLink}
                    className="h-11 rounded-xl border border-border text-sm font-semibold hover:bg-muted/50"
                  >
                    <Copy className="mr-1 inline size-4" />
                    {copied
                      ? 'تم النسخ'
                      : 'نسخ الرابط'}
                  </button>

                  <form action={rotateRoomCode}>
                    <input
                      type="hidden"
                      name="roomId"
                      value={room.id}
                    />

                    <button
                      type="submit"
                      className="h-11 w-full rounded-xl border border-primary/20 bg-primary/5 text-sm font-semibold text-primary hover:bg-primary/10"
                    >
                      توليد كود جديد
                    </button>
                  </form>
                </div>

                <div className="mt-5 border-t border-border/60 pt-5">
                  <button
                    type="button"
                    onClick={() =>
                      setShowCustomCode(
                        (value) => !value
                      )
                    }
                    className="flex w-full items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm font-bold text-foreground"
                  >
                    <span>
                      تخصيص كود الغرفة
                    </span>

                    <span className="text-primary">
                      {showCustomCode
                        ? 'إخفاء'
                        : 'فتح'}
                    </span>
                  </button>

                  {showCustomCode && (
                    <form
                      action={setCustomRoomCode}
                      className="mt-4 min-w-0 space-y-3"
                    >
                      <input
                        type="hidden"
                        name="roomId"
                        value={room.id}
                      />

                      <input
                        name="customCode"
                        type="text"
                        minLength={1}
                        maxLength={40}
                        required
                        autoComplete="off"
                        dir="auto"
                        placeholder="SAQR أو صقر أو 2026"
                        className="h-11 w-full min-w-0 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground outline-none focus:border-primary/60"
                      />

                      <p className="text-xs leading-5 text-muted-foreground">
                        من حرف أو رقم واحد وحتى 40 حرفًا عربيًا أو إنجليزيًا.
                      </p>

                      <button
                        type="submit"
                        className="h-11 w-full rounded-xl border border-primary/20 bg-primary/5 text-sm font-bold text-primary hover:bg-primary/10"
                      >
                        حفظ الكود المخصص
                      </button>
                    </form>
                  )}
                </div>
              </section>

              <section
                id={`room-danger-${room.id}`}
                className="min-w-0 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 sm:p-5"
              >
                <h4 className="font-bold text-foreground">
                  منطقة الخطر
                </h4>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  حذف هذه الغرفة سيحذف بيانات لاعبيها وإعدادات الدخول المرتبطة بها.
                </p>

                <button
                  type="button"
                  onClick={() => setShowDelete(true)}
                  className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 text-sm font-bold text-destructive hover:bg-destructive/15"
                >
                  <Trash2 className="size-4" />
                  حذف الغرفة
                </button>
              </section>
            </div>
          </div>
        )}
      </article>

      {showDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-3xl border border-border/60 bg-background p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-lg font-black text-foreground">
                  حذف الغرفة؟
                </h2>

                <p className="mt-2 break-words text-sm leading-6 text-muted-foreground">
                  هل أنت متأكد من حذف غرفة{' '}
                  <span className="font-mono font-bold text-foreground">
                    #{room.code}
                  </span>
                  ؟
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowDelete(false)}
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground hover:bg-muted/50"
                aria-label="إغلاق"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm leading-6 text-destructive">
              سيتم حذف الغرفة واللاعبين وإعدادات الدخول المرتبطة بها.
              لا يمكن التراجع عن العملية.
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setShowDelete(false)}
                className="h-11 rounded-xl border border-border text-sm font-bold text-foreground hover:bg-muted/50"
              >
                إلغاء
              </button>

              <form action={deleteRoom}>
                <input
                  type="hidden"
                  name="roomId"
                  value={room.id}
                />

                <button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-destructive text-sm font-bold text-destructive-foreground hover:brightness-110"
                >
                  نعم، احذف الغرفة
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
