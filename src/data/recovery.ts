import type { RecoveryRouteId, StageId, StageMeta } from '../types/kavach';

export const STAGES: StageMeta[] = [
  {
    id: '1_TRUST',
    stepNumber: 1,
    shortLabel: 'Trust',
    title: '1. Authority / Trust Hook',
    description: 'Caller claims authority, familiarity, or routine verification.',
  },
  {
    id: '2_PRESSURE',
    stepNumber: 2,
    shortLabel: 'Pressure',
    title: '2. Urgency & Fear',
    description: 'Artificial deadlines, arrest threats, or family emergency panic.',
  },
  {
    id: '3_ISOLATION',
    stepNumber: 3,
    shortLabel: 'Isolation',
    title: '3. Secrecy & Isolation',
    description: 'Telling you not to hang up, stay on video, or tell family.',
  },
  {
    id: '4_FINANCIAL',
    stepNumber: 4,
    shortLabel: 'Financial',
    title: '4. Credential / Payment Demand',
    description: 'Requests for UPI/bank transfer, OTPs, screen-share, or "safe" accounts.',
  },
  {
    id: '5_RECOVERY',
    stepNumber: 5,
    shortLabel: 'Recovery',
    title: '5. Pause & Recovery',
    description: 'Call ended or paused; routed to verified Indian reporting channels.',
  },
];

export const STAGE_INDEX: Record<StageId, number> = {
  '1_TRUST': 0,
  '2_PRESSURE': 1,
  '3_ISOLATION': 2,
  '4_FINANCIAL': 3,
  '5_RECOVERY': 4,
};

export interface OfficialLink {
  label: string;
  url: string;
  note: string;
}

export interface RecoveryRouteInfo {
  id: RecoveryRouteId;
  title: string;
  badge: string;
  whenToUse: string;
  steps: string[];
  officialLinks: OfficialLink[];
  disclaimer: string;
}

export const RECOVERY_ROUTES: Record<RecoveryRouteId, RecoveryRouteInfo> = {
  CHAKSHU_PRE_LOSS: {
    id: 'CHAKSHU_PRE_LOSS',
    title: 'Chakshu Pre-Loss Reporting',
    badge: 'No Loss • No Credentials Shared',
    whenToUse:
      'Use when you received a suspicious call, SMS, or WhatsApp message, but did not share any OTP/PIN/password and lost no money.',
    steps: [
      'Disconnect the call or stop replying immediately. Do not call back on the number provided.',
      'Block and report the number inside your phone or messaging app.',
      'Report the suspected fraud communication on Sanchar Saathi (Chakshu) so telecom authorities can investigate and block the sender.',
      'Save screenshots of the caller ID, SMS, or chat just in case you need them later.',
    ],
    officialLinks: [
      {
        label: 'Sanchar Saathi — Chakshu Portal',
        url: 'https://sancharsaathi.gov.in/sfc/',
        note: 'Official DoT portal to report suspected fraud calls, SMS, and WhatsApp.',
      },
    ],
    disclaimer:
      'Reporting helps block scam numbers, but always stay alert to follow-up calls from different numbers.',
  },
  BANK_FIRST: {
    id: 'BANK_FIRST',
    title: 'Bank-First Containment',
    badge: 'Credentials Shared • No Known Loss Yet',
    whenToUse:
      'Use when you shared an OTP, PIN, password, card details, or installed a screen-sharing app, even if no money has been debited yet.',
    steps: [
      'Contact your bank immediately using ONLY the official number on the back of your debit/credit card or inside your official banking app.',
      'Ask the bank to temporarily freeze your account/UPI/cards and block internet banking.',
      'From a separate, clean device, change your banking passwords, UPI PIN, and email password, and uninstall any remote-access apps.',
      'Monitor your account statements closely. If any unauthorized debit appears, immediately call 1930 and file on cybercrime.gov.in.',
      'Report the caller number on Sanchar Saathi (Chakshu).',
    ],
    officialLinks: [
      {
        label: 'Sanchar Saathi — Chakshu Portal',
        url: 'https://sancharsaathi.gov.in/sfc/',
        note: 'Report the scam communication after securing your bank.',
      },
      {
        label: 'National Cyber Crime Portal',
        url: 'https://cybercrime.gov.in/',
        note: 'Use if any unauthorized transaction or identity misuse occurs.',
      },
    ],
    disclaimer:
      'Acting quickly reduces exposure, though no outcome is guaranteed. Never enter real OTPs or PINs into any third-party tool.',
  },
  BANK_AND_1930: {
    id: 'BANK_AND_1930',
    title: 'Bank + 1930 Cyber Crime Escalation',
    badge: 'Money Lost / Unauthorized Debit',
    whenToUse:
      'Use immediately when money has been transferred, debited without authorization, or sent under coercion.',
    steps: [
      'Contact your bank or payment provider immediately via official channels (the number on the back of your card or inside your official banking app) to freeze compromised accounts/cards/UPI and log a fraud dispute.',
      'Call the National Cyber Crime Helpline 1930 promptly with your transaction ID (UTR), amount, date/time, and account details.',
      'File a formal complaint at cybercrime.gov.in and note down the acknowledgement number.',
      'Preserve all evidence: bank SMS alerts, UPI transaction receipts, call logs, and chat screenshots.',
    ],
    officialLinks: [
      {
        label: 'Call 1930 (National Cyber Crime Helpline)',
        url: 'tel:1930',
        note: '24x7 Indian helpline for reporting financial cyber fraud.',
      },
      {
        label: 'National Cyber Crime Reporting Portal',
        url: 'https://cybercrime.gov.in/',
        note: 'Official MHA portal to submit your cyber fraud complaint and evidence.',
      },
    ],
    disclaimer:
      'Reporting as early as possible improves the chance of tracing or placing a hold on funds, but recovery is not guaranteed and there is no fixed time window that guarantees success.',
  },
};
