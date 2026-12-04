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

  // Transaction proof UI: invoked only after a trusted server confirms success.
  const proofStyle=document.createElement("style");
  proofStyle.textContent=".sw-proof-backdrop{position:fixed;inset:0;z-index:100700;background:#020817dd;display:grid;place-items:center;padding:14px}.sw-proof-panel{width:min(560px,100%);max-height:92vh;overflow:auto;background:#0b1b38;color:#eef4ff;border:1px solid #31578e;border-radius:18px;padding:18px;box-shadow:0 18px 60px #000b;font:14px/1.8 Cairo,Tahoma,Arial,sans-serif}.sw-proof-panel h2{margin:0 0 8px}.sw-proof-receipt{background:#fff;color:#10213d;border-radius:12px;padding:16px;margin:14px 0;direction:rtl}.sw-proof-receipt h3{margin:0 0 10px;color:#0b3977}.sw-proof-row{display:flex;justify-content:space-between;gap:12px;border-bottom:1px dashed #b8c5d8;padding:5px 0}.sw-proof-row span:first-child{color:#52627a}.sw-proof-actions{display:flex;gap:8px;flex-wrap:wrap}.sw-proof-actions button{flex:1;min-width:130px;border:0;border-radius:10px;padding:11px;background:#1877f2;color:#fff;font:700 13px Cairo,Arial,sans-serif;cursor:pointer}.sw-proof-actions .sw-proof-print{background:#17345e}.sw-proof-close{background:transparent!important;border:1px solid #56749d!important}.sw-proof-note{font-size:11px;color:#a9bddc}@media print{body>*{display:none!important}.sw-proof-print-root{display:block!important;position:static!important;background:#fff!important}.sw-proof-panel{display:none!important}.sw-proof-receipt{display:block!important;box-shadow:none!important}}";
  document.head.appendChild(proofStyle);
  function safeText(value,max=120){return String(value??"").replace(/[<>]/g,"").slice(0,max);}
  function drawReceipt(data){
    const rows=[
      ["رقم العملية",safeText(data.reference,80)],
      ["المبلغ",safeText(data.amount,50)+" "+safeText(data.currency||"EGP",8)],
      ["الخدمة",safeText(data.service,100)],
      ["طريقة الدفع",safeText(data.method,70)],
      ["التاريخ والوقت",safeText(data.timestamp,80)],
      ["الحالة","ناجحة – وفق تأكيد النظام"]
    ];
    const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
    canvas.width=1000;canvas.height=560;ctx.fillStyle="#fff";ctx.fillRect(0,0,1000,560);
    ctx.direction="rtl";ctx.textAlign="right";ctx.fillStyle="#10396f";ctx.font="bold 38px Arial";ctx.fillText("إيصال عملية – محفظة ستريم",930,68);
    ctx.fillStyle="#64748b";ctx.font="22px Arial";ctx.fillText("إثبات معلومات العملية المسجلة في Stream Wallet",930,110);
    let y=180;
    rows.forEach(([label,value])=>{ctx.fillStyle="#52627a";ctx.font="bold 25px Arial";ctx.fillText(label,920,y);ctx.fillStyle="#10213d";ctx.font="25px Arial";ctx.fillText(value||"—",520,y);ctx.strokeStyle="#d6deea";ctx.beginPath();ctx.moveTo(70,y+18);ctx.lineTo(930,y+18);ctx.stroke();y+=58;});
    ctx.fillStyle="#8b1e2d";ctx.font="18px Arial";ctx.fillText("هذا الإيصال سجل معلوماتي وليس بديلاً عن إيصال البنك أو مزود الدفع الرسمي.",930,520);
    return canvas;
  }
  function showTransactionProof(transaction){
    const t=transaction||{};
    if(t.status!=="succeeded"||!t.reference){console.warn("Stream Wallet proof requires a verified success status and provider reference.");return false;}
    const data={reference:safeText(t.reference,80),amount:safeText(t.amount,50),currency:safeText(t.currency||"EGP",8),service:safeText(t.service||"—",100),method:safeText(t.method||"—",70),timestamp:safeText(t.timestamp||new Intl.DateTimeFormat("ar-EG",{dateStyle:"medium",timeStyle:"medium",timeZone:"Africa/Cairo"}).format(new Date()),80)};
    const backdrop=document.createElement("div");backdrop.className="sw-proof-backdrop";backdrop.setAttribute("role","dialog");backdrop.setAttribute("aria-modal","true");backdrop.setAttribute("aria-label","إثبات العملية");
    const panel=document.createElement("section");panel.className="sw-proof-panel";
    const heading=document.createElement("h2");heading.textContent="تم تأكيد العملية – اختر طريقة الإثبات";
    const desc=document.createElement("p");desc.textContent="يمكنك حفظ صورة الإيصال على جهازك أو طباعته. يتم ذلك باختيارك.";
    const receipt=document.createElement("div");receipt.className="sw-proof-receipt";
    const title=document.createElement("h3");title.textContent="إيصال معلومات العملية – Stream Wallet";receipt.appendChild(title);
    [["رقم العملية",data.reference],["المبلغ",data.amount+" "+data.currency],["الخدمة",data.service],["طريقة الدفع",data.method],["التاريخ والوقت",data.timestamp],["الحالة","ناجحة – وفق تأكيد النظام"]].forEach(([k,v])=>{const row=document.createElement("div");row.className="sw-proof-row";const a=document.createElement("span"),b=document.createElement("strong");a.textContent=k;b.textContent=v;row.append(a,b);receipt.appendChild(row);});
    const note=document.createElement("p");note.className="sw-proof-note";note.textContent="إيصال معلوماتي من ستريم، ولا يحل محل الإيصال الرسمي الصادر عن البنك أو مزود الدفع.";
    const actions=document.createElement("div");actions.className="sw-proof-actions";
    const save=document.createElement("button");save.type="button";save.textContent="📷 حفظ لقطة الإيصال";
    save.addEventListener("click",()=>{const canvas=drawReceipt(data);canvas.toBlob(blob=>{if(!blob){alert("تعذر إنشاء الصورة. استخدم الطباعة ثم اختر حفظ PDF.");return;}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="Stream-Wallet-"+data.reference.replace(/[^a-zA-Z0-9_-]/g,"_")+".png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);},"image/png");});
    const print=document.createElement("button");print.type="button";print.className="sw-proof-print";print.textContent="🖨️ طباعة بطابعة خارجية / حفظ PDF";
    print.addEventListener("click",()=>{const w=window.open("","_blank");if(!w){alert("اسمح بالنوافذ المنبثقة للطباعة ثم حاول مرة أخرى.");return;}w.opener=null;const rows=[["رقم العملية",data.reference],["المبلغ",data.amount+" "+data.currency],["الخدمة",data.service],["طريقة الدفع",data.method],["التاريخ والوقت",data.timestamp],["الحالة","ناجحة – وفق تأكيد النظام"]];w.document.write("<!doctype html><html lang='ar' dir='rtl'><meta charset='utf-8'><title>إيصال Stream Wallet</title><style>body{font-family:Arial,sans-serif;padding:30px;color:#10213d}h2{color:#10396f}.row{display:flex;justify-content:space-between;border-bottom:1px solid #ddd;padding:12px 0}.note{margin-top:30px;color:#8b1e2d;font-size:12px}</style><h2>إيصال معلومات العملية – محفظة ستريم</h2>"+rows.map(([k,v])=>"<div class='row'><b>"+k+"</b><span>"+v.replace(/[&<>"]/g,"")+"</span></div>").join("")+"<p class='note'>هذا الإيصال سجل معلوماتي وليس بديلاً عن إيصال البنك أو مزود الدفع الرسمي.</p><script>window.onload=()=>window.print()<\/script></html>");w.document.close();});
    const close=document.createElement("button");close.type="button";close.className="sw-proof-close";close.textContent="إغلاق";close.addEventListener("click",()=>backdrop.remove());
    actions.append(save,print,close);panel.append(heading,desc,receipt,note,actions);backdrop.appendChild(panel);backdrop.addEventListener("click",e=>{if(e.target===backdrop)backdrop.remove();});document.body.appendChild(backdrop);return true;
  }
  window.StreamWalletProof=Object.freeze({show:showTransactionProof});
  const HISTORY_KEY="streamWalletTransactionsV1";
  function rememberConfirmedTransaction(detail){
    const t=detail||{};
    if(t.status!=="succeeded"||!t.reference)return;
    try{
      const current=JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]");
      const record={reference:safeText(t.reference,80),amount:safeText(t.amount,50),currency:safeText(t.currency||"EGP",8),service:safeText(t.service||"—",100),method:safeText(t.method||"—",70),timestamp:safeText(t.timestamp||new Intl.DateTimeFormat("ar-EG",{dateStyle:"medium",timeStyle:"medium",timeZone:"Africa/Cairo"}).format(new Date()),80),status:"succeeded"};
      const next=[record,...current.filter(x=>x&&x.reference!==record.reference)].slice(0,200);
      localStorage.setItem(HISTORY_KEY,JSON.stringify(next));
    }catch(error){console.warn("تعذر حفظ سجل العملية على هذا الجهاز.",error);}
  }
  window.addEventListener("streamwallet:transaction-confirmed",event=>{
    rememberConfirmedTransaction(event.detail);
    showTransactionProof(event.detail);
  });

})();
