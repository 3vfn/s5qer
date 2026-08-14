import Link from 'next/link'
import { Gamepad2, Lock, Sparkles } from 'lucide-react'

import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'
import { getGamesCatalog, hasProAccess } from '@/lib/games/access'
import GamesCatalogClient from './games-catalog-client'

export default async function StudioGamesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [games, isPro] = await Promise.all([
    getGamesCatalog(),
    user ? hasProAccess(supabase, user.id) : Promise.resolve(false),
  ])

  const freeCount = games.filter((g) => g.tier === 'free').length

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Badge variant="accent" className="w-fit gap-2">
        <Gamepad2 className="size-4" />
        الألعاب
      </Badge>

      <h1 className="mt-5 font-display text-3xl font-black text-foreground sm:text-4xl">
        اختر اللعبة التي تريد تشغيلها
      </h1>

      <p className="mt-3 max-w-2xl text-muted-foreground">
        وابدأ التفاعل المباشر مع متابعيك
      </p>

      {!isPro && (
        <GlassCard className="mt-6 flex flex-col gap-3 border-primary/20 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-foreground">
            {`لديك وصول إلى ${freeCount} ألعاب مجانية فقط. اشترك لفتح باقي الألعاب.`}
          </p>

          <Link
            href="/creator/subscription"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:brightness-110"
          >
            <Sparkles className="size-4" />
            اشترك الآن
          </Link>
        </GlassCard>
      )}

      <GamesCatalogClient games={games} isPro={isPro} />
    </main>
  )
}
