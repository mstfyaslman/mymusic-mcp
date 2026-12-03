# إعداد وسائل الدفع لمحفظة Stream Wallet

هذا التحديث **إضافي** ويحافظ على صفحة المحفظة الحالية. يضيف قائمة بوسائل الدفع وواجهات Pages Functions، ولا يفعّل استقبال الأموال تلقائياً.

## وسائل الدفع المضافة إلى الواجهة

- Paymob: بطاقات، محافظ إلكترونية، وكود/منفذ دفع، بشرط تفعيل Integration ID لكل وسيلة في حساب التاجر.
- Fawry: مدرج كتكامل مستقل، غير مفعّل حتى الحصول على بيانات تاجر وربط API الرسمي.
- XPay: مدرج كتكامل مستقل، غير مفعّل حتى اعتماد حساب التاجر والحصول على بيانات الربط.
- PayTabs: مدرج كتكامل مستقل، غير مفعّل حتى اعتماد الحساب وإعداد API.
- InstaPay / التحويل البنكي: خيار مقترح للتحويل اليدوي فقط بعد توفير بيانات مستفيد تجارية معتمدة وآلية مطابقة آمنة. لا تُعرض بيانات حساب بنكي في الواجهة.

## إعداد Paymob في Cloudflare Pages

أضف المتغيرات في Settings → Variables and Secrets، واجعل المفاتيح السرية من نوع Secret:

- `PAYMOB_SECRET_KEY` — المفتاح السري من لوحة Paymob.
- `PAYMOB_PUBLIC_KEY` — المفتاح العام.
- `PAYMOB_CARD_INTEGRATION_ID` — Integration ID للبطاقات.
- `PAYMOB_WALLET_INTEGRATION_ID` — Integration ID للمحافظ.
- `PAYMOB_KIOSK_INTEGRATION_ID` — Integration ID للكود/الدفع النقدي، إن كانت متاحة لحسابك.
- `PAYMOB_NOTIFICATION_URL` — عنوان Webhook مستقل بعد تنفيذه والتحقق منه.

**لا تضع أي Secret Key في HTML أو JavaScript أو GitHub.** استخدم بيانات Sandbox أولاً، ثم بيانات Live بعد اعتماد التاجر وموافقة المزود.

## بوابة الحماية Fail-Closed

لن تسمح واجهة إنشاء الدفع بالعمل إلا عند ضبط المتغيرات الثلاثة التالية صراحةً:

- `PAYMENTS_LIVE_ENABLED=true`
- `PAYMENT_WEBHOOK_VERIFIED=true`
- `WALLET_LEDGER_ENABLED=true`

هذه القيم ليست مفاتيح تفعيل شكلية. لا تضبطها إلى true قبل تنفيذ واختبار Webhook موثّق، ومخزن معاملات دائم، ومنع تكرار الإشعارات، ومطابقة العملة والمبلغ والمرجع، ثم إضافة الرصيد مرة واحدة فقط بعد تأكيد الدفع من المزود. لا يوجد في التحديث الحالي دفتر رصيد دائم أو Webhook مكتمل؛ لذلك تبقى القيم false وغير مضبوطة، وتظل المدفوعات الفعلية مرفوضة بأمان.

## ملاحظات قانونية وتشغيلية

- أسماء وسائل الدفع لا تعني وجود شراكة أو اعتماد أو حساب تاجر.
- توافر الوسائل يتوقف على بلد التاجر ونشاطه وموافقة مزود الدفع.
- لا تطلب بيانات البطاقة أو كلمات المرور في Stream Wallet؛ استخدم صفحة Checkout المستضافة لدى المزود.
- لا تعرض InstaPay أو التحويل البنكي كدفع آلي قبل وجود عملية تحقق ومطابقة موثوقة.
- لا يُضاف أي رصيد بناءً على صفحة العودة وحدها؛ يجب الاعتماد على إشعار خادمي موثّق من مزود الدفع.

## مراجع Paymob الرسمية

- https://developers.paymob.com/paymob-docs/getting-started/overview
- https://developers.paymob.com/paymob-docs/intention-apis/create-intention
- https://developers.paymob.com/paymob-docs/need-help/setup-guides/getting-integration-credentials
