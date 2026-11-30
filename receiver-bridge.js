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
  window.addEventListener('beforeunload', function () { if (socket) socket.close(); });
})();
