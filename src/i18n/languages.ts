export interface LanguageConfig {
  code: string;
  key: string; // Key in translations map
  name: string; // Arabic name
  nativeName: string; // Name in its own language
  translator: string;
  dir: 'rtl' | 'ltr';
  flag: string;
}

export const LANGUAGES: LanguageConfig[] = [
  {
    code: 'ar',
    key: 'ar_muyassar',
    name: 'العربية (التفسير الميسر)',
    nativeName: 'العربية',
    translator: 'مجمع الملك فهد لطباعة المصحف الشريف',
    dir: 'rtl',
    flag: '🇸🇦'
  },
  {
    code: 'en',
    key: 'en',
    name: 'الإنجليزية',
    nativeName: 'English',
    translator: 'Talal Itani (CC0 Public Domain)',
    dir: 'ltr',
    flag: '🇬🇧'
  },
  {
    code: 'fr',
    key: 'fr',
    name: 'الفرنسية',
    nativeName: 'Français',
    translator: 'Rashid Maash (Waqf / Open)',
    dir: 'ltr',
    flag: '🇫🇷'
  },
  {
    code: 'ur',
    key: 'ur',
    name: 'الأوردية',
    nativeName: 'اردو',
    translator: 'مولانا فتح محمد جالندھری',
    dir: 'rtl',
    flag: '🇵🇰'
  },
  {
    code: 'tr',
    key: 'tr',
    name: 'التركية',
    nativeName: 'Türkçe',
    translator: 'Diyanet İşleri Başkanlığı',
    dir: 'ltr',
    flag: '🇹🇷'
  },
  {
    code: 'id',
    key: 'id',
    name: 'الإندونيسية',
    nativeName: 'Bahasa Indonesia',
    translator: 'Kementerian Agama RI',
    dir: 'ltr',
    flag: '🇮🇩'
  },
  {
    code: 'ru',
    key: 'ru',
    name: 'الروسية',
    nativeName: 'Русский',
    translator: 'И. Ю. Крачковский (Public Domain)',
    dir: 'ltr',
    flag: '🇷🇺'
  },
  {
    code: 'es',
    key: 'es',
    name: 'الإسبانية',
    nativeName: 'Español',
    translator: 'Isa García (Waqf / Open)',
    dir: 'ltr',
    flag: '🇪🇸'
  },
  {
    code: 'de',
    key: 'de',
    name: 'الألمانية',
    nativeName: 'Deutsch',
    translator: 'Frank Bubenheim & Nadeem Elyas',
    dir: 'ltr',
    flag: '🇩🇪'
  },
  {
    code: 'fa',
    key: 'fa',
    name: 'الفارسية',
    nativeName: 'فارسی',
    translator: 'تیم فارسی (Waqf / Open)',
    dir: 'rtl',
    flag: '🇮🇷'
  },
  {
    code: 'bn',
    key: 'bn',
    name: 'البنغالية',
    nativeName: 'বাংলা',
    translator: 'মাওলানা মুহিউদ্দীন খান',
    dir: 'ltr',
    flag: '🇧🇩'
  },
  {
    code: 'zh',
    key: 'zh',
    name: 'الصينية',
    nativeName: '简体中文',
    translator: '马坚 (Ma Jian)',
    dir: 'ltr',
    flag: '🇨🇳'
  },
  {
    code: 'ms',
    key: 'ms',
    name: 'الملايوية',
    nativeName: 'Bahasa Melayu',
    translator: 'Abdullah Muhammad Basmeih',
    dir: 'ltr',
    flag: '🇲🇾'
  },
  {
    code: 'ha',
    key: 'ha',
    name: 'الهوسا',
    nativeName: 'Hausa',
    translator: 'Abubakar Mahmoud Gumi',
    dir: 'ltr',
    flag: '🇳🇬'
  },
  {
    code: 'sw',
    key: 'sw',
    name: 'السواحلية',
    nativeName: 'Kiswahili',
    translator: 'Abdullah M. Abu Bakr (Waqf / Open)',
    dir: 'ltr',
    flag: '🇹🇿'
  },
  {
    code: 'hi',
    key: 'hi',
    name: 'الهندية',
    nativeName: 'हिन्दी',
    translator: 'सुहेल फ़ारूक़ ख़ान और नदवी',
    dir: 'ltr',
    flag: '🇮🇳'
  },
  {
    code: 'it',
    key: 'it',
    name: 'الإيطالية',
    nativeName: 'Italiano',
    translator: 'Hamza Roberto Piccardo',
    dir: 'ltr',
    flag: '🇮🇹'
  },
  {
    code: 'pt',
    key: 'pt',
    name: 'البرتغالية',
    nativeName: 'Português',
    translator: 'Prof. Samir El-Hayek',
    dir: 'ltr',
    flag: '🇧🇷'
  },
  {
    code: 'bs',
    key: 'bs',
    name: 'البوسنية',
    nativeName: 'Bosanski',
    translator: 'Muhamed Mehanović (Waqf / Open)',
    dir: 'ltr',
    flag: '🇧🇦'
  },
  {
    code: 'ku',
    key: 'ku',
    name: 'الكردية',
    nativeName: 'کوردی',
    translator: 'موحەممەد ساڵح بامۆکی (Waqf / Open)',
    dir: 'rtl',
    flag: '☀️'
  }
];

export function getLanguageConfig(code: string): LanguageConfig {
  return LANGUAGES.find(l => l.code === code) || LANGUAGES[0];
}
