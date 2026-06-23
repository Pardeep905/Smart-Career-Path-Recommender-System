import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      appName: "Smart Career Path Recommendation System",
      tagline: "Your AI co-pilot for career, college and life decisions.",
      getStarted: "Get Started",
      signIn: "Sign In",
      signOut: "Sign Out",
      email: "Email",
      password: "Password",
      fullName: "Full Name",
      register: "Create Account",
      dashboard: "Dashboard",
      features: {
        chat: "AI Chatbot",
        chatDesc: "Multilingual career counselor with voice.",
        aptitude: "Aptitude Test",
        aptitudeDesc: "Discover your strengths in minutes.",
        personality: "Personality Test",
        personalityDesc: "Big Five insights tailored to careers.",
        resume: "Resume Analysis",
        resumeDesc: "AI scores and improves your resume.",
        recommend: "Recommendations",
        recommendDesc: "Careers, courses & colleges for you.",
        jobs: "Live Jobs",
        jobsDesc: "Real openings from across the web.",
      },
      chat: {
        title: "Career Chatbot",
        placeholder: "Ask anything about your career…",
        send: "Send",
        speak: "Speak",
        stop: "Stop",
        thinking: "Thinking…",
      },
      jobs: { title: "Live Job Openings", search: "Search jobs (e.g. data analyst)", apply: "Apply" },
      tests: {
        startAptitude: "Start Aptitude Test",
        startPersonality: "Start Personality Test",
        next: "Next", submit: "See Results", result: "Your Results",
      },
      resume: {
        title: "Resume Analysis", paste: "Paste your resume text",
        analyze: "Analyze with AI", upload: "Upload .txt/.md",
      },
      reco: { title: "Personalized Recommendations", goal: "What's your goal?", generate: "Generate" },
      language: "Language",
    },
  },
  hi: {
    translation: {
      appName: "स्मार्ट करियर पाथ रिकमेंडेशन सिस्टम",
      tagline: "करियर, कॉलेज और जीवन के निर्णयों के लिए आपका AI साथी।",
      getStarted: "शुरू करें", signIn: "साइन इन", signOut: "साइन आउट",
      email: "ईमेल", password: "पासवर्ड", fullName: "पूरा नाम", register: "खाता बनाएं",
      dashboard: "डैशबोर्ड",
      features: {
        chat: "AI चैटबॉट", chatDesc: "बहुभाषी करियर सलाहकार, आवाज़ के साथ।",
        aptitude: "एप्टीट्यूड टेस्ट", aptitudeDesc: "मिनटों में अपनी ताकत जानें।",
        personality: "व्यक्तित्व परीक्षण", personalityDesc: "करियर के अनुरूप बिग फाइव विश्लेषण।",
        resume: "रिज़्यूमे विश्लेषण", resumeDesc: "AI आपके रिज़्यूमे को स्कोर और सुधारता है।",
        recommend: "सिफारिशें", recommendDesc: "आपके लिए करियर, कोर्स और कॉलेज।",
        jobs: "लाइव नौकरियाँ", jobsDesc: "वेब से असली नौकरी के अवसर।",
      },
      chat: { title: "करियर चैटबॉट", placeholder: "अपने करियर के बारे में कुछ भी पूछें…", send: "भेजें", speak: "बोलें", stop: "रोकें", thinking: "सोच रहा है…" },
      jobs: { title: "लाइव नौकरी के अवसर", search: "नौकरी खोजें", apply: "आवेदन करें" },
      tests: { startAptitude: "एप्टीट्यूड टेस्ट शुरू", startPersonality: "व्यक्तित्व टेस्ट शुरू", next: "अगला", submit: "परिणाम देखें", result: "आपके परिणाम" },
      resume: { title: "रिज़्यूमे विश्लेषण", paste: "अपना रिज़्यूमे पेस्ट करें", analyze: "AI से विश्लेषण", upload: ".txt/.md अपलोड" },
      reco: { title: "व्यक्तिगत सिफारिशें", goal: "आपका लक्ष्य क्या है?", generate: "बनाएं" },
      language: "भाषा",
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem("careerai-lang") || "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
