package com.kavachpause.app.screening

enum class ScreeningDecision {
    ALLOW,
    ALLOW_WITH_WARNING,
    SILENCE_CALL
}

data class ScreeningOutcome(
    val decision: ScreeningDecision,
    val reason: String,
    val isUnknownNumber: Boolean
)

/**
 * Fast local call-metadata screening logic (<1ms) for Android's 5-second CallScreeningService limit.
 * - Never calls Gemini API inside the screening callback.
 * - Never treats an unknown number alone as proof of fraud.
 * - Never claims access to cellular call audio.
 */
object CallScreeningEngine {
    // Synthetic known-scam demo prefixes/numbers only; real deployments use user/synced local blocklists
    private val syntheticFlaggedNumbers = setOf(
        "+911409990001",
        "1409990001"
    )

    fun evaluateIncomingMetadata(
        rawNumber: String?,
        verificationStatus: Int, // Connection.VERIFICATION_STATUS_* (0=not verified, 1=passed, 2=failed)
        silenceUnknownCallers: Boolean = false
    ): ScreeningOutcome {
        val normalized = rawNumber?.replace(Regex("[\\s-]"), "").orEmpty()
        if (normalized.isEmpty()) {
            return ScreeningOutcome(
                decision = if (silenceUnknownCallers) ScreeningDecision.SILENCE_CALL else ScreeningDecision.ALLOW_WITH_WARNING,
                reason = "Hidden or unavailable caller ID. Unknown numbers are not automatically proof of fraud.",
                isUnknownNumber = true
            )
        }

        if (normalized in syntheticFlaggedNumbers) {
            return ScreeningOutcome(
                decision = ScreeningDecision.SILENCE_CALL,
                reason = "Matched local flagged scam-demo number.",
                isUnknownNumber = false
            )
        }

        // Verification status 2 == VERIFICATION_STATUS_FAILED (STIR/SHAKEN / carrier check failed)
        if (verificationStatus == 2) {
            return ScreeningOutcome(
                decision = ScreeningDecision.ALLOW_WITH_WARNING,
                reason = "Network caller verification failed. Caller ID may be spoofed—verify independently.",
                isUnknownNumber = false
            )
        }

        return ScreeningOutcome(
            decision = ScreeningDecision.ALLOW,
            reason = "No local scam-list match. Stay alert to urgency, secrecy, or payment demands.",
            isUnknownNumber = false
        )
    }
}
