(function () {
  'use strict';
  var button = document.getElementById('mmAndroidBridgeConnect');
  var bridgeState = document.getElementById('mmBridgeState');
  var receiverState = document.getElementById('mmReceiverState');
  var deviceStatus = document.getElementById('mmDeviceStatus');
  if (!button || button.dataset.ready) return;
  button.dataset.ready = '1';
  var socket = null;
  var timeout = null;
  var latestSnapshot = null;
  var askAI = document.getElementById('mmBridgeAskAI');
  var aiStatus = document.getElementById('mmBridgeAIStatus');
  var aiResult = document.getElementById('mmBridgeAIResult');

  function setBridge(text) { if (bridgeState) bridgeState.textContent = text; }
  function setReceiver(text) { if (receiverState) receiverState.textContent = text; }
  function connect() {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send('scan');
      setBridge('متصل بالتطبيق');
      return;
    }
    setBridge('جارٍ الاتصال بالتطبيق...');
    try { socket = new WebSocket('ws://127.0.0.1:8765'); }
    catch (e) { setBridge('تعذر الاتصال'); setReceiver('افتح تطبيق MyMusic Bridge على الهاتف وشغّل جسر الموقع.'); return; }
    clearTimeout(timeout);
    timeout = setTimeout(function () {
      if (!socket || socket.readyState !== WebSocket.OPEN) {
        setBridge('التطبيق غير متاح');
        setReceiver('افتح MyMusic Bridge، ثم اضغط «تشغيل جسر الموقع»، وبعدها أعد المحاولة. إذا كان المتصفح يمنع اتصال localhost فسنحتاج تشغيل الموقع داخل تطبيق Android نفسه.');
      }
    }, 3500);
    socket.onopen = function () {
      clearTimeout(timeout);
      setBridge('متصل بالتطبيق');
      socket.send('scan');
      if (deviceStatus) deviceStatus.textContent = 'تم الاتصال بتطبيق MyMusic Bridge. جارٍ فحص USB...';
    };
    socket.onmessage = function (event) {
      var data;
      try { data = JSON.parse(event.data); } catch (_) { return; }
      if (data.type !== 'usb_snapshot' || !Array.isArray(data.devices)) return;
      latestSnapshot = data;
      if (!data.devices.length) {
        setReceiver('حالة الريسيفر: لم يرصد Android أي جهاز USB. افحص OTG والكابل والطاقة.');
        if (deviceStatus) deviceStatus.textContent = 'الجسر يعمل، لكن لا توجد أجهزة USB ظاهرة للهاتف.';
        return;
      }
      var d = data.devices[0];
      var label = [d.manufacturer, d.product].filter(Boolean).join(' ') || 'جهاز USB غير معروف';
      var permission = d.permissionGranted ? 'إذن USB ممنوح' : 'إذن USB غير ممنوح';
      setReceiver('حالة الريسيفر: تم رصد جهاز USB (' + label + ')؛ ' + permission + '. لم يتم تأكيد أنه RX50 أو فتح بروتوكول الصيانة.');
      if (deviceStatus) deviceStatus.textContent = 'تم رصد ' + label + ' — VID: ' + d.vendorId + ' / PID: ' + d.productId + '. الواجهات: ' + (d.interfaces || []).length + '.';
    };
    socket.onerror = function () {
      setBridge('تعذر الاتصال');
      setReceiver('تأكد من تشغيل جسر الموقع داخل تطبيق MyMusic Bridge على نفس الهاتف.');
    };
    socket.onclose = function () {
      clearTimeout(timeout);
      setBridge('غير متصل');
      if (receiverState) setReceiver('حالة الريسيفر: انقطع اتصال تطبيق MyMusic Bridge.');
    };
  }
  button.addEventListener('click', connect);
  if (askAI) askAI.addEventListener('click', async function () {
    if (!latestSnapshot) {
      if (aiStatus) aiStatus.textContent = 'لا توجد بيانات USB بعد. افتح تطبيق Bridge، وافحص USB، وشغّل جسر الموقع ثم اتصل به من هنا.';
      return;
    }
    if (aiStatus) aiStatus.textContent = 'جارٍ إرسال بيانات USB التي رصدها الهاتف إلى مساعد ChatGPT...';
    if (aiResult) aiResult.textContent = '';
    askAI.disabled = true;
    var prompt = 'أنت فني تشخيص أجهزة داخل MyMusic. حلل بيانات USB التالية فقط. حدد ما يمكن استنتاجه وما لا يمكن تأكيده، واطلب صورة ملصق الجهاز أو رقم اللوحة عند الحاجة. لا تخمن موديل الريسيفر من VID/PID وحدهما، ولا تدّع فتح بروتوكول الصيانة أو قراءة الفلاش أو تعديل الإعدادات. لا تقترح Firmware إلا بعد تطابق الموديل واللوحة ومصدر رسمي موثوق. اشرح الخطوة الآمنة التالية بالعربية. بيانات USB: ' + JSON.stringify(latestSnapshot);
    try {
      var response = await fetch('/api/openai', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({prompt:prompt,maxOutputTokens:1800})});
      var result = await response.json().catch(function(){return {};});
      if (!response.ok || !result.text) throw new Error(result.error || 'خدمة ChatGPT غير متاحة حالياً.');
      if (aiResult) aiResult.textContent = result.text;
      if (aiStatus) aiStatus.textContent = 'اكتمل تحليل بيانات USB. هذا تشخيص للبيانات المكتشفة فقط، وليس تحكماً أو تحديثاً للجهاز.';
    } catch (error) {
      if (aiStatus) aiStatus.textContent = 'تعذر التحليل: ' + error.message;
    } finally { askAI.disabled = false; }
  });

  window.addEventListener('beforeunload', function () { if (socket) socket.close(); });
})();
