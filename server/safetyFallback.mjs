/**
 * Shared server-side deterministic safety fallback and schema validator.
 * Never classifies an authority name alone (CBI, RBI, Police, HDFC) as proof of fraud.
 */

export const VALID_STAGES = new Set([
  '1_TRUST',
  '2_PRESSURE',
  '3_ISOLATION',
  '4_FINANCIAL',
  '5_RECOVERY',
]);
export const VALID_RISKS = new Set(['LOW', 'MODERATE', 'HIGH', 'CRITICAL']);
export const VALID_ROUTES = new Set([
  'CHAKSHU_PRE_LOSS',
  'BANK_FIRST',
  'BANK_AND_1930',
]);

export function isValidAnalysis(obj) {
  if (!obj || typeof obj !== 'object') return false;
  if (!VALID_STAGES.has(obj.stage)) return false;
  if (!VALID_RISKS.has(obj.riskLevel)) return false;
  if (!VALID_ROUTES.has(obj.recoveryRoute)) return false;
  if (
    typeof obj.scamPattern !== 'string' ||
    !obj.scamPattern.trim() ||
    typeof obj.summary !== 'string' ||
    !obj.summary.trim() ||
    typeof obj.calmVoiceScript !== 'string' ||
    !obj.calmVoiceScript.trim() ||
    typeof obj.guardianMessage !== 'string' ||
    !obj.guardianMessage.trim()
  ) {
    return false;
  }
  if (!Array.isArray(obj.evidence) || !Array.isArray(obj.recommendedActions)) {
    return false;
  }
  for (const item of obj.evidence) {
    if (
      !item ||
      typeof item !== 'object' ||
      typeof item.excerpt !== 'string' ||
      !item.excerpt.trim() ||
      typeof item.signal !== 'string' ||
      !item.signal.trim() ||
      typeof item.explanation !== 'string' ||
      !item.explanation.trim()
    ) {
      return false;
    }
  }
  const validActions = obj.recommendedActions.filter(
    (a) => typeof a === 'string' && a.trim().length > 0,
  );
  return validActions.length > 0;
}

