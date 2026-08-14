'use client'

import Link from 'next/link'
import { useFormStatus } from 'react-dom'
import { Gamepad2, Loader2, Plus } from 'lucide-react'

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-all hover:brightness-110 disabled:pointer-events-none disabled:opacity-50"
    >
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          جارٍ الإنشاء...
        </>
      ) : (
        <>
          <Plus className="size-4" />
          إنشاء غرفة
        </>
      )}
    </button>
  )
}

export default function CreateRoomForm({
  action,
  gameId,
  gameName,
}: {
  action: (formData: FormData) => void | Promise<void>
  gameId?: string
  gameName?: string | null
}) {
  return (
    <div className="space-y-4">
      {gameId ? (
        <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Gamepad2 className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-muted-foreground">
              اللعبة المختارة
            </p>

            <p className="truncate font-bold text-foreground">
              {gameName || gameId}
            </p>
          </div>

          <Link
            href="/creator/studio/games"
            className="shrink-0 text-xs font-bold text-primary hover:underline"
          >
            تغيير
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-border/60 bg-muted/10 p-4">
          <p className="text-sm font-semibold text-foreground">
            لم تختر لعبة بعد
          </p>

          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            اختر لعبة أولًا حتى يتم ربط الغرفة بها.
          </p>

          <Link
            href="/creator/studio/games"
            className="mt-3 inline-flex h-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 px-4 text-xs font-bold text-primary hover:bg-primary/10"
          >
            اختيار لعبة
          </Link>
        </div>
      )}

      <form
        action={action}
        className="flex min-w-0 flex-col gap-3 sm:flex-row"
      >
        {gameId && (
          <input
            type="hidden"
            name="gameId"
            value={gameId}
          />
        )}

        <input
          name="title"
          maxLength={80}
          placeholder="مثال: تحدي الليلة"
          className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-background px-4 text-sm text-foreground outline-none transition-colors focus:border-primary/60"
        />

        <SubmitButton />
      </form>
    </div>
  )
}
