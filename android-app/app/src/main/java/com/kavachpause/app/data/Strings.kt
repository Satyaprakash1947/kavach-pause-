package com.kavachpause.app.data

enum class AppLanguage(
    val code: String,
    val nativeLabel: String,
    val bcp47: String
) {
    EN("en", "English", "en-IN"),
    HI("hi", "हिन्दी", "hi-IN"),
    KN("kn", "ಕನ್ನಡ", "kn-IN"),
    BN("bn", "বাংলা", "bn-IN"),
    TA("ta", "தமிழ்", "ta-IN"),
    TE("te", "తెలుగు", "te-IN")
}

enum class SimpleScenario {
    SUSPICIOUS_CALL,
    ASKING_MONEY,
    SCAMMED
}

data class ScenarioCopy(
    val title: String,
    val subtitle: String,
    val spokenGuide: String,
    val steps: List<String>
)

object Strings {
    fun heading(lang: AppLanguage): String = when (lang) {
        AppLanguage.EN -> "Need help right now?"
        AppLanguage.HI -> "क्या आपको अभी मदद चाहिए?"
        AppLanguage.KN -> "ಈಗಲೇ ಸಹಾಯ ಬೇಕೇ?"
        AppLanguage.BN -> "এখনই সাহায্য দরকার?"
        AppLanguage.TA -> "இப்போதே உதவி தேவையா?"
        AppLanguage.TE -> "ఇప్పుడే సహాయం కావాలా?"
    }

