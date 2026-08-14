import Link from 'next/link'

import LoginForm from './login-form'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string
  }>
}) {
  const params = await searchParams

  const next =
    params.next &&
    params.next.startsWith('/') &&
    !params.next.startsWith('//')
      ? params.next
      : '/platform'

  return (
    <main className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-16">
      <div className="glass-strong w-full rounded-2xl p-6 sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-black text-foreground">
            تسجيل الدخول
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            سجّل دخولك إلى منصة صقر
          </p>
        </div>

        <LoginForm next={next} />

        <div className="mt-6 text-center text-sm text-muted-foreground">
          ليس لديك حساب؟{' '}

          <Link
            href="/auth/signup"
            className="font-semibold text-primary hover:underline"
          >
            إنشاء حساب
          </Link>
        </div>
      </div>
    </main>
  )
}
