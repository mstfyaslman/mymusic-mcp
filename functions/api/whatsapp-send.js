/**
 * MyMusic WhatsApp Cloud API sender.
 *
 * Cloudflare Pages Function: POST /api/whatsapp-send
 * Secrets (Cloudflare Pages > Settings > Variables and Secrets):
 *   WHATSAPP_ACCESS_TOKEN       (Secret)
 *   WHATSAPP_PHONE_NUMBER_ID    (Variable)
 *   WHATSAPP_API_VERSION        (Variable, e.g. v26.0; use a version enabled for your Meta app)
 *   MYMUSIC_INTERNAL_API_KEY    (Secret; long random value, never put in browser code)
 *   WHATSAPP_TEMPLATE_NAME      (Variable; approved template, e.g. hello_world)
 *   WHATSAPP_TEMPLATE_LANGUAGE  (Variable; e.g. en_US)
 *
 * This endpoint is intentionally server-to-server only. Do not call it from
 * browser JavaScript because that would expose the internal key.
 */
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

export async function onRequestPost({ request, env }) {
  const required = [
    "WHATSAPP_ACCESS_TOKEN",
    "WHATSAPP_PHONE_NUMBER_ID",
    "WHATSAPP_API_VERSION",
    "MYMUSIC_INTERNAL_API_KEY",
    "WHATSAPP_TEMPLATE_NAME",
    "WHATSAPP_TEMPLATE_LANGUAGE"
  ];

  const missing = required.filter((key) => !env[key]);
  if (missing.length) {
    return json({
      ok: false,
      error: "WhatsApp integration is not configured.",
      missing
    }, 503);
  }

  const suppliedKey = request.headers.get("x-mymusic-internal-key") || "";
  if (suppliedKey.length !== env.MYMUSIC_INTERNAL_API_KEY.length ||
      suppliedKey !== env.MYMUSIC_INTERNAL_API_KEY) {
    return json({ ok: false, error: "Unauthorized." }, 401);
  }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 4096) return json({ ok: false, error: "Request too large." }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "Invalid JSON body." }, 400);
  }

  const to = String(body?.to || "").replace(/[\s()+-]/g, "");
  if (!/^\d{8,15}$/.test(to)) {
    return json({ ok: false, error: "Recipient must be an international phone number with country code, digits only." }, 400);
  }

  const version = String(env.WHATSAPP_API_VERSION);
  const phoneNumberId = String(env.WHATSAPP_PHONE_NUMBER_ID);
  if (!/^v\d+\.\d+$/.test(version) || !/^\d+$/.test(phoneNumberId)) {
    return json({ ok: false, error: "Invalid WhatsApp API version or phone number ID configuration." }, 503);
  }

  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: String(env.WHATSAPP_TEMPLATE_NAME),
      language: { code: String(env.WHATSAPP_TEMPLATE_LANGUAGE) }
    }
  };

  let upstream;
  try {
    upstream = await fetch(
      `https://graph.facebook.com/${version}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );
  } catch {
    return json({ ok: false, error: "Could not reach WhatsApp Cloud API." }, 502);
  }

  const result = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    return json({
      ok: false,
      error: "WhatsApp rejected the message request.",
      meta_error: {
        code: result?.error?.code || null,
        subcode: result?.error?.error_subcode || null,
        message: result?.error?.message || "Unknown Meta API error"
      }
    }, upstream.status >= 500 ? 502 : 400);
  }

  return json({
    ok: true,
    message_id: result?.messages?.[0]?.id || null,
    recipient: result?.contacts?.[0]?.input || to,
    status: "accepted_by_meta"
  });
}

export async function onRequestGet() {
  return json({ ok: false, error: "Use POST." }, 405);
}
