(() => {
  const init = async () => {
    const nav = document.querySelector(".topbar .nav-links");
    if (!nav || document.getElementById("mmOAuthControls")) return;
    const style = document.createElement("style");
    style.textContent = `
      #mmOAuthControls{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
      #mmOAuthControls a,#mmOAuthControls button{font:600 .82rem Cairo, sans-serif;color:#fff;background:#10213d;border:1px solid #65172b;border-radius:9px;padding:6px 10px;text-decoration:none;cursor:pointer}
      #mmOAuthControls a:hover,#mmOAuthControls button:hover{background:#65172b;border-color:#fff}
      #mmOAuthControls .mm-auth-user{font-size:.78rem;color:#fff;max-width:125px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      #mmOAuthMessage{position:fixed;z-index:10001;top:76px;left:12px;max-width:min(360px,90vw);padding:9px 12px;background:#0b1830;color:#fff;border:1px solid #65172b;border-radius:9px;font: .82rem Cairo,sans-serif;display:none}
      @media(max-width:760px){#mmOAuthControls{flex-wrap:nowrap}#mmOAuthControls a,#mmOAuthControls button{white-space:nowrap;padding:5px 8px;font-size:.75rem}}
    `;
    document.head.appendChild(style);
    const controls = document.createElement("div");
    controls.id = "mmOAuthControls";
    controls.setAttribute("aria-label", "تسجيل الدخول");
    controls.innerHTML = '<a href="/api/auth?provider=github&action=start" title="تسجيل الدخول باستخدام GitHub">GitHub</a><a href="/api/auth?provider=gitlab&action=start" title="تسجيل الدخول باستخدام GitLab">GitLab</a>';
    nav.appendChild(controls);
    const message = document.createElement("div");
    message.id = "mmOAuthMessage";
    message.setAttribute("role", "status");
    document.body.appendChild(message);
    const show = (text) => { message.textContent = text; message.style.display = "block"; setTimeout(() => { message.style.display = "none"; }, 6500); };
    const params = new URLSearchParams(location.search);
    if (params.get("auth") === "success") show("تم تسجيل الدخول بنجاح إلى MyMusic AI.");
    if (params.has("auth_error")) show("تعذر تسجيل الدخول. حاول مرة أخرى أو راجع إعدادات OAuth.");
    if (params.has("auth") || params.has("auth_error")) {
      params.delete("auth"); params.delete("auth_error");
      history.replaceState({}, "", location.pathname + (params.toString() ? "?" + params : "") + location.hash);
    }
    try {
      const response = await fetch("/api/auth?action=me", { credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (!data.authenticated || !data.user) return;
      controls.innerHTML = '';
      const label = document.createElement("span");
      label.className = "mm-auth-user";
      label.textContent = data.user.name || data.user.username || "حسابي";
      label.title = (data.user.provider || "") + " · " + (data.user.username || "");
      controls.appendChild(label);
      const logout = document.createElement("button");
      logout.type = "button";
      logout.textContent = "خروج";
      logout.addEventListener("click", async () => {
        await fetch("/api/auth?action=logout", { method: "POST", credentials: "same-origin" });
        location.reload();
      });
      controls.appendChild(logout);
    } catch (_) { /* Login links remain available if the session endpoint is temporarily unavailable. */ }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
