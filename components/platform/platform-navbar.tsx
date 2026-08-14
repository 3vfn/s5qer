'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home,
  Gamepad2,
  Users,
  Trophy,
  Gift,
  User,
  Settings,
  Menu,
  X,
  ChevronLeft,
} from 'lucide-react'
import { useEffect, useState } from 'react'

const navigation = [
  {
    href: '/platform',
    label: 'الرئيسية',
    icon: Home,
  },
  {
    href: '/platform/games',
    label: 'الألعاب',
    icon: Gamepad2,
  },
  {
    href: '/platform/rooms',
    label: 'الغرف',
    icon: Users,
  },
  {
    href: '/platform/leaderboard',
    label: 'المتصدرون',
    icon: Trophy,
  },
  {
    href: '/platform/rewards',
    label: 'المكافآت',
    icon: Gift,
  },
  {
    href: '/platform/profile',
    label: 'ملفي',
    icon: User,
  },
  {
    href: '/platform/settings',
    label: 'الإعدادات',
    icon: Settings,
  },
]

export function PlatformNavbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/platform"
            className="group flex shrink-0 items-center gap-3"
            aria-label="العودة إلى منصة صقر"
          >
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
              <span className="font-display text-lg font-black">ص</span>
            </div>

            <div className="hidden sm:block">
              <p className="font-display text-base font-black text-foreground">
                صقر
              </p>
              <p className="text-[10px] text-muted-foreground">
                منصة المشاهد
              </p>
            </div>
          </Link>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden items-center gap-1 md:flex"
          >
            {navigation.map((item) => {
              const Icon = item.icon
              const active =
                item.href === '/platform'
                  ? pathname === '/platform'
                  : pathname.startsWith(item.href)

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={[
                    'inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-all',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                  ].join(' ')}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <Link
            href="/platform"
            className="hidden items-center gap-2 rounded-xl border border-border/60 bg-background/50 px-4 py-2 text-sm font-semibold text-foreground transition-all hover:border-primary/40 hover:bg-primary/5 md:inline-flex"
          >
            الرئيسية
            <Home className="size-4" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="فتح القائمة"
            aria-expanded={open}
            className="flex size-11 items-center justify-center rounded-xl border border-border/60 bg-background/50 text-foreground transition-colors hover:bg-muted/50 md:hidden"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="إغلاق القائمة"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <aside
            dir="rtl"
            className="absolute right-0 top-0 flex h-full w-[min(88vw,380px)] flex-col border-l border-border/60 bg-background shadow-2xl"
          >
            <div className="flex h-16 items-center justify-between border-b border-border/50 px-4">
              <Link
                href="/platform"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3"
              >
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <span className="font-display text-lg font-black">
                    ص
                  </span>
                </div>

                <div>
                  <p className="font-display text-base font-black text-foreground">
                    صقر
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    منصة المشاهد
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="إغلاق القائمة"
                className="flex size-10 items-center justify-center rounded-xl border border-border/60 text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="mb-3 px-2 text-xs font-semibold text-muted-foreground">
                التنقل
              </div>

              <nav className="space-y-2" aria-label="قائمة المنصة">
                {navigation.map((item) => {
                  const Icon = item.icon
                  const active =
                    item.href === '/platform'
                      ? pathname === '/platform'
                      : pathname.startsWith(item.href)

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={[
                        'flex min-h-12 items-center gap-3 rounded-2xl px-4 text-sm font-semibold transition-all',
                        active
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                      ].join(' ')}
                    >
                      <Icon className="size-5 shrink-0" />
                      <span className="flex-1">{item.label}</span>

                      <ChevronLeft
                        className={[
                          'size-4 transition-transform',
                          active ? 'opacity-100' : 'opacity-40',
                        ].join(' ')}
                      />
                    </Link>
                  )
                })}
              </nav>
            </div>

            <div className="border-t border-border/50 p-4">
              <Link
                href="/platform"
                onClick={() => setOpen(false)}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary font-semibold text-primary-foreground transition-all hover:brightness-110"
              >
                <Home className="size-5" />
                العودة للرئيسية
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
