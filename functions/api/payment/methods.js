const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

export async function onRequestGet({ env }) {
  const paymobConfigured = Boolean(env.PAYMOB_SECRET_KEY && env.PAYMOB_PUBLIC_KEY);
  const methods = [
    { id: "card", label: "Visa / Mastercard / Meeza", provider: "Paymob", configured: paymobConfigured && Boolean(env.PAYMOB_CARD_INTEGRATION_ID), live: false },
    { id: "wallet", label: "المحافظ الإلكترونية (Vodafone Cash وغيرها حسب التفعيل)", provider: "Paymob", configured: paymobConfigured && Boolean(env.PAYMOB_WALLET_INTEGRATION_ID), live: false },
    { id: "kiosk", label: "الدفع النقدي عبر كود/منفذ دفع", provider: "Paymob", configured: paymobConfigured && Boolean(env.PAYMOB_KIOSK_INTEGRATION_ID), live: false },
    { id: "fawry", label: "فوري", provider: "Fawry", configured: false, live: false },
    { id: "xpay", label: "XPay", provider: "XPay", configured: false, live: false },
    { id: "paytabs", label: "PayTabs", provider: "PayTabs", configured: false, live: false },
    { id: "instapay", label: "InstaPay / تحويل بنكي", provider: "تحويل يدوي", configured: false, live: false }
  ];
  return json({
    wallet: "Stream Wallet",
    currency: "EGP",
    checkoutEnabled: false,
    balanceCreditEnabled: false,
    methods,
    notice: "وسائل الدفع تظهر للتجهيز فقط. لا تُقبل المدفوعات ولا يُضاف رصيد حتى اكتمال اعتماد التاجر، تكامل الدفع، التحقق من الإشعارات، وربط دفتر الرصيد."
  });
}
