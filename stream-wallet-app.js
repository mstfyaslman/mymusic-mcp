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
  // Keep every app dialog and notification visually consistent with the home page.
  const walletWindowTheme=document.createElement("style");
  walletWindowTheme.textContent=".sw-proof-backdrop{background:rgba(5,10,20,.94)!important}.sw-proof-panel,.sw-app-toast{background:#0f1a33!important;color:#e8eefc!important;border-color:#24365f!important;box-shadow:0 16px 48px rgba(0,0,0,.58)!important}.sw-proof-note,.sw-app-status{color:#9fb0d0!important}.sw-proof-actions button,.sw-app-toast button{background:#1877F2!important;color:#fff!important;border:1px solid #31578e!important}.sw-proof-actions .sw-proof-print{background:#0b1630!important}.sw-proof-close{background:transparent!important;border:1px solid #40577e!important;color:#e8eefc!important}.sw-proof-panel select{background:#0b1630!important;color:#e8eefc!important;border-color:#40577e!important}dialog,[role='dialog'],.modal,.modal-content,.popup,.popup-content,.sw-modal{background-color:#0f1a33;color:#e8eefc;border-color:#24365f}dialog::backdrop{background:rgba(5,10,20,.94)}";
  document.head.appendChild(walletWindowTheme);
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
    const desc=document.createElement("p");desc.textContent="متوافق مع متصفحات الهواتف والأجهزة اللوحية والكمبيوتر بمختلف أنظمة التشغيل. احفظ صورة الإيصال أو افتح الطباعة لاختيار أي طابعة يتيحها جهازك، داخلية أو خارجية.";
    const receipt=document.createElement("div");receipt.className="sw-proof-receipt";
    const title=document.createElement("h3");title.textContent="إيصال معلومات العملية – Stream Wallet";receipt.appendChild(title);
    [["رقم العملية",data.reference],["المبلغ",data.amount+" "+data.currency],["الخدمة",data.service],["طريقة الدفع",data.method],["التاريخ والوقت",data.timestamp],["الحالة","ناجحة – وفق تأكيد النظام"]].forEach(([k,v])=>{const row=document.createElement("div");row.className="sw-proof-row";const a=document.createElement("span"),b=document.createElement("strong");a.textContent=k;b.textContent=v;row.append(a,b);receipt.appendChild(row);});
    const note=document.createElement("p");note.className="sw-proof-note";note.textContent="إيصال معلوماتي من ستريم، ولا يحل محل الإيصال الرسمي الصادر عن البنك أو مزود الدفع. ظهور الطابعة الداخلية أو الخارجية يعتمد على نظام الجهاز والمتصفح وتعريف الطابعة؛ وقد تتطلب طابعات نقاط البيع المدمجة ربطًا خاصًا من الشركة المصنّعة.";
    const actions=document.createElement("div");actions.className="sw-proof-actions";
    const save=document.createElement("button");save.type="button";save.textContent="📷 حفظ لقطة الإيصال";
    save.addEventListener("click",()=>{const canvas=drawReceipt(data);canvas.toBlob(blob=>{if(!blob){alert("تعذر إنشاء الصورة. استخدم الطباعة ثم اختر حفظ PDF.");return;}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="Stream-Wallet-"+data.reference.replace(/[^a-zA-Z0-9_-]/g,"_")+".png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);},"image/png");});
    const paper=document.createElement("select");paper.setAttribute("aria-label","مقاس ورق الطباعة");paper.style.cssText="min-width:145px;flex:1;padding:10px;border:1px solid #56749d;border-radius:10px;background:#fff;color:#10213d;font:700 12px Cairo,Arial,sans-serif";
    [["auto","تلقائي حسب الطابعة"],["A4","A4"],["A5","A5"],["A3","A3"],["Letter","Letter"],["Legal","Legal"],["58mm","حراري 58 مم"],["80mm","حراري 80 مم"]].forEach(([v,label])=>{const o=document.createElement("option");o.value=v;o.textContent=label;paper.appendChild(o);});
    const print=document.createElement("button");print.type="button";print.className="sw-proof-print";print.textContent="🖨️ طباعة / حفظ PDF";
    print.addEventListener("click",()=>{
      const paperChoice=paper.value;
      const w=window.open("","_blank");
      const useFrame=!w;
      const target=w||document.createElement("iframe");
      if(useFrame){target.setAttribute("title","معاينة طباعة إيصال ستريم");target.style.cssText="position:fixed;width:1px;height:1px;right:0;bottom:0;border:0;opacity:0;";document.body.appendChild(target);}
      else w.opener=null;
      const rows=[["رقم العملية",data.reference],["المبلغ",data.amount+" "+data.currency],["الخدمة",data.service],["طريقة الدفع",data.method],["التاريخ والوقت",data.timestamp],["الحالة","ناجحة – وفق تأكيد النظام"]];
      const esc=value=>String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
      const printDoc=useFrame?target.contentWindow.document:target.document;
      printDoc.open();
      printDoc.write("<!doctype html><html lang='ar' dir='rtl'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>إيصال Stream Wallet</title><style>@page{size:"+(paperChoice==="58mm"?"58mm auto":paperChoice==="80mm"?"80mm auto":paperChoice==="auto"?"auto":esc(paperChoice))+";margin:"+(paperChoice==="58mm"||paperChoice==="80mm"?"2mm":"12mm")+"}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#101828}body{font-family:Tahoma,Arial,sans-serif;font-size:16px;line-height:1.8;-webkit-print-color-adjust:exact;print-color-adjust:exact}.receipt{width:100%;max-width:760px;margin:0 auto;padding:26px;border:1px solid #d6deea;border-radius:12px}.brand{font-size:24px;font-weight:800;color:#123d73;border-bottom:3px solid #1877f2;padding-bottom:12px;margin-bottom:8px}.sub{font-size:13px;color:#52627a;margin:0 0 20px}.row{display:grid;grid-template-columns:minmax(120px,34%) 1fr;gap:12px;align-items:start;border-bottom:1px solid #d9e0ea;padding:12px 4px;break-inside:avoid;page-break-inside:avoid}.row b{color:#34445c;font-size:15px}.row span{color:#101828;font-size:16px;font-weight:700;overflow-wrap:anywhere}.success{display:inline-block;color:#116329;background:#e9f7ed;border:1px solid #a7dfb4;border-radius:7px;padding:2px 10px}.note{margin-top:22px;padding-top:12px;border-top:1px dashed #c5cfdd;color:#596579;font-size:11px}.actions{margin:18px auto;text-align:center}.actions button{padding:10px 18px;border:0;border-radius:8px;background:#1877f2;color:white;font-weight:700;font-size:14px}@media print{.actions{display:none}.receipt{max-width:none;border:0;border-radius:0;padding:0}.row{padding:10px 2px}body{font-size:15px}}@media(max-width:480px){.receipt{padding:14px}.row{grid-template-columns:38% 1fr}}</style></head><body><main class='receipt'><div class='brand'>محفظة ستريم | Stream Wallet</div><p class='sub'>إيصال معلومات العملية المسجلة</p>"+rows.map(([k,v],i)=>"<div class='row'><b>"+esc(k)+"</b><span>"+(i===5?"<strong class='success'>"+esc(v)+"</strong>":esc(v))+"</span></div>").join("")+"<p class='note'>هذا إيصال معلوماتي من محفظة ستريم، وليس بديلاً عن الإيصال الرسمي الصادر عن البنك أو مزود الدفع. يرجى الاحتفاظ بالرقم المرجعي.</p><div class='actions'><button onclick='window.print()'>طباعة الإيصال</button></div></main></body></html>");
      printDoc.close();
      const printWindow=useFrame?target.contentWindow:w;
      const doPrint=()=>{try{printWindow.focus();printWindow.print();}catch(error){alert("تعذر فتح واجهة الطباعة على هذا الجهاز. جرّب حفظ الإيصال كصورة ثم اطبعه من تطبيق الصور أو الملفات.");}finally{if(useFrame)setTimeout(()=>target.remove(),1500);}};
      if(printDoc.readyState==="complete")setTimeout(doPrint,350);
      else printWindow.addEventListener("load",()=>setTimeout(doPrint,350),{once:true});
    });
    const close=document.createElement("button");close.type="button";close.className="sw-proof-close";close.textContent="إغلاق";close.addEventListener("click",()=>backdrop.remove());
    actions.append(save,paper,print,close);panel.append(heading,desc,receipt,note,actions);backdrop.appendChild(panel);backdrop.addEventListener("click",e=>{if(e.target===backdrop)backdrop.remove();});document.body.appendChild(backdrop);return true;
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
