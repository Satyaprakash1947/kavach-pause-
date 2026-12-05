export type LanguageCode = 'en' | 'hi' | 'kn' | 'bn' | 'ta' | 'te';

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  englishName: string;
  bcp47: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishName: 'English', bcp47: 'en-IN' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishName: 'Hindi', bcp47: 'hi-IN' },
  { code: 'kn', nativeLabel: 'ಕನ್ನಡ', englishName: 'Kannada', bcp47: 'kn-IN' },
  { code: 'bn', nativeLabel: 'বাংলা', englishName: 'Bengali', bcp47: 'bn-IN' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishName: 'Tamil', bcp47: 'ta-IN' },
  { code: 'te', nativeLabel: 'తెలుగు', englishName: 'Telugu', bcp47: 'te-IN' },
];

export type SimpleScenarioKey = 'suspiciousCall' | 'askingForMoney' | 'scammed';

export interface SimpleScenarioCopy {
  buttonTitle: string;
  buttonSubtitle: string;
  heading: string;
  spokenScript: string;
  steps: string[];
}

export interface SafetyTranslations {
  simpleHeading: string;
  simpleSubheading: string;
  largeTextOn: string;
  largeTextOff: string;
  listenBtn: string;
  replayBtn: string;
  stopBtn: string;
  backBtn: string;
  call1930Btn: string;
  chakshuBtn: string;
  cyberPortalBtn: string;
  copyFamilyBtn: string;
  copiedNote: string;
  familyAlertMessage: string;
  offlineBanner: string;
  ttsUnavailableNote: string;
  speechLangNote: string;
  scenarios: Record<SimpleScenarioKey, SimpleScenarioCopy>;
}

