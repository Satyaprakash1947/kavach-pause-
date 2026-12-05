import type { DemoPreset } from '../types/kavach';

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'cbi-digital-arrest',
    label: 'Fake CBI Digital Arrest',
    badge: 'Preset 1',
    description: 'Coercive authority impersonation escalating to isolation and "safe account" transfer.',
    steps: [
      {
        stage: '1_TRUST',
        transcript:
          'Hello, this is Inspector Sharma calling from the Mumbai Cyber Crime & CBI Joint Desk. Your Aadhaar number was linked to a FedEx parcel containing illegal passports.',
        analysis: {
          stage: '1_TRUST',
          riskLevel: 'MODERATE',
          scamPattern: 'Unverified Law Enforcement Authority Claim',
          summary:
            'Caller uses an official agency name (CBI) and claims a serious legal link to your Aadhaar. An authority name alone is not proof of fraud, so verify calmly without panicking.',
          evidence: [
            {
              excerpt: 'calling from the Mumbai Cyber Crime & CBI Joint Desk',
              signal: 'Authority Impersonation Hook',
              explanation:
                'Legitimate Indian agencies do not conduct surprise investigations or demand compliance over unverified phone/video calls.',
            },
          ],
          calmVoiceScript:
            'Take a slow breath. Do not argue or panic. Say: "I will verify this through my local police station or official helpline," and prepare to disconnect.',
          recommendedActions: [
            'Do not confirm Aadhaar, PAN, or bank details over the phone.',
            'Note the caller number and hang up to verify independently.',
          ],
          guardianMessage:
            'KavachPause Alert: Someone claiming to be from CBI/Cyber Crime called me about a parcel. I am pausing to verify before taking any action.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
      {
        stage: '2_PRESSURE',
        transcript:
          'An arrest warrant has already been issued in your name. If you disconnect this call, local police will reach your home within 30 minutes and freeze all your bank accounts.',
        analysis: {
          stage: '2_PRESSURE',
          riskLevel: 'HIGH',
          scamPattern: 'Digital Arrest Coercion & Fear',
          summary:
            'Threat of immediate arrest and account freeze combined with a 30-minute deadline is a classic high-pressure coercion tactic.',
          evidence: [
            {
              excerpt: 'arrest warrant has already been issued in your name',
              signal: 'Legal Threat & Fear',
              explanation:
                'Real arrest warrants are served physically through proper legal process, never used as leverage to keep you on a phone call.',
            },
            {
              excerpt: 'reach your home within 30 minutes',
              signal: 'Artificial Time Pressure',
              explanation:
                'Urgent countdowns are designed to stop you from thinking clearly or consulting family.',
            },
          ],
          calmVoiceScript:
            'Pause. You are not under arrest. Indian law has no concept of "digital arrest." You are safe to hang up this call right now.',
          recommendedActions: [
            'Disconnect the call immediately — do not stay on the line out of fear.',
            'Reach out to a trusted family member or friend nearby.',
          ],
          guardianMessage:
            'KavachPause Alert: A caller is threatening me with an arrest warrant on the phone. Please call me or stay with me while I disconnect.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
      {
        stage: '3_ISOLATION',
        transcript:
          'This is a confidential national security case. Stay on Skype video with your camera on, lock your room door, and do not speak to your family or lawyer or you will be charged with obstruction.',
        analysis: {
          stage: '3_ISOLATION',
          riskLevel: 'CRITICAL',
          scamPattern: 'Suspected Digital Arrest Isolation & Secrecy',
          summary:
            'Demanding continuous video surveillance, locking the door, and forbidding contact with family or a lawyer strongly indicates a high-risk Digital Arrest scam.',
          evidence: [
            {
              excerpt: 'Stay on Skype video with your camera on, lock your room door',
              signal: 'Physical & Digital Isolation',
              explanation:
                'Scammers force victims onto continuous video calls to monitor them and prevent outside intervention.',
            },
            {
              excerpt: 'do not speak to your family or lawyer',
              signal: 'Enforced Secrecy',
              explanation:
                'No legitimate authority forbids you from speaking to family or legal counsel.',
            },
          ],
          calmVoiceScript:
            'End the video call right now. Unlock your door and speak to someone in your home or call a trusted contact immediately.',
          recommendedActions: [
            'Close Skype/WhatsApp video immediately and turn off screen sharing if enabled.',
            'Call a trusted family member right away using your phone.',
            'Report the number on Sanchar Saathi (Chakshu).',
          ],
          guardianMessage:
            'URGENT KavachPause Alert: A caller is trying to keep me isolated on a video call claiming a "digital arrest." Please call me immediately.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
      {
        stage: '4_FINANCIAL',
        transcript:
          'To prove your innocence during RBI verification, transfer ₹2,50,000 immediately to this government escrow account via RTGS. It will be refunded after clearance.',
        analysis: {
          stage: '4_FINANCIAL',
          riskLevel: 'CRITICAL',
          scamPattern: 'Suspected Fake CBI Digital Arrest + Escrow Demand',
          summary:
            'Combining arrest threats, secrecy, and a demand to transfer ₹2,50,000 to a "government escrow" account is strongly consistent with a Digital Arrest financial scam.',
          evidence: [
            {
              excerpt: 'transfer ₹2,50,000 immediately to this government escrow account',
              signal: 'Coerced Financial Transfer',
              explanation:
                'Neither the CBI, Police, nor RBI ever ask citizens to transfer money into an "escrow" or "verification" account.',
            },
            {
              excerpt: 'It will be refunded after clearance',
              signal: 'False Refund Promise',
              explanation:
                'Scammers promise instant refunds to lower resistance before stealing the funds.',
            },
          ],
          calmVoiceScript:
            'Stop. Do NOT open your banking app or transfer any money. Hang up right now. No government agency ever asks for money to prove innocence.',
          recommendedActions: [
            'Do NOT transfer any money or share any OTP/PIN.',
            'Hang up and block the caller immediately.',
            'If no money was sent, report on Chakshu. If money was already sent, call 1930 immediately.',
          ],
          guardianMessage:
            'URGENT KavachPause Alert: Someone claiming to be CBI is pressuring me to transfer ₹2,50,000 for "verification." Please call me right now to help me stop this.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
      {
        stage: '5_RECOVERY',
        transcript:
          'I ended the call before transferring any money, and I did not share my bank password or OTP. What should I do now?',
        analysis: {
          stage: '5_RECOVERY',
          riskLevel: 'LOW',
          scamPattern: 'Digital Arrest Attempt — Prevented Pre-Loss',
          summary:
            'You successfully paused and stopped the scam before any money or credentials were shared. Follow Chakshu pre-loss reporting.',
          evidence: [
            {
              excerpt: 'ended the call before transferring any money',
              signal: 'Intervention Successful',
              explanation:
                'No funds or credentials were exposed, so this routes to telecom fraud reporting.',
            },
          ],
          calmVoiceScript:
            'Well done—you paused in time and protected your savings. Take a breath, block the number, and log a quick report on Chakshu.',
          recommendedActions: [
            'Block the caller number and WhatsApp/Skype ID.',
            'Report the call on Sanchar Saathi (Chakshu) so others are protected.',
            'Let a family member know so you are not rattled by follow-up calls.',
          ],
          guardianMessage:
            'KavachPause Update: I received a fake CBI scam call today, but I hung up safely without sharing credentials or sending money.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
    ],
  },
  {
    id: 'ai-voice-clone-relative',
    label: 'AI Voice-Cloned Relative',
    badge: 'Preset 2',
    description: 'Cloned family voice claiming an accident/arrest, demanding secrecy and instant UPI.',
    steps: [
      {
        stage: '1_TRUST',
        transcript:
          'Papa, it is me, Rohan! My phone broke and I am calling from a stranger’s number. Can you hear me?',
        analysis: {
          stage: '1_TRUST',
          riskLevel: 'MODERATE',
          scamPattern: 'Unverified Relative / New Number Claim',
          summary:
            'Caller claims to be a close relative calling from an unfamiliar number. Voice familiarity alone can be mimicked by AI voice cloning.',
          evidence: [
            {
              excerpt: 'calling from a stranger’s number',
              signal: 'Unverified Caller Identity',
              explanation:
                'Scammers use short AI-cloned voice clips to establish emotional trust from an unknown number.',
            },
          ],
          calmVoiceScript:
            'Stay calm. Before reacting, tell yourself you will call your relative directly on their saved number to confirm.',
          recommendedActions: [
            'Ask a personal verification question only your real relative would know.',
            'Call your relative on their known saved number.',
          ],
          guardianMessage:
            'KavachPause Alert: Someone sounding like my relative called from an unknown number. I am verifying on their saved number first.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
      {
        stage: '2_PRESSURE',
        transcript:
          'I met with a bad road accident near the highway and the police are taking me to the station! I am bleeding and terrified, please help me right now!',
        analysis: {
          stage: '2_PRESSURE',
          riskLevel: 'HIGH',
          scamPattern: 'Emotional Panic & Emergency Urgency',
          summary:
            'High-distress accident claims are engineered to trigger parental/family panic and bypass rational verification.',
          evidence: [
            {
              excerpt: 'bad road accident near the highway and the police are taking me',
              signal: 'Manufactured Crisis',
              explanation:
                'Combining injury and police custody creates intense emotional urgency.',
            },
          ],
          calmVoiceScript:
            'Breathe slowly. Even in a real emergency, taking 20 seconds to call your relative’s real number is the safest first step.',
          recommendedActions: [
            'Put this call on hold or hang up and dial your relative’s saved number.',
            'Contact another family member who may know their whereabouts.',
          ],
          guardianMessage:
            'KavachPause Alert: I got a panicked call from someone claiming to be Rohan in an accident. Please help me verify if Rohan is safe.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
      {
        stage: '3_ISOLATION',
        transcript:
          'Do not tell Mummy or anyone at home or they will panic! Stay on this call with me and do not hang up to call my old number because it is switched off.',
        analysis: {
          stage: '3_ISOLATION',
          riskLevel: 'CRITICAL',
          scamPattern: 'Secrecy + Anti-Verification Pressure',
          summary:
            'Discouraging you from calling the relative’s real number or telling other family members is a major red flag for an AI voice-clone scam.',
          evidence: [
            {
              excerpt: 'Do not tell Mummy or anyone at home',
              signal: 'Family Secrecy Demand',
              explanation:
                'Scammers isolate you from family because another family member would immediately spot the lie.',
            },
            {
              excerpt: 'do not hang up to call my old number',
              signal: 'Blocking Independent Verification',
              explanation:
                'Preventing you from dialing the real saved number protects the impersonation.',
            },
          ],
          calmVoiceScript:
            'Hang up right now and dial your relative’s saved number directly. A real relative in trouble would never stop you from checking with family.',
          recommendedActions: [
            'Hang up immediately and call your relative on their saved phone number.',
            'Call another family member to cross-check.',
          ],
          guardianMessage:
            'URGENT KavachPause Alert: A caller sounding like our relative is telling me not to call anyone else or tell family. Please call me back.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
      {
        stage: '4_FINANCIAL',
        transcript:
          'The officer says he will release me without an FIR if we send ₹45,000 immediately to his friend’s UPI ID: officer.helpdesk@okaxis. Send it fast!',
        analysis: {
          stage: '4_FINANCIAL',
          riskLevel: 'CRITICAL',
          scamPattern: 'AI Voice-Cloned Relative Emergency Scam',
          summary:
            'Voice impersonation + emergency panic + secrecy + urgent UPI transfer to a third-party ID is a classic AI voice-clone emergency scam.',
          evidence: [
            {
              excerpt: 'send ₹45,000 immediately to his friend’s UPI ID',
              signal: 'Third-Party UPI Demand',
              explanation:
                'Demanding instant payment to an unrelated personal UPI ID to "avoid an FIR" is a hallmark of emergency impersonation scams.',
            },
          ],
          calmVoiceScript:
            'Stop. Do NOT send any UPI payment. Hang up and call your relative’s real saved number right now.',
          recommendedActions: [
            'Do NOT transfer money to any unknown UPI ID.',
            'Call your relative’s real number and inform family.',
            'Report the caller number on Sanchar Saathi (Chakshu).',
          ],
          guardianMessage:
            'URGENT KavachPause Alert: Someone using a cloned voice of our relative is asking for ₹45,000 via UPI. I am pausing and verifying first.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
      {
        stage: '5_RECOVERY',
        transcript:
          'I called Rohan on his saved number and he is completely safe at college. I did not send any money.',
        analysis: {
          stage: '5_RECOVERY',
          riskLevel: 'LOW',
          scamPattern: 'AI Voice-Clone Scam — Verified & Prevented',
          summary:
            'Independent callback confirmed your relative is safe and no money was sent. Report the scam number on Chakshu.',
          evidence: [
            {
              excerpt: 'called Rohan on his saved number and he is completely safe',
              signal: 'Out-of-Band Verification',
              explanation:
                'Calling the known saved number defeated the voice-clone impersonation.',
            },
          ],
          calmVoiceScript:
            'Great job verifying on the saved number. Block the scammer’s number and consider setting a private family code word for real emergencies.',
          recommendedActions: [
            'Report the scam number on Sanchar Saathi (Chakshu).',
            'Agree on a simple family safe-word for future emergencies.',
          ],
          guardianMessage:
            'KavachPause Update: Someone tried an AI voice-clone scam pretending to be Rohan, but I verified he is safe and sent nothing.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
    ],
  },
  {
    id: 'legit-bank-alert',
    label: 'Legitimate Bank Alert',
    badge: 'Preset 3',
    description: 'Genuine bank fraud alert: no threats, no secrecy, no OTP/transfer demand.',
    steps: [
      {
        stage: '1_TRUST',
        transcript:
          'Hello, this is an automated security alert from HDFC Bank Fraud Monitoring. A card transaction of ₹18,400 was attempted at an online merchant. We have temporarily placed this transaction on hold.',
        analysis: {
          stage: '1_TRUST',
          riskLevel: 'LOW',
          scamPattern: 'Standard Bank Transaction Alert (No Scam Signals)',
          summary:
            'Mentions a bank name and a held transaction, without threats, secrecy, or demands for OTPs or money transfers. Still verify via your official bank app.',
          evidence: [
            {
              excerpt: 'temporarily placed this transaction on hold',
              signal: 'Protective Hold Notice',
              explanation:
                'Legitimate bank alerts inform you of a held or flagged transaction and do not demand immediate transfers.',
            },
          ],
          calmVoiceScript:
            'Stay calm. You do not need to share any information on this call. Open your official bank app or call the number on the back of your card to check.',
          recommendedActions: [
            'Open your official mobile banking app directly to check recent activity.',
            'If needed, call the customer care number printed on the back of your card.',
          ],
          guardianMessage:
            'KavachPause Note: I received a bank transaction hold alert and am checking my official banking app to confirm.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
      {
        stage: '5_RECOVERY',
        transcript:
          'Please do not share your OTP, PIN, or CVV with anyone, including bank staff. If you did not authorize this transaction, log in to your official banking app or call the toll-free number on the back of your card to block the card.',
        analysis: {
          stage: '5_RECOVERY',
          riskLevel: 'LOW',
          scamPattern: 'Legitimate Bank Security Guidance (Verified Safe)',
          summary:
            'This message explicitly tells you NOT to share OTP/PIN/CVV and directs you to your official app or card-back number—consistent with legitimate banking security.',
          evidence: [
            {
              excerpt: 'do not share your OTP, PIN, or CVV with anyone, including bank staff',
              signal: 'No Credential Request',
              explanation:
                'Legitimate banks explicitly warn against sharing OTPs, PINs, or CVVs.',
            },
            {
              excerpt: 'log in to your official banking app or call the toll-free number on the back of your card',
              signal: 'Official Self-Service Channel',
              explanation:
                'Directs you to trusted channels you already control rather than an unknown link or transfer.',
            },
          ],
          calmVoiceScript:
            'This appears to be a legitimate security notice. Still, always use your official banking app or the number on the back of your card—never click unknown links.',
          recommendedActions: [
            'Check your card status inside your official banking app.',
            'Block and reissue the card via the app if you did not attempt the ₹18,400 transaction.',
          ],
          guardianMessage:
            'KavachPause Update: Checked a legitimate bank alert via my official banking app. No credentials were shared.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
    ],
  },
  {
    id: 'recovery-scenarios',
    label: 'Recovery Scenarios',
    badge: 'Preset 4',
    description: 'Compare all 3 Indian recovery routes: No Loss, Credentials Shared, and Money Lost.',
    steps: [
      {
        stage: '5_RECOVERY',
        transcript:
          '[Scenario A — No Loss] I received a suspicious WhatsApp video call from someone claiming to be Customs about a seized parcel. I hung up immediately. I did not share any OTP, password, or bank details, and no money was debited.',
        analysis: {
          stage: '5_RECOVERY',
          riskLevel: 'LOW',
          scamPattern: 'Pre-Loss Suspicious Communication',
          summary:
            'Suspicious communication stopped early with zero credential exposure and zero financial loss. Route to Sanchar Saathi (Chakshu).',
          evidence: [
            {
              excerpt: 'did not share any OTP, password, or bank details, and no money was debited',
              signal: 'No Loss / No Credential Exposure',
              explanation:
                'Qualifies for Chakshu pre-loss reporting to help telecom authorities block the scammer.',
            },
          ],
          calmVoiceScript:
            'You stopped the scam before any harm occurred. Block the contact and report the number on Sanchar Saathi Chakshu.',
          recommendedActions: [
            'Block the caller/WhatsApp number immediately.',
            'Report the suspicious communication on Sanchar Saathi (Chakshu).',
          ],
          guardianMessage:
            'KavachPause Update: I received a suspicious Customs scam call but hung up safely with no loss or shared details.',
          recoveryRoute: 'CHAKSHU_PRE_LOSS',
        },
      },
      {
        stage: '5_RECOVERY',
        transcript:
          '[Scenario B — Credentials Shared] A fake bank KYC caller made me read out an OTP and install AnyDesk on my phone. I disconnected before any money was deducted, and my balance still looks intact, but they may have my login details.',
        analysis: {
          stage: '5_RECOVERY',
          riskLevel: 'HIGH',
          scamPattern: 'Credential / Remote-Access Exposure (Pre-Debit)',
          summary:
            'OTP and remote-access exposure without a known debit yet requires immediate Bank-First containment to freeze accounts and rotate credentials.',
          evidence: [
            {
              excerpt: 'read out an OTP and install AnyDesk on my phone',
              signal: 'Credential & Remote-Access Compromise',
              explanation:
                'Attackers can still initiate unauthorized transactions unless the bank freezes access and remote-control apps are removed.',
            },
          ],
          calmVoiceScript:
            'Stay calm and act right now: disconnect Wi-Fi/mobile data on this phone if AnyDesk is installed, and call your bank using the number on the back of your card.',
          recommendedActions: [
            'Uninstall AnyDesk or any remote-access app immediately.',
            'Call your bank via the official number on your card back to freeze cards/UPI/netbanking.',
            'Reset banking passwords and UPI PIN from a clean device, and monitor for any unauthorized debit.',
          ],
          guardianMessage:
            'URGENT KavachPause Alert: I accidentally shared an OTP / remote access on a scam call. No money is missing yet—I am calling my bank now to freeze my account.',
          recoveryRoute: 'BANK_FIRST',
        },
      },
      {
        stage: '5_RECOVERY',
        transcript:
          '[Scenario C — Money Lost] Under pressure from a fake police call, I transferred ₹85,000 via UPI 15 minutes ago and just received an SMS debit alert. What do I do right now?',
        analysis: {
          stage: '5_RECOVERY',
          riskLevel: 'CRITICAL',
          scamPattern: 'Completed Financial Scam / Unauthorized Debit',
          summary:
            'Money has already been debited. Immediately escalate to National Cyber Crime Helpline 1930, cybercrime.gov.in, and your bank.',
          evidence: [
            {
              excerpt: 'transferred ₹85,000 via UPI 15 minutes ago and just received an SMS debit alert',
              signal: 'Confirmed Financial Loss',
              explanation:
                'Requires immediate 1930 helpline reporting, cybercrime.gov.in complaint, and bank freeze/dispute.',
            },
          ],
          calmVoiceScript:
            'Take a deep breath—do not blame yourself. Call 1930 right now with your UTR/transaction ID ready, then file at cybercrime.gov.in and notify your bank.',
          recommendedActions: [
            'Call 1930 immediately with the UPI transaction ID (UTR), amount, and recipient details.',
            'Submit a complaint on cybercrime.gov.in and save the acknowledgement number.',
            'Call your bank’s official fraud helpline to freeze compromised accounts/UPI and log a dispute.',
          ],
          guardianMessage:
            'URGENT KavachPause Alert: I was pressured into transferring ₹85,000 on a scam call. I am calling 1930 and my bank right now—please stay with me.',
          recoveryRoute: 'BANK_AND_1930',
        },
      },
    ],
  },
];
