'use client'

import { useActionState } from 'react'

import { loginAction } from './actions'

const initialState = {
  error: '',
}

export default function LoginForm({
  next,
}: {
  next: string
}) {
  const [state, action, pending] =
    useActionState(
      loginAction,
      initialState
    )

  return (
    <form
      action={action}
      className="space-y-5"
    >
      <input
        type="hidden"
        name="next"
        value={next}
      />

      <div className="space-y-2">
        <label
          htmlFor="email"
          className="text-sm font-medium text-foreground"
        >
          البريد الإلكتروني
        </label>

        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="h-11 w-full rounded-xl border border-border bg-muted/30 px-4 text-sm text-foreground outline-none focus:border-primary/60"
          placeholder="name@example.com"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="text-sm font-medium text-foreground"
        >
          كلمة المرور
        </label>

        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="h-11 w-full rounded-xl border border-border bg-muted/30 px-4 text-sm text-foreground outline-none focus:border-primary/60"
          placeholder="••••••••"
        />
      </div>

      {state.error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {state.error}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-50"
      >
        {pending
          ? 'جارٍ تسجيل الدخول...'
          : 'تسجيل الدخول'}
      </button>
    </form>
  )
}
