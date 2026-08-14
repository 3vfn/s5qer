import { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

export type GameRow = {
  id: string
  name: string
  description: string
  category: string
  tier: 'free' | 'pro'
  status: 'active' | 'coming_soon'
  sort_order: number
}

export async function getGamesCatalog(): Promise<GameRow[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('games')
    .select('id, name, description, category, tier, status, sort_order')
    .order('sort_order', { ascending: true })

  if (error) {
    throw new Error(`تعذر تحميل الألعاب: ${error.message}`)
  }

  return data ?? []
}

// فحص واحد يغطي كل الغرفة: هل عند المبدع اشتراك PRO فعّال الآن؟
// (يحسب current_period_end تلقائيًا داخل قاعدة البيانات)
export async function hasProAccess(
  supabase: SupabaseClient,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase.rpc(
    'has_creator_pro_access',
    { p_user_id: userId }
  )

  if (error) {
    console.error('PRO_ACCESS_CHECK_ERROR:', error)
    return false
  }

  return Boolean(data)
}

// الدالة الوحيدة اللي يجب استدعاؤها قبل السماح بتشغيل أي لعبة —
// من صفحة العرض (UX) ومن server action إنشاء/تشغيل الغرفة (Security)
// على حد سواء. لا تكرر منطق tier/subscription في أي مكان آخر.
export async function canCreatorUseGame(
  supabase: SupabaseClient,
  userId: string,
  gameId: string
): Promise<boolean> {
  const { data, error } = await supabase.rpc('can_creator_use_game', {
    p_user_id: userId,
    p_game_id: gameId,
  })

  if (error) {
    console.error('GAME_ACCESS_CHECK_ERROR:', error)
    return false
  }

  return Boolean(data)
}
