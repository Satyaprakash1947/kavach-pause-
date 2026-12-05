package com.kavachpause.app.ui.screens

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import com.kavachpause.app.data.model.AnalysisSource
import com.kavachpause.app.ui.KavachUiState
import com.kavachpause.app.ui.MicStatus
import com.kavachpause.app.ui.theme.Amber400
import com.kavachpause.app.ui.theme.Emerald400
import com.kavachpause.app.ui.theme.Navy900
import com.kavachpause.app.ui.theme.Navy950
import com.kavachpause.app.ui.theme.Rose500
import com.kavachpause.app.ui.theme.Slate800
import com.kavachpause.app.ui.theme.Teal400
import com.kavachpause.app.ui.theme.Teal500

@Composable
fun LiveProtectionScreen(
    state: KavachUiState,
    onMicStatusChange: (MicStatus, Boolean, String?) -> Unit,
    onTranscriptChange: (String) -> Unit,
    onAppendSegment: (String) -> Unit,
    onClearTranscript: () -> Unit,
    onAnalyze: () -> Unit,
    onOpenPermissions: () -> Unit,
    onOpenRecovery: () -> Unit
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    var recognizer by remember { mutableStateOf<SpeechRecognizer?>(null) }

    fun stopListening() {
        try {
            recognizer?.stopListening()
            recognizer?.destroy()
        } catch (_: Exception) {
        }
        recognizer = null
        val granted = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.RECORD_AUDIO
        ) == PackageManager.PERMISSION_GRANTED
        onMicStatusChange(
            if (granted) MicStatus.GRANTED else MicStatus.NOT_REQUESTED,
            false,
            null
        )
    }

    fun startSpeechCapture() {
        if (!SpeechRecognizer.isRecognitionAvailable(context)) {
            onMicStatusChange(
                MicStatus.UNSUPPORTED,
                false,
                "On-device speech recognition is unavailable. Type or paste text below."
            )
            return
        }

        val sr = SpeechRecognizer.createSpeechRecognizer(context)
        sr.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) {
                onMicStatusChange(MicStatus.LISTENING, true, null)
            }
            override fun onBeginningOfSpeech() {}
            override fun onRmsChanged(rmsdB: Float) {}
            override fun onBufferReceived(buffer: ByteArray?) {}
            override fun onEndOfSpeech() {}
            override fun onError(error: Int) {
                onMicStatusChange(MicStatus.GRANTED, false, "Speech capture stopped (code $error).")
            }
            override fun onResults(results: Bundle?) {
                val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                val text = matches?.firstOrNull()
                if (!text.isNullOrBlank()) {
                    onAppendSegment(text)
                }
                onMicStatusChange(MicStatus.GRANTED, false, null)
            }
            override fun onPartialResults(partialResults: Bundle?) {}
            override fun onEvent(eventType: Int, params: Bundle?) {}
        })

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, state.language.bcp47)
            putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
        }

        recognizer = sr
        sr.startListening(intent)
        onMicStatusChange(MicStatus.LISTENING, true, null)
    }

    val permLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            startSpeechCapture()
        } else {
            onMicStatusChange(
                MicStatus.DENIED,
                false,
                "Microphone permission denied. You can still type or paste a transcript."
            )
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            stopListening()
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(
            text = "Live Protection (Mic Simulation)",
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Mic status: ${state.micStatus.name} • Does not access cellular call audio or save raw audio.",
            style = MaterialTheme.typography.bodySmall,
            color = Teal400
        )

        state.statusMessage?.let { msg ->
            Card(
                colors = CardDefaults.cardColors(containerColor = Navy900),
                border = BorderStroke(1.dp, Amber400.copy(alpha = 0.5f))
            ) {
                Text(
                    text = msg,
                    modifier = Modifier.padding(12.dp),
                    style = MaterialTheme.typography.bodySmall,
                    color = Amber400
                )
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Button(
                onClick = {
                    val granted = ContextCompat.checkSelfPermission(
                        context,
                        Manifest.permission.RECORD_AUDIO
                    ) == PackageManager.PERMISSION_GRANTED
                    if (granted) startSpeechCapture() else permLauncher.launch(Manifest.permission.RECORD_AUDIO)
                },
                enabled = !state.isListening,
                colors = ButtonDefaults.buttonColors(containerColor = Teal500, contentColor = Navy950),
                modifier = Modifier
                    .weight(1f)
                    .height(48.dp)
            ) {
                Icon(Icons.Default.Mic, contentDescription = null)
                Spacer(modifier = Modifier.width(6.dp))
                Text("Start Listening", fontWeight = FontWeight.Bold)
            }

            OutlinedButton(
                onClick = { stopListening() },
                enabled = state.isListening,
                modifier = Modifier
                    .weight(1f)
                    .height(48.dp)
            ) {
                Icon(Icons.Default.Stop, contentDescription = null)
                Spacer(modifier = Modifier.width(6.dp))
                Text("Stop Listening")
            }
        }

        OutlinedTextField(
            value = state.transcript,
            onValueChange = onTranscriptChange,
            label = { Text("Transcript (editable)") },
            minLines = 4,
            modifier = Modifier.fillMaxWidth()
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            OutlinedButton(
                onClick = onClearTranscript,
                enabled = state.transcript.isNotEmpty(),
                modifier = Modifier.height(48.dp)
            ) {
                Text("Clear")
            }
            Button(
                onClick = onAnalyze,
                enabled = state.transcript.isNotBlank() && !state.isAnalyzing,
                colors = ButtonDefaults.buttonColors(containerColor = Teal500, contentColor = Navy950),
                modifier = Modifier
                    .weight(1f)
                    .height(48.dp)
            ) {
                if (state.isAnalyzing) {
                    CircularProgressIndicator(
                        color = Navy950,
                        strokeWidth = 2.dp,
                        modifier = Modifier.height(18.dp).width(18.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                }
                Text("Analyze Conversation", fontWeight = FontWeight.Bold)
            }
        }

        OutlinedButton(
            onClick = onOpenPermissions,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Privacy & Permission Details")
        }

        state.analysisResult?.let { res ->
            val riskColor = when (res.riskLevel) {
                "CRITICAL", "HIGH" -> Rose500
                "MODERATE" -> Amber400
                else -> Emerald400
            }
            Card(
                colors = CardDefaults.cardColors(containerColor = Navy900),
                border = BorderStroke(1.dp, riskColor.copy(alpha = 0.5f)),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = "${res.riskLevel} RISK • Stage ${res.stage}",
                        color = riskColor,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = if (res.source == AnalysisSource.GEMINI) "Gemini AI Verified" else "Deterministic Fallback",
                        style = MaterialTheme.typography.labelMedium,
                        color = Teal400
                    )
                    res.fallbackReason?.let {
                        Text(it, style = MaterialTheme.typography.bodySmall, color = Amber400)
                    }
                    Text(res.scamPattern, fontWeight = FontWeight.Bold, color = Color.White)
                    Text(res.summary, style = MaterialTheme.typography.bodySmall)
                    Text("Calm Script: \"${res.calmVoiceScript}\"", color = Color(0xFFCCFBF1))
                    res.recommendedActions.forEachIndexed { i, act ->
                        Text("${i + 1}. $act", style = MaterialTheme.typography.bodySmall)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = { clipboard.setText(AnnotatedString(res.guardianMessage)) }
                        ) {
                            Text("Copy Guardian Ping")
                        }
                        OutlinedButton(onClick = onOpenRecovery) {
                            Text("Recovery Steps")
                        }
                    }
                }
            }
        }
    }
}