export function evaluateDeterministicFallback(transcript, reason = 'Basic deterministic check') {
  const text = String(transcript || '').trim();
  const lower = text.toLowerCase();

  const threatPatterns = [
    /\barrest\b/i,
    /\bwarrant\b/i,
    /\bfir\b/i,
    /\bfreeze\b.*\baccount/i,
    /\bwithin\s+\d+\s*(min|minute|hour)/i,
    /\baccident\b/i,
  ];
  const isolationPatterns = [
    /\bdo not\s+(tell|speak|talk|inform|call|hang up)\b/i,
    /\bdon't\s+(tell|speak|talk|inform|call|hang up)\b/i,
    /\block\s+(your|the)\s+(room|door)\b/i,
    /\bstay on\s+(this|the)?\s*(call|video|skype|whatsapp)\b/i,
    /\bconfidential\b/i,
  ];
  const credentialPatterns = [
    /\botp\b/i,
    /\bpin\b/i,
    /\bcvv\b/i,
    /\bpassword\b/i,
    /\banydesk\b/i,
    /\bteamviewer\b/i,
  ];
  const paymentPatterns = [
    /\btransfer\b/i,
    /\bupi\b/i,
    /\brtgs\b/i,
    /\bescrow\b/i,
    /\bgift\s*card\b/i,
    /\bcrypto\b/i,
    /\bsend\s*(₹|rs\.?|inr|\d)/i,
  ];
  const moneyLostPatterns = [
    /\btransferred\b/i,
    /\bdeducted\b/i,
    /\bdebited\b/i,
    /\bmoney\s+(lost|gone|debited|deducted)\b/i,
  ];

  const explicitAntiScam =
    /\b(do not|don't|never)\s+share\s+(your\s+)?(otp|pin|cvv|password)\b/i.test(lower) ||
    /\bofficial banking app\b/i.test(lower);
  const explicitNoLoss =
    /\b(no money|did not transfer|before transferring|ended the call)\b/i.test(lower);

  const hasThreat = threatPatterns.some((p) => p.test(lower));
  const hasIsolation = isolationPatterns.some((p) => p.test(lower));
  const hasCredReq = !explicitAntiScam && credentialPatterns.some((p) => p.test(lower));
  const hasPayment = !explicitNoLoss && paymentPatterns.some((p) => p.test(lower));
  const hasMoneyLost = !explicitNoLoss && moneyLostPatterns.some((p) => p.test(lower));

  const findExcerpt = (patterns) => {
    const sentences = text.split(/(?<=[.!?])\s+|\n+/).filter(Boolean);
    for (const s of sentences) {
      if (patterns.some((p) => p.test(s))) return s.trim().slice(0, 180);
    }
    return text.slice(0, 160);
  };

  const evidence = [];
  if (hasThreat) {
    evidence.push({
      excerpt: findExcerpt(threatPatterns),
      signal: 'Threat or Extreme Urgency',
      explanation: 'Uses fear, legal threats, or deadlines to prevent calm verification.',
    });
  }
  if (hasIsolation) {
    evidence.push({
      excerpt: findExcerpt(isolationPatterns),
      signal: 'Secrecy or Isolation',
      explanation: 'Pressures you not to hang up or consult family.',
    });
  }
  if (hasCredReq) {
    evidence.push({
      excerpt: findExcerpt(credentialPatterns),
      signal: 'Credential or Remote-Access Request',
      explanation: 'Requests OTPs, PINs, passwords, or remote-access tools.',
    });
  }
  if (hasPayment || hasMoneyLost) {
    evidence.push({
      excerpt: findExcerpt([...paymentPatterns, ...moneyLostPatterns]),
      signal: hasMoneyLost ? 'Reported Financial Loss' : 'Payment Demand',
      explanation: hasMoneyLost
        ? 'Indicates funds may already be debited.'
        : 'Pressures for an immediate transfer or escrow payment.',
    });
  }

  let stage = '1_TRUST';
  let riskLevel = 'LOW';
  let scamPattern = 'No Clear Manipulation Signals Detected';
  let recoveryRoute = 'CHAKSHU_PRE_LOSS';

  if (hasMoneyLost) {
    stage = '5_RECOVERY';
    riskLevel = 'CRITICAL';
    scamPattern = 'Reported Financial Loss / Unauthorized Debit';
    recoveryRoute = 'BANK_AND_1930';
  } else if (hasCredReq && (hasThreat || hasIsolation)) {
    stage = '4_FINANCIAL';
    riskLevel = 'CRITICAL';
    scamPattern = 'Credential / Remote-Access Compromise Risk';
    recoveryRoute = /\b(shared|gave|read out|installed)\b/i.test(lower)
      ? 'BANK_FIRST'
      : 'CHAKSHU_PRE_LOSS';
  } else if (hasPayment && (hasThreat || hasIsolation)) {
    stage = '4_FINANCIAL';
    riskLevel = 'CRITICAL';
    scamPattern = 'Coerced Payment Demand';
  } else if (hasIsolation && hasThreat) {
    stage = '3_ISOLATION';
    riskLevel = 'CRITICAL';
    scamPattern = 'Coercion + Isolation Pattern';
  } else if (hasIsolation) {
    stage = '3_ISOLATION';
    riskLevel = 'HIGH';
    scamPattern = 'Secrecy & Isolation Pressure';
  } else if (hasThreat) {
    stage = '2_PRESSURE';
    riskLevel = 'HIGH';
    scamPattern = 'Fear & Urgency Pressure';
  } else if (explicitAntiScam) {
    stage = '1_TRUST';
    riskLevel = 'LOW';
    scamPattern = 'Standard Security Notice (Verify via Official App)';
  } else if (evidence.length === 0) {
    evidence.push({
      excerpt: text.slice(0, 140),
      signal: 'Unverified Claim',
      explanation: 'An authority or bank name alone does not prove fraud; verify independently.',
    });
  }

  return {
    stage,
    riskLevel,
    scamPattern,
    summary: reason,
    evidence,
    calmVoiceScript:
      riskLevel === 'CRITICAL' || riskLevel === 'HIGH'
        ? 'Pause right now. Take a slow breath. Hang up, do not transfer money or share OTPs, and call a trusted family member.'
        : 'Stay calm and verify independently through your official app or saved number.',
    recommendedActions:
      recoveryRoute === 'BANK_AND_1930'
        ? [
            'Contact your bank immediately via the official number on your card.',
            'Call Helpline 1930 promptly and file at cybercrime.gov.in.',
          ]
        : recoveryRoute === 'BANK_FIRST'
          ? [
              'Call your bank immediately to freeze cards/UPI and change passwords from a clean device.',
              'Uninstall any remote-access app and report the caller on Chakshu.',
            ]
          : [
              'Do not share OTPs, PINs, passwords, or transfer money.',
              'Verify independently using a saved contact or official app.',
            ],
    guardianMessage:
      'KavachPause Alert: I received a suspicious call or message and am pausing to verify. Please call me.',
    recoveryRoute,
  };
}
