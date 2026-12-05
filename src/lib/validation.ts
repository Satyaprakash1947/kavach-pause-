import type {
  AnalysisResult,
  EvidenceItem,
  RecoveryRouteId,
  RiskLevel,
  StageId,
} from '../types/kavach';

const VALID_STAGES: ReadonlySet<StageId> = new Set([
  '1_TRUST',
  '2_PRESSURE',
  '3_ISOLATION',
  '4_FINANCIAL',
  '5_RECOVERY',
]);

const VALID_RISKS: ReadonlySet<RiskLevel> = new Set([
  'LOW',
  'MODERATE',
  'HIGH',
  'CRITICAL',
]);

const VALID_ROUTES: ReadonlySet<RecoveryRouteId> = new Set([
  'CHAKSHU_PRE_LOSS',
  'BANK_FIRST',
  'BANK_AND_1930',
]);

export function validateAnalysisPayload(
  raw: unknown,
): Omit<AnalysisResult, 'source'> | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.stage !== 'string' || !VALID_STAGES.has(obj.stage as StageId)) {
    return null;
  }
  if (
    typeof obj.riskLevel !== 'string' ||
    !VALID_RISKS.has(obj.riskLevel as RiskLevel)
  ) {
    return null;
  }
  if (
    typeof obj.recoveryRoute !== 'string' ||
    !VALID_ROUTES.has(obj.recoveryRoute as RecoveryRouteId)
  ) {
    return null;
  }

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
    return null;
  }

  if (!Array.isArray(obj.evidence) || !Array.isArray(obj.recommendedActions)) {
    return null;
  }

  const evidence: EvidenceItem[] = [];
  for (const item of obj.evidence) {
    if (!item || typeof item !== 'object') return null;
    const ev = item as Record<string, unknown>;
    if (
      typeof ev.excerpt !== 'string' ||
      typeof ev.signal !== 'string' ||
      typeof ev.explanation !== 'string'
    ) {
      return null;
    }
    if (ev.excerpt.trim() && ev.signal.trim() && ev.explanation.trim()) {
      evidence.push({
        excerpt: ev.excerpt.trim(),
        signal: ev.signal.trim(),
        explanation: ev.explanation.trim(),
      });
    }
  }

  const recommendedActions = obj.recommendedActions
    .filter((a): a is string => typeof a === 'string' && a.trim().length > 0)
    .map((a) => a.trim());

  if (recommendedActions.length === 0) {
    return null;
  }

  return {
    stage: obj.stage as StageId,
    riskLevel: obj.riskLevel as RiskLevel,
    scamPattern: obj.scamPattern.trim(),
    summary: obj.summary.trim(),
    evidence,
    calmVoiceScript: obj.calmVoiceScript.trim(),
    recommendedActions,
    guardianMessage: obj.guardianMessage.trim(),
    recoveryRoute: obj.recoveryRoute as RecoveryRouteId,
  };
}
