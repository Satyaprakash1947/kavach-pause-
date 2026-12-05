package com.kavachpause.app.realtime

import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.WebSocket
import okhttp3.WebSocketListener

/**
 * WebSocket signaling client connecting to the KavachPause Express /ws/signaling endpoint
 * for protected WebRTC voice sessions.
 */
class WebRtcSignalingClient(
    private val baseUrl: String
) {
    private var webSocket: WebSocket? = null
    private val client = OkHttpClient()

    fun connect(
        sessionId: String,
        token: String,
        onMessage: (String) -> Unit,
        onClosed: (String) -> Unit
    ) {
        val wsBase = baseUrl
            .trimEnd('/')
            .replaceFirst("https://", "wss://")
            .replaceFirst("http://", "ws://")
        val url = "$wsBase/ws/signaling?sessionId=$sessionId&token=$token"
        val req = Request.Builder().url(url).build()

        webSocket = client.newWebSocket(req, object : WebSocketListener() {
            override fun onMessage(webSocket: WebSocket, text: String) {
                onMessage(text)
            }

            override fun onClosed(webSocket: WebSocket, code: Int, reason: String) {
                onClosed(reason.ifEmpty { "Session closed" })
            }

            override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) {
                onClosed(t.message ?: "Signaling connection failed")
            }
        })
    }

    fun sendSignal(jsonPayload: String): Boolean {
        return webSocket?.send(jsonPayload) ?: false
    }

    fun disconnect() {
        webSocket?.close(1000, "User ended session")
        webSocket = null
    }
}
