'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Gamepad2, Lock, Search } from 'lucide-react'

import { GlassCard } from '@/components/ui/glass-card'
import type { GameRow } from '@/lib/games/access'

const CATEGORY_ALL = 'الكل'

function GameCard({
  game,
  locked,
}: {
  game: GameRow
  locked: boolean
}) {
  return (
    <GlassCard strong className="flex flex-col overflow-hidden p-0">
      <div className="relative flex h-28 items-center justify-center bg-gradient-to-br from-primary/15 via-background to-accent/10">
        <div className="flex size-12 items-center justify-center rounded-2xl border border-border/60 bg-background/60 shadow-xl backdrop-blur">
          <Gamepad2 className="size-6 text-primary" />
        </div>

        <span
          className={
            locked
              ? 'absolute right-3 top-3 flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground'
              : 'absolute right-3 top-3 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-400'
          }
        >
          {locked ? (
            <>
              <Lock className="size-3" />
              PRO
            </>
          ) : (
            'مجانية'
          )}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-base font-bold text-foreground">
          {game.name}
        </h3>

        <p className="mt-2 flex-1 text-xs leading-6 text-muted-foreground">
          {game.description}
        </p>

        <div className="mt-3 border-t border-border/50 pt-3">
          {locked ? (
            <Link
              href="/creator/subscription"
              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/5 text-xs font-bold text-primary hover:bg-primary/10"
            >
              <Lock className="size-3.5" />
              فتح اللعبة
            </Link>
          ) : (
            <Link
              href={`/creator/studio?game=${game.id}`}
              className="inline-flex h-9 w-full items-center justify-center rounded-xl bg-primary text-xs font-bold text-primary-foreground hover:brightness-110"
            >
              تشغيل
            </Link>
          )}
        </div>
      </div>
    </GlassCard>
  )
}

export default function GamesCatalogClient({
  games,
  isPro,
}: {
  games: GameRow[]
  isPro: boolean
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(CATEGORY_ALL)

  const categories = useMemo(
    () => [
      CATEGORY_ALL,
      ...Array.from(new Set(games.map((g) => g.category))),
    ],
    [games]
  )

  const filtered = useMemo(() => {
    return games.filter((g) => {
      const matchesQuery =
        !query.trim() || g.name.includes(query.trim())

      const matchesCategory =
        category === CATEGORY_ALL || g.category === category

      return matchesQuery && matchesCategory
    })
  }, [games, query, category])

  const available = filtered.filter((g) => g.status === 'active')
  const unlocked = available.filter((g) => g.tier === 'free' || isPro)
  const locked = available.filter((g) => g.tier === 'pro' && !isPro)
  const comingSoon = filtered.filter((g) => g.status === 'coming_soon')

  return (
    <>
      {/* شريط البحث والفلترة */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن لعبة..."
            dir="auto"
            className="h-11 w-full rounded-xl border border-border bg-background pr-10 pl-4 text-sm text-foreground outline-none focus:border-primary/60"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-11 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground outline-none focus:border-primary/60"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* متاحة لك */}
      {unlocked.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold text-foreground">
            متاحة لك
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {unlocked.map((game) => (
              <GameCard key={game.id} game={game} locked={false} />
            ))}
          </div>
        </section>
      )}

      {/* PRO */}
      {locked.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold text-foreground">PRO</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {locked.map((game) => (
              <GameCard key={game.id} game={game} locked={true} />
            ))}
          </div>
        </section>
      )}

      {available.length === 0 && (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          ما فيه ألعاب مطابقة لبحثك.
        </p>
      )}

      {/* قيد التطوير */}
      {comingSoon.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-lg font-bold text-foreground">
            قيد التطوير
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {comingSoon.map((game) => (
              <div
                key={game.id}
                className="rounded-2xl border border-dashed border-border/60 bg-muted/10 p-4"
              >
                <h3 className="font-bold text-foreground">
                  {game.name}
                </h3>

                <p className="mt-2 text-xs text-muted-foreground">
                  {game.description}
                </p>

                <span className="mt-3 inline-block rounded-full bg-muted px-3 py-1 text-[11px] font-semibold text-muted-foreground">
                  قريبًا
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
