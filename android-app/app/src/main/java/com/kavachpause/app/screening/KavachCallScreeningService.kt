package com.kavachpause.app.screening

import android.app.role.RoleManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.telecom.Call
import android.telecom.CallScreeningService

/**
 * Native Android CallScreeningService.
 * Processes incoming call metadata within Android's 5-second limit using fast local checks only.
 * Does NOT access cellular call audio or call Gemini inside onScreenCall.
 */
class KavachCallScreeningService : CallScreeningService() {

    override fun onScreenCall(callDetails: Call.Details) {
        val rawNumber = callDetails.handle?.schemeSpecificPart
        val verificationStatus = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            callDetails.callerNumberVerificationStatus
        } else {
            0
        }

        val outcome = CallScreeningEngine.evaluateIncomingMetadata(
            rawNumber = rawNumber,
            verificationStatus = verificationStatus,
            silenceUnknownCallers = false
        )

        val responseBuilder = CallResponse.Builder()
            .setDisallowCall(false) // Never auto-block unknown callers
            .setRejectCall(false)
            .setSkipCallLog(false)
            .setSkipNotification(false)

        if (outcome.decision == ScreeningDecision.SILENCE_CALL) {
            responseBuilder.setSilenceCall(true)
        } else {
            responseBuilder.setSilenceCall(false)
        }

        respondToCall(callDetails, responseBuilder.build())
    }

    companion object {
        fun createRoleRequestIntent(context: Context): Intent? {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return null
            val roleManager = context.getSystemService(RoleManager::class.java) ?: return null
            if (!roleManager.isRoleAvailable(RoleManager.ROLE_CALL_SCREENING)) return null
            if (roleManager.isRoleHeld(RoleManager.ROLE_CALL_SCREENING)) return null
            return roleManager.createRequestRoleIntent(RoleManager.ROLE_CALL_SCREENING)
        }
    }
}
