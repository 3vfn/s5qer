import Link from 'next/link'
import {
  Gift,
  Trophy,
  Zap,
  Star,
  Lock,
  ArrowLeft,
} from 'lucide-react'

import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'

const rewards = [
  {
    id: 1,
    name: 'شارة اللاعب الأول',
    description: 'احصل على أول شارة لك داخل مجتمع صقر.',
    cost: 500,
    icon: Star,
    available: true,
  },
  {
    id: 2,
    name: 'شارة المنافس',
    description: 'شارة خاصة للاعبين النشطين في المسابقات.',
    cost: 1500,
    icon: Trophy,
    available: true,
  },
  {
    id: 3,
    name: 'مضاعف النقاط',
    description: 'ضاعف نقاطك في الألعاب لفترة محدودة.',
    cost: 3000,
    icon: Zap,
    available: true,
  },
  {
    id: 4,
    name: 'شارة النخبة',
    description: 'شارة حصرية للاعبين أصحاب الإنجازات العالية.',
    cost: 10000,
    icon: Trophy,
    available: false,
  },
]

export default function PlatformRewardsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Badge variant="accent" className="w-fit gap-2">
          <Gift className="size-4" />
          المكافآت
        </Badge>

        <h1 className="mt-5 font-display text-3xl font-black text-foreground sm:text-4xl">
          مكافآتك
        </h1>

        <p className="mt-2 max-w-2xl text-muted-foreground">
          اجمع النقاط من الألعاب والتحديات واستبدلها بمكافآت داخل منصة صقر.
        </p>
      </div>

      {/* Points */}
      <section className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-primary/10 via-background to-accent/10 p-6 sm:p-8">
        <div className="pointer-events-none absolute -left-20 -top-20 size-56 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
              <Trophy className="size-8 text-primary" />
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                رصيدك الحالي
              </p>

              <p className="mt-1 font-display text-3xl font-black text-foreground">
                0
                <span className="mr-2 text-sm font-medium text-muted-foreground">
                  نقطة
                </span>
              </p>
            </div>
          </div>

          <Link
            href="/platform/games"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110"
          >
            اجمع نقاطًا
            <ArrowLeft className="size-4" />
          </Link>
        </div>
      </section>

      {/* Rewards */}
      <section className="mt-10">
        <div className="mb-5">
          <h2 className="font-display text-2xl font-bold text-foreground">
            المتجر
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            استخدم نقاطك للحصول على مكافآت حصرية.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {rewards.map((reward) => {
            const Icon = reward.icon

            return (
              <GlassCard
                key={reward.id}
                className="group flex flex-col p-5 transition-all hover:-translate-y-1 hover:border-primary/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="size-6 text-primary" />
                  </div>

                  {!reward.available && (
                    <Lock className="size-4 text-muted-foreground" />
                  )}
                </div>

                <h3 className="mt-5 font-bold text-foreground">
                  {reward.name}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                  {reward.description}
                </p>

                <div className="mt-5 border-t border-border/50 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-foreground">
                      {reward.cost.toLocaleString('ar-SA')}
                    </span>

                    <span className="text-xs text-muted-foreground">
                      نقطة
                    </span>
                  </div>

                  <button
                    disabled={!reward.available}
                    className="mt-3 flex h-10 w-full items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary transition-colors hover:bg-primary/20 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
                  >
                    {reward.available ? 'استبدال' : 'مقفلة'}
                  </button>
                </div>
              </GlassCard>
            )
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="mt-10">
        <GlassCard className="p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-accent/10">
              <Zap className="size-5 text-accent" />
            </div>

            <h2 className="font-bold text-foreground">
              كيف تجمع النقاط؟
            </h2>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border/50 bg-muted/20 p-4">
              <p className="font-semibold text-foreground">
                01 — العب
              </p>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                شارك في الألعاب والغرف المباشرة.
              </p>
            </div>

            <div className="rounded-2xl border border-border/50 bg-muted/20 p-4">
              <p className="font-semibold text-foreground">
                02 — نافس
              </p>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                حقق نتائج أعلى وتصدر لوحة المتصدرين.
              </p>
            </div>

            <div className="rounded-2xl border border-border/50 bg-muted/20 p-4">
              <p className="font-semibold text-foreground">
                03 — استبدل
              </p>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                استخدم نقاطك للحصول على المكافآت.
              </p>
            </div>
          </div>
        </GlassCard>
      </section>
    </main>
  )
}
