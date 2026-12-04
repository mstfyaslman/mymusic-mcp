export async function onRequestGet({ env }) {
  if (!env.STREAM_DB) {
    return Response.json({ error: "الخدمات غير مهيأة بعد: يلزم إعداد قاعدة بيانات STREAM_DB." }, { status: 503 });
  }
  try {
    const { results = [] } = await env.STREAM_DB.prepare(
      "SELECT id, name, category, description, provider_status FROM stream_services WHERE visible = 1 ORDER BY sort_order ASC, name ASC"
    ).all();
    return Response.json({
      services: results.map((item) => ({
        ...item,
        available: item.provider_status === "active",
        status_label: item.provider_status === "active" ? "متاح" : item.provider_status === "display_only" ? "عرض وإعلانات فقط" : "التكامل غير مفعّل"
      }))
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "تعذر تحميل الخدمات حالياً." }, { status: 500 });
  }
}
