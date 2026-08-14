'use client'

import { LogOut } from 'lucide-react'
import { useFormStatus } from 'react-dom'

import { signOut } from './actions'

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/15 disabled:pointer-events-none disabled:opacity-50"
    >
      <LogOut className="size-4" />
      {pending ? 'جارٍ تسجيل الخروج...' : 'تسجيل الخروج'}
    </button>
  )
}

export default function LogoutControl() {
  return (
    <form action={signOut}>
      <SubmitButton />
    </form>
  )
}
