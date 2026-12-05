import type { AnalysisResult, EvidenceItem, RecoveryRouteId, RiskLevel, StageId } from '../types/kavach';

/**
 * Deterministic basic safety fallback used when Gemini is unavailable or returns invalid output.
 * IMPORTANT: Never classifies an authority name alone (e.g., CBI, RBI, Police, HDFC) as proof of fraud.
 * Escalates only based on combinations of threats, secrecy, isolation, credential requests, and payment demands.
 */
export function runSafetyFallback(
  transcript: string,
  reason = 'AI service unavailable — using basic rule-based safety fallback.',
): AnalysisResult {
  const text = transcript.trim();
  const lower = text.toLowerCase();

  const findExcerpt = (patterns: RegExp[]): string => {
    const sentences = text.split(/(?<=[.!?])\s+|\n+/).filter(Boolean);
    for (const s of sentences) {
      const trimmed = s.trim();
      for (const p of patterns) {
        const match = p.exec(trimmed);
        if (match) {
          if (trimmed.length <= 180) return trimmed;
          const start = Math.max(0, match.index - 60);
          return trimmed.slice(start, start + 180).trim();
        }
      }
    }
    return text.slice(0, 160);
  };

  const threatPatterns = [
    /\barrest\b/i,
    /\bwarrant\b/i,
    /\bfir\b/i,
    /\bobstruct/i,
    /\bfreeze\b.*\baccount/i,
    /\bpolice\b.*\b(reach|station|coming)/i,
    /\bwithin\s+\d+\s*(min|minute|hour)/i,
    /\bimmediately\b/i,
    /\baccident\b/i,
    /\bbleeding\b/i,
  ];

  const isolationPatterns = [
    /\bdo not\s+(tell|speak|talk|inform|call|hang up)\b/i,
    /\bdon't\s+(tell|speak|talk|inform|call|hang up)\b/i,
    /\block\s+(your|the)\s+(room|door)\b/i,
    /\bstay on\s+(this|the)?\s*(call|video|skype|whatsapp)\b/i,
    /\bcamera on\b/i,
    /\bconfidential\b/i,
  ];

  const credentialPatterns = [
    /\botp\b/i,
    /\bpin\b/i,
    /\bcvv\b/i,
    /\bpassword\b/i,
    /\banydesk\b/i,
    /\bteamviewer\b/i,
    /\bscreen\s*shar/i,
  ];

  const paymentPatterns = [
    /\btransfer\b/i,
    /\bupi\b/i,
    /\brtgs\b/i,
    /\bneft\b/i,
    /\bescrow\b/i,
    /\brefund(ed)?\b/i,
    /\bsend\s*(₹|rs\.?|inr|\d)/i,
    /\bpay\b/i,
  ];

  const moneyLostPatterns = [
    /\btransferred\b/i,
    /\bdeducted\b/i,
    /\bdebited\b/i,
    /\bsent\s+(₹|rs\.?|inr|\d)/i,
    /\bmoney\s+(lost|gone|debited|deducted)\b/i,
    /\bunauthorized\s+debit\b/i,
  ];

  const explicitNoLoss =
    /\b(no money|did not transfer|didn't transfer|did not send|didn't send|before transferring|ended the call)\b/i.test(
      lower,
    );
  const explicitNoCreds =
    /\b(did not share|didn't share|no otp|without sharing)\b/i.test(lower);
  const explicitAntiScam =
    /\b(do not|don't|never)\s+share\s+(your\s+)?(otp|pin|cvv|password)\b/i.test(
      lower,
    ) ||
    /\b(never|will never)\s+ask\s+(for\s+)?(your\s+)?(otp|pin|cvv|password)\b/i.test(
      lower,
    ) ||
    /\bofficial banking app\b/i.test(lower);

  const hasThreat = threatPatterns.some((p) => p.test(lower));
  const hasIsolation = isolationPatterns.some((p) => p.test(lower));
  const hasCredentialReq =
    !explicitAntiScam &&
    !explicitNoCreds &&
    credentialPatterns.some((p) => p.test(lower));
  const hasPaymentDemand =
    !explicitNoLoss && paymentPatterns.some((p) => p.test(lower));
  const hasMoneyLost =
    !explicitNoLoss && moneyLostPatterns.some((p) => p.test(lower));

  const evidence: EvidenceItem[] = [];

  if (hasThreat) {
    evidence.push({
      excerpt: findExcerpt(threatPatterns),
      signal: 'Threat or Extreme Urgency',
      explanation:
        'Uses fear, legal threats, or tight deadlines to prevent calm verification.',
    });
  }
  if (hasIsolation) {
    evidence.push({
      excerpt: findExcerpt(isolationPatterns),
      signal: 'Secrecy or Isolation',
      explanation:
        'Pressures you not to hang up or consult family/trusted contacts.',
    });
  }
  if (hasCredentialReq) {
    evidence.push({
      excerpt: findExcerpt(credentialPatterns),
      signal: 'Credential or Remote-Access Request',
      explanation:
        'Requests OTPs, PINs, passwords, or screen-sharing apps that expose accounts.',
    });
  }
  if (hasPaymentDemand || hasMoneyLost) {
    evidence.push({
      excerpt: findExcerpt([...paymentPatterns, ...moneyLostPatterns]),
      signal: hasMoneyLost ? 'Reported Financial Loss' : 'Payment / Transfer Demand',
      explanation: hasMoneyLost
        ? 'Indicates funds may already have been transferred or debited.'
        : 'Pressures for an immediate transfer, UPI payment, or "escrow" deposit.',
    });
  }

  // Determine stage, risk, and recovery route by combination of behavioral signals (never authority name alone)
  let stage: StageId = '1_TRUST';
  let riskLevel: RiskLevel = 'LOW';
  let scamPattern = 'No Clear Manipulation Signals Detected';
  let recoveryRoute: RecoveryRouteId = 'CHAKSHU_PRE_LOSS';

  const signalCount = [
    hasThreat,
    hasIsolation,
    hasCredentialReq,
    hasPaymentDemand,
  ].filter(Boolean).length;

  if (hasMoneyLost) {
    stage = '5_RECOVERY';
    riskLevel = 'CRITICAL';
    scamPattern = 'Reported Financial Loss / Unauthorized Debit';
    recoveryRoute = 'BANK_AND_1930';
  } else if (hasCredentialReq && (hasThreat || hasIsolation || signalCount >= 1)) {
    stage = '4_FINANCIAL';
    riskLevel = 'CRITICAL';
    scamPattern = 'Credential / Remote-Access Compromise Risk';
    recoveryRoute = /\b(shared|gave|read out|installed|entered)\b/i.test(lower)
      ? 'BANK_FIRST'
      : 'CHAKSHU_PRE_LOSS';
  } else if (hasPaymentDemand && (hasThreat || hasIsolation)) {
    stage = '4_FINANCIAL';
    riskLevel = 'CRITICAL';
    scamPattern = 'Coerced Payment Demand';
    recoveryRoute = 'CHAKSHU_PRE_LOSS';
  } else if (hasIsolation && hasThreat) {
    stage = '3_ISOLATION';
    riskLevel = 'CRITICAL';
    scamPattern = 'Coercion + Isolation Pattern';
    recoveryRoute = 'CHAKSHU_PRE_LOSS';
  } else if (hasIsolation) {
    stage = '3_ISOLATION';
    riskLevel = 'HIGH';
    scamPattern = 'Secrecy & Isolation Pressure';
    recoveryRoute = 'CHAKSHU_PRE_LOSS';
  } else if (hasThreat) {
    stage = '2_PRESSURE';
    riskLevel = 'HIGH';
    scamPattern = 'Fear & Urgency Pressure';
    recoveryRoute = 'CHAKSHU_PRE_LOSS';
  } else if (hasPaymentDemand) {
    stage = '4_FINANCIAL';
    riskLevel = 'HIGH';
    scamPattern = 'Unsolicited Payment Request';
    recoveryRoute = 'CHAKSHU_PRE_LOSS';
  } else if (explicitAntiScam) {
    stage = '1_TRUST';
    riskLevel = 'LOW';
    scamPattern = 'Standard Security Notice (Verify via Official App)';
    evidence.push({
      excerpt: findExcerpt([/do not share/i, /official banking app/i]),
      signal: 'Anti-Fraud Warning Present',
      explanation:
        'Message advises against sharing OTP/PIN and points to official banking channels.',
    });
  } else {
    evidence.push({
      excerpt: text.slice(0, 140),
      signal: 'Initial Contact / Unverified Claim',
      explanation:
        'Mentioning a bank or agency name alone does not prove fraud, but always verify independently via official channels.',
    });
  }

  return {
    stage,
    riskLevel,
    scamPattern,
    summary:
      signalCount >= 2
        ? 'Multiple manipulation signals detected (combinations of pressure, secrecy, credential requests, or payment demands). Pause and verify independently.'
        : hasMoneyLost
          ? 'Possible financial loss detected. Immediately escalate to 1930, cybercrime.gov.in, and your bank.'
          : 'Basic safety check completed. Verify any unexpected call or message through an official, independent channel.',
    evidence,
    calmVoiceScript:
      riskLevel === 'CRITICAL' || riskLevel === 'HIGH'
        ? 'Pause right now. Take a slow breath. Hang up the call, do not share any OTP or transfer money, and speak to a trusted family member.'
        : 'Stay calm and verify independently using an official app or saved phone number before taking any action.',
    recommendedActions:
      recoveryRoute === 'BANK_AND_1930'
        ? [
            'Call National Cyber Crime Helpline 1930 immediately with your transaction ID.',
            'File a complaint on cybercrime.gov.in.',
            'Contact your bank via the official number on your card back to secure your account.',
          ]
        : recoveryRoute === 'BANK_FIRST'
          ? [
              'Call your bank immediately using the official number on the back of your card.',
              'Uninstall any remote-access apps and change passwords from a clean device.',
              'Report the scam number on Sanchar Saathi (Chakshu).',
            ]
          : [
              'Do not share OTPs, PINs, passwords, or transfer money.',
              'Verify independently using a saved contact or official app.',
              'Report suspicious numbers on Sanchar Saathi (Chakshu).',
            ],
    guardianMessage:
      'KavachPause Alert: I received a suspicious call/message and am pausing to verify before taking any action. Please check in with me.',
    recoveryRoute,
    source: 'fallback',
    fallbackReason: reason,
  };
}
