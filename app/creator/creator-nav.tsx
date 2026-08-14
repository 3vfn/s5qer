'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  BarChart3,
  Gamepad2,
  Menu,
  Radio,
  Settings,
  X,
} from 'lucide-react'

import LanguageSwitch from './language-switch'

const items = [
  {
    href: '/creator',
    label: 'الرئيسية',
    icon: Radio,
  },
  {
    href: '/creator/studio',
    label: 'الاستوديو',
    icon: Gamepad2,
  },
  {
    href: '/creator/analytics',
    label: 'التحليلات',
    icon: BarChart3,
  },
  {
    href: '/creator/settings',
    label: 'الإعدادات',
    icon: Settings,
  },
]

export default function CreatorNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header
      dir="rtl"
      className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-xl"
    >
      <div className="relative mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* الشعار — يمين */}
        <Link
          href="/creator"
          className="flex shrink-0 items-center gap-2"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary font-display text-lg font-black text-primary-foreground">
            ص
          </span>

          <div className="hidden leading-none sm:block">
            <div className="font-display text-base font-black text-foreground">
              صقر
            </div>

            <div className="mt-1 text-[10px] font-medium text-muted-foreground">
              Creator
            </div>
          </div>
        </Link>

        {/* القائمة الرئيسية — وسط */}
        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center rounded-2xl border border-border/60 bg-muted/30 p-1 md:flex">
          {items.map((item) => {
            const Icon = item.icon

            const active =
              pathname === item.href ||
              (
                item.href !== '/creator' &&
                pathname.startsWith(
                  `${item.href}/`
                )
              )

            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  'inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all',
                  active
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                ].join(' ')}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* اليسار — اللغة + Menu */}
        <div className="flex items-center gap-2">
          <LanguageSwitch />

          <button
            type="button"
            onClick={() =>
              setOpen((value) => !value)
            }
            className="flex size-10 items-center justify-center rounded-xl border border-border bg-background md:hidden"
            aria-label="فتح القائمة"
          >
            {open ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>
      </div>

      {/* Menu الجوال */}
      {open && (
        <div className="border-t border-border/60 bg-background md:hidden">
          <nav className="mx-auto max-w-7xl space-y-1 px-4 py-3 sm:px-6">
            {items.map((item) => {
              const Icon = item.icon

              const active =
                pathname === item.href ||
                (
                  item.href !== '/creator' &&
                  pathname.startsWith(
                    `${item.href}/`
                  )
                )

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={[
                    'flex h-12 items-center gap-3 rounded-xl px-4 text-sm font-semibold transition-all',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                  ].join(' ')}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      )}
    </header>
  )
}
