import { Settings } from 'lucide-react'
import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'

export default function CreatorSettingsPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <Badge variant="accent">
          الإعدادات
        </Badge>

        <h1 className="mt-4 font-display text-3xl font-black text-foreground sm:text-4xl">
          إعدادات المبدع
        </h1>

        <p className="mt-2 text-muted-foreground">
          إعدادات حسابك وتجربة البث.
        </p>
      </div>

      <GlassCard strong className="p-8">
        <div className="flex items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Settings className="size-6" />
          </div>

          <div>
            <h2 className="font-bold text-foreground">
              إعدادات المبدع
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              سنضيف إعدادات TikTok والخصوصية والبث هنا.
            </p>
          </div>
        </div>
      </GlassCard>
    </main>
  )
}
