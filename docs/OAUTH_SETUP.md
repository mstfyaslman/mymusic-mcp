# إعداد تسجيل الدخول عبر GitHub وGitLab

تمت إضافة واجهة تسجيل الدخول ونقاط OAuth على Cloudflare Pages. لا تضع Client Secret داخل ملفات HTML أو JavaScript أو مستودع GitHub.

## 1) أنشئ تطبيق OAuth على GitHub
- افتح https://github.com/settings/developers
- OAuth Apps ثم New OAuth App.
- Homepage URL: https://mymusic-3k6.pages.dev/
- Authorization callback URL:
  https://mymusic-3k6.pages.dev/api/auth?provider=github&action=callback
- انسخ Client ID وأنشئ Client Secret.

## 2) أنشئ تطبيق OAuth على GitLab
- افتح https://gitlab.com/-/profile/applications
- أضف Redirect URI:
  https://mymusic-3k6.pages.dev/api/auth?provider=gitlab&action=callback
- فعّل النطاق read_user فقط.
- انسخ Application ID وSecret.

## 3) أضف متغيرات Cloudflare Pages
من Cloudflare Dashboard ثم Workers & Pages ثم مشروع MyMusic ثم Settings > Variables and Secrets أضف القيم التالية في Production (ويفضّل Preview أيضاً عند الحاجة):

- GITHUB_CLIENT_ID
- GITHUB_CLIENT_SECRET (Secret)
- GITLAB_CLIENT_ID
- GITLAB_CLIENT_SECRET (Secret)
- AUTH_SESSION_SECRET (Secret عشوائي قوي، 32 بايت أو أكثر)

لتوليد قيمة AUTH_SESSION_SECRET محلياً استخدم:
`openssl rand -hex 32`

بعد إضافة المتغيرات أعد نشر المشروع. لا ترسل أي Client Secret في المحادثة ولا تضعه في ملفات المستودع.

## 4) النطاق الأساسي
تبدأ عملية OAuth دائماً من https://mymusic-3k6.pages.dev لأن GitHub OAuth App يقبل عنوان Callback واحداً. رابط mymusic-egypt.pages.dev يحوّل بداية تسجيل الدخول إلى النطاق الأساسي.

## 5) نقاط النهاية
- `GET /api/auth?action=me` — حالة الجلسة.
- `GET /api/auth?provider=github&action=start`
- `GET /api/auth?provider=gitlab&action=start`
- `POST /api/auth?action=logout`

الجلسة موقعة على الخادم وتُحفظ في Cookie آمنة HttpOnly لمدة 7 أيام. لا يتم حفظ access token الخاص بمزود OAuth في المتصفح أو داخل الجلسة.

## ملاحظة
إضافة الكود لا تعني أن OAuth أصبح فعالاً قبل إنشاء التطبيقين وإضافة الأسرار وإعادة نشر Cloudflare Pages. يلزم كذلك اختبار تسجيل الدخول على النطاق الحي بعد الإعداد.
