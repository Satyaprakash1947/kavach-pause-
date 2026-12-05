package com.kavachpause.app.domain

import com.kavachpause.app.data.model.AnalysisDto
import com.kavachpause.app.data.model.AnalysisResult
import com.kavachpause.app.data.model.AnalysisSource
import com.kavachpause.app.data.model.EvidenceItem

object SafetyFallback {
    private val validStages = setOf(
        "1_TRUST",
        "2_PRESSURE",
        "3_ISOLATION",
        "4_FINANCIAL",
        "5_RECOVERY"
    )
    private val validRisks = setOf("LOW", "MODERATE", "HIGH", "CRITICAL")
    private val validRoutes = setOf("CHAKSHU_PRE_LOSS", "BANK_FIRST", "BANK_AND_1930")

    fun validateDto(dto: AnalysisDto?): AnalysisResult? {
        if (dto == null) return null
        val stage = dto.stage?.takeIf { it in validStages } ?: return null
        val riskLevel = dto.riskLevel?.takeIf { it in validRisks } ?: return null
        val recoveryRoute = dto.recoveryRoute?.takeIf { it in validRoutes } ?: return null
        val scamPattern = dto.scamPattern?.trim()?.takeIf { it.isNotEmpty() } ?: return null
        val summary = dto.summary?.trim()?.takeIf { it.isNotEmpty() } ?: return null
        val calmScript = dto.calmVoiceScript?.trim()?.takeIf { it.isNotEmpty() } ?: return null
        val guardianMsg = dto.guardianMessage?.trim()?.takeIf { it.isNotEmpty() } ?: return null

        val evidence = dto.evidence
            ?.filter {
                it.excerpt.isNotBlank() && it.signal.isNotBlank() && it.explanation.isNotBlank()
            } ?: return null

        val actions = dto.recommendedActions
            ?.map { it.trim() }
            ?.filter { it.isNotEmpty() }
            ?.takeIf { it.isNotEmpty() } ?: return null

        return AnalysisResult(
            stage = stage,
            riskLevel = riskLevel,
            scamPattern = scamPattern,
            summary = summary,
            evidence = evidence,
            calmVoiceScript = calmScript,
            recommendedActions = actions,
            guardianMessage = guardianMsg,
            recoveryRoute = recoveryRoute,
            source = AnalysisSource.GEMINI
        )
    }

