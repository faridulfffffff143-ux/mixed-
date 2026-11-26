export type Lang = 'en' | 'bn';

export interface Translations {
  brand: string;
  navGames: string;
  navQuizzes: string;
  navLeaderboard: string;
  navLegal: string;
  dailyMix: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  trustLine: string;
  xpLabel: string;
  streakLabel: string;
  gamesPlayedLabel: string;
  sectionGamesTitle: string;
  sectionGamesDesc: string;
  sectionQuizzesTitle: string;
  sectionQuizzesDesc: string;
  playNow: string;
  startQuiz: string;
  backHome: string;
  advertisement: string;
  adPreviewNote: string;
  adComplianceNote: string;
  cookieNotice: string;
  cookieAccept: string;
  cookieLearnMore: string;
  mobileNavHome: string;
  mobileNavGames: string;
  mobileNavQuizzes: string;
  mobileNavMore: string;
  soundOn: string;
  soundOff: string;
  submitScore: string;
  nicknamePlaceholder: string;
  scoreSaved: string;
  playAgain: string;
}

export const UI_TEXT: Record<Lang, Translations> = {
  en: {
    brand: 'PlayMint',
    navGames: 'Games',
    navQuizzes: 'Quizzes',
    navLeaderboard: 'Leaderboard',
    navLegal: 'Legal & Ads',
    dailyMix: 'Daily Mix',
    heroTitle: 'Quick mobile games and sharp brain quizzes.',
    heroSubtitle:
      'Play instant, distraction-free puzzles and curated trivia rounds directly in your browser. Zero downloads, fast loading, and 100% free entertainment.',
    heroPrimaryCta: 'Play Featured Game',
    heroSecondaryCta: 'Take a Quiz',
    trustLine: 'No registration required · Mobile touch optimized · Safe & policy-compliant',
    xpLabel: 'Total XP',
    streakLabel: 'Streak',
    gamesPlayedLabel: 'Sessions',
    sectionGamesTitle: 'Instant Arcade Puzzles',
    sectionGamesDesc: 'Thumb-friendly mini-games designed for quick 2-minute breaks on mobile or desktop.',
    sectionQuizzesTitle: 'Curated Knowledge Quizzes',
    sectionQuizzesDesc: 'Test your reasoning across science, world geography, quick math, and heritage with instant explanations.',
    playNow: 'Play Game',
    startQuiz: 'Start Quiz',
    backHome: 'Back to Hub',
    advertisement: 'Advertisement',
    adPreviewNote: 'Responsive AdSense Container · Set VITE_ADSENSE_CLIENT_ID to display live ads',
    adComplianceNote: 'Ad slots are clearly separated from game controls to prevent accidental clicks.',
    cookieNotice:
      'PlayMint uses local browser storage for your game scores and supports standard Google AdSense cookies when enabled.',
    cookieAccept: 'Got It',
    cookieLearnMore: 'Privacy Policy',
    mobileNavHome: 'Home',
    mobileNavGames: 'Games',
    mobileNavQuizzes: 'Quizzes',
    mobileNavMore: 'Legal',
    soundOn: 'Sound On',
    soundOff: 'Muted',
    submitScore: 'Save to Leaderboard',
    nicknamePlaceholder: 'Your nickname (2-20 chars)',
    scoreSaved: 'Score saved to leaderboard!',
    playAgain: 'Play Again',
  },
  bn: {
    brand: 'PlayMint',
    navGames: 'গেমস',
    navQuizzes: 'কুইজ',
    navLeaderboard: 'লিডারবোর্ড',
    navLegal: 'আইনি ও অ্যাডস',
    dailyMix: 'ডেইলি মিক্স',
    heroTitle: 'মোবাইলে ফ্রি পাজল গেম এবং মজার কুইজ খেলুন।',
    heroSubtitle:
      'কোনো অ্যাপ ডাউনলোড বা লগইন ছাড়াই দ্রুতগতির পাজল গেম এবং শিক্ষামূলক কুইজ খেলে সময় কাটান। সম্পূর্ণ নিরাপদ, বৈধ এবং মোবাইল-বান্ধব ওয়েবসাইট।',
    heroPrimaryCta: 'গেম শুরু করুন',
    heroSecondaryCta: 'কুইজ খেলুন',
    trustLine: 'লগইন ছাড়াই খেলা যাবে · মোবাইল টাচ ফ্রেন্ডলি · সম্পূর্ণ নিরাপদ ও নীতিমালাসম্মত',
    xpLabel: 'মোট XP',
    streakLabel: 'স্ট্রিক',
    gamesPlayedLabel: 'সেশন',
    sectionGamesTitle: 'জনপ্রিয় মোবাইল মিনি-গেমস',
    sectionGamesDesc: 'হাতের আঙুলে সহজে খেলার উপযোগী দ্রুতগতির ৪টি পাজল ও রিফ্লেক্স গেম।',
    sectionQuizzesTitle: 'জ্ঞান ও বুদ্ধিমত্তার কুইজ',
    sectionQuizzesDesc: 'বিজ্ঞান, গণিত, সাধারণ জ্ঞান ও ঐতিহ্য নিয়ে ১০টি করে প্রশ্ন ও বিস্তারিত ব্যাখ্যা।',
    playNow: 'খেলুন',
    startQuiz: 'কুইজ শুরু',
    backHome: 'হোমে ফিরুন',
    advertisement: 'বিজ্ঞাপন (Advertisement)',
    adPreviewNote: 'রেসপন্সিভ AdSense ইউনিট · লাইভ অ্যাড দেখাতে VITE_ADSENSE_CLIENT_ID যোগ করুন',
    adComplianceNote: 'ভুল ক্লিক এড়াতে গেমের বাটন থেকে বিজ্ঞাপন নিরাপদ দূরত্বে রাখা হয়েছে।',
    cookieNotice:
      'PlayMint আপনার স্কোর সেভ রাখতে ব্রাউজার স্টোরেজ ব্যবহার করে এবং AdSense নীতিমালা অনুযায়ী কুকি সমর্থন করে।',
    cookieAccept: 'ঠিক আছে',
    cookieLearnMore: 'প্রাইভেসি পলিসি',
    mobileNavHome: 'হোম',
    mobileNavGames: 'গেমস',
    mobileNavQuizzes: 'কুইজ',
    mobileNavMore: 'তথ্য',
    soundOn: 'সাউন্ড চালু',
    soundOff: 'মিউট',
    submitScore: 'লিডারবোর্ডে সেভ করুন',
    nicknamePlaceholder: 'আপনার নাম লিখুন (২-২০ অক্ষর)',
    scoreSaved: 'স্কোর লিডারবোর্ডে যুক্ত হয়েছে!',
    playAgain: 'আবার খেলুন',
  },
};
