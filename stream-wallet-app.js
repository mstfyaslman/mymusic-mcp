(() => {
  "use strict";
  if (window.__streamWalletPwaReady) return;
  window.__streamWalletPwaReady = true;
  const style=document.createElement("style");
  style.textContent=".sw-app-tools{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:10px auto;max-width:1280px;width:94%}.sw-app-tools button{border:1px solid #28518b;border-radius:11px;padding:9px 13px;background:#10284b;color:#fff;font:700 12px Cairo,Arial,sans-serif;cursor:pointer}.sw-app-tools button.sw-install{background:linear-gradient(120deg,#176de0,#1246a1);border-color:#438fff}.sw-app-tools .sw-app-status{font:12px Cairo,Arial,sans-serif;color:#9eb6dc}.sw-app-toast{position:fixed;z-index:100500;inset:auto 12px 18px 12px;max-width:520px;margin:auto;padding:14px 16px;border:1px solid #2e5c9b;border-radius:14px;background:#0b1931;color:#fff;box-shadow:0 12px 45px #000a;font:13px/1.8 Cairo,Arial,sans-serif}.sw-app-toast button{margin-inline-start:8px;padding:6px 12px;border:0;border-radius:9px;background:#1877f2;color:#fff;font-weight:700}@media(max-width:600px){.sw-app-tools{gap:6px}.sw-app-tools button{flex:1}}";
  document.head.appendChild(style);
  const tools=document.createElement("div");
  tools.className="sw-app-tools";
  tools.innerHTML='<button class="sw-install" type="button">＋ تثبيت محفظة ستريم</button><button class="sw-update" type="button" hidden>تحديث التطبيق</button><span class="sw-app-status" role="status">نسخة الويب جاهزة للتثبيت</span>';
  const topbar=document.querySelector(".topbar"),hero=document.querySelector(".hero"),main=document.querySelector("main");
  if(topbar)topbar.insertAdjacentElement("afterend",tools);else if(hero)hero.insertAdjacentElement("beforebegin",tools);else if(main)main.insertBefore(tools,main.firstChild);else document.body.insertBefore(tools,document.body.firstChild);
  const installButton=tools.querySelector(".sw-install"),updateButton=tools.querySelector(".sw-update"),status=tools.querySelector(".sw-app-status");
  let installPrompt=null,registration=null;
  function toast(message){const old=document.querySelector(".sw-app-toast");if(old)old.remove();const box=document.createElement("div");box.className="sw-app-toast";const text=document.createElement("span");text.textContent=message;box.appendChild(text);const close=document.createElement("button");close.type="button";close.textContent="إغلاق";close.addEventListener("click",()=>box.remove(),{once:true});box.appendChild(close);document.body.appendChild(box);}
  function isIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);}
  window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installPrompt=event;status.textContent="التطبيق جاهز للتثبيت على جهازك";});
  window.addEventListener("appinstalled",()=>{installPrompt=null;installButton.hidden=true;status.textContent="تم تثبيت محفظة ستريم على الجهاز";toast("تم تثبيت محفظة ستريم. افتحها من شاشة التطبيقات.");});
  if(window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true){installButton.hidden=true;status.textContent="أنت تستخدم تطبيق محفظة ستريم";}
  installButton.addEventListener("click",async()=>{if(installPrompt){installPrompt.prompt();const result=await installPrompt.userChoice;if(result&&result.outcome==="accepted")status.textContent="جارٍ تثبيت محفظة ستريم";installPrompt=null;return;}if(isIOS())toast("على iPhone أو iPad: افتح الموقع في Safari ثم اضغط مشاركة واختر «إضافة إلى الشاشة الرئيسية».");else toast("افتح قائمة المتصفح ⋮ ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». استخدم Chrome أو Edge.");});
  if("serviceWorker"in navigator&&location.protocol==="https:"){navigator.serviceWorker.register("/service-worker.js",{scope:"/"}).then(reg=>{registration=reg;reg.update().catch(()=>{});if(reg.waiting)showUpdate();reg.addEventListener("updatefound",()=>{const worker=reg.installing;if(!worker)return;worker.addEventListener("statechange",()=>{if(worker.state==="installed"&&navigator.serviceWorker.controller)showUpdate();});});}).catch(()=>{status.textContent="تعذر تشغيل التحديث التلقائي؛ يمكنك إعادة تحميل الصفحة";});navigator.serviceWorker.addEventListener("controllerchange",()=>{if(window.__swReloadingForUpdate)return;window.__swReloadingForUpdate=true;location.reload();});}
  function showUpdate(){updateButton.hidden=false;status.textContent="يتوفر تحديث جديد لمحفظة ستريم";}
  updateButton.addEventListener("click",()=>{if(registration&&registration.waiting){registration.waiting.postMessage({type:"SKIP_WAITING"});status.textContent="جارٍ تطبيق التحديث...";}else if(registration){registration.update().then(()=>toast("تم فحص وجود تحديث جديد."));}});
  window.addEventListener("focus",()=>{if(registration)registration.update().catch(()=>{});});
})();