export const TRANSLATIONS: Record<LanguageCode, SafetyTranslations> = {
  en: {
    simpleHeading: 'Need help right now?',
    simpleSubheading: 'Tap the option that matches what is happening. Take one calm step at a time.',
    largeTextOn: 'Large Text: ON',
    largeTextOff: 'Large Text',
    listenBtn: 'Listen',
    replayBtn: 'Replay Voice',
    stopBtn: 'Stop Voice',
    backBtn: 'Back to 3 Choices',
    call1930Btn: 'Call 1930 Helpline',
    chakshuBtn: 'Report on Chakshu',
    cyberPortalBtn: 'Open cybercrime.gov.in',
    copyFamilyBtn: 'Copy Message for Family',
    copiedNote: 'Copied. Paste and send this to a trusted family member—nothing is sent automatically.',
    familyAlertMessage: 'I am getting a suspicious call or message and pausing to check. Please call me right now.',
    offlineBanner: 'You are offline. Emergency safety steps work offline, but live AI analysis needs internet.',
    ttsUnavailableNote: 'Voice playback is not available on this device. Please read the steps below.',
    speechLangNote: 'Browser voice recognition works best in English (India) and Hindi on Chrome/Edge. If your language is not recognized, you can type or use the simulation.',
    scenarios: {
      suspiciousCall: {
        buttonTitle: 'I AM RECEIVING A SUSPICIOUS CALL',
        buttonSubtitle: 'Someone claims to be police, CBI, bank, or a relative in trouble',
        heading: 'Pause and hang up safely',
        spokenScript: 'Take a slow breath. Do not panic. Real police or banks never ask you to stay on a secret call or send money. Hang up now and call a family member.',
        steps: [
          'Hang up the call right now. You are safe to disconnect.',
          'Do not share any OTP, PIN, password, or Aadhaar/bank details.',
          'Call a trusted family member or friend to talk it through.',
          'If you want to verify, call your bank using the number on the back of your card.',
          'Report the suspicious number on Sanchar Saathi Chakshu.',
        ],
      },
      askingForMoney: {
        buttonTitle: 'SOMEONE IS ASKING ME FOR MONEY',
        buttonSubtitle: 'Urgent UPI transfer, fee, bail, or "safe account" demand',
        heading: 'Stop. Do not send money.',
        spokenScript: 'Stop right now. Do not open your payment app. No government office or real emergency requires you to pay secretly right away.',
        steps: [
          'Close your UPI or banking app immediately.',
          'Never transfer money to a "safe" or "escrow" account to prove innocence.',
          'If someone claims a relative had an accident, hang up and call your relative directly on their saved number.',
          'Tell someone in your home or call a trusted friend before paying anything.',
        ],
      },
      scammed: {
        buttonTitle: 'I THINK I HAVE BEEN SCAMMED',
        buttonSubtitle: 'Shared an OTP/password, installed an app, or lost money',
        heading: 'Act calmly and secure your accounts',
        spokenScript: 'Do not blame yourself. Take a breath. Call your bank right away using the number on your card, and call 1930 if money was taken.',
        steps: [
          'If you lost money: contact your bank immediately, then call 1930 promptly and report at cybercrime.gov.in.',
          'If you shared an OTP or password (no money lost yet): call your bank first using the number on your card to freeze your account.',
          'Uninstall any screen-sharing app like AnyDesk or TeamViewer right away.',
          'Save screenshots of the payment ID (UTR), SMS alerts, and caller number.',
        ],
      },
    },
  },
  hi: {
    simpleHeading: 'क्या आपको अभी मदद चाहिए?',
    simpleSubheading: 'जो हो रहा है, उस पर टैप करें। एक समय में एक शांत कदम उठाएं।',
    largeTextOn: 'बड़ा टेक्स्ट: चालू',
    largeTextOff: 'बड़ा टेक्स्ट',
    listenBtn: 'सुनें',
    replayBtn: 'दोबारा सुनें',
    stopBtn: 'आवाज़ रोकें',
    backBtn: 'वापस जाएं',
    call1930Btn: '1930 हेल्पलाइन पर कॉल करें',
    chakshuBtn: 'चक्षु पर रिपोर्ट करें',
    cyberPortalBtn: 'cybercrime.gov.in खोलें',
    copyFamilyBtn: 'परिवार के लिए संदेश कॉपी करें',
    copiedNote: 'संदेश कॉपी हो गया। इसे किसी भरोसेमंद परिजन को भेजें—ऐप अपने आप संदेश नहीं भेजता।',
    familyAlertMessage: 'मुझे एक संदिग्ध कॉल या संदेश आया है। कृपया अभी मुझे कॉल करें।',
    offlineBanner: 'आप ऑफलाइन हैं। आपातकालीन सुरक्षा निर्देश काम करेंगे, लेकिन लाइव AI जांच के लिए इंटरनेट ज़रूरी है।',
    ttsUnavailableNote: 'इस डिवाइस पर आवाज़ उपलब्ध नहीं है। कृपया नीचे दिए गए कदम पढ़ें।',
    speechLangNote: 'ब्राउज़र स्पीच पहचान सभी भाषाओं में काम नहीं कर सकती। यदि आवाज़ न पहचानी जाए तो टाइप करें या सिमुलेशन चुनें।',
    scenarios: {
      suspiciousCall: {
        buttonTitle: 'मुझे एक संदिग्ध कॉल आ रहा है',
        buttonSubtitle: 'कोई पुलिस, CBI, बैंक या मुसीबत में रिश्तेदार होने का दावा कर रहा है',
        heading: 'रुकें और कॉल काट दें',
        spokenScript: 'गहरी सांस लें। घबराएं नहीं। असली पुलिस या बैंक कभी गुप्त कॉल पर रहने या पैसे भेजने को नहीं कहते। अभी कॉल काटें और परिवार से बात करें।',
        steps: [
          'अभी कॉल काट दें। फोन काटना पूरी तरह सुरक्षित है।',
          'कोई भी OTP, PIN, पासवर्ड या बैंक जानकारी न बताएं।',
          'तुरंत किसी भरोसेमंद परिजन या मित्र को कॉल करें।',
          'जांच के लिए अपने कार्ड के पीछे लिखे आधिकारिक बैंक नंबर पर ही कॉल करें।',
          'संदिग्ध नंबर को संचार साथी चक्षु पोर्टल पर रिपोर्ट करें।',
        ],
      },
      askingForMoney: {
        buttonTitle: 'कोई मुझसे पैसे मांग रहा है',
        buttonSubtitle: 'तुरंत UPI, जुर्माना, या "सुरक्षित खाते" में पैसे भेजने का दबाव',
        heading: 'रुकें। कोई पैसा न भेजें।',
        spokenScript: 'अभी रुक जाएं। पेमेंट ऐप न खोलें। कोई भी सरकारी अधिकारी या असली मदद आपसे गुप्त रूप से तुरंत पैसे नहीं मांगती।',
        steps: [
          'अपना UPI या बैंकिंग ऐप तुरंत बंद करें।',
          'बेगुनाही साबित करने के लिए किसी "एस्क्रो" या "सुरक्षित खाते" में पैसे न भेजें।',
          'यदि कोई रिश्तेदार के दुर्घटना की बात कहे, तो कॉल काटकर उनके सेव किए नंबर पर कॉल करें।',
          'पैसे भेजने से पहले घर के किसी सदस्य से बात करें।',
        ],
      },
      scammed: {
        buttonTitle: 'मुझे लगता है मेरे साथ धोखाधड़ी हुई है',
        buttonSubtitle: 'OTP/पासवर्ड साझा किया, ऐप इंस्टॉल किया, या पैसे कट गए',
        heading: 'शांत रहें और खाता सुरक्षित करें',
        spokenScript: 'खुद को दोष न दें। गहरी सांस लें। तुरंत अपने बैंक के आधिकारिक नंबर पर कॉल करें, और पैसे कटने पर 1930 पर कॉल करें।',
        steps: [
          'यदि पैसे कटे हैं: तुरंत अपने बैंक से संपर्क करें, फिर 1930 पर कॉल करें और cybercrime.gov.in पर शिकायत दर्ज करें।',
          'यदि केवल OTP/पासवर्ड साझा हुआ है: कार्ड के पीछे लिखे नंबर पर बैंक को कॉल करके खाता/कार्ड फ्रीज़ करवाएं।',
          'AnyDesk या TeamViewer जैसा कोई भी स्क्रीन-शेयरिंग ऐप तुरंत हटा दें।',
          'ट्रांज़ैक्शन ID (UTR), SMS और कॉल नंबर का स्क्रीनशॉट सुरक्षित रखें।',
        ],
      },
    },
  },
  kn: {
    simpleHeading: 'ಈಗಲೇ ಸಹಾಯ ಬೇಕೇ?',
    simpleSubheading: 'ಈಗ ನಡೆಯುತ್ತಿರುವ ಪರಿಸ್ಥಿತಿಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ. ಶಾಂತವಾಗಿ ಒಂದೊಂದೇ ಹೆಜ್ಜೆ ಇಡಿ.',
    largeTextOn: 'ದೊಡ್ಡ ಅಕ್ಷರ: ಆನ್',
    largeTextOff: 'ದೊಡ್ಡ ಅಕ್ಷರ',
    listenBtn: 'ಕೇಳಿ',
    replayBtn: 'ಮತ್ತೆ ಕೇಳಿ',
    stopBtn: 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
    backBtn: 'ಹಿಂದಕ್ಕೆ ಹೋಗಿ',
    call1930Btn: '1930 ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ',
    chakshuBtn: 'ಚಕ್ಷುನಲ್ಲಿ ವರದಿ ಮಾಡಿ',
    cyberPortalBtn: 'cybercrime.gov.in ತೆರೆಯಿರಿ',
    copyFamilyBtn: 'ಕುಟುಂಬಕ್ಕೆ ಸಂದೇಶ ಕಾಪಿ ಮಾಡಿ',
    copiedNote: 'ಕಾಪಿ ಆಗಿದೆ. ನಂಬಿಕಸ್ಥ ಕುಟುಂಬದವರಿಗೆ ಕಳುಹಿಸಿ—ಆ್ಯಪ್ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕಳುಹಿಸುವುದಿಲ್ಲ.',
    familyAlertMessage: 'ನನಗೆ ಅನುಮಾನಾಸ್ಪದ ಕರೆ ಅಥವಾ ಸಂದೇಶ ಬಂದಿದೆ. ದಯವಿಟ್ಟು ಈಗಲೇ ನನಗೆ ಕರೆ ಮಾಡಿ.',
    offlineBanner: 'ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ. ತುರ್ತು ಸುರಕ್ಷತಾ ಹಂತಗಳು ಕೆಲಸ ಮಾಡುತ್ತವೆ, ಆದರೆ ಲೈವ್ AI ಪರಿಶೀಲನೆಗೆ ಇಂಟರ್ನೆಟ್ ಬೇಕು.',
    ttsUnavailableNote: 'ಈ ಸಾಧನದಲ್ಲಿ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗಿನ ಹಂತಗಳನ್ನು ಓದಿ.',
    speechLangNote: 'ಬ್ರೌಸರ್ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಎಲ್ಲಾ ಭಾಷೆಗಳಲ್ಲಿ ಬೆಂಬಲಿಸದಿರಬಹುದು. ಬದಲಿಗೆ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಸಿಮ್ಯುಲೇಶನ್ ಬಳಸಿ.',
    scenarios: {
      suspiciousCall: {
        buttonTitle: 'ನನಗೆ ಅನುಮಾನಾಸ್ಪದ ಕರೆ ಬರುತ್ತಿದೆ',
        buttonSubtitle: 'ಪೊಲೀಸ್, CBI, ಬ್ಯಾಂಕ್ ಅಥವಾ ಸಂಬಂಧಿಕರೆಂದು ಹೇಳಿ ಒತ್ತಡ ಹಾಕುತ್ತಿದ್ದಾರೆ',
        heading: 'ನಿಲ್ಲಿಸಿ ಮತ್ತು ಕರೆ ಕಡಿತಗೊಳಿಸಿ',
        spokenScript: 'ನಿಧಾನವಾಗಿ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ. ಭಯಪಡಬೇಡಿ. ನಿಜವಾದ ಪೊಲೀಸರು ಅಥವಾ ಬ್ಯಾಂಕ್ ರಹಸ್ಯ ಕರೆಯಲ್ಲಿ ಇರಲು ಅಥವಾ ಹಣ ಕಳುಹಿಸಲು ಹೇಳುವುದಿಲ್ಲ. ಈಗಲೇ ಕರೆ ಕಟ್ ಮಾಡಿ.',
        steps: [
          'ಈಗಲೇ ಕರೆ ಕಡಿತಗೊಳಿಸಿ. ಫೋನ್ ಇಡುವುದು ಸುರಕ್ಷಿತ.',
          'ಯಾವುದೇ OTP, PIN, ಪಾಸ್‌ವರ್ಡ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
          'ನಂಬಿಕಸ್ಥ ಕುಟುಂಬದವರಿಗೆ ಅಥವಾ ಸ್ನೇಹಿತರಿಗೆ ತಕ್ಷಣ ಕರೆ ಮಾಡಿ.',
          'ಪರಿಶೀಲಿಸಲು ನಿಮ್ಮ ಕಾರ್ಡ್ ಹಿಂಭಾಗದಲ್ಲಿರುವ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ.',
          'ಸಂಚಾರ ಸಾಥಿ ಚಕ್ಷು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನಂಬರ್ ವರದಿ ಮಾಡಿ.',
        ],
      },
      askingForMoney: {
        buttonTitle: 'ಯಾರೋ ನನ್ನಿಂದ ಹಣ ಕೇಳುತ್ತಿದ್ದಾರೆ',
        buttonSubtitle: 'ತುರ್ತು UPI ವರ್ಗಾವಣೆ ಅಥವಾ "ಸುರಕ್ಷಿತ ಖಾತೆ"ಗೆ ಹಣ ಕಳುಹಿಸಲು ಒತ್ತಡ',
        heading: 'ನಿಲ್ಲಿಸಿ. ಹಣ ಕಳುಹಿಸಬೇಡಿ.',
        spokenScript: 'ಈಗಲೇ ನಿಲ್ಲಿಸಿ. ಪೇಮೆಂಟ್ ಆ್ಯಪ್ ತೆರೆಯಬೇಡಿ. ಯಾವುದೇ ಸರ್ಕಾರಿ ಕಚೇರಿ ರಹಸ್ಯವಾಗಿ ತಕ್ಷಣ ಹಣ ಕಳುಹಿಸಲು ಕೇಳುವುದಿಲ್ಲ.',
        steps: [
          'ನಿಮ್ಮ UPI ಅಥವಾ ಬ್ಯಾಂಕಿಂಗ್ ಆ್ಯಪ್ ತಕ್ಷಣ ಮುಚ್ಚಿ.',
          'ನಿರ್ದೋಷಿತ್ವ ಸಾಬೀತುಪಡಿಸಲು ಯಾವುದೇ "ಎಸ್ಕ್ರೋ" ಖಾತೆಗೆ ಹಣ ಕಳುಹಿಸಬೇಡಿ.',
          'ಸಂಬಂಧಿಕರಿಗೆ ಅಪಘಾತವಾಗಿದೆ ಎಂದರೆ, ಕರೆ ಕಟ್ ಮಾಡಿ ಅವರ ಸೇವ್ ಮಾಡಿದ ನಂಬರ್‌ಗೆ ಕರೆ ಮಾಡಿ.',
          'ಯಾವುದೇ ಹಣ ಕಳುಹಿಸುವ ಮೊದಲು ಮನೆಯವರೊಂದಿಗೆ ಮಾತನಾಡಿ.',
        ],
      },
      scammed: {
        buttonTitle: 'ನಾನು ವಂಚನೆಗೆ ಒಳಗಾಗಿದ್ದೇನೆ ಅನಿಸುತ್ತದೆ',
        buttonSubtitle: 'OTP/ಪಾಸ್‌ವರ್ಡ್ ಹಂಚಿಕೊಂಡಿದ್ದೇನೆ, ಆ್ಯಪ್ ಹಾಕಿದ್ದೇನೆ, ಅಥವಾ ಹಣ ಹೋಗಿದೆ',
        heading: 'ಶಾಂತವಾಗಿ ಖಾತೆಯನ್ನು ಸುರಕ್ಷಿತಗೊಳಿಸಿ',
        spokenScript: 'ನಿಮ್ಮನ್ನು ದೂಷಿಸಿಕೊಳ್ಳಬೇಡಿ. ತಕ್ಷಣ ನಿಮ್ಮ ಬ್ಯಾಂಕ್‌ನ ಅಧಿಕೃತ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ, ಮತ್ತು ಹಣ ಹೋಗಿದ್ದರೆ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
        steps: [
          'ಹಣ ಹೋಗಿದ್ದರೆ: ತಕ್ಷಣ ಬ್ಯಾಂಕ್ ಸಂಪರ್ಕಿಸಿ, ನಂತರ 1930 ಗೆ ಕರೆ ಮಾಡಿ ಮತ್ತು cybercrime.gov.in ನಲ್ಲಿ ದೂರು ದಾಖಲಿಸಿ.',
          'ಕೇವಲ OTP/ಪಾಸ್‌ವರ್ಡ್ ಹಂಚಿಕೊಂಡಿದ್ದರೆ: ಕಾರ್ಡ್ ಹಿಂಭಾಗದ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ ಖಾತೆ/ಕಾರ್ಡ್ ಫ್ರೀಜ್ ಮಾಡಿ.',
          'AnyDesk ಅಥವಾ TeamViewer ನಂತಹ ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆ್ಯಪ್ ತಕ್ಷಣ ಅನ್‌ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ.',
          'UTR ಸಂಖ್ಯೆ, SMS ಮತ್ತು ಕರೆ ವಿವರಗಳ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಉಳಿಸಿ.',
        ],
      },
    },
  },
  bn: {
    simpleHeading: 'এখনই সাহায্য দরকার?',
    simpleSubheading: 'যা ঘটছে সেটি বেছে নিন। শান্ত হয়ে একটি করে ধাপ অনুসরণ করুন।',
    largeTextOn: 'বড় লেখা: চালু',
    largeTextOff: 'বড় লেখা',
    listenBtn: 'শুনুন',
    replayBtn: 'আবার শুনুন',
    stopBtn: 'আওয়াজ থামান',
    backBtn: 'ফিরে যান',
    call1930Btn: '1930 হেল্পলাইনে কল করুন',
    chakshuBtn: 'চক্ষু-তে রিপোর্ট করুন',
    cyberPortalBtn: 'cybercrime.gov.in খুলুন',
    copyFamilyBtn: 'পরিবারের জন্য বার্তা কপি করুন',
    copiedNote: 'কপি হয়েছে। বিশ্বস্ত কাউকে নিজে পাঠান—অ্যাপ নিজে থেকে কিছু পাঠায় না।',
    familyAlertMessage: 'আমি একটি সন্দেহজনক কল বা মেসেজ পেয়েছি। দয়া করে এখনই আমাকে কল করুন।',
    offlineBanner: 'আপনি অফলাইনে আছেন। জরুরি নিরাপত্তা ধাপ কাজ করবে, তবে লাইভ AI যাচাইয়ের জন্য ইন্টারনেট প্রয়োজন।',
    ttsUnavailableNote: 'এই ডিভাইসে ভয়েস প্লেব্যাক উপলব্ধ নয়। অনুগ্রহ করে নিচের ধাপগুলো পড়ুন।',
    speechLangNote: 'ব্রাউজার স্পিচ রিকগনিশন সব ভাষায় কাজ নাও করতে পারে। প্রয়োজনে টাইপ করুন বা সিমুলেশন ব্যবহার করুন।',
    scenarios: {
      suspiciousCall: {
        buttonTitle: 'আমার কাছে সন্দেহজনক কল আসছে',
        buttonSubtitle: 'কেউ পুলিশ, CBI, ব্যাংক বা বিপদে পড়া আত্মীয় বলে দাবি করছে',
        heading: 'থামুন এবং কল কেটে দিন',
        spokenScript: 'ধীরে শ্বাস নিন। ভয় পাবেন না। আসল পুলিশ বা ব্যাংক কখনো গোপন কলে থাকতে বা টাকা পাঠাতে বলে না। এখনই কল কেটে পরিবারকে জানান।',
        steps: [
          'এখনই কল কেটে দিন। ফোন কাটা সম্পূর্ণ নিরাপদ।',
          'কোনো OTP, PIN, পাসওয়ার্ড বা ব্যাংক তথ্য দেবেন না।',
          'তৎক্ষণাৎ বিশ্বস্ত পরিবারের সদস্য বা বন্ধুকে কল করুন।',
          'যাচাই করতে কার্ডের পেছনে থাকা অফিসিয়াল ব্যাংক নম্বরে কল করুন।',
          'সন্দেহজনক নম্বরটি সঞ্চার সাথী চক্ষু পোর্টালে রিপোর্ট করুন।',
        ],
      },
      askingForMoney: {
        buttonTitle: 'কেউ আমার কাছে টাকা চাইছে',
        buttonSubtitle: 'জরুরি UPI ট্রান্সফার বা "নিরাপদ অ্যাকাউন্ট"-এ টাকা পাঠানোর চাপ',
        heading: 'থামুন। টাকা পাঠাবেন না।',
        spokenScript: 'এখনই থামুন। পেমেন্ট অ্যাপ খুলবেন না। কোনো সরকারি দপ্তর গোপনে তাড়াতাড়ি টাকা পাঠাতে বলে না।',
        steps: [
          'আপনার UPI বা ব্যাংকিং অ্যাপ এখনই বন্ধ করুন।',
          'নির্দোষ প্রমাণের জন্য কোনো "এসক্রো" বা "নিরাপদ অ্যাকাউন্ট"-এ টাকা পাঠাবেন না।',
          'আত্মীয়ের দুর্ঘটনার কথা বললে, কল কেটে তার সেভ করা নম্বরে কল করুন।',
          'টাকা পাঠানোর আগে বাড়ির কারো সাথে কথা বলুন।',
        ],
      },
      scammed: {
        buttonTitle: 'মনে হচ্ছে আমি প্রতারণার শিকার হয়েছি',
        buttonSubtitle: 'OTP/পাসওয়ার্ড দিয়েছি, অ্যাপ ইনস্টল করেছি, বা টাকা কেটেছে',
        heading: 'শান্ত থাকুন এবং অ্যাকাউন্ট সুরক্ষিত করুন',
        spokenScript: 'নিজেকে দোষ দেবেন না। এখনই ব্যাংকের অফিসিয়াল নম্বরে কল করুন, আর টাকা কেটে গেলে 1930 নম্বরে কল করুন।',
        steps: [
          'টাকা কাটা গেলে: তৎক্ষণাৎ ব্যাংকে যোগাযোগ করুন, তারপর 1930-এ কল করুন এবং cybercrime.gov.in-এ অভিযোগ জানান।',
          'শুধু OTP বা পাসওয়ার্ড দিলে: কার্ডের পেছনের নম্বরে ব্যাংককে কল করে অ্যাকাউন্ট/কার্ড ফ্রিজ করুন।',
          'AnyDesk বা TeamViewer-এর মতো স্ক্রিন-শেয়ারিং অ্যাপ এখনই মুছে ফেলুন।',
          'লেনদেনের UTR নম্বর, SMS এবং কল লগের স্ক্রিনশট রেখে দিন।',
        ],
      },
    },
  },
  ta: {
    simpleHeading: 'இப்போதே உதவி தேவையா?',
    simpleSubheading: 'இப்போது நடப்பதைத் தேர்ந்தெடுக்கவும். அமைதியாக ஒரு படி வீதம் செய்யுங்கள்.',
    largeTextOn: 'பெரிய எழுத்து: ஆன்',
    largeTextOff: 'பெரிய எழுத்து',
    listenBtn: 'கேளுங்கள்',
    replayBtn: 'மீண்டும் கேளுங்கள்',
    stopBtn: 'குரலை நிறுத்து',
    backBtn: 'பின்னால் செல்லவும்',
    call1930Btn: '1930 உதவி எண்ணை அழைக்கவும்',
    chakshuBtn: 'சக்ஷுவில் புகார் செய்க',
    cyberPortalBtn: 'cybercrime.gov.in திறக்கவும்',
    copyFamilyBtn: 'குடும்பத்திற்கு செய்தி நகலெடுக்கவும்',
    copiedNote: 'நகலெடுக்கப்பட்டது. நம்பகமான குடும்ப உறுப்பினருக்கு அனுப்பவும்—தானாக அனுப்பப்படாது.',
    familyAlertMessage: 'எனக்கு சந்தேகமான அழைப்பு அல்லது செய்தி வந்துள்ளது. தயவுசெய்து உடனே எனக்கு அழைக்கவும்.',
    offlineBanner: 'நீங்கள் ஆஃப்லைனில் உள்ளீர்கள். அவசரப் பாதுகாப்பு படிகள் செயல்படும், ஆனால் நேரடி AI ஆய்வுக்கு இணையம் தேவை.',
    ttsUnavailableNote: 'இந்தச் சாதனத்தில் குரல் வசதி இல்லை. கீழே உள்ள படிகளைப் படிக்கவும்.',
    speechLangNote: 'உலாவி பேச்சு அறிதல் எல்லா மொழிகளிலும் இயங்காமல் போகலாம். தேவைப்பட்டால் தட்டச்சு செய்யவும் அல்லது சிமுலேஷன் பயன்படுத்தவும்.',
    scenarios: {
      suspiciousCall: {
        buttonTitle: 'சந்தேகமான அழைப்பு வருகிறது',
        buttonSubtitle: 'போலீஸ், CBI, வங்கி அல்லது உறவினர் எனக் கூறி மிரட்டுகிறார்கள்',
        heading: 'நிறுத்தி அழைப்பைத் துண்டிக்கவும்',
        spokenScript: 'மெதுவாக மூச்சு விடுங்கள். பயப்பட வேண்டாம். உண்மையான போலீஸ் அல்லது வங்கி ரகசிய அழைப்பில் இருக்கவோ பணம் அனுப்பவோ சொல்லாது. உடனே அழைப்பைத் துண்டிக்கவும்.',
        steps: [
          'இப்போதே அழைப்பைத் துண்டிக்கவும்.',
          'OTP, PIN, கடவுச்சொல் அல்லது வங்கி விவரங்களைப் பகிர வேண்டாம்.',
          'நம்பகமான குடும்பத்தினர் அல்லது நண்பரை உடனே அழைக்கவும்.',
          'உங்கள் வங்கி அட்டையின் பின்புறம் உள்ள எண்ணில் மட்டும் தொடர்பு கொள்ளவும்.',
          'சந்தேகமான எண்ணை சஞ்சார் சாத்தி சக்ஷு தளத்தில் புகார் செய்யவும்.',
        ],
      },
      askingForMoney: {
        buttonTitle: 'யாரோ என்னிடம் பணம் கேட்கிறார்கள்',
        buttonSubtitle: 'உடனடி UPI பணம் அல்லது "பாதுகாப்பு கணக்கு" கோரிக்கை',
        heading: 'நிறுத்துங்கள். பணம் அனுப்பாதீர்கள்.',
        spokenScript: 'இப்போதே நிறுத்துங்கள். பணம் செலுத்தும் செயலியைத் திறக்காதீர்கள். எந்த அரசு அலுவலகமும் ரகசியமாகப் பணம் கேட்காது.',
        steps: [
          'உங்கள் UPI அல்லது வங்கி செயலியை உடனே மூடவும்.',
          'நிரபராதி என நிரூபிக்க எந்த "எஸ்க்ரோ" கணக்கிற்கும் பணம் அனுப்ப வேண்டாம்.',
          'உறவினருக்கு விபத்து என்றால், அழைப்பைத் துண்டித்து சேமித்த எண்ணில் அழைக்கவும்.',
          'பணம் அனுப்பும் முன் வீட்டில் உள்ளவர்களிடம் பேசவும்.',
        ],
      },
      scammed: {
        buttonTitle: 'நான் ஏமாற்றப்பட்டதாக நினைக்கிறேன்',
        buttonSubtitle: 'OTP/கடவுச்சொல் பகிர்ந்தேன், செயலி நிறுவினேன், அல்லது பணம் போனது',
        heading: 'அமைதியாகக் கணக்கைப் பாதுகாக்கவும்',
        spokenScript: 'உங்களை நொந்துகொள்ள வேண்டாம். உடனே வங்கியின் அதிகாரப்பூர்வ எண்ணை அழைக்கவும், பணம் போயிருந்தால் 1930 எண்ணை அழைக்கவும்.',
        steps: [
          'பணம் இழந்திருந்தால்: உடனே வங்கியைத் தொடர்பு கொள்ளவும், பின்னர் 1930-க்கு அழைத்து cybercrime.gov.in-ல் புகார் செய்யவும்.',
          'OTP/கடவுச்சொல் மட்டும் பகிர்ந்திருந்தால்: அட்டையின் பின்புறம் உள்ள எண்ணில் வங்கியை அழைத்து கணக்கை முடக்கவும்.',
          'AnyDesk அல்லது TeamViewer போன்ற திரைப் பகிர்வு செயலிகளை உடனே நீக்கவும்.',
          'பரிவர்த்தனை எண் (UTR), SMS மற்றும் அழைப்புப் பதிவுகளைச் சேமிக்கவும்.',
        ],
      },
    },
  },
  te: {
    simpleHeading: 'ఇప్పుడే సహాయం కావాలా?',
    simpleSubheading: 'ఇప్పుడు జరుగుతున్న దాన్ని ఎంచుకోండి. ప్రశాంతంగా ఒక్కో అడుగు వేయండి.',
    largeTextOn: 'పెద్ద అక్షరాలు: ఆన్',
    largeTextOff: 'పెద్ద అక్షరాలు',
    listenBtn: 'వినండి',
    replayBtn: 'మళ్లీ వినండి',
    stopBtn: 'వాయిస్ ఆపండి',
    backBtn: 'వెనక్కి వెళ్ళండి',
    call1930Btn: '1930 హెల్ప్‌లైన్‌కు కాల్ చేయండి',
    chakshuBtn: 'చక్షులో రిపోర్ట్ చేయండి',
    cyberPortalBtn: 'cybercrime.gov.in తెరవండి',
    copyFamilyBtn: 'కుటుంబానికి సందేశం కాపీ చేయండి',
    copiedNote: 'కాపీ అయింది. నమ్మకమైన కుటుంబ సభ్యులకు పంపండి—యాప్ స్వయంగా పంపదు.',
    familyAlertMessage: 'నాకు అనుమానాస్పద కాల్ లేదా మెసేజ్ వచ్చింది. దయచేసి ఇప్పుడే నాకు కాల్ చేయండి.',
    offlineBanner: 'మీరు ఆఫ్‌లైన్‌లో ఉన్నారు. అత్యవసర భద్రతా సూచనలు పనిచేస్తాయి, కానీ లైవ్ AI విశ్లేషణకు ఇంటర్నెట్ అవసరం.',
    ttsUnavailableNote: 'ఈ పరికరంలో వాయిస్ అందుబాటులో లేదు. దయచేసి క్రింది దశలను చదవండి.',
    speechLangNote: 'బ్రౌజర్ స్పీచ్ గుర్తింపు అన్ని భాషల్లో పనిచేయకపోవచ్చు. అవసరమైతే టైప్ చేయండి లేదా సిమ్యులేషన్ ఉపయోగించండి.',
    scenarios: {
      suspiciousCall: {
        buttonTitle: 'నాకు అనుమానాస్పద కాల్ వస్తోంది',
        buttonSubtitle: 'పోలీసు, CBI, బ్యాంక్ లేదా బంధువులమని చెప్పి ఒత్తిడి చేస్తున్నారు',
        heading: 'ఆపి కాల్ కట్ చేయండి',
        spokenScript: 'నెమ్మదిగా శ్వాస తీసుకోండి. భయపడకండి. నిజమైన పోలీసులు లేదా బ్యాంకులు రహస్య కాల్‌లో ఉండమని లేదా డబ్బు పంపమని అడగవు. ఇప్పుడే కాల్ కట్ చేయండి.',
        steps: [
          'ఇప్పుడే కాల్ కట్ చేయండి. ఫోన్ పెట్టేయడం సురక్షితం.',
          'ఏ OTP, PIN, పాస్‌వర్డ్ లేదా బ్యాంక్ వివరాలు చెప్పకండి.',
          'నమ్మకమైన కుటుంబ సభ్యులకు లేదా స్నేహితులకు వెంటనే కాల్ చేయండి.',
          'మీ కార్డు వెనుక ఉన్న అధికారిక బ్యాంక్ నంబర్‌కు మాత్రమే కాల్ చేసి నిర్ధారించుకోండి.',
          'సంచార్ సాథీ చక్షు పోర్టల్‌లో ఆ నంబర్‌ను రిపోర్ట్ చేయండి.',
        ],
      },
      askingForMoney: {
        buttonTitle: 'ఎవరో నా దగ్గర డబ్బు అడుగుతున్నారు',
        buttonSubtitle: 'తక్షణ UPI బదిలీ లేదా "సేఫ్ అకౌంట్" కు పంపమని ఒత్తిడి',
        heading: 'ఆపండి. డబ్బు పంపకండి.',
        spokenScript: 'ఇప్పుడే ఆపండి. పేమెంట్ యాప్ తెరవకండి. ఏ ప్రభుత్వ సంస్థా రహస్యంగా వెంటనే డబ్బు పంపమని అడగదు.',
        steps: [
          'మీ UPI లేదా బ్యాంకింగ్ యాప్ వెంటనే మూసివేయండి.',
          'నిర్దోషి అని నిరూపించుకోవడానికి ఏ "ఎస్క్రో" ఖాతాకూ డబ్బు పంపకండి.',
          'బంధువుకు ప్రమాదం జరిగిందని చెబితే, కాల్ కట్ చేసి వారి సేవ్ చేసిన నంబర్‌కు కాల్ చేయండి.',
          'డబ్బు పంపే ముందు ఇంట్లో వారితో మాట్లాడండి.',
        ],
      },
      scammed: {
        buttonTitle: 'నేను మోసపోయానని అనిపిస్తోంది',
        buttonSubtitle: 'OTP/పాస్‌వర్డ్ ఇచ్చాను, యాప్ ఇన్‌స్టాల్ చేశాను, లేదా డబ్బు పోయింది',
        heading: 'ప్రశాంతంగా ఖాతాను భద్రపరచండి',
        spokenScript: 'మిమ్మల్ని మీరు నిందించుకోకండి. వెంటనే మీ బ్యాంక్ అధికారిక నంబర్‌కు కాల్ చేయండి, డబ్బు పోయినట్లయితే 1930 కి కాల్ చేయండి.',
        steps: [
          'డబ్బు పోయినట్లయితే: వెంటనే బ్యాంక్‌ను సంప్రదించండి, తర్వాత 1930 కి కాల్ చేసి cybercrime.gov.in లో ఫిర్యాదు చేయండి.',
          'కేవలం OTP/పాస్‌వర్డ్ ఇచ్చి ఉంటే: కార్డు వెనుక ఉన్న నంబర్‌కు కాల్ చేసి ఖాతా/కార్డు ఫ్రీజ్ చేయండి.',
          'AnyDesk లేదా TeamViewer వంటి స్క్రీన్-షేరింగ్ యాప్‌లను వెంటనే అన్‌ఇన్‌స్టాల్ చేయండి.',
          'లావాదేవీ ID (UTR), SMS మరియు కాల్ వివరాల స్క్రీన్‌షాట్‌లు భద్రపరచండి.',
        ],
      },
    },
  },
};
