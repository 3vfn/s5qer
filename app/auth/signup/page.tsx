'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function SignupPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setMessage('')
    setLoading(true)

    const supabase = createClient()

    const {
      data: { user },
      error: signupError,
    } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    })

    if (signupError) {
      setError(signupError.message)
      setLoading(false)
      return
    }

    if (!user) {
      setError('تعذر إنشاء الحساب.')
      setLoading(false)
      return
    }

    setMessage(
      'تم إنشاء الحساب بنجاح. تحقق من بريدك الإلكتروني إذا كان تأكيد البريد مفعّلًا.'
    )

    setLoading(false)

    if (user.email_confirmed_at) {
      router.push('/creator')
      router.refresh()
    }
  }

  return (
    <main className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-16">
      <div className="glass-strong w-full rounded-2xl p-6 sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-black text-foreground">
            إنشاء حساب
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            أنشئ حسابك في صقر وابدأ بناء غرفك
          </p>
        </div>

        <form onSubmit={handleSignup} className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="displayName"
              className="text-sm font-medium text-foreground"
            >
              اسم العرض
            </label>

            <input
              id="displayName"
              type="text"
              required
              maxLength={40}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-muted/30 px-4 text-sm text-foreground outline-none focus:border-primary/60"
              placeholder="عبدالعزيز"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-foreground"
            >
              البريد الإلكتروني
            </label>

            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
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
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-muted/30 px-4 text-sm text-foreground outline-none focus:border-primary/60"
              placeholder="6 أحرف على الأقل"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-sm text-primary">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-50"
          >
            {loading ? 'جارٍ إنشاء الحساب...' : 'إنشاء الحساب'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          لديك حساب بالفعل؟{' '}
          <Link
            href="/auth/login"
            className="font-semibold text-primary hover:underline"
          >
            تسجيل الدخول
          </Link>
        </div>
      </div>
    </main>
  )
}
