package com.kavachpause.app.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.kavachpause.app.data.AppLanguage
import com.kavachpause.app.data.model.AnalysisResult
import com.kavachpause.app.data.model.AnalyzeRequest
import com.kavachpause.app.data.remote.KavachApiService
import com.kavachpause.app.domain.SafetyFallback
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class MicStatus {
    NOT_REQUESTED,
    GRANTED,
    DENIED,
    LISTENING,
    UNSUPPORTED
}

data class KavachUiState(
    val language: AppLanguage = AppLanguage.EN,
    val largeText: Boolean = false,
    val backendBaseUrl: String = KavachApiService.DEFAULT_BASE_URL,
    val micStatus: MicStatus = MicStatus.NOT_REQUESTED,
    val isListening: Boolean = false,
    val transcript: String = "",
    val isAnalyzing: Boolean = false,
    val analysisResult: AnalysisResult? = null,
    val statusMessage: String? = null
)

class KavachViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(KavachUiState())
    val uiState: StateFlow<KavachUiState> = _uiState.asStateFlow()

    fun setLanguage(language: AppLanguage) {
        _uiState.update { it.copy(language = language) }
    }

    fun toggleLargeText() {
        _uiState.update { it.copy(largeText = !it.largeText) }
    }

    fun setBackendBaseUrl(url: String) {
        val cleaned = url.trim().ifEmpty { KavachApiService.DEFAULT_BASE_URL }
        _uiState.update { it.copy(backendBaseUrl = cleaned) }
    }

    fun updateMicStatus(status: MicStatus, listening: Boolean = false, message: String? = null) {
        _uiState.update {
            it.copy(
                micStatus = status,
                isListening = listening,
                statusMessage = message
            )
        }
    }

    fun setTranscript(text: String) {
        _uiState.update { it.copy(transcript = text) }
    }

    fun appendTranscriptSegment(segment: String) {
        val clean = segment.trim()
        if (clean.isEmpty()) return
        _uiState.update { current ->
            val updated = if (current.transcript.isBlank()) clean else "${current.transcript.trimEnd()} $clean"
            current.copy(transcript = updated)
        }
    }

    fun clearTranscript() {
        _uiState.update {
            it.copy(transcript = "", analysisResult = null, statusMessage = null)
        }
    }

    fun analyzeTranscript() {
        val text = _uiState.value.transcript.trim()
        if (text.isEmpty() || _uiState.value.isAnalyzing) return

        val baseUrl = _uiState.value.backendBaseUrl
        _uiState.update { it.copy(isAnalyzing = true, statusMessage = null) }

        viewModelScope.launch {
            val result = try {
                val api = KavachApiService.create(baseUrl)
                val response = api.analyze(AnalyzeRequest(transcript = text))
                if (response.isSuccessful) {
                    val validated = SafetyFallback.validateDto(response.body()?.analysis)
                    validated ?: SafetyFallback.analyzeLocally(
                        text,
                        "Server returned malformed data — using deterministic fallback."
                    )
                } else {
                    val err = response.body()?.error
                        ?: "Server returned ${response.code()} — using deterministic fallback."
                    SafetyFallback.analyzeLocally(text, err)
                }
            } catch (e: Exception) {
                SafetyFallback.analyzeLocally(
                    text,
                    "Network/timeout error (${e.javaClass.simpleName}) — using deterministic fallback."
                )
            }

            _uiState.update {
                it.copy(isAnalyzing = false, analysisResult = result)
            }
        }
    }
}
