# ربط WhatsApp Cloud API بموقع MyMusic

تمت إضافة نقطة إرسال معزولة إلى Cloudflare Pages Function:
- المسار: `POST /api/whatsapp-send`
- لا تغيّر صفحة الموقع أو المشغّل أو تسجيل الدخول الحالي.
- لا تضع Access Token أو المفتاح الداخلي في HTML أو JavaScript بالمتصفح.

## إعداد Cloudflare

من Cloudflare:
1. Workers & Pages
2. افتح مشروع Pages الذي ينشر مستودع `mymusic-mcp`
3. Settings > Variables and Secrets
4. أضف المتغيرات التالية في Production (وأضفها إلى Preview فقط عند الحاجة):

| الاسم | النوع | القيمة |
|---|---|---|
| `WHATSAPP_ACCESS_TOKEN` | Secret | Access Token من Meta |
| `WHATSAPP_PHONE_NUMBER_ID` | Text | Phone Number ID من WhatsApp > API Setup |
| `WHATSAPP_API_VERSION` | Text | إصدار Graph API المدعوم لتطبيق Meta، مثل `v26.0` إذا كان متاحًا |
| `MYMUSIC_INTERNAL_API_KEY` | Secret | مفتاح عشوائي طويل تنشئه أنت |
| `WHATSAPP_TEMPLATE_NAME` | Text | اسم قالب معتمد، مثل `hello_world` للاختبار |
| `WHATSAPP_TEMPLATE_LANGUAGE` | Text | لغة القالب، مثل `en_US` |

5. احفظ المتغيرات ثم أعد نشر Pages.

## اختبار الإرسال

يجب إرسال الطلب من خادم موثوق فقط، وليس من JavaScript داخل المتصفح:

```bash
curl -X POST 'https://YOUR-MYMUSIC-DOMAIN/api/whatsapp-send' \
  -H 'Content-Type: application/json' \
  -H 'x-mymusic-internal-key: YOUR_INTERNAL_KEY' \
  -d '{"to":"201XXXXXXXXX"}'
```

استبدل رقم المستلم بصيغة دولية من دون علامة +. يجب أن يكون المستلم قد وافق على تلقي رسائل واتساب من النشاط التجاري، وأن يكون القالب معتمدًا ومتاحًا لحساب WhatsApp Business.

## حدود المرحلة الحالية

هذا يجهّز طبقة الإرسال الآمنة فقط. تدفق التسجيل/تسجيل الدخول الحالي في الواجهة لا يملك مصادقة حقيقية مفعّلة بعد؛ لذلك لم يتم ربط إرسال OTP تلقائيًا بالتسجيل أو استعادة كلمة المرور، ولم يتم فتح واجهة عامة تسمح لأي زائر بإرسال رسائل عشوائية. يلزم أولًا إعداد حساب Meta وقيمه السرية، ثم إكمال نظام المصادقة والتحقق من رقم الهاتف وربطه من جهة الخادم.
