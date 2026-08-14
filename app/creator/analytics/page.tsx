import { BarChart3 } from 'lucide-react'
import { GlassCard } from '@/components/ui/glass-card'
import { Badge } from '@/components/ui/badge'

export default function CreatorAnalyticsPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <Badge variant="accent">
          التحليلات
        </Badge>

        <h1 className="mt-4 font-display text-3xl font-black text-foreground sm:text-4xl">
          تحليلات البث
        </h1>

        <p className="mt-2 text-muted-foreground">
          إحصائيات أداء غرفك وتفاعل المشاهدين.
        </p>
      </div>

      <GlassCard strong className="p-8">
        <div className="flex items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BarChart3 className="size-6" />
          </div>

          <div>
            <h2 className="font-bold text-foreground">
              التحليلات قادمة
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              سنبنيها على بيانات الغرف واللاعبين الحقيقية،
              بدون أرقام وهمية.
            </p>
          </div>
        </div>
      </GlassCard>
    </main>
  )
}