    fun scenario(lang: AppLanguage, key: SimpleScenario): ScenarioCopy = when (key) {
        SimpleScenario.SUSPICIOUS_CALL -> when (lang) {
            AppLanguage.EN -> ScenarioCopy(
                title = "I AM RECEIVING A SUSPICIOUS CALL",
                subtitle = "Police, CBI, bank, or relative in trouble",
                spokenGuide = "Take a slow breath. Real police or banks never ask you to stay on a secret call or send money. Hang up now and call family.",
                steps = listOf(
                    "Hang up the call right now. You are safe to disconnect.",
                    "Do not share any OTP, PIN, password, or bank details.",
                    "Call a trusted family member or friend.",
                    "Verify only using the official number on the back of your card."
                )
            )
            AppLanguage.HI -> ScenarioCopy(
                title = "मुझे एक संदिग्ध कॉल आ रहा है",
                subtitle = "पुलिस, CBI, बैंक या रिश्तेदार होने का दावा",
                spokenGuide = "गहरी सांस लें। असली पुलिस या बैंक कभी गुप्त कॉल पर रहने या पैसे भेजने को नहीं कहते। अभी कॉल काटें और परिवार से बात करें।",
                steps = listOf(
                    "अभी कॉल काट दें। फोन काटना पूरी तरह सुरक्षित है।",
                    "कोई भी OTP, PIN, पासवर्ड या बैंक जानकारी न बताएं।",
                    "तुरंत किसी भरोसेमंद परिजन को कॉल करें।",
                    "कार्ड के पीछे लिखे आधिकारिक बैंक नंबर पर ही जांच करें।"
                )
            )
            else -> ScenarioCopy(
                title = when (lang) {
                    AppLanguage.KN -> "ನನಗೆ ಅನುಮಾನಾಸ್ಪದ ಕರೆ ಬರುತ್ತಿದೆ"
                    AppLanguage.BN -> "আমার কাছে সন্দেহজনক কল আসছে"
                    AppLanguage.TA -> "சந்தேகமான அழைப்பு வருகிறது"
                    AppLanguage.TE -> "నాకు అనుమానాస్పద కాల్ వస్తోంది"
                    else -> "I AM RECEIVING A SUSPICIOUS CALL"
                },
                subtitle = "Police, CBI, bank, or relative in trouble",
                spokenGuide = "Take a slow breath. Hang up now, do not share any OTP or password, and call a trusted family member.",
                steps = listOf(
                    "Hang up the call right now.",
                    "Never share OTP, PIN, password, or bank details.",
                    "Call a trusted family member right away.",
                    "Verify using the official number on your card."
                )
            )
        }

        SimpleScenario.ASKING_MONEY -> when (lang) {
            AppLanguage.EN -> ScenarioCopy(
                title = "SOMEONE IS ASKING ME FOR MONEY",
                subtitle = "Urgent UPI, bail, fee, or safe account transfer",
                spokenGuide = "Stop right now. Do not open your payment app. No real authority asks for secret urgent transfers.",
                steps = listOf(
                    "Close your UPI or banking app immediately.",
                    "Never send money to a 'safe' or 'escrow' account.",
                    "If a relative is claimed to be in an accident, call their saved number directly.",
                    "Speak to someone at home before sending anything."
                )
            )
            AppLanguage.HI -> ScenarioCopy(
                title = "कोई मुझसे पैसे मांग रहा है",
                subtitle = "तुरंत UPI या सुरक्षित खाते में भेजने का दबाव",
                spokenGuide = "अभी रुकें। पेमेंट ऐप न खोलें। कोई भी सरकारी अधिकारी गुप्त रूप से तुरंत पैसे नहीं मांगता।",
                steps = listOf(
                    "UPI या बैंकिंग ऐप तुरंत बंद करें।",
                    "किसी भी 'सुरक्षित' या 'एस्क्रो' खाते में पैसे न भेजें।",
                    "रिश्तेदार के दुर्घटना की बात पर उनके सेव नंबर पर कॉल करें।",
                    "पैसे भेजने से पहले परिवार से बात करें।"
                )
            )
            else -> ScenarioCopy(
                title = when (lang) {
                    AppLanguage.KN -> "ಯಾರೋ ನನ್ನಿಂದ ಹಣ ಕೇಳುತ್ತಿದ್ದಾರೆ"
                    AppLanguage.BN -> "কেউ আমার কাছে টাকা চাইছে"
                    AppLanguage.TA -> "யாரோ என்னிடம் பணம் கேட்கிறார்கள்"
                    AppLanguage.TE -> "ఎవరో నా దగ్గర డబ్బు అడుగుతున్నారు"
                    else -> "SOMEONE IS ASKING ME FOR MONEY"
                },
                subtitle = "Urgent UPI or safe account demand",
                spokenGuide = "Stop right now. Do not open your payment app or send money.",
                steps = listOf(
                    "Close your UPI or banking app immediately.",
                    "Never transfer money to an 'escrow' or 'safe' account.",
                    "Call your relative on their saved phone number directly.",
                    "Talk to a trusted family member first."
                )
            )
        }

        SimpleScenario.SCAMMED -> when (lang) {
            AppLanguage.EN -> ScenarioCopy(
                title = "I THINK I HAVE BEEN SCAMMED",
                subtitle = "Shared OTP/password, installed app, or lost money",
                spokenGuide = "Do not blame yourself. Contact your bank right away using the number on your card, and call 1930 if money was taken.",
                steps = listOf(
                    "Money lost: contact your bank immediately, call 1930 promptly, and file at cybercrime.gov.in.",
                    "Only OTP/password shared: call your bank first to freeze your account/card.",
                    "Uninstall AnyDesk, TeamViewer, or unknown apps immediately.",
                    "Save screenshots of transaction ID (UTR) and caller number."
                )
            )
            AppLanguage.HI -> ScenarioCopy(
                title = "मुझे लगता है मेरे साथ धोखाधड़ी हुई है",
                subtitle = "OTP साझा किया, ऐप डाला, या पैसे कट गए",
                spokenGuide = "खुद को दोष न दें। तुरंत बैंक के आधिकारिक नंबर पर कॉल करें, और पैसे कटने पर 1930 पर कॉल करें।",
                steps = listOf(
                    "पैसे कटे हैं: तुरंत बैंक से संपर्क करें, 1930 पर कॉल करें और cybercrime.gov.in पर रिपोर्ट करें।",
                    "केवल OTP/पासवर्ड साझा हुआ: कार्ड के पीछे लिखे नंबर पर बैंक को कॉल कर खाता फ्रीज़ करें।",
                    "AnyDesk या TeamViewer तुरंत अनइंस्टॉल करें।",
                    "UTR नंबर और कॉल का स्क्रीनशॉट सुरक्षित रखें।"
                )
            )
            else -> ScenarioCopy(
                title = when (lang) {
                    AppLanguage.KN -> "ನಾನು ವಂಚನೆಗೆ ಒಳಗಾಗಿದ್ದೇನೆ ಅನಿಸುತ್ತದೆ"
                    AppLanguage.BN -> "মনে হচ্ছে আমি প্রতারণার শিকার হয়েছি"
                    AppLanguage.TA -> "நான் ஏமாற்றப்பட்டதாக நினைக்கிறேன்"
                    AppLanguage.TE -> "నేను మోసపోయానని అనిపిస్తోంది"
                    else -> "I THINK I HAVE BEEN SCAMMED"
                },
                subtitle = "Shared OTP, installed app, or lost money",
                spokenGuide = "Do not blame yourself. Contact your bank right away and call 1930 if money was lost.",
                steps = listOf(
                    "Money lost: contact your bank, call 1930, and file at cybercrime.gov.in.",
                    "Credentials shared: call your bank first to freeze access.",
                    "Uninstall any screen-sharing app immediately.",
                    "Keep transaction ID (UTR) and caller screenshots."
                )
            )
        }
    }
}
