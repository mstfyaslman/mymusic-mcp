const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

const clean = (value, max = 120) => String(value || "").trim().slice(0, max);

export async function onRequestPost({ request, env }) {
  // Fail closed until a verified transaction webhook and wallet ledger are deployed.
  if (env.PAYMENTS_LIVE_ENABLED !== "true" || env.PAYMENT_WEBHOOK_VERIFIED !== "true" || env.WALLET_LEDGER_ENABLED !== "true") {
    return json({
      error: "الدفع الفعلي غير مفعّل. يلزم اعتماد حساب التاجر، إعداد إشعار دفع موثّق، وربط دفتر رصيد آمن قبل استقبال الأموال."
    }, 503);
  }

  if (!env.PAYMOB_SECRET_KEY || !env.PAYMOB_PUBLIC_KEY) {
    return json({ error: "إعدادات Paymob السرية غير مكتملة في Cloudflare Pages Settings → Environment variables." }, 503);
  }

  let body;
  try { body = await request.json(); } catch { return json({ error: "بيانات الطلب غير صالحة." }, 400); }

  const amount = Number(body.amount);
  const method = clean(body.method, 20);
  const integrationMap = {
    card: env.PAYMOB_CARD_INTEGRATION_ID,
    wallet: env.PAYMOB_WALLET_INTEGRATION_ID,
    kiosk: env.PAYMOB_KIOSK_INTEGRATION_ID
  };
  const integrationId = integrationMap[method];
  if (!Number.isSafeInteger(amount) || amount < 100 || amount > 10000000) {
    return json({ error: "المبلغ يجب أن يكون بين 1 و100000 جنيه مصري، ويرسل بالقروش." }, 400);
  }
  if (!integrationId || !/^\d+$/.test(String(integrationId))) {
    return json({ error: "وسيلة الدفع المختارة غير مفعّلة في حساب التاجر." }, 400);
  }

  const billing = body.billing || {};
  const firstName = clean(billing.first_name, 60);
  const lastName = clean(billing.last_name, 60);
  const email = clean(billing.email, 120);
  const phone = clean(billing.phone_number, 24);
  if (!firstName || !lastName || !/^\S+@\S+\.\S+$/.test(email) || !/^\+?[0-9]{8,18}$/.test(phone)) {
    return json({ error: "أدخل الاسم الأول واسم العائلة والبريد الإلكتروني ورقم هاتف صحيحاً." }, 400);
  }

  const origin = new URL(request.url).origin;
  const payload = {
    amount,
    currency: "EGP",
    payment_methods: [Number(integrationId)],
    items: [{ name: "Stream Wallet top-up", amount, description: "Stream Wallet balance top-up", quantity: 1 }],
    billing_data: {
      apartment: "NA", first_name: firstName, last_name: lastName, street: "NA",
      building: "NA", phone_number: phone, city: "Minya", country: "EG",
      email, floor: "NA", state: "Minya"
    },
    special_reference: "SW-" + crypto.randomUUID(),
    expiration: 1800,
    redirection_url: origin + "/?payment=return"
  };
  if (env.PAYMOB_NOTIFICATION_URL) payload.notification_url = env.PAYMOB_NOTIFICATION_URL;

  let response;
  try {
    response = await fetch("https://accept.paymob.com/v1/intention/", {
      method: "POST",
      headers: {
        "Authorization": "Token " + env.PAYMOB_SECRET_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
  } catch {
    return json({ error: "تعذر الاتصال بمزود الدفع. حاول لاحقاً." }, 502);
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.client_secret) {
    return json({ error: "لم يتم إنشاء طلب الدفع. راجع إعدادات التكامل لدى مزود الخدمة." }, 502);
  }

  const checkout = new URL("https://accept.paymob.com/unifiedcheckout/");
  checkout.searchParams.set("publicKey", env.PAYMOB_PUBLIC_KEY);
  checkout.searchParams.set("clientSecret", result.client_secret);
  return json({
    checkoutUrl: checkout.toString(),
    reference: result.special_reference || null,
    message: "تم إنشاء جلسة الدفع. لن يُضاف الرصيد إلا بعد التحقق من إشعار دفع موثّق."
  });
}
