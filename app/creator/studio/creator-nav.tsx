'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  BarChart3,
  Gamepad2,
  Menu,
  Radio,
  Settings,
  X,
} from 'lucide-react'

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
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/creator"
          className="flex items-center gap-2 font-display font-black text-foreground"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            ص
          </span>

          <span>صقر</span>

          <span className="hidden text-xs font-medium text-muted-foreground sm:block">
            Creator
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {items.map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-muted-foreground transition-all hover:bg-muted/50 hover:text-foreground"
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>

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

      {open && (
        <div className="border-t border-border/60 bg-background md:hidden">
          <nav className="mx-auto max-w-7xl space-y-1 p-3">
            {items.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex h-11 items-center gap-3 rounded-xl px-4 text-sm font-semibold text-muted-foreground hover:bg-muted/50 hover:text-foreground"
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
