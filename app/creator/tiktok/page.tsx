import Image from 'next/image'
import Link from 'next/link'
import { CheckCircle2, Link2, RefreshCw, Unlink } from 'lucide-react'

import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'
import { disconnectTikTok } from './actions'

function formatDate(value: string) {
  return new Intl.DateTimeFormat('ar-SA', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export default async function CreatorTikTokPage({
  searchParams,
}: {
  searchParams: Promise<{ connected?: string; error?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: account } = user
    ? await supabase
        .from('creator_tiktok_accounts')
        .select(
          'tiktok_username, tiktok_display_name, tiktok_avatar_url, connected_at, updated_at'
        )
        .eq('user_id', user.id)
        .maybeSingle()
    : { data: null }

  const errorMessages: Record<string, string> = {
    denied: 'تم إلغاء عملية الربط من طرفك.',
    invalid_state: 'انتهت صلاحية الجلسة، حاول الربط مرة أخرى.',
    token_exchange: 'تعذر التحقق من الحساب مع تيك توك.',
    userinfo: 'تعذر جلب بيانات الحساب من تيك توك.',
    save_failed: 'تعذر حفظ الربط، حاول مرة أخرى.',
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <Badge variant="accent" className="w-fit gap-2">
        <Link2 className="size-4" />
        ربط تيك توك
      </Badge>

      <h1 className="mt-5 font-display text-3xl font-black text-foreground">
        ربط حساب تيك توك
      </h1>

      <p className="mt-3 max-w-xl text-muted-foreground">
        اربط حساب تيك توك الخاص بك لعرض هويتك على صقر. تفعيل الألعاب
        أثناء البث المباشر خطوة منفصلة تُبنى لاحقًا فوق هذا الربط.
      </p>

      {params.error && (
        <div className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {errorMessages[params.error] ?? 'تعذر إكمال الربط. حاول مرة أخرى.'}
        </div>
      )}

      {params.connected && !account && (
        <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-400">
          تم الربط بنجاح.
        </div>
      )}

      <GlassCard strong className="mt-8 p-6 sm:p-8">
        {account ? (
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-muted">
                {account.tiktok_avatar_url ? (
                  <Image
                    src={account.tiktok_avatar_url}
                    alt={account.tiktok_username}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <span className="text-lg font-bold text-muted-foreground">
                    {account.tiktok_username?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-bold text-foreground">
                    @{account.tiktok_username}
                  </p>

                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                    <CheckCircle2 className="size-3" />
                    مرتبط
                  </span>
                </div>

                <p className="mt-1 truncate text-sm text-muted-foreground">
                  {account.tiktok_display_name}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  آخر مزامنة: {formatDate(account.updated_at)}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-border/50 pt-5 sm:flex-row">
              <Link
                href="/api/auth/tiktok"
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-border text-sm font-semibold text-foreground hover:bg-muted/50"
              >
                <RefreshCw className="size-4" />
                إعادة الربط
              </Link>

              <form action={disconnectTikTok} className="flex-1">
                <button
                  type="submit"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 text-sm font-semibold text-destructive hover:bg-destructive/10"
                >
                  <Unlink className="size-4" />
                  فصل الحساب
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-4">
            <p className="text-sm leading-6 text-muted-foreground">
              لم يتم ربط أي حساب بعد. اضغط الزر بالأسفل لتسجيل
              الدخول عبر تيك توك ومنح الصلاحية اللازمة.
            </p>

            <Link
              href="/api/auth/tiktok"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground hover:brightness-110"
            >
              <Link2 className="size-4" />
              ربط حساب تيك توك
            </Link>
          </div>
        )}
      </GlassCard>
    </main>
  )
}
