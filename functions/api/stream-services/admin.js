function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function authorized(request, env) {
  const expected = env.STREAM_ADMIN_TOKEN;
  const supplied = request.headers.get("Authorization") || "";
  return Boolean(expected && supplied === `Bearer ${expected}`);
}

export async function onRequest({ request, env }) {
  if (!env.STREAM_DB) return json({ error: "قاعدة البيانات STREAM_DB غير مربوطة." }, 503);
  if (!authorized(request, env)) return json({ error: "غير مصرح. تحقق من رمز إدارة المحفظة." }, 401);

  if (request.method === "GET") {
    const { results = [] } = await env.STREAM_DB.prepare(
      "SELECT id, name, category, description, visible, provider_status, sort_order, created_at, updated_at FROM stream_services ORDER BY sort_order ASC, name ASC"
    ).all();
    return json({ services: results });
  }

  if (request.method === "POST") {
    let body;
    try { body = await request.json(); } catch { return json({ error: "بيانات الطلب غير صالحة." }, 400); }

    const name = String(body.name || "").trim().slice(0, 80);
    const category = String(body.category || "").trim().slice(0, 40);
    const description = String(body.description || "").trim().slice(0, 240);
    const id = String(body.id || crypto.randomUUID()).trim().slice(0, 80);
    const visible = body.visible === false || body.visible === 0 ? 0 : 1;
    const sortOrder = Number.isInteger(body.sort_order) ? Math.max(0, Math.min(body.sort_order, 9999)) : 100;

    if (!name || !category || !/^[a-zA-Z0-9_-]+$/.test(id)) {
      return json({ error: "أدخل اسم الخدمة وتصنيفاً صحيحاً." }, 400);
    }

    // provider_status is intentionally not writable from this dashboard.
    // Real payment availability must be activated only after a provider integration is verified.
    await env.STREAM_DB.prepare(
      "INSERT INTO stream_services (id, name, category, description, visible, provider_status, sort_order, updated_at) VALUES (?, ?, ?, ?, ?, 'not_configured', ?, datetime('now')) ON CONFLICT(id) DO UPDATE SET name=excluded.name, category=excluded.category, description=excluded.description, visible=excluded.visible, sort_order=excluded.sort_order, updated_at=datetime('now')"
    ).bind(id, name, category, description, visible, sortOrder).run();

    return json({ ok: true, message: "تم حفظ إعدادات عرض الخدمة. حالة الدفع لا تتغير من لوحة الإدارة.", id });
  }

  if (request.method === "DELETE") {
    let body;
    try { body = await request.json(); } catch { return json({ error: "بيانات الطلب غير صالحة." }, 400); }
    const id = String(body.id || "").trim();
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) return json({ error: "معرّف الخدمة غير صالح." }, 400);
    await env.STREAM_DB.prepare("DELETE FROM stream_services WHERE id = ?").bind(id).run();
    return json({ ok: true, message: "تم حذف الخدمة من كتالوج العرض." });
  }

  return json({ error: "الطريقة غير مدعومة." }, 405);
}
