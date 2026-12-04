export async function onRequest(context) {
  const response = await context.next();
  const url = new URL(context.request.url);
  const contentType = response.headers.get("content-type") || "";
  if ((url.pathname !== "/" && url.pathname !== "/services/" && url.pathname !== "/services") || !contentType.includes("text/html")) return response;

  const html = await response.text();
  const script = `
<script>
(function () {
  "use strict";
  if (window.__streamWalletServiceUiV2) return;
  window.__streamWalletServiceUiV2 = true;

  var css = document.createElement("style");
  css.textContent = "\n    #sw-services-launch{display:inline-flex;align-items:center;gap:8px;margin:12px 0;padding:12px 18px;border:0;border-radius:12px;background:linear-gradient(110deg,#126de5,#1746a2);color:#fff;font:700 14px Cairo,Arial,sans-serif;cursor:pointer}\n    #sw-service-backdrop{position:fixed;inset:0;z-index:100000;background:rgba(0,4,12,.82);display:none;align-items:center;justify-content:center;padding:12px}\n    #sw-service-backdrop.sw-open{display:flex}\n    #sw-service-dialog{width:min(680px,100%);max-height:92dvh;overflow:auto;background:#0b1830;color:#eef4ff;border:1px solid #294775;border-radius:20px;padding:18px;box-shadow:0 22px 80px #000b;font-family:Cairo,Arial,sans-serif;direction:rtl;text-align:right}\n    #sw-service-dialog *{box-sizing:border-box}\n    #sw-service-dialog .sw-head{display:flex;justify-content:space-between;align-items:center;gap:12px;position:sticky;top:-18px;background:#0b1830;padding:4px 0 12px;z-index:2}\n    #sw-service-dialog h2{margin:0;font-size:21px}\n    #sw-service-dialog .sw-close{border:1px solid #34527d;background:#12284b;color:#fff;border-radius:10px;padding:7px 12px;font-size:18px;cursor:pointer}\n    #sw-service-dialog p{color:#b9c9e3;line-height:1.8;font-size:13px;margin:8px 0}\n    #sw-service-dialog .sw-notice{padding:12px;border:1px solid #8a6420;background:#30240d;color:#ffe3a5;border-radius:12px;margin:10px 0}\n    #sw-service-dialog .sw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px;margin:14px 0}\n    #sw-service-dialog .sw-service{min-height:86px;text-align:right;border:1px solid #294775;background:#101f3b;color:#f3f7ff;border-radius:13px;padding:12px;cursor:pointer;font:700 13px Cairo,Arial,sans-serif}\n    #sw-service-dialog .sw-service small{display:block;color:#a9bbd8;font-weight:400;margin-top:4px}\n    #sw-service-dialog .sw-service[aria-pressed=true]{border-color:#398cff;background:#142c52;box-shadow:0 0 0 1px #398cff inset}\n    #sw-service-dialog label{display:block;color:#dbe7fb;font-size:12px;margin:10px 0 5px}\n    #sw-service-dialog input,#sw-service-dialog select{width:100%;padding:11px;border:1px solid #2b4a77;border-radius:10px;background:#050e20;color:#fff;font:14px Cairo,Arial,sans-serif}\n    #sw-service-dialog .sw-methods{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px}\n    #sw-service-dialog .sw-method{border:1px solid #294775;background:#0a1428;padding:10px;border-radius:10px;color:#bdcce4;font-size:12px}\n    #sw-service-dialog .sw-method b{display:block;color:#fff}
    #sw-service-dialog .sw-method input{width:auto;margin-left:6px;accent-color:#1877f2}\n    #sw-service-dialog .sw-primary{width:100%;border:0;border-radius:12px;padding:12px;background:#1877f2;color:#fff;font:700 14px Cairo,Arial,sans-serif;cursor:pointer;margin-top:12px}\n    #sw-service-dialog .sw-secondary{width:100%;border:1px solid #34527d;border-radius:12px;padding:11px;background:#10213d;color:#dce9ff;font:700 13px Cairo,Arial,sans-serif;cursor:pointer;margin-top:8px}\n    #sw-service-dialog .sw-foot{font-size:11px;color:#91a6c8;margin-top:12px}\n    @media(max-width:480px){#sw-service-dialog{padding:14px;border-radius:16px}#sw-service-dialog .sw-head{top:-14px}#sw-service-dialog h2{font-size:18px}}";
  document.head.appendChild(css);

  var backdrop = document.createElement("div");
  backdrop.id = "sw-service-backdrop";
  backdrop.innerHTML =
    '<section id="sw-service-dialog" role="dialog" aria-modal="true" aria-labelledby="sw-service-title">' +
      '<div class="sw-head"><h2 id="sw-service-title">خدمات محفظة ستريم</h2><button type="button" class="sw-close" aria-label="إغلاق">×</button></div>' +
      '<p>اختر الخدمة لعرض تفاصيل الطلب وخطوات تنفيذه.</p>' +
      '<div class="sw-notice">تنبيه: عرض الخدمات وطلبها لا يعني أن التحصيل الإلكتروني مفعل. لن يتم خصم أي مبلغ حتى ربط بوابة دفع معتمدة وتأكيد العملية.</div>' +
      '<div class="sw-grid" id="sw-service-list">' +
        '<button class="sw-service" type="button" data-service="youtube-premium">▶️ YouTube Premium<small>اشتراك بدون إعلانات</small></button>' +
        '<button class="sw-service" type="button" data-service="youtube-music">🎵 YouTube Music<small>اشتراك موسيقى</small></button>' +
        '<button class="sw-service" type="button" data-service="youtube-ads">📺 إعلانات YouTube<small>حملات Google Ads للفيديو</small></button>' +
        '<button class="sw-service" type="button" data-service="facebook-ads">📘 إعلانات Facebook<small>تمويل الحملات الإعلانية</small></button>' +
        '<button class="sw-service" type="button" data-service="instagram-ads">📸 إعلانات Instagram<small>ترويج المنشورات والقصص</small></button>' +
        '<button class="sw-service" type="button" data-service="meta-business">🧩 خدمات Meta للأعمال<small>إعداد وربط وإدارة الأصول</small></button>' +
        '<button class="sw-service" type="button" data-service="google-ads">🔎 إعلانات Google<small>حملات البحث والعرض</small></button>' +
        '<button class="sw-service" type="button" data-service="tiktok-ads">🎬 إعلانات TikTok<small>حملات فيديو</small></button>' +
        '<button class="sw-service" type="button" data-service="snapchat-ads">👻 إعلانات Snapchat<small>حملات سناب</small></button>' +
        '<button class="sw-service" type="button" data-service="bigo-live">📹 اشتراكات Bigo Live<small>عضويات ومزايا حسب البلد</small></button>' +
        '<button class="sw-service" type="button" data-service="bigo-ads">📣 إعلانات Bigo Live<small>طلبات ترويج وحملات رسمية</small></button>' +
        '<button class="sw-service" type="button" data-service="x-ads">𝕏 إعلانات X<small>حملات ممولة</small></button>' +
        '<button class="sw-service" type="button" data-service="spotify">🎵 Spotify<small>اشتراك رسمي</small></button>' +
        '<button class="sw-service" type="button" data-service="streaming">🎬 Netflix / Shahid / OSN / TOD<small>اشتراكات حسب التوفر</small></button>' +
        '<button class="sw-service" type="button" data-service="gaming">🎮 Google Play / ألعاب / بطاقات رقمية<small>شحن وبطاقات</small></button>' +
        '<button class="sw-service" type="button" data-service="mobile">📱 رصيد وباقات الهاتف والإنترنت<small>Vodafone / Orange / e& / WE</small></button>' +
      '</div>' +
      '<div id="sw-service-details" hidden>' +
        '<h3 id="sw-selected-name"></h3><p id="sw-selected-description"></p><p id="sw-official-resource-wrap" hidden><a id="sw-official-resource" href="#" target="_blank" rel="noopener noreferrer">فتح الموقع الرسمي</a></p>' +
        '<label for="sw-customer-account">البريد الإلكتروني أو معرّف الحساب المطلوب للخدمة (لا تكتب كلمة المرور)</label><input id="sw-customer-account" type="text" autocomplete="off" maxlength="120" placeholder="البريد أو معرّف الحساب">' +
        '<label for="sw-duration">المدة أو نوع الخدمة</label><select id="sw-duration"><option value="">اختر المدة أو نوع الخدمة</option><option>شهر واحد</option><option>3 أشهر</option><option>12 شهراً</option><option>حملة إعلانية / إعداد خدمة</option><option>مبلغ/باقة مخصصة — حسب الخدمة</option></select>' +
        '<label for="sw-budget">ميزانية الإعلان بالجنيه المصري (للإعلانات فقط)</label><input id="sw-budget" type="number" min="0" max="10000000" step="1" inputmode="numeric" placeholder="اختياري — لا يتم الخصم هنا">' +
        '<label>وسيلة الدفع المفضلة (للطلب فقط — التحصيل غير مفعّل)</label><div class="sw-methods"><label class="sw-method"><input type="radio" name="sw-pay-method" value="رصيد محفظة ستريم">رصيد محفظة ستريم<small>يتطلب تفعيل دفتر الأرصدة</small></label><label class="sw-method"><input type="radio" name="sw-pay-method" value="Visa / Mastercard">Visa / Mastercard<small>تتطلب بوابة دفع وحساب تاجر معتمداً</small></label><label class="sw-method"><input type="radio" name="sw-pay-method" value="خصم من الهاتف">خصم من الهاتف<small>يتطلب اتفاق فوترة مع شركة الاتصالات</small></label></div>' +
        '<div class="sw-notice" id="sw-payment-status">لا توجد وسيلة تحصيل مفعّلة حالياً. لا تدخل بيانات بطاقة أو رمز OTP.</div>' +
        '<button class="sw-primary" type="button" id="sw-prepare-request">تجهيز ملخص الطلب</button>' +
        '<button class="sw-secondary" type="button" id="sw-copy-request">نسخ ملخص الطلب</button>' +
        '<p class="sw-foot">للاشتراكات والإعلانات، يتم التنفيذ عبر حساب العميل والقنوات الرسمية فقط. لا تطلب ستريم كلمة مرور Google أو Meta أو رموز التحقق.</p>' +
      '</div>' +
    '</section>';
  document.body.appendChild(backdrop);

  var dialog = backdrop.querySelector("#sw-service-dialog");
  var closeBtn = backdrop.querySelector(".sw-close");
  var details = backdrop.querySelector("#sw-service-details");
  var selectedName = backdrop.querySelector("#sw-selected-name");
  var selectedDescription = backdrop.querySelector("#sw-selected-description");
  var account = backdrop.querySelector("#sw-customer-account");
  var duration = backdrop.querySelector("#sw-duration");
  var preparedText = "";

  var catalog = {
    "youtube-premium": {name:"YouTube Premium", description:"طلب اشتراك YouTube Premium عبر Google أو موزع معتمد عند توفره. يحدد العميل البلد والخطة والمدة. لا تطلب ستريم كلمة مرور Google أو رمز التحقق."},
    "youtube-music": {name:"YouTube Music", description:"طلب اشتراك YouTube Music من خلال قناة Google الرسمية أو موزع معتمد. السعر والتوفر يتوقفان على بلد الحساب والخطة."},
    "youtube-ads": {name:"إعلانات YouTube", description:"إعداد أو تمويل حملة فيديو من خلال Google Ads. يحدد العميل رابط القناة أو الفيديو والهدف والميزانية. الفوترة الإعلانية تخضع لحساب Google Ads وشروطه."},
    "facebook-ads": {name:"إعلانات Facebook", description:"طلب حملات Facebook عبر Meta Ads Manager. يلزم معرّف الحساب الإعلاني والصفحة والهدف والميزانية. لا تطلب كلمة مرور أو رمز دخول."},
    "instagram-ads": {name:"إعلانات Instagram", description:"طلب ترويج منشورات أو قصص أو حملات Instagram من خلال Meta Ads Manager أو التطبيق الرسمي. يلزم الحساب والهدف والميزانية."},
    "meta-business": {name:"خدمات Meta للأعمال", description:"طلبات إعداد Business Portfolio وربط الصفحة وحساب Instagram والحساب الإعلاني وإدارة الصلاحيات أو المساعدة الفنية. لا يعني ذلك شراكة أو اعتماداً رسمياً من Meta."},
    "google-ads": {name:"إعلانات Google", description:"حملات البحث وشبكة العرض وYouTube عبر Google Ads. يحدد العميل رابط الموقع والهدف والميزانية. لا نطلب كلمة مرور الحساب."},
    "tiktok-ads": {name:"إعلانات TikTok", description:"طلب إعداد حملة TikTok Ads وفق سياسات المنصة وتوفر الخدمة في بلد الحساب."},
    "snapchat-ads": {name:"إعلانات Snapchat", description:"طلب إنشاء حملة عبر Snapchat Ads Manager وتحديد الجمهور والهدف والميزانية."},
    "bigo-live": {name:"اشتراكات وشحن Bigo Live", description:"يمكنك فتح قناة الشحن الرسمية لـ BIGO LIVE وإتمام الشحن بنفسك بعد التأكد من BIGO ID والمبلغ. لا تشارك كلمة المرور أو رمز التحقق. ظهور الرابط لا يعني أن محفظة ستريم أصبحت موزعاً معتمداً.", officialUrl:"https://mobile.bigo.tv/", officialLabel:"فتح الشحن الرسمي لـ BIGO LIVE"},
    "bigo-ads": {name:"إعلانات Bigo Live", description:"لإنشاء حملات أو طلب شراء إعلاني، انتقل إلى بوابة BIGO Ads الرسمية أو أرسل استفساراً إلى فريق المبيعات. أي تنفيذ أو تحصيل من خلال ستريم يتطلب اتفاقاً واعتماداً منفصلاً.", officialUrl:"https://bigoads.com/solutions/user-acquisition", officialLabel:"فتح بوابة BIGO Ads الرسمية", contactUrl:"https://bigoads.com/about/contact-us"},
    "x-ads": {name:"إعلانات X", description:"طلب حملة إعلانية عبر منصة X Ads وفق أهلية الحساب وتوفر الخدمة."},
    spotify: {name:"Spotify", description:"الاشتراك عبر Spotify أو موزع معتمد عند توفر اتفاق بيع رسمي. التفعيل على حساب العميل دون مشاركة كلمة المرور."},
    streaming: {name:"Netflix / Shahid / OSN / TOD", description:"الاشتراك من خلال الموقع الرسمي أو موزع معتمد حسب البلد وتوفر الباقة."},
    gaming: {name:"البطاقات الرقمية وشحن الألعاب", description:"تحدد الخدمة والبلد وفئة البطاقة. لا تصدر أكواد أو أرصدة إلا بعد تأكيد المورد والدفع."},
    mobile: {name:"شحن رصيد وباقات الهاتف", description:"أدخل رقم الهاتف ونوع الشبكة والباقة. التنفيذ يتطلب ربط موزع شحن أو واجهة معتمدة."}
  };

  function openDialog(serviceKey) {
    backdrop.classList.add("sw-open");
    document.body.style.overflow = "hidden";
    details.hidden = !serviceKey;
    backdrop.querySelectorAll(".sw-service").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.service === serviceKey));
    });
    if (serviceKey && catalog[serviceKey]) {
      selectedName.textContent = catalog[serviceKey].name;
      selectedDescription.textContent = catalog[serviceKey].description;
      var officialWrap = backdrop.querySelector("#sw-official-resource-wrap");
      var officialLink = backdrop.querySelector("#sw-official-resource");
      if (catalog[serviceKey].officialUrl) {
        officialLink.href = catalog[serviceKey].officialUrl;
        officialLink.textContent = catalog[serviceKey].officialLabel || "فتح الموقع الرسمي";
        officialWrap.hidden = false;
      } else {
        officialLink.removeAttribute("href");
        officialWrap.hidden = true;
      }
      preparedText = "";
    }
    closeBtn.focus();
  }
  function closeDialog() {
    backdrop.classList.remove("sw-open");
    document.body.style.overflow = "";
  }
  closeBtn.addEventListener("click", closeDialog);
  backdrop.addEventListener("click", function (event) { if (event.target === backdrop) closeDialog(); });
  document.addEventListener("keydown", function (event) { if (event.key === "Escape" && backdrop.classList.contains("sw-open")) closeDialog(); });

  backdrop.querySelectorAll(".sw-service").forEach(function (button) {
    button.addEventListener("click", function () { openDialog(button.dataset.service); });
  });

  var launch = document.createElement("button");
  launch.type = "button";
  launch.id = "sw-services-launch";
  launch.textContent = "🛍️ عرض خدمات محفظة ستريم";
  launch.addEventListener("click", function () { openDialog(""); });
  var paySection = document.querySelector("#pay");
  if (paySection) {
    var heading = paySection.querySelector("h3");
    if (heading) heading.insertAdjacentElement("afterend", launch);
    else paySection.insertBefore(launch, paySection.firstChild);
  } else {
    var servicesHeading = document.querySelector("main h1, header h1");
    if (servicesHeading) servicesHeading.insertAdjacentElement("afterend", launch);
    else document.body.insertBefore(launch, document.body.firstChild);
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("a.btn[href='#']");
    if (!button) return;
    var card = button.closest(".card");
    if (!card) return;
    event.preventDefault();
    var label = (card.textContent || "").toLowerCase();
    var key = label.includes("youtube premium") ? "youtube-premium" :
      label.includes("youtube music") ? "youtube-music" :
      (label.includes("youtube") && label.includes("ads")) ? "youtube-ads" :
      label.includes("facebook") ? "facebook-ads" :
      label.includes("instagram") ? "instagram-ads" :
      label.includes("meta") ? "meta-business" :
      (label.includes("google") && label.includes("ads")) ? "google-ads" :
      label.includes("tiktok") ? "tiktok-ads" :
      label.includes("snapchat") ? "snapchat-ads" :
      (label.includes("bigo") && (label.includes("ads") || label.includes("إعلانات"))) ? "bigo-ads" :
      label.includes("bigo") || label.includes("بيجو") ? "bigo-live" :
      (label.includes(" x ") || label.includes("إعلانات x")) ? "x-ads" :
      label.includes("spotify") ? "spotify" :
      (label.includes("bein") || label.includes("osn") || label.includes("shahid") || label.includes("tod") || label.includes("netflix")) ? "streaming" :
      (label.includes("google play") || label.includes("pubg") || label.includes("steam") || label.includes("xbox")) ? "gaming" : "mobile";
    openDialog(key);
  });

  backdrop.querySelector("#sw-prepare-request").addEventListener("click", function () {
    var active = backdrop.querySelector(".sw-service[aria-pressed='true']");
    if (!active) {
      alert("اختر الخدمة أولاً.");
      return;
    }
    if (!duration.value) {
      alert("اختر المدة أو نوع الباقة أولاً.");
      duration.focus();
      return;
    }
    var key = active.dataset.service;
    var accountValue = account.value.trim();
    var budgetValue = backdrop.querySelector("#sw-budget").value.trim();
    var selectedMethod = backdrop.querySelector('input[name="sw-pay-method"]:checked');
    preparedText = "طلب خدمة — محفظة ستريم\\nالخدمة: " + catalog[key].name +
      "\\nالحساب/المعرّف أو رابط الصفحة: " + (accountValue || "لم يحدد") +
      "\\nالمدة/نوع الخدمة: " + duration.value +
      "\\nالميزانية الإعلانية: " + (budgetValue || "لم تحدد") +
      "\\nوسيلة الدفع المفضلة: " + (selectedMethod ? selectedMethod.value : "لم تحدد") +
      "\\nحالة الدفع: غير متاح حالياً — لم يتم الخصم أو تنفيذ الخدمة.";
    alert("تم تجهيز ملخص الطلب على هذه الصفحة فقط. لم يتم إرسال الطلب أو خصم أي مبلغ. يمكنك نسخ الملخص.");
  });
  backdrop.querySelector("#sw-copy-request").addEventListener("click", async function () {
    if (!preparedText) {
      alert("اضغط «تجهيز ملخص الطلب» أولاً.");
      return;
    }
    try {
      await navigator.clipboard.writeText(preparedText);
      alert("تم نسخ ملخص الطلب.");
    } catch (error) {
      alert("تعذر النسخ تلقائياً على هذا المتصفح.\n\n" + preparedText);
    }
  });

  var paySectionForSearch = document.querySelector("#pay");
  if (paySectionForSearch) {
    var searchWrap = document.createElement("div");
    searchWrap.id = "sw-service-search";
    searchWrap.style.cssText = "width:min(1280px,94%);margin:10px auto";
    searchWrap.innerHTML = '<input type="search" id="sw-service-search-input" placeholder="ابحث عن خدمة..." aria-label="ابحث عن خدمة" style="width:100%;padding:12px;border:1px solid #24365f;border-radius:12px;background:#0f1a33;color:#fff;font:14px Cairo,Arial,sans-serif">';
    paySectionForSearch.insertBefore(searchWrap, paySectionForSearch.querySelector(".grid"));
    var searchInput = searchWrap.querySelector("input");
    searchInput.addEventListener("input", function () {
      var term = searchInput.value.trim().toLocaleLowerCase();
      document.querySelectorAll("#pay .card, #channels .card").forEach(function (card) {
        card.hidden = term !== "" && !card.textContent.toLocaleLowerCase().includes(term);
      });
    });
  }
})();
</script>`;

  const updatedHtml = html.replace("</body>", script + "</body>");
  if (updatedHtml === html) return new Response(html, response);
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.delete("content-encoding");
  headers.delete("etag");
  return new Response(updatedHtml, { status: response.status, statusText: response.statusText, headers });
}
