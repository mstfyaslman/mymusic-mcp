const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (body, status = 400) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
const MAX_BYTES = 90 * 1024 * 1024;
const ALLOWED_TYPES = /^(video\/(mp4|webm|quicktime)|audio\/(mpeg|mp3|wav|x-wav|ogg|mp4|webm|aac|x-m4a))$/i;

function safeUrl(value) {
  let u;
  try { u = new URL(value); } catch { return null; }
  if (!["https:", "http:"].includes(u.protocol) || u.username || u.password) return null;
  const h = u.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") ||
      h === "metadata.google.internal" || h === "metadata.google" ||
      /^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) ||
      /^169\.254\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) ||
      h === "::1" || h.startsWith("fc") || h.startsWith("fd") || h.startsWith("fe80:")) return null;
  return u;
}

export async function onRequest({ request }) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...JSON_HEADERS, "Allow": "GET, OPTIONS" } });
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const incoming = new URL(request.url);
  const target = safeUrl(incoming.searchParams.get("url") || "");
  if (!target) return json({ error: "الرابط غير صالح أو يشير إلى عنوان محلي غير مسموح." }, 400);

  try {
    let upstreamUrl = target;
    let upstream;
    for (let redirects = 0; redirects <= 4; redirects++) {
      upstream = await fetch(upstreamUrl.href, {
        method: "GET",
        redirect: "manual",
        headers: { "User-Agent": "MyMusic-Media-Importer/1.0", "Accept": "audio/*,video/*" }
      });
      if ([301, 302, 303, 307, 308].includes(upstream.status)) {
        const location = upstream.headers.get("location");
        if (!location || redirects === 4) return json({ error: "تعذر اتباع تحويلات رابط الملف." }, 502);
        const next = safeUrl(new URL(location, upstreamUrl).href);
        if (!next) return json({ error: "وجهة التحويل غير مسموح بها." }, 403);
        upstreamUrl = next;
        continue;
      }
      break;
    }
    if (!upstream || !upstream.ok) return json({ error: "رفض مصدر الملف الطلب (HTTP " + (upstream?.status || 502) + ")." }, 502);

    const type = (upstream.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!ALLOWED_TYPES.test(type)) return json({ error: "الرابط لا يعرض ملف صوت أو فيديو مباشراً بصيغة مدعومة." }, 415);
    const declared = Number(upstream.headers.get("content-length") || 0);
    if (declared > MAX_BYTES) return json({ error: "حجم الملف يتجاوز الحد الحالي 90 ميجابايت." }, 413);
    if (!upstream.body) return json({ error: "مصدر الملف لم يُرجع محتوى قابلاً للقراءة." }, 502);

    const reader = upstream.body.getReader();
    let total = 0;
    const body = new ReadableStream({
      async pull(controller) {
        try {
          const part = await reader.read();
          if (part.done) { controller.close(); return; }
          total += part.value.byteLength;
          if (total > MAX_BYTES) {
            await reader.cancel();
            controller.error(new Error("حجم الملف يتجاوز الحد الحالي 90 ميجابايت."));
            return;
          }
          controller.enqueue(part.value);
        } catch (error) { controller.error(error); }
      },
      cancel(reason) { return reader.cancel(reason); }
    });
    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": type,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "attachment; filename=\"mymusic-import\""
      }
    });
  } catch (error) {
    return json({ error: "تعذر جلب الملف من المصدر. قد يتطلب تسجيل دخول أو يمنع التنزيل المباشر." }, 502);
  }
}
