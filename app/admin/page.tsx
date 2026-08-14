import { redirect } from 'next/navigation'
import { getCurrentUserRole } from '@/lib/auth/roles'

export default async function AdminPage() {
  const role = await getCurrentUserRole()

  if (!role) {
    redirect('/auth/login?next=/admin')
  }

  if (role !== 'admin') {
    redirect('/viewer')
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-3xl font-black text-foreground">
        لوحة الإدارة
      </h1>

      <p className="mt-2 text-muted-foreground">
        إدارة SAQR.
      </p>
    </main>
  )
}
