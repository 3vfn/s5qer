'use client'

import { useFormStatus } from 'react-dom'
import { Plus, Loader2 } from 'lucide-react'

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
}: {
  action: (formData: FormData) => void | Promise<void>
}) {
  return (
    <form
      action={action}
      className="flex flex-col gap-3 sm:flex-row"
    >
      <input
        name="title"
        maxLength={80}
        placeholder="مثال: تحدي الليلة"
        className="h-11 flex-1 rounded-xl border border-border bg-background px-4 text-sm text-foreground outline-none transition-colors focus:border-primary/60"
      />

      <SubmitButton />
    </form>
  )
}
