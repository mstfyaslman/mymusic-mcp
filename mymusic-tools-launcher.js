(function () {
  "use strict";
  var panel = document.getElementById("myToolsPanel");
  var fab = document.getElementById("myToolsFab");
  var header = document.getElementById("myToolsHeaderButton");
  if (!panel || !fab) return;
  var list = document.getElementById("myToolsItems");
  var frames = document.getElementById("myToolsFrames");
  var hint = document.getElementById("myToolsHint");
  var tabs = document.getElementById("myToolsTabs");
  var activeUrl = "";
  var activeName = "";
  var catalog = [
    {group:"الذكاء الاصطناعي",items:[
      ["مساعد ChatGPT للصيانة","assistant","🤖"],
      ["ChatGPT","https://chatgpt.com/","✦"],
      ["Google Gemini","https://gemini.google.com/","✧"],
      ["Microsoft Copilot","https://copilot.microsoft.com/","◈"]
    ]},
    {group:"البحث والمواقع",items:[
      ["Google","https://www.google.com/","G"],
      ["YouTube","https://www.youtube.com/","▶"],
      ["Facebook","https://www.facebook.com/","f"],
      ["Wikipedia","https://ar.wikipedia.org/","W"],
      ["Yandex","https://yandex.com/","Y"]
    ]},
    {group:"التطوير وإدارة الموقع",items:[
      ["GitHub","https://github.com/","⌘"],
      ["Cloudflare","https://dash.cloudflare.com/","☁"],
      ["Google Drive","https://drive.google.com/","▣"]
    ]},
    {group:"التواصل",items:[
      ["WhatsApp Web","https://web.whatsapp.com/","☏"],
      ["Telegram Web","https://web.telegram.org/","➤"]
    ]}
  ];
  function el(tag, attrs, text) {
    var n=document.createElement(tag);
    Object.keys(attrs||{}).forEach(function(k){n.setAttribute(k,attrs[k]);});
    if(text!==undefined)n.textContent=text;
    return n;
  }
  function openPanel(showLibrary) {
    panel.classList.add("open");
    panel.classList.toggle("show-library", !!showLibrary);
    fab.setAttribute("aria-expanded","true");
    if(showLibrary && hint) hint.textContent="اختر الموقع أو التطبيق من القائمة. ستظهر الخدمة هنا داخل MyMusic.";
  }
  function closePanel() {
    panel.classList.remove("open");
    fab.setAttribute("aria-expanded","false");
  }
  function openSite(name,url) {
    openPanel(false);
    activeName=name; activeUrl=url;
    frames.innerHTML="";
    if(tabs) tabs.innerHTML="";
    if(hint) hint.textContent="جارٍ فتح "+name+" داخل نافذة MyMusic. بعض المواقع تمنع العرض داخل إطار مضمّن؛ عندها استخدم زر الفتح الخارجي.";
    var frame=el("iframe",{title:name,src:url,loading:"eager",referrerpolicy:"strict-origin-when-cross-origin",allow:"clipboard-read; clipboard-write; autoplay; fullscreen"});
    frame.addEventListener("load",function(){if(hint)hint.textContent=name+" — إذا لم يظهر الموقع بسبب سياسة الحماية الخاصة به، استخدم زر «فتح خارجياً» أدناه.";});
    frames.appendChild(frame);
    renderTab(name);
  }
  function renderTab(name) {
    if(!tabs)return;
    tabs.innerHTML="";
    var b=el("button",{type:"button",class:"tools-tab active"},name);
    b.addEventListener("click",function(){if(activeUrl)openSite(activeName,activeUrl);});
    tabs.appendChild(b);
  }
  function openAssistant() {
    openPanel(false);
    activeName="مساعد ChatGPT للصيانة"; activeUrl="";
    frames.innerHTML="";
    if(tabs)tabs.innerHTML="";
    if(hint)hint.textContent="مساعد صيانة للأجهزة. أدخل نوع الجهاز والشركة والموديل ثم اكتب العطل أو المطلوب.";
    var wrap=el("section",{class:"mm-chatgpt-care",dir:"rtl"});
    var title=el("h3",{},"🤖 ChatGPT — فني الهاردوير والسوفت وير");
    var intro=el("p",{},"مركز فني متعدد الشركات والموديلات: تشخيص الرسيفرات والهواتف، ضبط الطبق وLNB وDiSEqC، البحث الأعمى واليدوي والشبكي، إعدادات الشبكة والصوت والصورة، تنظيم القنوات، تحديث التطبيقات والبرامج الرسمية والنسخ الاحتياطي. التحكم المباشر يتوقف على بروتوكول الجهاز؛ لا ندّعي تنفيذ أوامر غير مدعومة.");
    var connectBox=el("section",{class:"mm-device-connect",dir:"rtl"});
    connectBox.appendChild(el("strong",{},"ربط الجهاز بمساعد الصيانة"));
    connectBox.appendChild(el("p",{},"وصّل الرسيفر بكابل USB أو فعّل Bluetooth ثم اختر طريقة الاتصال. سيظهر الإشعار بعد نجاح الاتصال الفعلي وبموافقتك."));
    var connectActions=el("div",{class:"mm-device-connect-actions"});
    var usbButton=el("button",{type:"button"},"اتصال الرسيفر عبر USB");
    var btButton=el("button",{type:"button"},"اتصال عبر Bluetooth");
    var deviceStatus=el("div",{class:"mm-device-connect-status",role:"status","aria-live":"polite"},"الحالة: لا يوجد جهاز متصل.");
    var deviceState="لا يوجد جهاز متصل";
    var usbDevice=null, bluetoothDevice=null;
    function setDeviceState(message){deviceState=message;deviceStatus.textContent="حالة الاتصال: "+message;}
    usbButton.addEventListener("click",async function(){
      if(!navigator.usb){setDeviceState("متصفحك لا يدعم USB WebUSB. جرّب Chrome على كمبيوتر أو استخدم برنامج الشركة المصنّعة.");return;}
      try{setDeviceState("اختر جهاز USB من نافذة المتصفح...");var d=await navigator.usb.requestDevice({filters:[]});await d.open();usbDevice=d;d.addEventListener("disconnect",function(){if(usbDevice===d){usbDevice=null;setDeviceState("تم فصل جهاز USB.");}});setDeviceState("الريسيفر/جهاز USB متصل: "+(d.productName||"جهاز USB")+". لم يتم إرسال أو تعديل أي بيانات.");}
      catch(e){setDeviceState(e.name==="NotFoundError"?"لم يتم اختيار جهاز.": "تعذر اتصال USB: "+e.message);}
    });
    btButton.addEventListener("click",async function(){
      if(!navigator.bluetooth){setDeviceState("متصفحك لا يدعم Web Bluetooth. استخدم Chrome على Android أو جهازاً مدعوماً.");return;}
      try{setDeviceState("اختر الجهاز من نافذة Bluetooth...");var d=await navigator.bluetooth.requestDevice({acceptAllDevices:true});bluetoothDevice=d;d.addEventListener("gattserverdisconnected",function(){if(bluetoothDevice===d){bluetoothDevice=null;setDeviceState("تم فصل جهاز Bluetooth.");}});if(!d.gatt)throw new Error("الجهاز لا يدعم اتصال GATT من المتصفح.");await d.gatt.connect();setDeviceState("متصل عبر Bluetooth: "+(d.name||"جهاز Bluetooth")+". الوصول لوظائف الصيانة يتطلب بروتوكولاً مدعوماً من الشركة.");}
      catch(e){setDeviceState(e.name==="NotFoundError"?"لم يتم اختيار جهاز.":"تعذر اتصال Bluetooth: "+e.message);}
    });
    var disconnectButton=el("button",{type:"button"}, "فصل الجهاز");
    disconnectButton.addEventListener("click",async function(){
      try{if(usbDevice&&usbDevice.opened)await usbDevice.close();}catch(e){}
      try{if(bluetoothDevice&&bluetoothDevice.gatt&&bluetoothDevice.gatt.connected)bluetoothDevice.gatt.disconnect();}catch(e){}
      usbDevice=null;bluetoothDevice=null;setDeviceState("تم فصل الاتصال من واجهة الموقع. لم تُرسل أوامر إعداد أو كتابة للجهاز.");
    });
    connectActions.appendChild(usbButton);connectActions.appendChild(btButton);connectActions.appendChild(disconnectButton);connectBox.appendChild(connectActions);connectBox.appendChild(deviceStatus);
    connectBox.appendChild(el("p",{class:"mm-device-protocol-note"},"مهم: الاتصال الظاهر هنا يثبت اكتشاف الجهاز/اتصال Bluetooth فقط. التحكم الفعلي في القوائم والبحث وتحديث السوفت يحتاج بروتوكول صيانة موثقاً خاصاً بكل موديل، أو واجهة شبكة يدعمها الجهاز. لا يمكن ضمان التحكم في كل الرسيفرات بكابل USB عادي."));
    var form=el("form",{class:"mm-care-chat-form"});
    var type=el("select",{"aria-label":"نوع الجهاز"});
    [["ريسيفر","ريسيفر"],["هاتف","هاتف"],["كمبيوتر","كمبيوتر"],["جهاز آخر","جهاز آخر"]].forEach(function(x){type.appendChild(el("option",{value:x[1]},x[0]));});
    var brand=el("input",{placeholder:"الشركة المصنعة (مثال: Senator / Samsung / Starsat)",required:"required",maxlength:"100",value:"Senator"});
    var model=el("input",{placeholder:"الموديل أو رقم الطراز",required:"required",maxlength:"160",value:"Digital Satellite Receiver Mini HD RX50 - Black"});
    var version=el("input",{placeholder:"إصدار السوفت أو النظام (اختياري)",maxlength:"120"});
    var task=el("select",{"aria-label":"نوع المهمة"});
    [["تشخيص عطل","تشخيص عطل"],["إصلاح هاردوير","إصلاح هاردوير"],["تحديث Firmware رسمي والتحقق من التوافق","تحديث Firmware رسمي والتحقق من التوافق"],["فحص توافق YouTube والبحث","فحص توافق YouTube والبحث"],["تحديث التطبيقات والوسائط","تحديث التطبيقات والوسائط"],["ضبط الطبق وLNB وDiSEqC","ضبط الطبق وLNB وDiSEqC"],["بحث قنوات أعمى Blind Scan","بحث قنوات أعمى Blind Scan"],["بحث قنوات يدوي أو شبكي","بحث قنوات يدوي أو شبكي"],["تنظيم القنوات والنسخ الاحتياطي","تنظيم القنوات والنسخ الاحتياطي"],["إعداد الإنترنت والشبكة","إعداد الإنترنت والشبكة"],["إعدادات الصوت والصورة واللغة","إعدادات الصوت والصورة واللغة"],["تحديث YouTube وإضافة البحث داخله","تحديث YouTube وإضافة البحث داخله"],["اشتراك قانوني للقنوات المتاحة","اشتراك قانوني للقنوات المتاحة"],["نسخ احتياطي واستعادة","نسخ احتياطي واستعادة"]].forEach(function(x){task.appendChild(el("option",{value:x[1]},x[0]));});
    var question=el("textarea",{placeholder:"اشرح العطل أو اكتب سؤالك بالتفصيل...",required:"required",rows:"4",maxlength:"5000"});
    var send=el("button",{type:"submit"},"إرسال إلى ChatGPT");
    var status=el("div",{class:"mm-care-chat-status",role:"status","aria-live":"polite"},"جاهز لاستقبال بيانات الجهاز.");
    var answer=el("pre",{class:"mm-care-chat-answer","aria-live":"polite"},"ستظهر إجابة ChatGPT هنا.");
    [type,brand,model,version,task,question,send].forEach(function(n){form.appendChild(n);});
    form.appendChild(status);form.appendChild(answer);
    form.addEventListener("submit",async function(ev){
      ev.preventDefault();
      if(!brand.value.trim()||!model.value.trim()||!question.value.trim())return;
      send.disabled=true;status.textContent="جارٍ الاتصال بمساعد ChatGPT...";answer.textContent="";
      var prompt="حالة الاتصال الفعلية: "+deviceState+"\\nنوع الجهاز: "+type.value+"\nالشركة: "+brand.value.trim()+"\nالموديل: "+model.value.trim()+"\nإصدار النظام: "+version.value.trim()+"\nالمهمة: "+task.value+"\nوصف المستخدم: "+question.value.trim()+"\n\nأنت فني متخصص في صيانة الرسيفرات والهواتف. قدّم تشخيصاً منظماً وخطوات آمنة بالعربية. ابدأ بالتحقق من الموديل واللوحة وإصدار السوفت. إذا كان الجهاز Senator Digital Satellite Receiver Mini HD RX50 - Black فاعتبر المواصفات المنشورة المبدئية: GX S60605 وFlash 8MB وRAM 512MB ومنفذا USB وDVB-S2؛ لكن اطلب صورة ملصق الجهاز/قائمة معلومات النظام ورقم إصدار اللوحة قبل اقتراح أي ملف. لا تفترض أن USB في الهاتف يدعم برمجة الرسيفر؛ اتصال WebUSB الظاهر هنا هو اكتشاف اتصال فقط وليس أداة تفليش أو قراءة/كتابة ذاكرة. طبّق نفس منهج التحقق على جميع العلامات والموديلات: Senator وStarsat وTiger وGeant وغيرها، لكن لا تنسب دعماً لبروتوكول تحكم إلا إذا كان موثقاً لهذا الموديل تحديداً. بالنسبة إلى YouTube والتطبيقات: افحص إصدار السوفت، توافق التطبيق مع المعالج والذاكرة، دعم TLS والشهادات وواجهات YouTube الحالية، وإمكانية البحث من الريموت؛ لا تعد بإضافة YouTube أو البحث إلا إذا ثبت وجود تحديث متوافق رسمي. لا تثبت APK عشوائياً على نظام رسيفر مغلق. اقترح بدائل آمنة إذا كان العتاد أو السوفت لا يدعم الخدمة. اذكر الأدوات المطلوبة ومستوى الخطورة، واطلب النسخ الاحتياطي والتحقق من checksum ومصدر الملف قبل أي تحديث. لا تخترع روابط أو ملفات Firmware ولا تستخدم ملفات موديل قريب. لا تساعد على فك تشفير قنوات مدفوعة أو تجاوز أنظمة الاشتراك أو توفير سيرفرات مقرصنة؛ يمكنك فقط شرح الاشتراكات القانونية المعتمدة من مزود الخدمة. فرّق بين ما يمكن للمستخدم تنفيذه وما يحتاج فني صيانة، ولا تدّع تنفيذ أي عملية بنفسك. عند طلب ضبط الإعدادات أو البحث، أعطِ مسار القوائم خطوة بخطوة، وحدد القيم بناءً على نوع LNB والقمر وDiSEqC وموقع الطبق وموديل الجهاز، واطلب صورة شاشة الإعدادات إذا كانت القيم غير معروفة. فرّق بين أمر يمكن إرساله عبر بروتوكول موثق وبين تعليمات ينفذها المستخدم من الريموت.";
      try{
        var res=await fetch("/api/openai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:prompt,maxOutputTokens:1800})});
        var data=await res.json().catch(function(){return{};});
        if(!res.ok)throw new Error(data.error||"تعذر تشغيل خدمة ChatGPT.");
        answer.textContent=data.text||"لم تصل إجابة نصية.";
        status.textContent="وصل رد ChatGPT بنجاح.";
      }catch(err){status.textContent=err.message+" إذا لم تكن الخدمة مفعّلة، أضف OPENAI_API_KEY في Cloudflare Pages > Settings > Variables and Secrets ثم أعد النشر.";}
      finally{send.disabled=false;}
    });
    wrap.appendChild(title);wrap.appendChild(intro);wrap.appendChild(connectBox);wrap.appendChild(form);frames.appendChild(wrap);
    renderTab(activeName);
  }
  function renderCatalog(filter) {
    if(!list)return;
    list.innerHTML="";
    var q=(filter||"").trim().toLowerCase();
    catalog.forEach(function(group){
      var entries=group.items.filter(function(x){return !q||x[0].toLowerCase().indexOf(q)>=0||group.group.toLowerCase().indexOf(q)>=0;});
      if(!entries.length)return;
      var section=el("section",{class:"tool-group"});
      section.appendChild(el("h3",{},group.group));
      var grid=el("div",{class:"tool-items"});
      entries.forEach(function(item){
        var b=el("button",{type:"button","data-app":item[0]});
        b.appendChild(el("span",{class:"mm-app-symbol"},item[2]));
        b.appendChild(el("span",{},item[0]));
        b.addEventListener("click",function(){item[1]==="assistant"?openAssistant():openSite(item[0],item[1]);});
        grid.appendChild(b);
      });
      section.appendChild(grid);list.appendChild(section);
    });
    if(!list.children.length)list.appendChild(el("p",{class:"tools-empty"},"لا توجد نتائج مطابقة."));
  }
  var search=document.getElementById("myToolsSearch");
  if(search)search.addEventListener("input",function(){renderCatalog(search.value);});
  fab.addEventListener("click",function(){panel.classList.contains("open")?closePanel():openPanel(true);});
  if(header)header.addEventListener("click",function(){openPanel(true);});
  var close=document.getElementById("myToolsClose");
  if(close)close.addEventListener("click",closePanel);
  var back=document.getElementById("myToolsBack");
  if(back)back.addEventListener("click",function(){openPanel(true);});
  var external=document.getElementById("myToolsOpenExternal");
  var external2=document.getElementById("myToolsExternal2");
  function openExternal(){if(activeUrl)window.open(activeUrl,"_blank","noopener,noreferrer");}
  if(external)external.addEventListener("click",openExternal);
  if(external2)external2.addEventListener("click",openExternal);
  var retry=document.getElementById("myToolsRetry");
  if(retry)retry.addEventListener("click",function(){if(activeUrl)openSite(activeName,activeUrl);else openAssistant();});
  var urlbar=document.querySelector("#myToolsPanel .tools-urlbar");
  if(urlbar)urlbar.remove();
  var fabText="المواقع والتطبيقات";
  fab.setAttribute("aria-label",fabText);
  fab.textContent="☷";
  panel.classList.remove("open","show-library");
  fab.setAttribute("aria-expanded","false");
  renderCatalog("");
})();