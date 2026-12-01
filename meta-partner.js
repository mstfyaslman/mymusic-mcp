// تكاملات اختيارية مع منصات Meta؛ لا توجد شراكة أو مصادقة تلقائية.
function loginWithFacebook(){
  if(typeof FB==="undefined"){alert("تسجيل الدخول غير مفعّل: يلزم إنشاء تطبيق لدى Meta Developers وإعداده ومراجعته قبل استخدام SDK.");return;}
  alert("يلزم إعداد App ID المعتمد في إعدادات آمنة قبل تشغيل تسجيل الدخول.");
}
function openWhatsApp(){
  alert("أضف رابط WhatsApp Business العام بعد التأكد منه. لا تضع أرقام الحسابات أو البيانات الخاصة في روابط التواصل.");
}
function initPixel(pixelId){
  if(!pixelId){console.warn("Meta Pixel غير مهيأ؛ لم يتم إرسال بيانات.");return;}
  console.info("Pixel configuration is available; install only an approved ID with consent controls.");
}
