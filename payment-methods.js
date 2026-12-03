(function () {
  "use strict";
  const section = document.createElement("section");
  section.className = "section";
  section.id = "payment-methods";
  section.innerHTML = `
    <h3>💳 وسائل الدفع المتاحة للتجهيز</h3>
    <p style="color:#9fb0d0;font-size:12px;margin:6px 0 12px">اختر وسيلة الدفع بعد اعتمادها وربطها رسمياً. ظهور الوسيلة لا يعني أنها مفعّلة حالياً.</p>
    <div id="sw-payment-method-grid" class="grid" aria-live="polite"></div>
    <p id="sw-payment-notice" class="card" role="status" style="margin-top:12px;color:#f5d99c;font-size:12px;line-height:1.9">جارٍ التحقق من إعدادات الدفع…</p>
  `;
  const paySection = document.getElementById("pay");
  if (paySection) paySection.insertAdjacentElement("afterend", section);
  else document.body.appendChild(section);

  const labels = {
    card: "💳 البطاقات البنكية",
    wallet: "📱 المحافظ الإلكترونية",
    kiosk: "🏪 كود دفع / منفذ دفع",
    fawry: "🟠 فوري",
    xpay: "🔵 XPay",
    paytabs: "🌐 PayTabs",
    instapay: "🏦 InstaPay / تحويل بنكي"
  };

  fetch("/api/payment/methods", { headers: { Accept: "application/json" }, cache: "no-store" })
    .then(r => { if (!r.ok) throw new Error("status"); return r.json(); })
    .then(data => {
      const grid = section.querySelector("#sw-payment-method-grid");
      grid.innerHTML = "";
      (data.methods || []).forEach(method => {
        const card = document.createElement("article");
        card.className = "card";
        const title = document.createElement("b");
        title.textContent = labels[method.id] || method.label;
        const desc = document.createElement("p");
        desc.textContent = method.label + " — " + method.provider;
        const status = document.createElement("p");
        status.style.marginTop = "8px";
        status.style.color = method.configured && method.live ? "#6ee7b7" : "#f5d99c";
        status.textContent = method.configured && method.live ? "مفعّلة بعد اعتماد المزود" : "قيد الإعداد — غير متاحة للدفع";
        card.append(title, desc, status);
        grid.appendChild(card);
      });
      section.querySelector("#sw-payment-notice").textContent = data.notice || "الدفع غير مفعّل حالياً.";
    })
    .catch(() => {
      section.querySelector("#sw-payment-notice").textContent = "تعذر قراءة حالة وسائل الدفع. تظل جميع وسائل الدفع معطلة حفاظاً على أمان الرصيد.";
    });
})();