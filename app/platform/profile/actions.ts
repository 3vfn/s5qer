'use server'

import { randomUUID } from 'crypto'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

const PRESET_AVATARS = [
  '/avatars/saqr-1.svg',
  '/avatars/saqr-2.svg',
  '/avatars/saqr-3.svg',
]

const ALLOWED_TYPES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
])

export async function updateProfile(formData: FormData) {
  const displayName = String(formData.get('displayName') ?? '').trim()

  if (!displayName) {
    throw new Error('اسم العرض مطلوب')
  }

  if (displayName.length > 40) {
    throw new Error('اسم العرض يجب ألا يتجاوز 40 حرفًا')
  }

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('يجب تسجيل الدخول')
  }

  const { error } = await supabase.auth.updateUser({
    data: {
      display_name: displayName,
    },
  })

  if (error) {
    console.error('PROFILE_UPDATE_ERROR:', error)
    throw new Error(`تعذر تحديث الملف: ${error.message}`)
  }

  revalidatePath('/platform/profile')
  revalidatePath('/platform/leaderboard')
  revalidatePath(`/platform/users/${user.id}`)
  revalidatePath('/platform')
}

export async function updateAvatar(formData: FormData) {
  const preset = String(formData.get('avatarPreset') ?? '').trim()
  const file = formData.get('avatarFile')

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('يجب تسجيل الدخول')
  }

  if (preset) {
    if (!PRESET_AVATARS.includes(preset)) {
      throw new Error('الصورة الجاهزة غير صالحة')
    }

    const { error } = await supabase.auth.updateUser({
      data: {
        avatar_url: preset,
      },
    })

    if (error) {
      throw new Error(`تعذر حفظ الصورة: ${error.message}`)
    }

    revalidatePath('/platform/profile')
    revalidatePath('/platform/leaderboard')
    revalidatePath(`/platform/users/${user.id}`)
    revalidatePath('/platform')

    return
  }

  if (!(file instanceof File) || file.size === 0) {
    throw new Error('اختر صورة من جهازك')
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('حجم الصورة يجب ألا يتجاوز 5MB')
  }

  const extension = ALLOWED_TYPES.get(file.type)

  if (!extension) {
    throw new Error('الصيغ المدعومة: JPG, PNG, WEBP, GIF')
  }

  const path = `${user.id}/${randomUUID()}.${extension}`

  const buffer = new Uint8Array(await file.arrayBuffer())

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(path, buffer, {
      contentType: file.type,
      upsert: false,
    })

  if (uploadError) {
    console.error('AVATAR_UPLOAD_ERROR:', uploadError)
    throw new Error(`تعذر رفع الصورة: ${uploadError.message}`)
  }

  const {
    data: { publicUrl },
  } = supabase.storage
    .from('avatars')
    .getPublicUrl(path)

  const { error: profileError } = await supabase.auth.updateUser({
    data: {
      avatar_url: publicUrl,
    },
  })

  if (profileError) {
    throw new Error(`تعذر حفظ الصورة: ${profileError.message}`)
  }

  revalidatePath('/platform/profile')
  revalidatePath('/platform/leaderboard')
  revalidatePath(`/platform/users/${user.id}`)
  revalidatePath('/platform')
}

export async function updatePrivacy(formData: FormData) {
  const showProfile = formData.get('showProfile') === 'on'
  const showActivity = formData.get('showActivity') === 'on'
  const showOnLeaderboard =
    formData.get('showOnLeaderboard') === 'on'

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('يجب تسجيل الدخول')
  }

  const { error } = await supabase
    .from('user_privacy_settings')
    .upsert(
      {
        user_id: user.id,
        show_profile: showProfile,
        show_activity: showActivity,
        show_on_leaderboard: showOnLeaderboard,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id',
      }
    )

  if (error) {
    console.error('PRIVACY_UPDATE_ERROR:', error)
    throw new Error(`تعذر حفظ الخصوصية: ${error.message}`)
  }

  revalidatePath('/platform/profile')
  revalidatePath('/platform/leaderboard')
  revalidatePath(`/platform/users/${user.id}`)
  revalidatePath('/platform')
}
