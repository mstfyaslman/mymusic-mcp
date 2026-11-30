package com.mymusic.translator
import android.app.Activity
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.hardware.usb.UsbConstants
import android.hardware.usb.UsbManager
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.core.content.ContextCompat
import org.java_websocket.WebSocket
import org.java_websocket.server.WebSocketServer
import org.json.JSONArray
import org.json.JSONObject
import java.net.InetAddress
import java.net.InetSocketAddress
class ReceiverBridgeActivity : Activity() {
    private lateinit var usb: UsbManager
    private lateinit var output: TextView
    private var server: WebSocketServer? = null
    private val permissionAction = "com.mymusic.translator.USB_PERMISSION"
    private val permissionReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            if (intent.action == permissionAction) {
                val granted = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)
                output.text = if (granted) "تم منح إذن USB من Android.\n" else "لم يتم منح إذن USB.\n"
                refreshDevices()
            }
        }
    }
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        usb = getSystemService(Context.USB_SERVICE) as UsbManager
        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(24,28,24,24) }
        root.addView(TextView(this).apply { text = "MyMusic Receiver Bridge\n\nوصّل الريسيفر بالهاتف باستخدام محول USB OTG، ثم افحص الأجهزة ووافق على إذن Android."; textSize = 18f; gravity = Gravity.CENTER })
        root.addView(Button(this).apply { text = "فحص USB وطلب الإذن"; setOnClickListener { requestUsbPermissions() } })
        root.addView(Button(this).apply { text = "تشغيل جسر الموقع"; setOnClickListener { startBridge() } })
        root.addView(Button(this).apply { text = "إيقاف جسر الموقع"; setOnClickListener { stopBridge() } })
        output = TextView(this).apply { textSize = 14f; setTextIsSelectable(true); text = "لم يتم الفحص بعد." }
        root.addView(ScrollView(this).apply { addView(output) }, LinearLayout.LayoutParams(-1,0,1f))
        setContentView(root)
        ContextCompat.registerReceiver(this, permissionReceiver, IntentFilter(permissionAction), ContextCompat.RECEIVER_NOT_EXPORTED)
        refreshDevices()
    }
    private fun requestUsbPermissions() {
        val devices = usb.deviceList.values.toList()
        if (devices.isEmpty()) {
            output.text = "لم يعثر Android على جهاز USB. تأكد من كابل OTG والطاقة وأن الريسيفر موصول بمنفذ USB المناسب."
            publish(); return
        }
        devices.filterNot { usb.hasPermission(it) }.forEachIndexed { index, device ->
            val intent = Intent(permissionAction).setPackage(packageName)
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0
            val pending = PendingIntent.getBroadcast(this, device.deviceId + index, intent, flags)
            usb.requestPermission(device, pending)
        }
        refreshDevices()
    }
    private fun refreshDevices() {
        val devices = usb.deviceList.values
        output.text = if (devices.isEmpty()) {
            "لا توجد أجهزة USB مرئية لنظام Android حالياً. قد يكون الكابل للشحن فقط أو الهاتف لا يدعم USB Host/OTG."
        } else devices.joinToString("\n\n") { d ->
            "USB ${d.deviceName}\nالشركة: ${d.manufacturerName ?: "غير معلومة"}\nالمنتج: ${d.productName ?: "غير معلوم"}\nVID: ${d.vendorId} · PID: ${d.productId}\nإذن Android: ${if (usb.hasPermission(d)) "ممنوح" else "مطلوب"}\nواجهات USB: ${d.interfaceCount}"
        }
        publish()
    }
    private fun snapshot(): JSONObject {
        val array = JSONArray()
        usb.deviceList.values.forEach { d ->
            val interfaces = JSONArray()
            for (i in 0 until d.interfaceCount) {
                val intf = d.getInterface(i)
                val endpoints = JSONArray()
                for (e in 0 until intf.endpointCount) {
                    val ep = intf.getEndpoint(e)
                    val type = when (ep.type) {
                        UsbConstants.USB_ENDPOINT_XFER_BULK -> "bulk"
                        UsbConstants.USB_ENDPOINT_XFER_INT -> "interrupt"
                        UsbConstants.USB_ENDPOINT_XFER_ISOC -> "iso"
                        else -> "control"
                    }
                    endpoints.put(JSONObject().put("type", type).put("direction", if (ep.direction == UsbConstants.USB_DIR_IN) "in" else "out").put("maxPacketSize", ep.maxPacketSize))
                }
                interfaces.put(JSONObject().put("class", intf.interfaceClass).put("subclass", intf.interfaceSubclass).put("protocol", intf.interfaceProtocol).put("endpoints", endpoints))
            }
            array.put(JSONObject().put("deviceName", d.deviceName).put("vendorId", d.vendorId).put("productId", d.productId)
                .put("manufacturer", d.manufacturerName ?: JSONObject.NULL).put("product", d.productName ?: JSONObject.NULL)
                .put("deviceClass", d.deviceClass).put("permissionGranted", usb.hasPermission(d)).put("interfaces", interfaces))
        }
        return JSONObject().put("type", "usb_snapshot").put("bridge", "mymusic-android-usb")
            .put("timestamp", System.currentTimeMillis()).put("devices", array)
    }
    private fun publish() {
        val payload = snapshot().toString()
        server?.connections?.filter { it.isOpen }?.forEach { it.send(payload) }
    }
    private fun startBridge() {
        if (server != null) return
        try {
            server = object : WebSocketServer(InetSocketAddress(InetAddress.getByName("127.0.0.1"),8765)) {
                override fun onOpen(conn: WebSocket, handshake: org.java_websocket.handshake.ClientHandshake) { conn.send(snapshot().toString()) }
                override fun onClose(conn: WebSocket, code: Int, reason: String, remote: Boolean) {}
                override fun onMessage(conn: WebSocket, message: String) { if (message == "scan") conn.send(snapshot().toString()) }
                override fun onError(conn: WebSocket?, ex: Exception) { runOnUiThread { output.append("\nBridge error: ${ex.message}") } }
                override fun onStart() { runOnUiThread { output.append("\nجسر الموقع يعمل على 127.0.0.1:8765") } }
            }.also { it.start() }
        } catch (e: Exception) { output.append("\nتعذر تشغيل جسر الموقع: ${e.message}") }
    }
    private fun stopBridge() {
        try { server?.stop(500) } catch (_: Exception) {}
        server = null
        output.append("\nتم إيقاف جسر الموقع.")
    }
    override fun onDestroy() {
        stopBridge()
        try { unregisterReceiver(permissionReceiver) } catch (_: Exception) {}
        super.onDestroy()
    }
}
