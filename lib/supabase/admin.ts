import { createClient as createSupabaseClient } from '@supabase/supabase-js'

// ⚠️ عميل بصلاحيات service role كاملة — يتجاوز RLS بالكامل.
//
// يُستخدم فقط داخل:
//   - app/api/**/route.ts
//   - server actions ('use server')
//
// ممنوع استيراده في أي ملف فيه 'use client'، وممنوع أن يوضع
// SUPABASE_SERVICE_ROLE_KEY تحت بادئة NEXT_PUBLIC_ لأنها تصل
// حينها لمتصفح المستخدم كاملة.

export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}
