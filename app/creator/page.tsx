'use client'

import Link from 'next/link'
import { Gamepad2, Radio, Users, Trophy, ArrowLeft } from 'lucide-react'
import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'
import { CtaButton } from '@/components/ui/cta-button'

export default function CreatorPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-5">
        <Badge variant="accent" className="w-fit">
          لوحة المبدع
        </Badge>

        <div>
          <h1 className="font-display text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            مرحبًا بك في استوديو صقر
          </h1>

          <p className="mt-3 max-w-2xl text-muted-foreground">
            أنشئ غرفة لعب، اربطها ببثك المباشر، واجعل جمهورك جزءًا من التجربة.
          </p>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GlassCard className="p-5">
          <Users className="size-6 text-primary" />
          <p className="mt-4 text-2xl font-black text-foreground">0</p>
          <p className="text-sm text-muted-foreground">المشاهدون الآن</p>
        </GlassCard>

        <GlassCard className="p-5">
          <Gamepad2 className="size-6 text-primary" />
          <p className="mt-4 text-2xl font-black text-foreground">0</p>
          <p className="text-sm text-muted-foreground">الألعاب</p>
        </GlassCard>

        <GlassCard className="p-5">
          <Radio className="size-6 text-primary" />
          <p className="mt-4 text-2xl font-black text-foreground">غير نشط</p>
          <p className="text-sm text-muted-foreground">حالة البث</p>
        </GlassCard>

        <GlassCard className="p-5">
          <Trophy className="size-6 text-primary" />
          <p className="mt-4 text-2xl font-black text-foreground">0</p>
          <p className="text-sm text-muted-foreground">النقاط</p>
        </GlassCard>
      </section>

      <section className="mt-8">
        <GlassCard strong className="p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">
                ابدأ أول غرفة لك
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                أنشئ غرفة تفاعلية وشارك رمزها مع جمهورك أثناء البث.
              </p>
            </div>

            <CtaButton href="/creator/studio" variant="primary" size="lg">
              فتح الاستوديو
              <ArrowLeft />
            </CtaButton>
          </div>
        </GlassCard>
      </section>

      <div className="mt-8">
        <Link
          href="/"
          className="text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          العودة إلى الرئيسية
        </Link>
      </div>
    </main>
  )
}
