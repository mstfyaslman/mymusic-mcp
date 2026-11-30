# مركز المواقع والربط في MyMusic AI

أضيفت إلى إعدادات العضوية نافذة "المواقع والربط" وبداخلها وضعان:

- بدون إنترنت: حفظ المهام والأفكار محلياً على الجهاز في قائمة انتظار. هذا الوضع لا يشغّل خدمات سحابية أو ذكاء اصطناعياً يتطلب الإنترنت.
- بالإنترنت: اختصارات ربط GitHub وGitLab وMeta، وإرشادات إعداد Cloudflare وTelegram وGoogle Drive وYouTube، ومخطط سير عمل بالذكاء الاصطناعي عبر /api/gemini.

## تكاملات جاهزة في الواجهة
- GitHub وGitLab: تستخدم تدفق OAuth الموجود في /api/auth. يلزم إعداد مفاتيح OAuth وAUTH_SESSION_SECRET في Cloudflare Pages.
- Facebook وInstagram: زر الربط يعيد استخدام /api/meta-connect الموجود. يلزم إعداد META_APP_ID وMETA_APP_SECRET وMETA_REDIRECT_URI وربط SOCIAL_KV، مع مراجعة صلاحيات Meta.
- WhatsApp Business: يعتمد على WhatsApp Business Platform/Cloud API من Meta، وليس على التحكم بحساب WhatsApp الشخصي. يتطلب إعداد رقم أعمال وموافقة Meta وصلاحيات وقوالب الرسائل عند انطباقها.
- Telegram: يتطلب إنشاء بوت عبر BotFather، وحفظ TELEGRAM_BOT_TOKEN كـ Secret في Cloudflare. الواجهة لا تخزن أي رمز في المتصفح.
- Cloudflare: يلزم API Token محدود الصلاحيات محفوظ كـ CLOUDFLARE_API_TOKEN كـ Secret على الخادم، ثم بناء API routes مخصصة لكل عملية.
- Google Drive وYouTube: يلزم إنشاء OAuth Client ونقاط OAuth وخدمات API منفصلة.

## حدود مهمة
- وجود بطاقة أو زر إعداد لا يعني أن الخدمة متصلة. حالة الاتصال الفعلية لا تُعرض إلا بعد إكمال OAuth/API والتحقق من الخادم.
- لا تُخزّن مفاتيح API أو access tokens في localStorage أو HTML أو JavaScript للعميل.
- يجب الحصول على موافقة المستخدم قبل إرسال الرسائل أو نشر الإعلانات أو تعديل ملفات الإنتاج أو نشر تطبيق.
- النشر والإعلانات والرسائل تخضع لسياسات المنصات ومراجعات التطبيقات والحصص والقيود.
- مخطط الذكاء الاصطناعي الحالي يُنتج خطة تنفيذ فقط؛ لا ينفذ أوامر Cloudflare أو Telegram أو WhatsApp أو Google تلقائياً. يلزم تنفيذ موصل خادمي مستقل ومحدد الصلاحيات لكل خدمة.
- وضع عدم الاتصال يحفظ المهام محلياً؛ لا يتيح الوصول إلى الخدمات السحابية أو استدعاء Gemini حتى عودة الإنترنت.
