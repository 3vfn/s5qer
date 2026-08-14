import Link from 'next/link'
import {
  Gamepad2,
  Users,
  ArrowLeft,
  Zap,
  Trophy,
} from 'lucide-react'

import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'

const games = [
  {
    id: 'trivia-storm',
    name: 'عاصفة المعرفة',
    description: 'أسئلة سريعة وتحديات معرفية مباشرة تنافس فيها الجمهور على المركز الأول.',
    category: 'ثقافة عامة',
    players: '2 - 5000',
    status: 'متاحة',
  },
  {
    id: 'guess-word',
    name: 'خمّن الكلمة',
    description: 'خمّن الكلمة قبل الجميع واكسب نقاطًا مع كل إجابة صحيحة.',
    category: 'ألغاز',
    players: '2 - 3000',
    status: 'متاحة',
  },
  {
    id: 'gift-race',
    name: 'سباق الهدايا',
    description: 'تنافس مع الجمهور وحقق أعلى نتيجة في سباق تفاعلي سريع.',
    category: 'تفاعلي',
    players: 'غير محدود',
    status: 'متاحة',
  },
  {
    id: 'bingo-live',
    name: 'بينغو لايف',
    description: 'بطاقة بينغو خاصة بك وأرقام يتم سحبها مباشرة أثناء اللعب.',
    category: 'حظ',
    players: '2 - 1000',
    status: 'متاحة',
  },
  {
    id: 'quick-math',
    name: 'الحساب السريع',
    description: 'حل المعادلات بأسرع وقت واحصل على نقاط إضافية.',
    category: 'رياضيات',
    players: '2 - 2000',
    status: 'متاحة',
  },
  {
    id: 'this-or-that',
    name: 'هذا أم ذاك',
    description: 'صوّت واختر بين خيارين وشاهد رأي الجمهور مباشرة.',
    category: 'تصويت',
    players: 'غير محدود',
    status: 'قريبًا',
  },
]

export default function PlatformGamesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-4">
        <Badge variant="accent" className="w-fit gap-2">
          <Gamepad2 className="size-4" />
          ألعاب صقر
        </Badge>

        <div>
          <h1 className="font-display text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            اختر لعبتك
          </h1>

          <p className="mt-3 max-w-2xl text-muted-foreground">
            اكتشف الألعاب التفاعلية المتاحة الآن وانضم إلى الغرف المباشرة
            والعب مع مجتمع صقر.
          </p>
        </div>
      </div>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {games.map((game) => {
          const available = game.status === 'متاحة'

          return (
            <GlassCard
              key={game.id}
              strong
              className="group flex flex-col overflow-hidden p-0"
            >
              <div className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-primary/15 via-background to-accent/10">
                <div className="absolute inset-0 opacity-40">
                  <div className="absolute -right-10 -top-10 size-32 rounded-full bg-primary/20 blur-3xl" />
                  <div className="absolute -bottom-10 -left-10 size-32 rounded-full bg-accent/20 blur-3xl" />
                </div>

                <div className="relative flex size-16 items-center justify-center rounded-2xl border border-border/60 bg-background/60 shadow-xl backdrop-blur">
                  <Gamepad2 className="size-8 text-primary" />
                </div>

                <span
                  className={
                    available
                      ? 'absolute right-4 top-4 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400'
                      : 'absolute right-4 top-4 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground'
                  }
                >
                  {game.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-xl font-bold text-foreground">
                    {game.name}
                  </h2>

                  <span className="rounded-lg bg-primary/10 px-2 py-1 text-[11px] font-medium text-primary">
                    {game.category}
                  </span>
                </div>

                <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                  {game.description}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-border/50 pt-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Users className="size-4" />
                    {game.players}
                  </div>

                  {available ? (
                    <Link
                      href="/platform/rooms"
                      className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110"
                    >
                      العب الآن
                      <ArrowLeft className="size-4" />
                    </Link>
                  ) : (
                    <span className="text-xs font-medium text-muted-foreground">
                      قريبًا
                    </span>
                  )}
                </div>
              </div>
            </GlassCard>
          )
        })}
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        <GlassCard className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Zap className="size-6 text-primary" />
            </div>

            <div>
              <h2 className="font-bold text-foreground">
                ألعاب مباشرة
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                ادخل غرفة نشطة وشارك في اللعبة مع المشاهدين الآخرين لحظة بلحظة.
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent/10">
              <Trophy className="size-6 text-accent" />
            </div>

            <div>
              <h2 className="font-bold text-foreground">
                اجمع النقاط
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                كل لعبة تمنحك فرصة للصعود في لوحة المتصدرين وفتح مكافآت جديدة.
              </p>
            </div>
          </div>
        </GlassCard>
      </section>
    </main>
  )
}
