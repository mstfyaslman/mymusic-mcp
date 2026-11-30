
(function(){
"use strict";
if(document.getElementById("mmVisualDirectory"))return;
var items=[
{title:"أنغامي",kind:"افتح التطبيق",desc:"استكشف الموسيقى والفنانين وشغّل الخدمة داخل نافذة الموقع عند السماح بذلك.",url:"https://www.anghami.com/",img:"https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=900",gallery:["https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=900","https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=900","https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=900","https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=900"]},
{title:"YouTube",kind:"افتح الموقع",desc:"الفيديوهات والقنوات والبحث ومحتوى الموسيقى.",url:"https://www.youtube.com/",img:"https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=900",gallery:["https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=900","https://images.unsplash.com/photo-1485846234645-a62644f84728?w=900","https://images.unsplash.com/photo-1492619375914-a6c5f5f1a4d?w=900","https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=900"]},
{title:"ترجمة الفيديو والصوت والنص",kind:"افتح الورشة",desc:"مساحة عمل للترجمة والتفريغ النصي ومراجعة الترجمة متعددة اللغات.",url:"https://translate.google.com/",img:"https://images.unsplash.com/photo-1455390582262-044c001fedd3?w=900",gallery:["https://images.unsplash.com/photo-1455390582262-044c001fedd3?w=900","https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900","https://images.unsplash.com/photo-1478736726484-c1e2a6e3b4f1?w=900","https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900"]},
{title:"التربية والتعليم",kind:"افتح الموقع",desc:"روابط ومصادر التعليم والمدارس والخدمات التعليمية.",url:"https://moe.gov.eg/",img:"https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900",gallery:["https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900","https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900","https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=900","https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900"]},
{title:"التعليم العالي",kind:"افتح الموقع",desc:"بوابة وزارة التعليم العالي والجامعات والخدمات الطلابية.",url:"https://mohesr.gov.eg/",img:"https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=900",gallery:["https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=900","https://images.unsplash.com/photo-1562774053-701939374585?w=900","https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=900","https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=900"]},
{title:"ورش العمل والتدريب",kind:"افتح الورشة",desc:"ورش تقنية وتعليمية وتطبيقية مع صور تعريفية ومحتوى كل ورشة.",url:"https://www.coursera.org/",img:"https://images.unsplash.com/photo-1552664730-d307ca884978?w=900",gallery:["https://images.unsplash.com/photo-1552664730-d307ca884978?w=900","https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900","https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900","https://images.unsplash.com/photo-1552664730-d307ca884978?w=900"]},
{title:"مختبر التشخيص والصيانة",kind:"افتح الورشة",desc:"تعريف بصيانة الأجهزة وتشخيص الأعطال والهاردوير والسوفتوير.",url:"https://www.ifixit.com/",img:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=900",gallery:["https://images.unsplash.com/photo-1518770660439-4636190af475?w=900","https://images.unsplash.com/photo-1518770660439-4636190af475?w=900"]},
{title:"الإلكترونيات واللوحات",kind:"افتح الورشة",desc:"مكونات إلكترونية ولوحات دوائر وأساسيات الفحص والإصلاح.",url:"https://www.electronics-tutorials.ws/",img:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=900",gallery:["https://images.unsplash.com/photo-1518770660439-4636190af475?w=900","https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=900"]},
{title:"موقع نجوم",kind:"افتح الموقع",desc:"مساحة تعريفية لمواقع النجوم والفنانين والأخبار والإعلانات.",url:"https://www.google.com/search?q=نجوم",img:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900",gallery:["https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900","https://images.unsplash.com/photo-1506157786151-b8491531f063?w=900"]}
];
function node(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}
var root=node("section","");root.id="mmVisualDirectory";root.dir="rtl";
root.appendChild(node("h2","mmvd-heading","التطبيقات والمواقع والورش"));
root.appendChild(node("p","mmvd-intro","صورة أسفل كل عنوان، ومفتاح مستقل لفتح تفاصيل الخدمة داخل MyMusic."));
var grid=node("div","mmvd-grid");
items.forEach(function(it){
var card=node("article","mmvd-card");var im=node("img");im.src=it.img;im.alt=it.title;im.loading="lazy";
var body=node("div","mmvd-body");body.appendChild(node("h3","",it.title));body.appendChild(im);body.appendChild(node("p","",it.desc));var mini=node("div","mmvd-mini-gallery");it.gallery.slice(1,3).forEach(function(src){var thumb=node("img");thumb.src=src;thumb.alt=it.title;thumb.loading="lazy";mini.appendChild(thumb)});body.appendChild(mini);
var b=node("button","",it.kind);b.type="button";b.addEventListener("click",function(){show(it)});body.appendChild(b);
body.appendChild(node("div","mmvd-ad","اكتشف "+it.title+" — تعرّف على خدماته ومميزاته وافتحه مباشرة من MyMusic."));
card.appendChild(body);grid.appendChild(card);
});
root.appendChild(grid);
var anchor=document.querySelector("main")||document.querySelector(".container")||document.body;
anchor.insertBefore(root,anchor.firstChild);
var modal=node("div","");modal.id="mmvdModal";modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.dir="rtl";
var win=node("div","mmvd-window"),head=node("div","mmvd-head"),heading=node("h2","");var close=node("button","","إغلاق ×");close.type="button";close.addEventListener("click",hide);head.appendChild(heading);head.appendChild(close);
var content=node("div","mmvd-content");win.appendChild(head);win.appendChild(content);modal.appendChild(win);document.body.appendChild(modal);
function hide(){modal.classList.remove("open");content.innerHTML=""}
modal.addEventListener("click",function(e){if(e.target===modal)hide()});
document.addEventListener("keydown",function(e){if(e.key==="Escape")hide()});
function show(it){
heading.textContent=it.title;content.innerHTML="";
var desc=node("p","mmvd-note",it.desc);content.appendChild(desc);
var gallery=node("div","mmvd-gallery");it.gallery.forEach(function(src){var im=node("img");im.src=src;im.alt=it.title;im.loading="lazy";gallery.appendChild(im)});content.appendChild(gallery);
content.appendChild(node("div","mmvd-ad","رسالة تعريفية: "+it.title+" يقدّم لك "+it.desc+" تعرّف على الخدمة من مصدرها الرسمي."));
var actions=node("div","mmvd-actions");var ext=node("button","","زيارة الموقع الرسمي");ext.type="button";ext.addEventListener("click",function(){window.open(it.url,"_blank","noopener,noreferrer")});actions.appendChild(ext);var copy=node("button","","نسخ وصف الخدمة");copy.type="button";copy.addEventListener("click",function(){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(it.title+" — "+it.desc).then(function(){copy.textContent="تم نسخ الوصف"}).catch(function(){copy.textContent="تعذر النسخ"})}else{copy.textContent="النسخ غير مدعوم"}});actions.appendChild(copy);
var frame=node("iframe","mmvd-frame");frame.title=it.title;frame.loading="lazy";frame.referrerPolicy="strict-origin-when-cross-origin";frame.src=it.url;content.appendChild(actions);content.appendChild(frame);
content.appendChild(node("p","mmvd-note","إذا منع الموقع العرض داخل النافذة بسبب سياسة الحماية، استخدم زر «فتح خارجياً». لا يمكن إجبار المواقع الخارجية على السماح بالتضمين."));
modal.classList.add("open");
}
})();
