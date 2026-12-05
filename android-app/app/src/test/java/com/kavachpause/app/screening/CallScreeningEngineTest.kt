package com.kavachpause.app.screening

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class CallScreeningEngineTest {

    @Test
    fun `hidden or unknown caller is not automatically blocked`() {
        val outcome = CallScreeningEngine.evaluateIncomingMetadata(
            rawNumber = null,
            verificationStatus = 0,
            silenceUnknownCallers = false
        )
        assertEquals(ScreeningDecision.ALLOW_WITH_WARNING, outcome.decision)
        assertTrue(outcome.isUnknownNumber)
    }

    @Test
    fun `failed network verification triggers warning`() {
        val outcome = CallScreeningEngine.evaluateIncomingMetadata(
            rawNumber = "+919876543210",
            verificationStatus = 2
        )
        assertEquals(ScreeningDecision.ALLOW_WITH_WARNING, outcome.decision)
        assertFalse(outcome.isUnknownNumber)
    }

    @Test
    fun `ordinary unknown number is allowed without false fraud assumption`() {
        val outcome = CallScreeningEngine.evaluateIncomingMetadata(
            rawNumber = "+919876543210",
            verificationStatus = 1
        )
        assertEquals(ScreeningDecision.ALLOW, outcome.decision)
    }
}
