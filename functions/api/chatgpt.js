const corsHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};

export async function onRequestPost({ request, env }) {
  if (!env.OPENAI_API_KEY) {
    return new Response(JSON.stringify({
      error: "مساعد ChatGPT غير مفعّل بعد. يلزم إضافة OPENAI_API_KEY إلى Cloudflare Pages Secrets."
    }), { status: 503, headers: corsHeaders });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "صيغة الطلب غير صحيحة." }), {
      status: 400, headers: corsHeaders
    });
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt || prompt.length > 12000) {
    return new Response(JSON.stringify({ error: "اكتب طلباً صالحاً لا يتجاوز 12000 حرف." }), {
      status: 400, headers: corsHeaders
    });
  }

  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + env.OPENAI_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL || "gpt-5.5",
        instructions: "أنت مساعد MyMusic AI لصيانة الأجهزة. كن دقيقاً، لا تدّع تنفيذ عمليات على أجهزة غير متصلة، ولا توصي ببرامج ثابتة غير موثوقة أو تجاوز حماية واشتراكات.",
        input: prompt,
        max_output_tokens: Math.min(Math.max(Number(body.maxOutputTokens) || 1800, 200), 3000)
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return new Response(JSON.stringify({
        error: data.error && data.error.message ? data.error.message : "تعذر الاتصال بخدمة OpenAI."
      }), { status: upstream.status >= 500 ? 502 : upstream.status, headers: corsHeaders });
    }

    let text = typeof data.output_text === "string" ? data.output_text : "";
    if (!text && Array.isArray(data.output)) {
      text = data.output.flatMap(item => Array.isArray(item.content) ? item.content : [])
        .filter(item => item.type === "output_text" && typeof item.text === "string")
        .map(item => item.text).join("\n");
    }
    if (!text) {
      return new Response(JSON.stringify({ error: "لم يرجع ChatGPT نصاً قابلاً للعرض." }), {
        status: 502, headers: corsHeaders
      });
    }
    return new Response(JSON.stringify({ text }), { status: 200, headers: corsHeaders });
  } catch {
    return new Response(JSON.stringify({ error: "حدث خطأ أثناء الاتصال بخدمة ChatGPT." }), {
      status: 502, headers: corsHeaders
    });
  }
}
