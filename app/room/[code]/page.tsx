import Link from 'next/link'
import {
  ArrowLeft,
  Copy,
  Radio,
  Users,
} from 'lucide-react'

import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function RoomPage({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const { code } = await params

  const supabase = await createClient()

  const { data: room } = await supabase
    .from('rooms')
    .select(`
      id,
      code,
      title,
      status,
      max_players,
      created_at,
      players(count)
    `)
    .eq('code', code.toUpperCase())
    .single()

  if (!room) {
    notFound()
  }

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
      <div className="mx-auto max-w-5xl space-y-5">

        <div className="flex items-center justify-between gap-3">
          <Link
            href="/creator/studio"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted/50"
          >
            <ArrowLeft className="size-4" />
            الاستوديو
          </Link>

          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-2 text-xs font-bold text-primary">
            <Radio className="size-3.5" />
            {room.status === 'live'
              ? 'مباشر'
              : 'انتظار'}
          </span>
        </div>

        <section className="overflow-hidden rounded-[2rem] border border-border/60 bg-background/60 shadow-sm">
          <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 p-6 sm:p-8">
            <p className="text-xs font-bold text-muted-foreground">
              غرفة صقر
            </p>

            <h1 className="mt-3 break-words font-display text-3xl font-black text-foreground sm:text-4xl">
              {room.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-background/70 px-3 py-1.5 font-mono text-xs font-bold text-foreground">
                #{room.code}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-background/70 px-3 py-1.5 text-xs font-semibold text-muted-foreground">
                <Users className="size-3.5" />
                {players.toLocaleString('ar-SA')} /{' '}
                {room.max_players.toLocaleString('ar-SA')}
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-8">
            <div className="rounded-2xl border border-border/60 bg-muted/10 p-5">
              <h2 className="font-bold text-foreground">
                رابط الغرفة
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                هذا الرابط مستقل تمامًا عن رمز تعليقات TikTok.
              </p>

              <div className="mt-4 overflow-hidden rounded-xl border border-border bg-background p-3">
                <p className="break-all font-mono text-sm text-foreground">
                  /play/{room.code}
                </p>
              </div>

              <button
                type="button"
                className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border text-sm font-semibold text-foreground hover:bg-muted/50"
              >
                <Copy className="size-4" />
                نسخ الرابط
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
