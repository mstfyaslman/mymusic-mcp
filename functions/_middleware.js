export async function onRequest(context) {
  const response = await context.next();
  const url = new URL(context.request.url);
  const contentType = response.headers.get("content-type") || "";

  // Keep every existing route and API response unchanged; only enhance the home page.
  if (url.pathname !== "/" || !contentType.includes("text/html")) {
    return response;
  }

  const html = await response.text();
  const script = `
<script>
(function () {
  "use strict";
  if (window.__myMusicWalletActionsReady) return;
  window.__myMusicWalletActionsReady = true;

  var style = document.createElement("style");
  style.textContent = [
    "#mm-wallet-service-backdrop{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.78);display:none;align-items:center;justify-content:center;padding:18px}",
    "#mm-wallet-service-backdrop.mm-open{display:flex}",
    "#mm-wallet-service-dialog{width:min(460px,100%);background:#0f1a33;color:#e8eefc;border:1px solid #34507d;border-radius:18px;padding:22px;box-shadow:0 20px 70px #000;text-align:right;font-family:Cairo, sans-serif}",
    "#mm-wallet-service-dialog h2{font-size:20px;margin:0 0 10px}",
    "#mm-wallet-service-dialog p{font-size:14px;line-height:1.9;color:#c4d0e8;margin:8px 0}",
    "#mm-wallet-service-dialog .mm-wallet-note{padding:10px;border:1px solid #7b5b22;border-radius:10px;background:#33270f;color:#ffe3a1}",
    "#mm-wallet-service-dialog button{border:0;border-radius:999px;padding:9px 18px;background:#1877F2;color:#fff;font:inherit;font-weight:700;cursor:pointer;margin-top:12px}"
  ].join("");
  document.head.appendChild(style);

  var backdrop = document.createElement("div");
  backdrop.id = "mm-wallet-service-backdrop";
  backdrop.setAttribute("role", "presentation");
  backdrop.innerHTML =
    '<section id="mm-wallet-service-dialog" role="dialog" aria-modal="true" aria-labelledby="mm-wallet-service-title" dir="rtl">' +
      '<h2 id="mm-wallet-service-title"></h2>' +
      '<p>تم فتح نافذة الخدمة بنجاح.</p>' +
      '<p class="mm-wallet-note">الدفع الإلكتروني غير مفعّل لهذه الخدمة حتى الآن. لم يتم ربط حساب تاجر وبوابة دفع معتمدة، لذلك لن نطلب منك بيانات بطاقة أو كلمة مرور، ولن يتم خصم أي مبلغ.</p>' +
      '<p>يمكن تفعيل الدفع بعد إتمام التعاقد وإعداد حساب التاجر ومفاتيح بوابة الدفع الرسمية.</p>' +
      '<button type="button" id="mm-wallet-service-close">إغلاق</button>' +
    '</section>';
  document.body.appendChild(backdrop);

  var title = backdrop.querySelector("#mm-wallet-service-title");
  var closeButton = backdrop.querySelector("#mm-wallet-service-close");

  function closeDialog() {
    backdrop.classList.remove("mm-open");
  }

  closeButton.addEventListener("click", closeDialog);
  backdrop.addEventListener("click", function (event) {
    if (event.target === backdrop) closeDialog();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeDialog();
  });

  document.addEventListener("click", function (event) {
    var button = event.target.closest("a.btn[href='#']");
    if (!button) return;
    event.preventDefault();
    var card = button.closest(".card");
    var service = card && card.querySelector("b");
    title.textContent = (service ? service.textContent.trim() + " — " : "") + button.textContent.trim();
    backdrop.classList.add("mm-open");
    closeButton.focus();
  });
})();
</script>`;

  const updatedHtml = html.replace(/<\\/body\\s*>/i, script + "</body>");
  if (updatedHtml === html) {
    return new Response(html, response);
  }

  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.delete("content-encoding");
  headers.delete("etag");

  return new Response(updatedHtml, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