    /**
     * Deterministic fallback when backend/Gemini is unreachable, times out, or returns invalid data.
     * Never classifies an authority name alone (CBI, RBI, HDFC, Police) as proof of fraud.
     */
    fun analyzeLocally(
        transcript: String,
        reason: String = "Backend unavailable — using deterministic safety fallback."
    ): AnalysisResult {
        val text = transcript.trim()
        val lower = text.lowercase()

        val threatRegexes = listOf(
            Regex("\\barrest\\b"),
            Regex("\\bwarrant\\b"),
            Regex("\\bfir\\b"),
            Regex("\\bfreeze\\b.*\\baccount"),
            Regex("\\bwithin\\s+\\d+\\s*(min|minute|hour)"),
            Regex("\\baccident\\b")
        )
        val isolationRegexes = listOf(
            Regex("\\bdo not\\s+(tell|speak|talk|inform|call|hang up)\\b"),
            Regex("\\bdon't\\s+(tell|speak|talk|inform|call|hang up)\\b"),
            Regex("\\block\\s+(your|the)\\s+(room|door)\\b"),
            Regex("\\bstay on\\s+(this|the)?\\s*(call|video|skype|whatsapp)\\b"),
            Regex("\\bconfidential\\b")
        )
        val credentialRegexes = listOf(
            Regex("\\botp\\b"),
            Regex("\\bpin\\b"),
            Regex("\\bcvv\\b"),
            Regex("\\bpassword\\b"),
            Regex("\\banydesk\\b"),
            Regex("\\bteamviewer\\b")
        )
        val paymentRegexes = listOf(
            Regex("\\btransfer\\b"),
            Regex("\\bupi\\b"),
            Regex("\\brtgs\\b"),
            Regex("\\bescrow\\b"),
            Regex("\\bsend\\s*(₹|rs\\.?|inr|\\d)")
        )
        val moneyLostRegexes = listOf(
            Regex("\\btransferred\\b"),
            Regex("\\bdeducted\\b"),
            Regex("\\bdebited\\b"),
            Regex("\\bmoney\\s+(lost|gone|debited|deducted)\\b")
        )

        val explicitAntiScam = Regex("\\b(do not|don't|never)\\s+share\\s+(your\\s+)?(otp|pin|cvv|password)\\b").containsMatchIn(lower) ||
            lower.contains("official banking app")
        val explicitNoLoss = Regex("\\b(no money|did not transfer|before transferring|ended the call)\\b").containsMatchIn(lower)

        val hasThreat = threatRegexes.any { it.containsMatchIn(lower) }
        val hasIsolation = isolationRegexes.any { it.containsMatchIn(lower) }
        val hasCredReq = !explicitAntiScam && credentialRegexes.any { it.containsMatchIn(lower) }
        val hasPayment = !explicitNoLoss && paymentRegexes.any { it.containsMatchIn(lower) }
        val hasMoneyLost = !explicitNoLoss && moneyLostRegexes.any { it.containsMatchIn(lower) }

        val evidence = mutableListOf<EvidenceItem>()
        if (hasThreat) {
            evidence.add(
                EvidenceItem(
                    excerpt = findExcerpt(text, threatRegexes),
                    signal = "Threat or Extreme Urgency",
                    explanation = "Uses fear, legal threats, or deadlines to prevent calm verification."
                )
            )
        }
        if (hasIsolation) {
            evidence.add(
                EvidenceItem(
                    excerpt = findExcerpt(text, isolationRegexes),
                    signal = "Secrecy or Isolation",
                    explanation = "Pressures you not to hang up or consult family."
                )
            )
        }
        if (hasCredReq) {
            evidence.add(
                EvidenceItem(
                    excerpt = findExcerpt(text, credentialRegexes),
                    signal = "Credential or Remote-Access Request",
                    explanation = "Requests OTPs, PINs, passwords, or screen-sharing apps."
                )
            )
        }
        if (hasPayment || hasMoneyLost) {
            evidence.add(
                EvidenceItem(
                    excerpt = findExcerpt(text, paymentRegexes + moneyLostRegexes),
                    signal = if (hasMoneyLost) "Reported Financial Loss" else "Payment Demand",
                    explanation = if (hasMoneyLost) "Indicates funds may already be debited." else "Pressures for an immediate transfer or escrow payment."
                )
            )
        }

        val stage: String
        val riskLevel: String
        val scamPattern: String
        val recoveryRoute: String

        when {
            hasMoneyLost -> {
                stage = "5_RECOVERY"
                riskLevel = "CRITICAL"
                scamPattern = "Reported Financial Loss / Unauthorized Debit"
                recoveryRoute = "BANK_AND_1930"
            }
            hasCredReq && (hasThreat || hasIsolation) -> {
                stage = "4_FINANCIAL"
                riskLevel = "CRITICAL"
                scamPattern = "Credential / Remote-Access Compromise Risk"
                recoveryRoute = if (Regex("\\b(shared|gave|read out|installed)\\b").containsMatchIn(lower)) "BANK_FIRST" else "CHAKSHU_PRE_LOSS"
            }
            hasPayment && (hasThreat || hasIsolation) -> {
                stage = "4_FINANCIAL"
                riskLevel = "CRITICAL"
                scamPattern = "Coerced Payment Demand"
                recoveryRoute = "CHAKSHU_PRE_LOSS"
            }
            hasIsolation && hasThreat -> {
                stage = "3_ISOLATION"
                riskLevel = "CRITICAL"
                scamPattern = "Coercion + Isolation Pattern"
                recoveryRoute = "CHAKSHU_PRE_LOSS"
            }
            hasIsolation -> {
                stage = "3_ISOLATION"
                riskLevel = "HIGH"
                scamPattern = "Secrecy & Isolation Pressure"
                recoveryRoute = "CHAKSHU_PRE_LOSS"
            }
            hasThreat -> {
                stage = "2_PRESSURE"
                riskLevel = "HIGH"
                scamPattern = "Fear & Urgency Pressure"
                recoveryRoute = "CHAKSHU_PRE_LOSS"
            }
            explicitAntiScam -> {
                stage = "1_TRUST"
                riskLevel = "LOW"
                scamPattern = "Standard Security Notice (Verify via Official App)"
                recoveryRoute = "CHAKSHU_PRE_LOSS"
            }
            else -> {
                stage = "1_TRUST"
                riskLevel = "LOW"
                scamPattern = "No Clear Manipulation Signals Detected"
                recoveryRoute = "CHAKSHU_PRE_LOSS"
                if (evidence.isEmpty()) {
                    evidence.add(
                        EvidenceItem(
                            excerpt = text.take(140),
                            signal = "Unverified Claim",
                            explanation = "An authority or bank name alone does not prove fraud; verify via official channels."
                        )
                    )
                }
            }
        }

        val actions = when (recoveryRoute) {
            "BANK_AND_1930" -> listOf(
                "Contact your bank or payment provider immediately via the number on your card.",
                "Call National Cyber Crime Helpline 1930 promptly with your transaction ID.",
                "Report at cybercrime.gov.in and keep screenshots."
            )
            "BANK_FIRST" -> listOf(
                "Call your bank immediately via the official number on your card back to freeze access.",
                "Uninstall any remote-access app (e.g., AnyDesk) and change passwords from a clean device.",
                "Report the caller number on Sanchar Saathi Chakshu."
            )
            else -> listOf(
                "Do not share OTPs, PINs, passwords, or transfer money.",
                "Verify independently using a saved contact or official app.",
                "Report suspicious numbers on Sanchar Saathi Chakshu."
            )
        }

        return AnalysisResult(
            stage = stage,
            riskLevel = riskLevel,
            scamPattern = scamPattern,
            summary = "Basic deterministic check completed. Verify unexpected calls through an official, independent channel.",
            evidence = evidence,
            calmVoiceScript = if (riskLevel == "CRITICAL" || riskLevel == "HIGH") {
                "Pause right now. Take a slow breath. Hang up, do not send money or OTPs, and call a trusted family member."
            } else {
                "Stay calm and verify independently through your official app or saved number."
            },
            recommendedActions = actions,
            guardianMessage = "KavachPause Alert: I received a suspicious call or message and am pausing to verify. Please call me.",
            recoveryRoute = recoveryRoute,
            source = AnalysisSource.FALLBACK,
            fallbackReason = reason
        )
    }

    private fun findExcerpt(text: String, patterns: List<Regex>): String {
        val sentences = text.split(Regex("(?<=[.!?])\\s+|\\n+")).filter { it.isNotBlank() }
        for (s in sentences) {
            val trimmed = s.trim()
            if (patterns.any { it.containsMatchIn(trimmed.lowercase()) }) {
                return trimmed.take(180)
            }
        }
        return text.take(160)
    }
}
