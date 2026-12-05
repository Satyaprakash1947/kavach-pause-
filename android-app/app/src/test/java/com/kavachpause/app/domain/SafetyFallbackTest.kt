package com.kavachpause.app.domain

import com.kavachpause.app.data.model.AnalysisDto
import com.kavachpause.app.data.model.AnalysisSource
import com.kavachpause.app.data.model.EvidenceItem
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class SafetyFallbackTest {

    @Test
    fun `authority name alone stays LOW risk`() {
        val res = SafetyFallback.analyzeLocally(
            "Hello, this is Inspector Sharma from CBI Mumbai regarding a routine verification."
        )
        assertEquals("LOW", res.riskLevel)
        assertEquals("1_TRUST", res.stage)
        assertEquals(AnalysisSource.FALLBACK, res.source)
    }

    @Test
    fun `legitimate bank alert with anti-OTP warning stays LOW risk`() {
        val res = SafetyFallback.analyzeLocally(
            "HDFC Bank Alert: Rs 18,400 transaction on hold. Do not share OTP, PIN, or CVV with anyone."
        )
        assertEquals("LOW", res.riskLevel)
        assertEquals("1_TRUST", res.stage)
        assertEquals("CHAKSHU_PRE_LOSS", res.recoveryRoute)
    }

    @Test
    fun `digital arrest threat plus isolation plus payment escalates to CRITICAL`() {
        val res = SafetyFallback.analyzeLocally(
            "An arrest warrant is issued. Lock your room door, stay on video, and transfer 250000 to escrow."
        )
        assertEquals("CRITICAL", res.riskLevel)
        assertEquals("4_FINANCIAL", res.stage)
    }

    @Test
    fun `validateDto rejects malformed payload and accepts valid payload`() {
        assertNull(SafetyFallback.validateDto(null))
        assertNull(
            SafetyFallback.validateDto(
                AnalysisDto(
                    stage = "INVALID",
                    riskLevel = "HIGH",
                    scamPattern = "Test",
                    summary = "Test",
                    evidence = emptyList(),
                    calmVoiceScript = "Calm",
                    recommendedActions = listOf("Stop"),
                    guardianMessage = "Help",
                    recoveryRoute = "CHAKSHU_PRE_LOSS"
                )
            )
        )

        val valid = SafetyFallback.validateDto(
            AnalysisDto(
                stage = "2_PRESSURE",
                riskLevel = "HIGH",
                scamPattern = "Urgency",
                summary = "Artificial deadline",
                evidence = listOf(EvidenceItem("within 30 minutes", "Urgency", "Deadline")),
                calmVoiceScript = "Take a breath.",
                recommendedActions = listOf("Hang up."),
                guardianMessage = "Call me.",
                recoveryRoute = "CHAKSHU_PRE_LOSS"
            )
        )
        assertNotNull(valid)
        assertEquals(AnalysisSource.GEMINI, valid?.source)
    }
}
