# SAQR — النسخة المصححة (v2)

## ما تغيّر عن النسخة السابقة، نقطة بنقطة

| # | المشكلة | الإصلاح | الملف |
|---|---|---|---|
| 1 | `TIKTOK_REDIRECT_URI` استُخدم كعنوان موقع خطأً | فصل `SITE_URL` عن `TIKTOK_REDIRECT_URI` كليًا | `lib/tiktok/config.ts`, `app/api/auth/tiktok/route.ts` |
| 2 | خلط مفهومي بين OAuth وLive | توضيح صريح في التعليقات: Login Kit ≠ Live events | كل ملفات tiktok |
| 3 | صفحة الربط ناقصة (أفاتار/فصل/إعادة ربط) | صفحة كاملة + server action للفصل | `app/creator/tiktok/page.tsx`, `actions.ts` |
| 4 | منطق الاشتراك مكرر بين الصفحات | دالة SQL واحدة + غلاف JS واحد، كل الكود يستدعيها | `supabase/fix-subscription-expiry.sql`, `lib/games/access.ts` |
| 5 | الملفات كانت متداخلة في نفس الكتلة | كل ملف بمساره الكامل ومحتواه فقط | هذا الأرشيف كامل |
| 6 | `admin.ts` يحتاج تحذير أوضح | تعليق صريح بمكان الاستخدام المسموح فقط | `lib/supabase/admin.ts` |
| 7 | ما فيه فحص `current_period_end` | `has_creator_pro_access()` تتحقق منه، وتُستخدم بكل مكان | `supabase/fix-subscription-expiry.sql` |
| 8 | — (كانت صحيحة) | تثبيت: الحبار/الهاوية/ديربي/تطابق = مجاني، الباقي PRO | لا تغيير |
| 9 | تصميم الكتالوج بسيط | بحث + فلترة فئة + أقسام (متاحة لك / PRO / قيد التطوير) | `app/creator/studio/games/games-catalog-client.tsx` |
| 10 | الغرفة ما مرتبطة بلعبة فعليًا | `createRoom` يتحقق أمنيًا ويخزّن `game_id`، و`getRooms` يرجّعه | `actions.patch.ts`, `actions.getRooms.patch.ts` |

## الفرق الجوهري في نقطة ٧ و١٠ (الأهم أمنيًا)

قبل: الزر في الواجهة كان "مقفول" بس `createRoom` نفسه ما كان
يتحقق — أي طلب POST مباشر (عبر devtools أو curl) كان يقدر يتجاوز
القفل ويُنشئ غرفة بلعبة PRO بدون اشتراك.

بعد: `createRoom` يستدعي `canCreatorUseGame()` قبل أي إدراج بقاعدة
البيانات. **الواجهة تعرض الحالة، لكن قاعدة البيانات/الخادم يفرضونها.**

## ترتيب التنفيذ الصحيح (حسب النقطة ١٠ بالمراجعة)

نفّذ بالترتيب هذا بالضبط، ولا تلمس Worker اللايف قبل ما تخلص كل شي قبله:

1. `supabase/games-and-subscriptions.sql` (من الجولة السابقة، إذا ما شغلتها بعد)
2. `supabase/fix-subscription-expiry.sql` ← **جديد، شغّله فوق السابق**
3. TikTok OAuth (`lib/tiktok/`, `app/api/auth/tiktok/`) + تأكد من `.env.local`:
   ```env
   TIKTOK_CLIENT_KEY=...
   TIKTOK_CLIENT_SECRET=...
   TIKTOK_REDIRECT_URI=http://localhost:3000/api/auth/tiktok/callback
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
4. صفحة `/creator/tiktok` — جرّب الربط والفصل وإعادة الربط فعليًا
5. Game Catalog (`app/creator/studio/games/`) — تأكد إن أول 4 ألعاب مفتوحة والباقي PRO
6. طبّق `actions.patch.ts` و`actions.getRooms.patch.ts` يدويًا على `app/creator/studio/actions.ts`
7. حدّث `create-room.tsx` بحقل مخفي `gameId` (يُمرَّر من `?game=` في الرابط القادم من صفحة الكتالوج)
8. حدّث `room-card.tsx` لعرض اسم اللعبة (راجع التعليق بآخر `actions.getRooms.patch.ts`)
9. اختبر كامل التدفق: كتالوج → اختيار لعبة → إنشاء غرفة → الغرفة تعرض اسم اللعبة الصحيح
10. **بعد ما تتأكد كل شي فوق شغّال 100%** → بعدها فقط راجع `worker/README.md`
    من الجولة السابقة لبناء استقبال أحداث اللايف — وبنفس التحذير:
    مو API رسمي، ويحتاج استضافة Node.js دائمة منفصلة عن Next.js.

## ملاحظة تقنية إضافية

`next/image` في صفحة `/creator/tiktok` يعرض أفاتار من `tiktokcdn.com` —
لازم تضيف الدومين في `next.config.mjs`:

```js
images: {
  remotePatterns: [
    { protocol: 'https', hostname: '**.tiktokcdn.com' },
    { protocol: 'https', hostname: '**.tiktokcdn-us.com' },
  ],
}
```
