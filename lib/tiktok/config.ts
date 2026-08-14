// إعدادات TikTok Login Kit — OAuth الرسمي
// سجّل تطبيقك في https://developers.tiktok.com/apps

export const TIKTOK_CLIENT_KEY = process.env.TIKTOK_CLIENT_KEY!
export const TIKTOK_CLIENT_SECRET = process.env.TIKTOK_CLIENT_SECRET!
export const TIKTOK_REDIRECT_URI = process.env.TIKTOK_REDIRECT_URI!

// عنوان موقعك — مختلف تمامًا عن TIKTOK_REDIRECT_URI (اللي يشاور
// على /api/auth/tiktok/callback فقط). كان الخلط بينهم في النسخة
// السابقة يسبب أخطاء توجيه (redirect) خاطئة.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

// نطاق الصلاحيات: user.info.basic يكفي لعرض اسم المستخدم وصورته فقط.
// هذا Login Kit — بيانات هوية حساب تيك توك، وليس له أي علاقة
// باستقبال تعليقات/أحداث اللايف بث المباشر (راجع worker/README.md)
export const TIKTOK_SCOPES = ['user.info.basic']

export const TIKTOK_AUTH_URL = 'https://www.tiktok.com/v2/auth/authorize/'
export const TIKTOK_TOKEN_URL = 'https://open.tiktokapis.com/v2/oauth/token/'
export const TIKTOK_USERINFO_URL =
  'https://open.tiktokapis.com/v2/user/info/'
