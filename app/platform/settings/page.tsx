import Link from 'next/link'
import {
  Bell,
  ChevronLeft,
  Globe,
  Lock,
  Palette,
  User,
  LogOut,
} from 'lucide-react'

import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'
import LogoutControl from './logout-control'

export default function PlatformSettingsPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-8">
      <div>
        <Badge variant="accent">الإعدادات</Badge>

        <h1 className="mt-4 font-display text-3xl font-black text-foreground">
          إعدادات حسابك
        </h1>

        <p className="mt-2 text-muted-foreground">
          تحكم في تجربة استخدامك لمنصة صقر كمشاهد ولاعب.
        </p>
      </div>

      <div className="grid gap-4">
        <GlassCard className="p-5">
          <div className="flex items-center gap-4">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <User className="size-5" />
            </span>

            <div className="flex-1">
              <h2 className="font-bold text-foreground">
                الحساب
              </h2>

              <p className="text-sm text-muted-foreground">
                الاسم والملف الشخصي ومعلومات الحساب.
              </p>
            </div>

            <ChevronLeft className="size-5 text-muted-foreground" />
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-4">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Bell className="size-5" />
            </span>

            <div className="flex-1">
              <h2 className="font-bold text-foreground">
                الإشعارات
              </h2>

              <p className="text-sm text-muted-foreground">
                تحكم في الإشعارات والتنبيهات.
              </p>
            </div>

            <ChevronLeft className="size-5 text-muted-foreground" />
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-4">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Palette className="size-5" />
            </span>

            <div className="flex-1">
              <h2 className="font-bold text-foreground">
                المظهر
              </h2>

              <p className="text-sm text-muted-foreground">
                تخصيص مظهر وتجربة منصة صقر.
              </p>
            </div>

            <ChevronLeft className="size-5 text-muted-foreground" />
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-4">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Globe className="size-5" />
            </span>

            <div className="flex-1">
              <h2 className="font-bold text-foreground">
                اللغة
              </h2>

              <p className="text-sm text-muted-foreground">
                العربية — السعودية
              </p>
            </div>

            <ChevronLeft className="size-5 text-muted-foreground" />
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-4">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Lock className="size-5" />
            </span>

            <div className="flex-1">
              <h2 className="font-bold text-foreground">
                الخصوصية والأمان
              </h2>

              <p className="text-sm text-muted-foreground">
                إدارة الخصوصية وأمان حسابك.
              </p>
            </div>

            <ChevronLeft className="size-5 text-muted-foreground" />
          </div>
        </GlassCard>
      </div>

      <GlassCard className="border-destructive/20 bg-destructive/5 p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <LogOut className="size-5" />
            </div>

            <div>
              <h2 className="font-bold text-foreground">
                تسجيل الخروج
              </h2>

              <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
                إنهاء جلسة حسابك الحالية على هذا الجهاز.
                ستحتاج إلى تسجيل الدخول مرة أخرى للوصول إلى بيانات حسابك.
              </p>
            </div>
          </div>

          <div className="w-full sm:w-52">
            <LogoutControl />
          </div>
        </div>
      </GlassCard>

      <Link
        href="/platform"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        العودة إلى منصة المشاهد
        <ChevronLeft className="size-4" />
      </Link>
    </main>
  )
}
