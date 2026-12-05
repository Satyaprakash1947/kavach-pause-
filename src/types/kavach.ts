export type StageId =
  | '1_TRUST'
  | '2_PRESSURE'
  | '3_ISOLATION'
  | '4_FINANCIAL'
  | '5_RECOVERY';

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export type RecoveryRouteId =
  | 'CHAKSHU_PRE_LOSS'
  | 'BANK_FIRST'
  | 'BANK_AND_1930';

export type AnalysisSource = 'gemini' | 'fallback' | 'preset';

export interface EvidenceItem {
  excerpt: string;
  signal: string;
  explanation: string;
}

export interface AnalysisResult {
  stage: StageId;
  riskLevel: RiskLevel;
  scamPattern: string;
  summary: string;
  evidence: EvidenceItem[];
  calmVoiceScript: string;
  recommendedActions: string[];
  guardianMessage: string;
  recoveryRoute: RecoveryRouteId;
  source: AnalysisSource;
  fallbackReason?: string;
}

export interface StageMeta {
  id: StageId;
  stepNumber: number;
  shortLabel: string;
  title: string;
  description: string;
}

export type RecoveryIncidentStatus =
  | 'NO_LOSS'
  | 'CREDENTIALS_SHARED'
  | 'MONEY_LOST';

export interface PresetStep {
  stage: StageId;
  transcript: string;
  analysis: Omit<AnalysisResult, 'source'>;
}

export interface DemoPreset {
  id: string;
  label: string;
  badge: string;
  description: string;
  steps: PresetStep[];
}
