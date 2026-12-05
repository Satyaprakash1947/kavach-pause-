package com.kavachpause.app.data.model

data class AnalyzeRequest(
    val transcript: String
)

data class EvidenceItem(
    val excerpt: String,
    val signal: String,
    val explanation: String
)

data class AnalysisDto(
    val stage: String?,
    val riskLevel: String?,
    val scamPattern: String?,
    val summary: String?,
    val evidence: List<EvidenceItem>?,
    val calmVoiceScript: String?,
    val recommendedActions: List<String>?,
    val guardianMessage: String?,
    val recoveryRoute: String?
)

data class AnalyzeResponse(
    val analysis: AnalysisDto?,
    val error: String?
)

data class HealthResponse(
    val ok: Boolean?,
    val geminiConfigured: Boolean?
)

enum class AnalysisSource {
    GEMINI,
    FALLBACK
}

data class AnalysisResult(
    val stage: String,
    val riskLevel: String,
    val scamPattern: String,
    val summary: String,
    val evidence: List<EvidenceItem>,
    val calmVoiceScript: String,
    val recommendedActions: List<String>,
    val guardianMessage: String,
    val recoveryRoute: String,
    val source: AnalysisSource,
    val fallbackReason: String? = null
)
