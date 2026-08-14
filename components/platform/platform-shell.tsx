'use client'

import * as React from 'react'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Bell,
  ChevronLeft,
  Gamepad2,
  Home,
  Menu,
  Search,
  Settings,
  Trophy,
  User,
  Users,
  X,
  Gift,
  Compass,
} from 'lucide-react'

import { Logo } from '@/components/brand/logo'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const navigation = [
  {
    title: 'الرئيسية',
    href: '/platform',
    icon: Home,
  },
  {
    title: 'استكشف الغرف',
    href: '/platform/rooms',
    icon: Compass,
  },
  {
    title: 'الألعاب',
    href: '/platform/games',
    icon: Gamepad2,
  },
  {
    title: 'المتصدرون',
    href: '/platform/leaderboard',
    icon: Trophy,
  },
  {
    title: 'المكافآت',
    href: '/platform/rewards',
    icon: Gift,
  },
]

const secondaryNavigation = [
  {
    title: 'الملف الشخصي',
    href: '/platform/profile',
    icon: User,
  },
  {
    title: 'الإعدادات',
    href: '/platform/settings',
    icon: Settings,
  },
]

export function PlatformShell({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  const [mobileOpen, setMobileOpen] = React.useState(false)

  const isActive = (href: string) => {
    if (href === '/platform') {
      return pathname === href
    }

    return pathname.startsWith(href)
  }

  return (
    <div className="relative min-h-screen bg-background">
      <div
        className="pointer-events-none fixed inset-0 -z-10 aurora opacity-50"
        aria-hidden="true"
      />

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-72 border-l border-border/60 bg-sidebar/75 backdrop-blur-2xl lg:block">
        <div className="flex h-full flex-col p-4">
          <div className="px-2 py-3">
            <Logo href="/platform" />
          </div>

          <div className="mt-5 rounded-2xl border border-primary/15 bg-primary/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/15">
                <Gamepad2 className="size-5 text-primary" />
              </div>

              <div>
                <p className="text-sm font-bold text-foreground">
                  عالم صقر
                </p>

                <p className="text-xs text-muted-foreground">
                  العب، نافس، واربح
                </p>
              </div>
            </div>
          </div>

          <nav className="mt-6 flex flex-1 flex-col gap-1">
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              المنصة
            </p>

            {navigation.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all',
                    active
                      ? 'bg-primary/15 text-primary'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                  )}
                >
                  <Icon className="size-[18px]" />

                  <span className="flex-1">
                    {item.title}
                  </span>

                  {active && (
                    <ChevronLeft className="size-4" />
                  )}
                </Link>
              )
            })}

            <div className="my-5 h-px bg-border/60" />

            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              حسابك
            </p>

            {secondaryNavigation.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all',
                    active
                      ? 'bg-primary/15 text-primary'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                  )}
                >
                  <Icon className="size-[18px]" />

                  <span className="flex-1">
                    {item.title}
                  </span>
                </Link>
              )
            })}
          </nav>

          <div className="rounded-2xl border border-border/60 bg-muted/30 p-3">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent font-bold text-primary-foreground">
                ع
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground">
                  لاعب صقر
                </p>

                <p className="truncate text-xs text-muted-foreground">
                  مستوى 1
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <>
          <button
            className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="إغلاق القائمة"
          />

          <aside className="fixed inset-y-0 right-0 z-50 w-80 border-l border-border/60 bg-sidebar p-4 lg:hidden">
            <div className="flex items-center justify-between">
              <Logo href="/platform" />

              <button
                onClick={() => setMobileOpen(false)}
                className="flex size-9 items-center justify-center rounded-xl hover:bg-muted"
                aria-label="إغلاق"
              >
                <X className="size-5" />
              </button>
            </div>

            <nav className="mt-8 flex flex-col gap-1">
              {navigation.map((item) => {
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  >
                    <Icon className="size-5" />
                    {item.title}
                  </Link>
                )
              })}

              <div className="my-4 h-px bg-border/60" />

              {secondaryNavigation.map((item) => {
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  >
                    <Icon className="size-5" />
                    {item.title}
                  </Link>
                )
              })}
            </nav>
          </aside>
        </>
      )}

      {/* Main */}
      <div className="lg:mr-72">
        <header className="sticky top-0 z-20 border-b border-border/60 bg-background/75 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              className="flex size-10 items-center justify-center rounded-xl hover:bg-muted lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="فتح القائمة"
            >
              <Menu className="size-5" />
            </button>

            <div className="relative hidden max-w-md flex-1 sm:block">
              <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <input
                placeholder="ابحث عن لعبة أو غرفة..."
                className="h-10 w-full rounded-xl border border-border bg-muted/30 pr-10 pl-4 text-sm outline-none transition focus:border-primary/60"
              />
            </div>

            <div className="ms-auto flex items-center gap-2">
              <Badge
                variant="accent"
                className="hidden gap-1.5 sm:flex"
              >
                <Users className="size-3.5" />
                مشاهد
              </Badge>

              <button
                className="relative flex size-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="الإشعارات"
              >
                <Bell className="size-5" />
                <span className="absolute right-2 top-2 size-2 rounded-full bg-destructive" />
              </button>

              <Link
                href="/platform/profile"
                className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-bold text-primary-foreground"
              >
                ع
              </Link>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
