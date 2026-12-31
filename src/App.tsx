import React, { useState, useEffect, useRef } from 'react';
import {
  getSurah,
  getSurahsMeta,
  preseedAllSurahs,
  AVAILABLE_TRANSLATIONS,
  type SurahData,
  type SurahSummary,
} from './services/quranDB';
import { UI_TRANSLATIONS, type UITranslation } from './i18n/uiTranslations';
import { getLocalizedSurahName, SURAH_BASE_NAMES } from './i18n/surahTranslations';
import { ARABIC_KHATM_DUA, KHATM_DUA_TRANSLATIONS } from './i18n/khatmDuaTranslations';
import { usePWAInstall } from './hooks/usePWAInstall';
import { getQuranDivision, getSurahJuzRange, type QuranDivision } from './data/hizbQuarters';

const toArabicNumeral = (num: number): string => {
  const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(c => arabicNumbers[parseInt(c, 10)] || c).join('');
};

interface Bookmark {
  surah: number;
  ayah: number;
}

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'reader' | 'dua' | 'install'>('home');
  const [currentSurahId, setCurrentSurahId] = useState<number>(1);
  const [currentSurahData, setCurrentSurahData] = useState<SurahData | null>(null);
  const [surahsList, setSurahsList] = useState<SurahSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingSurah, setIsLoadingSurah] = useState<boolean>(false);
  const [offlineSynced, setOfflineSynced] = useState<boolean>(false);
  
  // Selected language among 20 languages (persisted)
  const [selectedLanguage, setSelectedLanguage] = useState<string>(() => {
    return localStorage.getItem('quran_language_v2') || 'ar';
  });

  // Dark mode (Light mode active initially by default)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('quran_theme_mode');
    return saved === 'dark';
  });

  // Translation-only reading mode (hide Arabic text when reading in a chosen translation)
  const [translationOnly, setTranslationOnly] = useState<boolean>(() => {
    return localStorage.getItem('quran_translation_only') === 'true';
  });
  const toggleTranslationOnly = () => {
    setTranslationOnly(prev => {
      const next = !prev;
      localStorage.setItem('quran_translation_only', String(next));
      return next;
    });
  };

  // Active ayah in view
  const [activeAyahInView, setActiveAyahInView] = useState<number>(1);
  const [bookmark, setBookmark] = useState<Bookmark | null>(() => {
    const saved = localStorage.getItem('quran_bookmark');
    return saved ? JSON.parse(saved) : null;
  });

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'success' | 'error' } | null>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // PWA Install hook
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSInstallGuide, setShowIOSInstallGuide] = useState(false);

  // Reader container ref
  const readerScrollRef = useRef<HTMLDivElement>(null);

  // Active UI dictionary for the chosen language
  const ui: UITranslation = UI_TRANSLATIONS[selectedLanguage] || UI_TRANSLATIONS['ar'];

  const showToast = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('quran_theme_mode', 'dark');
      localStorage.setItem('quran_dark_mode', 'enabled');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('quran_theme_mode', 'light');
      localStorage.setItem('quran_dark_mode', 'disabled');
    }
  }, [isDarkMode]);

  // Sync document direction and language based on user selection
  useEffect(() => {
    document.documentElement.dir = ui.dir;
    document.documentElement.lang = selectedLanguage === 'ar_muyassar' ? 'ar' : selectedLanguage;
  }, [selectedLanguage, ui.dir]);

  // Load Surahs metadata on mount & pre-seed all 114 surahs into IndexedDB for 100% offline access
  useEffect(() => {
    getSurahsMeta()
      .then(meta => setSurahsList(meta))
      .catch(err => {
        console.warn('Metadata load fallback:', err);
        const fallbackList: SurahSummary[] = SURAH_BASE_NAMES.map((item) => ({
          number: item.number,
          name: `سورة ${item.arabicName}`,
          englishName: item.englishName,
          englishNameTranslation: item.englishMeaning,
          numberOfAyahs: 0,
          revelationType: 'Meccan'
        }));
        setSurahsList(fallbackList);
      });

    // Background pre-seeding of all 114 surahs into IndexedDB
    preseedAllSurahs(() => {
      setOfflineSynced(true);
    });
  }, []);

  // Wake lock to keep screen awake while reading
  useEffect(() => {
    let wakeLock: any = null;
    const requestLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLock = await (navigator as any).wakeLock.request('screen');
        }
      } catch {}
    };

    requestLock();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        requestLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (wakeLock) {
        try { wakeLock.release(); } catch {}
      }
    };
  }, []);

  // Change language and ensure current surah data is immediately re-verified
  const handleLanguageChange = async (langKey: string) => {
    setSelectedLanguage(langKey);
    localStorage.setItem('quran_language_v2', langKey);
    const meta = AVAILABLE_TRANSLATIONS.find(t => t.key === langKey);
    const langName = meta ? meta.nameNative : langKey;
    const toastMsg = (UI_TRANSLATIONS[langKey] || UI_TRANSLATIONS['ar']).toastLanguageChanged.replace('{lang}', langName);
    showToast(toastMsg, 'success');

    // If currently viewing a Surah in Reader mode, reload with newly selected language translations
    if (currentSurahId) {
      try {
        setIsLoadingSurah(true);
        const fresh = await getSurah(currentSurahId, langKey);
        setCurrentSurahData(fresh);
      } catch (err) {
        console.warn('Surah reload on language change error:', err);
      } finally {
        setIsLoadingSurah(false);
      }
    }
  };

  // Smoothly scroll and highlight a specific target Ayah
  const scrollToAyah = (targetAyah: number) => {
    let attempts = 0;
    const maxAttempts = 25;
    const timer = setInterval(() => {
      attempts++;
      const el = document.getElementById(`ayah-${targetAyah}`);
      const container = readerScrollRef.current;
      if (el && container) {
        clearInterval(timer);
        const containerRect = container.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const scrollOffset = elRect.top - containerRect.top + container.scrollTop - 40;

        container.scrollTo({
          top: Math.max(0, scrollOffset),
          behavior: 'smooth'
        });

        el.classList.add('bookmark-highlight');
        setTimeout(() => {
          el.classList.remove('bookmark-highlight');
        }, 3200);
      } else if (attempts >= maxAttempts) {
        clearInterval(timer);
      }
    }, 100);
  };

  // Open Surah with verification of selected language
  const openSurah = async (surahNumber: number, targetAyah: number | null = null) => {
    try {
      setIsLoadingSurah(true);
      setCurrentSurahId(surahNumber);
      setActiveAyahInView(targetAyah || 1);
      const surahData = await getSurah(surahNumber, selectedLanguage);
      setCurrentSurahData(surahData);
      setCurrentView('reader');

      if (!targetAyah && readerScrollRef.current) {
        readerScrollRef.current.scrollTop = 0;
      }

      if (targetAyah) {
        scrollToAyah(targetAyah);
      }
    } catch (err) {
      showToast(ui.dir === 'rtl' ? 'تعذر فتح السورة بدون اتصال' : 'Could not open surah offline', 'error');
    } finally {
      setIsLoadingSurah(false);
    }
  };

  const handleNextSurah = () => {
    if (currentSurahId < 114) {
      openSurah(currentSurahId + 1);
    }
  };

  const handlePrevSurah = () => {
    if (currentSurahId > 1) {
      openSurah(currentSurahId - 1);
    }
  };

  // Intersection observer for reading progress
  useEffect(() => {
    if (currentView !== 'reader' || !currentSurahData) return;

    const ayahs = document.querySelectorAll('.ayah-wrapper');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const ayahNum = parseInt(entry.target.getAttribute('data-ayah') || '1', 10);
          setActiveAyahInView(ayahNum);
        }
      });
    }, {
      root: readerScrollRef.current,
      rootMargin: "-10% 0px -50% 0px",
      threshold: 0
    });

    ayahs.forEach(ayah => observer.observe(ayah));
    return () => observer.disconnect();
  }, [currentView, currentSurahData, selectedLanguage, translationOnly]);

  // Save specific Ayah as bookmark
  const saveAyahBookmark = (surahNumber: number, ayahNumber: number) => {
    const newBm: Bookmark = {
      surah: surahNumber,
      ayah: ayahNumber
    };
    setBookmark(newBm);
    try {
      localStorage.setItem('quran_bookmark', JSON.stringify(newBm));
    } catch (e) {
      console.warn('Failed to save bookmark in storage:', e);
    }
    const localizedSurah = getLocalizedSurahName(surahNumber, selectedLanguage);
    const toastMsg = ui.toastBookmarkSaved
      .replace('{surah}', localizedSurah.title)
      .replace('{ayah}', ayahNumber.toString());
    showToast(toastMsg, 'success');
  };

  // Save current view bookmark
  const saveCurrentBookmark = () => {
    const ayahToSave = activeAyahInView || 1;
    saveAyahBookmark(currentSurahId, ayahToSave);
  };

  // Load and jump to Bookmark
  const loadBookmark = () => {
    if (bookmark && bookmark.surah) {
      const localizedSurah = getLocalizedSurahName(bookmark.surah, selectedLanguage);
      showToast(
        ui.dir === 'rtl'
          ? `الانتقال إلى ${localizedSurah.title} - الآية ${bookmark.ayah}`
          : `Navigating to ${localizedSurah.title} - Verse ${bookmark.ayah}`,
        'info'
      );
      if (currentView === 'reader' && currentSurahId === bookmark.surah) {
        scrollToAyah(bookmark.ayah);
      } else {
        openSurah(bookmark.surah, bookmark.ayah);
      }
    } else {
      showToast(ui.toastNoBookmark, 'error');
    }
  };

  // Filtered surahs by search query
  const filteredSurahs = surahsList.filter(s => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    const localized = getLocalizedSurahName(s.number, selectedLanguage);
    const arabicName = s.name.replace(/سُورَةُ\s*/, '').trim();
    const cleanArabic = arabicName.replace(/[ًٌٍَُِّْـ]/g, '');
    const cleanQ = q.replace(/[ًٌٍَُِّْـ]/g, '');

    return (
      cleanArabic.includes(cleanQ) ||
      s.englishName.toLowerCase().includes(q) ||
      localized.title.toLowerCase().includes(q) ||
      localized.subtitle.toLowerCase().includes(q) ||
      s.number.toString() === q
    );
  });

  // Current translation metadata
  const currentTranslationMeta = AVAILABLE_TRANSLATIONS.find(t => t.key === selectedLanguage) || AVAILABLE_TRANSLATIONS[0];
  const isArabicOnly = selectedLanguage === 'ar';
  const isArabicMode = selectedLanguage === 'ar' || selectedLanguage === 'ar_muyassar';
  const showTranslationOnly = !isArabicMode && translationOnly;
  const usesArabicNumerals = ['ar', 'ar_muyassar', 'ur', 'fa', 'ku', 'ps'].includes(selectedLanguage);
  const formatNum = (n: number) => (usesArabicNumerals ? toArabicNumeral(n) : String(n));

  // Localized reader header title & metadata
  const currentSurahLocalized = getLocalizedSurahName(currentSurahId, selectedLanguage);
  const currentSurahMeta = currentSurahData || surahsList.find(s => s.number === currentSurahId);
  const formatQuarterPosition = (div: QuranDivision) => {
    switch (div.quarterInHizb) {
      case 1: return ui.quarterStart;
      case 2: return ui.quarterOne;
      case 3: return ui.quarterHalf;
      case 4: return ui.quarterThree;
    }
  };
  const currentDivision = getQuranDivision(currentSurahId, activeAyahInView || 1);

  return (
    <div dir={ui.dir} className="flex flex-col h-screen h-[100dvh] w-full select-none transition-colors">
      {/* Harmonious Header */}
      <header className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-amber-50 p-3.5 sm:p-4 shadow-md flex justify-between items-center gap-2 z-20 sticky top-0 shrink-0 border-b border-emerald-800/40">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          {currentView !== 'home' ? (
            <button
              onClick={() => setCurrentView('home')}
              className="text-xl p-1.5 sm:p-2 active:scale-95 transition-transform cursor-pointer hover:text-amber-300 shrink-0"
              aria-label="Back"
            >
              <i className={ui.dir === 'rtl' ? 'fas fa-arrow-right' : 'fas fa-arrow-left'}></i>
            </button>
          ) : null}
          <div className="min-w-0">
            <h1 className={`text-lg sm:text-2xl font-bold leading-tight text-amber-100 truncate tracking-normal ${isArabicMode || ui.dir === 'rtl' ? 'font-amiri' : 'font-cairo'}`}>
              {currentView === 'reader'
                ? currentSurahLocalized.title
                : currentView === 'dua'
                ? ui.duaTitle
                : currentView === 'install'
                ? ui.installTitle
                : ui.appTitle}
            </h1>
            {currentView === 'reader' && (
              <span className="text-[11px] text-amber-200/80 block font-cairo truncate">
                {`${ui.surahWord} ${formatNum(currentSurahId)}`}
                {currentSurahMeta
                  ? ` • ${currentSurahMeta.revelationType === 'Meccan' ? ui.meccan : ui.medinan}${currentSurahMeta.numberOfAyahs ? ` • ${formatNum(currentSurahMeta.numberOfAyahs)} ${ui.versesWord}` : ''}`
                  : ''}
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-1.5 sm:gap-3 items-center shrink-0">
          {/* Quick Install Button in Header */}
          {!isInstalled && (
            <button
              onClick={() => {
                if (isInstallable) {
                  install();
                } else if (isIOS) {
                  setShowIOSInstallGuide(true);
                } else {
                  setCurrentView('install');
                }
              }}
              title={ui.installBtn}
              className="flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-xs"
            >
              <i className="fas fa-download text-xs"></i>
              <span className="hidden xs:inline">{ui.installBtn}</span>
            </button>
          )}

          {/* Theme Mode Toggle (Localized Text Instead of Icon) */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="bg-emerald-800/70 hover:bg-emerald-700/80 text-amber-100 hover:text-amber-50 border border-amber-300/35 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
            title={isDarkMode ? ui.lightMode : ui.darkMode}
            aria-label={isDarkMode ? ui.lightMode : ui.darkMode}
          >
            <span>{isDarkMode ? ui.lightMode : ui.darkMode}</span>
          </button>

          {/* Bookmark Button in Reader */}
          {currentView === 'reader' && (
            <button
              onClick={saveCurrentBookmark}
              className="flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 hover:text-amber-100 border border-amber-400/40 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
              title={ui.saveBookmark}
              aria-label={ui.saveBookmark}
            >
              <i className={bookmark && bookmark.surah === currentSurahId ? 'fas fa-bookmark text-amber-400' : 'far fa-bookmark text-amber-300'}></i>
              <span>{ui.saveBookmark}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDQwIDQwIj48cGF0aCBkPSJNMjAgMjBjNS41MjMgMCAxMC00LjQ3NyAxMC0xMHMtNC40NzctMTAtMTAtMTAtMTAtIGNwLTUuNTIzIDAtMTAtNC40NzctMTAtMTBzNC40NzctMQAxMC0xMCAxMCA0LjQ3NyAxMCAxMHYxMGgtMjB2LTEwaDIweiIgnZmlsbD0iIzA2NGUzYiIgZmlsbC1vcGFjaXR5PSIwLjAyNSIvPjwvc3ZnPg==')]">
        
        {/* VIEW: HOME (الفهرس / INDEX) */}
        {currentView === 'home' && (
          <section className="view-section active p-4 pb-28">
            {/* Harmonious Offline Status Banner */}
            <div className="bg-emerald-900/10 dark:bg-emerald-950/40 border border-emerald-700/30 rounded-2xl p-4 mb-4 shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-800 dark:bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <i className="fas fa-check-double text-base"></i>
                </div>
                <div>
                  <h3 className="font-bold text-emerald-950 dark:text-emerald-300 text-sm sm:text-base">
                    {ui.offlineBadgeTitle}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {ui.offlineBadgeDesc}
                  </p>
                </div>
              </div>
              <span className="hidden sm:inline-block bg-emerald-700 text-white text-[11px] font-bold px-3 py-1 rounded-full shrink-0 shadow-xs">
                {offlineSynced ? '✓ تم المزامنة أوفلاين' : ui.offlineReady}
              </span>
            </div>

            {/* Harmonious Quick Install Banner */}
            {!isInstalled && (
              <div className="bg-amber-500/10 dark:bg-amber-950/30 border border-amber-400/30 rounded-2xl p-3.5 mb-4 shadow-xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-amber-600 text-white flex items-center justify-center shrink-0">
                    <i className="fas fa-mobile-screen-button"></i>
                  </div>
                  <div>
                    <h4 className="font-bold text-amber-950 dark:text-amber-200 text-xs sm:text-sm">
                      {ui.installBannerTitle}
                    </h4>
                    <p className="text-[11px] text-gray-600 dark:text-gray-400">
                      {ui.installBannerDesc}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (isInstallable) {
                      install();
                    } else if (isIOS) {
                      setShowIOSInstallGuide(true);
                    } else {
                      setCurrentView('install');
                    }
                  }}
                  className="bg-emerald-900 dark:bg-emerald-800 text-amber-100 hover:bg-emerald-800 px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-transform active:scale-95 cursor-pointer shadow-xs flex items-center gap-1.5"
                >
                  <i className="fas fa-download text-xs"></i>
                  <span>{ui.installBtn}</span>
                </button>
              </div>
            )}

            {/* 20 Languages Selector Box */}
            <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-3.5 mb-4 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                  <i className="fas fa-globe text-sm text-amber-500"></i>
                  <span dir="ltr" className="font-sans">Translation:</span>
                </span>
                <span className="text-[11px] text-gray-500 dark:text-gray-400">
                  {ui.languageSelectCount}
                </span>
              </div>
              <select
                value={selectedLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="w-full bg-stone-50 dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl p-2.5 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-700 cursor-pointer text-gray-800 dark:text-gray-200"
              >
                {AVAILABLE_TRANSLATIONS.map((tr) => (
                  <option key={tr.key} value={tr.key}>
                    {tr.name} — {tr.author}
                  </option>
                ))}
              </select>
              {!isArabicMode && (
                <button
                  type="button"
                  onClick={toggleTranslationOnly}
                  aria-pressed={translationOnly}
                  className={`mt-2.5 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-[0.99] ${
                    translationOnly
                      ? 'bg-emerald-800 text-amber-50 border-emerald-700 shadow-xs'
                      : 'bg-stone-50 dark:bg-stone-900 text-emerald-900 dark:text-emerald-300 border-stone-300 dark:border-stone-700 hover:border-emerald-600/50'
                  }`}
                >
                  <i className={translationOnly ? 'fas fa-square-check text-amber-300' : 'far fa-square text-emerald-700 dark:text-emerald-400'}></i>
                  <span>{ui.translationOnlyMode}</span>
                </button>
              )}
            </div>

            {/* Quick Access to Saved Bookmark if exists */}
            {bookmark && bookmark.surah && (
              <div
                onClick={loadBookmark}
                className="bg-gradient-to-r from-amber-500/15 via-amber-600/10 to-amber-500/15 dark:from-amber-950/50 dark:via-amber-900/30 dark:to-amber-950/50 border border-amber-500/50 dark:border-amber-600/60 rounded-2xl p-4 mb-4 shadow-sm flex items-center justify-between gap-3 cursor-pointer hover:border-amber-500 transition-all active:scale-[0.99]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <i className="fas fa-bookmark text-base"></i>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-md">
                      {ui.dir === 'rtl' ? 'موضع قراءتك الأخير' : 'Last Reading Position'}
                    </span>
                    <h3 className="font-bold text-amber-950 dark:text-amber-100 text-sm sm:text-base mt-1">
                      {getLocalizedSurahName(bookmark.surah, selectedLanguage).title} • {ui.dir === 'rtl' ? `الآية ${bookmark.ayah}` : `Verse ${bookmark.ayah}`}
                    </h3>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    loadBookmark();
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shrink-0 shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{ui.dir === 'rtl' ? 'متابعة' : 'Continue'}</span>
                  <i className={`fas ${ui.dir === 'rtl' ? 'fa-arrow-left' : 'fa-arrow-right'} text-xs`}></i>
                </button>
              </div>
            )}

            {/* Harmonious Search Input Box */}
            <div className="relative mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={ui.searchPlaceholder}
                className="w-full bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl py-2.5 px-10 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 transition shadow-xs text-[var(--text-primary)]"
              />
              <i className={`fas fa-search absolute ${ui.dir === 'rtl' ? 'right-3.5' : 'left-3.5'} top-3.5 text-gray-400`}></i>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className={`absolute ${ui.dir === 'rtl' ? 'left-3' : 'right-3'} top-2.5 text-gray-400 hover:text-gray-600 p-1 cursor-pointer`}
                >
                  <i className="fas fa-times"></i>
                </button>
              )}
            </div>

            {/* Heading */}
            <h2 className="text-emerald-900 dark:text-emerald-300 font-bold text-lg mb-3 flex items-center gap-2">
              <i className="fas fa-book-open text-amber-600"></i> {ui.surahIndexHeading} ({filteredSurahs.length})
            </h2>

            {/* Surah List Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {filteredSurahs.map((surah) => {
                const localized = getLocalizedSurahName(surah.number, selectedLanguage);
                return (
                  <div
                    key={surah.number}
                    onClick={() => openSurah(surah.number)}
                    className="bg-[var(--card-bg)] border border-[var(--card-border)] p-4 rounded-2xl shadow-xs flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all hover:border-emerald-600/40"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-full bg-emerald-700/10 text-emerald-900 dark:text-emerald-300 flex items-center justify-center font-bold font-cairo border border-emerald-600/20 shrink-0 text-sm">
                        {formatNum(surah.number)}
                      </div>
                      <div>
                        {/* Localized Surah Name */}
                        <div className="flex items-center gap-2">
                          <span className={`font-bold text-base text-[var(--text-primary)] ${isArabicMode || ui.dir === 'rtl' ? 'font-amiri' : ''}`}>
                            {localized.title}
                          </span>
                        </div>
                        {/* Subtitle / Meaning & Meta */}
                        {(() => {
                          const { startJuz, endJuz } = getSurahJuzRange(surah.number, surah.numberOfAyahs);
                          const juzRangeText = startJuz === endJuz
                            ? `${ui.juzLabel} ${formatNum(startJuz)}`
                            : `${ui.juzLabel} ${formatNum(startJuz)}–${formatNum(endJuz)}`;
                          return (
                            <span className="text-xs text-gray-500 dark:text-gray-400 block line-clamp-1">
                              {`${ui.surahWord} ${formatNum(surah.number)} • ${juzRangeText} • ${surah.revelationType === 'Meccan' ? ui.meccan : ui.medinan} • ${formatNum(surah.numberOfAyahs)} ${ui.versesWord}`}
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                    <i className={`fas ${ui.dir === 'rtl' ? 'fa-chevron-left' : 'fa-chevron-right'} text-gray-300 dark:text-gray-600 text-sm`}></i>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* VIEW: READER (قراءة السورة) */}
        {currentView === 'reader' && (
          <section ref={readerScrollRef} className="view-section px-4 pt-4 pb-24 overflow-y-auto">
            {/* Top Reader Controls Bar */}
            <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-2.5 mb-4 shadow-sm sticky top-0 z-10 backdrop-blur-md">
              {/* Languages Selector Dropdown */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                  <i className="fas fa-language text-amber-500"></i>
                  <span dir="ltr" className="font-sans">Translation:</span>
                </span>
                <select
                  value={selectedLanguage}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="w-full bg-stone-50 dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-xl py-1.5 px-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-700 cursor-pointer text-gray-800 dark:text-gray-200"
                >
                  {AVAILABLE_TRANSLATIONS.map((tr) => (
                    <option key={tr.key} value={tr.key}>
                      {tr.name}
                    </option>
                  ))}
                </select>
              </div>

              {!isArabicOnly && (
                <div className="mt-2.5 pt-2.5 border-t border-[var(--card-border)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                  <span>
                    {ui.activeTranslationBadge} <strong className="text-emerald-800 dark:text-emerald-400 font-bold">{currentTranslationMeta.nameNative}</strong> ({currentTranslationMeta.author})
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {!isArabicMode && (
                      <button
                        type="button"
                        onClick={toggleTranslationOnly}
                        aria-pressed={translationOnly}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer whitespace-nowrap ${
                          translationOnly
                            ? 'bg-emerald-800 text-amber-50 border-emerald-700 shadow-xs'
                            : 'bg-stone-100 dark:bg-stone-800 text-emerald-900 dark:text-emerald-300 border-stone-300 dark:border-stone-700 hover:border-emerald-600/50'
                        }`}
                      >
                        <i className={translationOnly ? 'fas fa-square-check text-amber-300' : 'far fa-square text-emerald-700 dark:text-emerald-400'}></i>
                        <span>{ui.translationOnlyMode}</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleLanguageChange('ar')}
                      className="text-amber-600 dark:text-amber-400 hover:underline cursor-pointer font-bold whitespace-nowrap"
                    >
                      {ui.removeTranslation}
                    </button>
                  </div>
                </div>
              )}

              {/* Live Juz / Hizb / Quarter Reading Position Strip */}
              <div className="mt-2 pt-2 border-t border-[var(--card-border)] flex flex-wrap items-center justify-center gap-1.5 text-[11px] sm:text-xs font-bold">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-700/10 dark:bg-emerald-500/20 text-emerald-950 dark:text-emerald-200 border border-emerald-600/25">
                  <i className="fas fa-book-open text-emerald-700 dark:text-emerald-400 text-[10px]"></i>
                  <span>{ui.juzLabel} {formatNum(currentDivision.juz)}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-700/10 dark:bg-emerald-500/20 text-emerald-950 dark:text-emerald-200 border border-emerald-600/25">
                  <i className="fas fa-layer-group text-emerald-700 dark:text-emerald-400 text-[10px]"></i>
                  <span>{ui.hizbLabel} {formatNum(currentDivision.hizb)}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-500/15 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-500/35">
                  <span className="text-amber-600 dark:text-amber-400 leading-none">۞</span>
                  <span>{ui.rubLabel} {formatNum(currentDivision.globalQuarter)} ({formatQuarterPosition(currentDivision)})</span>
                </span>
              </div>
            </div>

            {/* Localized Surah Name Banner Above Bismillah */}
            <div className="text-center mb-4">
              <div className="inline-flex flex-col items-center gap-1 bg-amber-500/10 dark:bg-emerald-950/50 border border-amber-500/30 dark:border-emerald-700/40 rounded-2xl px-8 py-3 shadow-xs">
                <h2 className={`text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-amber-200 ${isArabicMode || ui.dir === 'rtl' ? 'font-amiri' : 'font-cairo'}`}>
                  {currentSurahLocalized.title}
                </h2>
                <span className="text-xs font-semibold text-emerald-800/80 dark:text-emerald-300/80 font-cairo">
                  {`${ui.surahWord} ${formatNum(currentSurahId)}`}
                  {currentSurahMeta
                    ? ` • ${currentSurahMeta.revelationType === 'Meccan' ? ui.meccan : ui.medinan}${currentSurahMeta.numberOfAyahs ? ` • ${formatNum(currentSurahMeta.numberOfAyahs)} ${ui.versesWord}` : ''}`
                    : ''}
                </span>
              </div>
            </div>

            {/* Harmonious Bismillah Header (Arabic and/or Translated in User's Language) */}
            {currentSurahId !== 1 && currentSurahId !== 9 && (
              <div className="text-center mb-8">
                <div className="bg-emerald-700/10 dark:bg-emerald-950/40 py-3.5 px-6 sm:px-10 rounded-2xl border border-emerald-600/20 shadow-xs inline-flex flex-col items-center gap-2 max-w-2xl">
                  {!showTranslationOnly && (
                    <h2 dir="rtl" className="font-quran text-3xl sm:text-4xl text-emerald-950 dark:text-emerald-300 leading-relaxed">
                      بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ
                    </h2>
                  )}
                  {!isArabicMode && ui.bismillah && (
                    <p
                      dir={currentTranslationMeta.dir}
                      className={`text-base sm:text-xl font-semibold text-emerald-900 dark:text-amber-200 leading-relaxed ${
                        currentTranslationMeta.dir === 'rtl' ? 'font-cairo' : 'font-sans'
                      } ${!showTranslationOnly ? 'pt-2 border-t border-emerald-600/20 w-full' : ''}`}
                    >
                      {ui.bismillah}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Quran Content */}
            <div
              className="quran-content pb-10"
              style={{ fontSize: '1.75rem' }}
            >
              {isLoadingSurah ? (
                <div className="text-center py-16 text-gray-500">
                  <i className="fas fa-spinner fa-spin text-3xl text-emerald-700 mb-3 block"></i>
                  <p className="font-semibold text-sm">{ui.surahWord} {currentSurahId}...</p>
                </div>
              ) : currentSurahData ? (
                isArabicOnly ? (
                  /* MODE 1: Arabic-only continuous text */
                  <div dir="rtl" className="quran-text" style={{ fontSize: '1.9rem', lineHeight: 2.45 }}>
                    {currentSurahData.ayahs.map((ayah) => {
                      let text = ayah.text.trim();
                      if (currentSurahId !== 1 && currentSurahId !== 9 && ayah.numberInSurah === 1) {
                        const bismillahVariants = [
                          "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
                          "بِسْمِ ٱللَّهِ ٱلرَّحْمَنِ ٱلرَّحِيمِ",
                          "بِسْمِ اللهِ الرَّحْمَنِ الرَّحِيمِ",
                          "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
                        ];
                        let matched = false;
                        for (const bism of bismillahVariants) {
                          if (text.startsWith(bism)) {
                            text = text.substring(bism.length).trim();
                            matched = true;
                            break;
                          }
                        }
                        if (!matched && text.startsWith("بِسْمِ")) {
                          const idx1 = text.indexOf("الرَّحِيمِ");
                          if (idx1 !== -1) {
                            text = text.substring(idx1 + "الرَّحِيمِ".length).trim();
                          } else {
                            const idx2 = text.indexOf("ٱلرَّحِيمِ");
                            if (idx2 !== -1) {
                              text = text.substring(idx2 + "ٱلرَّحِيمِ".length).trim();
                            }
                          }
                        }
                      }

                      const ayahDiv = getQuranDivision(currentSurahId, ayah.numberInSurah);

                      return (
                        <React.Fragment key={ayah.numberInSurah}>
                          {ayahDiv.isQuarterStart && (
                            <span
                              className={`inline-flex items-center gap-1 mx-1.5 px-2 py-0.5 rounded-lg align-middle text-[11px] font-bold border leading-tight ${
                                ayahDiv.isJuzStart
                                  ? 'bg-emerald-800 text-amber-100 border-emerald-700'
                                  : ayahDiv.isHizbStart
                                  ? 'bg-emerald-700/15 dark:bg-emerald-500/25 text-emerald-950 dark:text-emerald-200 border-emerald-600/35'
                                  : 'bg-amber-500/15 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 border-amber-500/35'
                              } ${isArabicMode || ui.dir === 'rtl' ? 'font-cairo' : 'font-sans'}`}
                              title={`${ui.juzLabel} ${formatNum(ayahDiv.juz)} • ${ui.hizbLabel} ${formatNum(ayahDiv.hizb)} • ${ui.rubLabel} ${formatNum(ayahDiv.globalQuarter)} (${formatQuarterPosition(ayahDiv)})`}
                            >
                              <span className="text-amber-500 dark:text-amber-300 leading-none">۞</span>
                              {ayahDiv.isJuzStart ? (
                                <span>{ui.juzLabel} {formatNum(ayahDiv.juz)} • {ui.hizbLabel} {formatNum(ayahDiv.hizb)}</span>
                              ) : ayahDiv.isHizbStart ? (
                                <span>{ui.hizbLabel} {formatNum(ayahDiv.hizb)}</span>
                              ) : (
                                <span>{ui.rubLabel} {formatNum(ayahDiv.globalQuarter)}</span>
                              )}
                            </span>
                          )}
                          <span
                            id={`ayah-${ayah.numberInSurah}`}
                            data-ayah={ayah.numberInSurah}
                            className="ayah-wrapper transition-colors duration-300 rounded px-1 cursor-pointer hover:bg-amber-500/10"
                            onClick={() => {
                              setActiveAyahInView(ayah.numberInSurah);
                              showToast(
                                `${ui.versesWord} ${formatNum(ayah.numberInSurah)} • ${ui.juzLabel} ${formatNum(ayahDiv.juz)} • ${ui.hizbLabel} ${formatNum(ayahDiv.hizb)} • ${ui.rubLabel} ${formatNum(ayahDiv.globalQuarter)} (${formatQuarterPosition(ayahDiv)})`,
                                'info'
                              );
                            }}
                          >
                            {text}
                            <span className="ayah-end">
                              ۝
                              <span className="ayah-end-num">
                                {toArabicNumeral(ayah.numberInSurah)}
                              </span>
                            </span>
                          </span>
                        </React.Fragment>
                      );
                    })}
                  </div>
                ) : (
                  /* MODE 2: Arabic Verse with Localized Translation Box */
                  <div className="flex flex-col gap-4">
                    {currentSurahData.ayahs.map((ayah) => {
                      let text = ayah.text.trim();
                      if (currentSurahId !== 1 && currentSurahId !== 9 && ayah.numberInSurah === 1) {
                        const bismillahVariants = [
                          "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
                          "بِسْمِ ٱللَّهِ ٱلرَّحْمَنِ ٱلرَّحِيمِ",
                          "بِسْمِ اللهِ الرَّحْمَنِ الرَّحِيمِ",
                          "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
                        ];
                        let matched = false;
                        for (const bism of bismillahVariants) {
                          if (text.startsWith(bism)) {
                            text = text.substring(bism.length).trim();
                            matched = true;
                            break;
                          }
                        }
                        if (!matched && text.startsWith("بِسْمِ")) {
                          const idx1 = text.indexOf("الرَّحِيمِ");
                          if (idx1 !== -1) {
                            text = text.substring(idx1 + "الرَّحِيمِ".length).trim();
                          } else {
                            const idx2 = text.indexOf("ٱلرَّحِيمِ");
                            if (idx2 !== -1) {
                              text = text.substring(idx2 + "ٱلرَّحِيمِ".length).trim();
                            }
                          }
                        }
                      }

                      const translationKey = selectedLanguage;
                      const rawTranslation = ayah.translations?.[translationKey];
                      const translationText = rawTranslation || ayah.translations?.['en'] || ayah.translations?.['ar_muyassar'] || '';

                      const isThisAyahBookmarked = bookmark && bookmark.surah === currentSurahId && bookmark.ayah === ayah.numberInSurah;
                      const ayahDiv = getQuranDivision(currentSurahId, ayah.numberInSurah);

                      return (
                        <React.Fragment key={ayah.numberInSurah}>
                          {ayahDiv.isQuarterStart && (
                            <div
                              className={`flex flex-wrap items-center justify-center gap-2 py-1.5 px-4 rounded-xl text-xs font-bold border shadow-xs ${
                                ayahDiv.isJuzStart
                                  ? 'bg-emerald-900 text-amber-100 border-emerald-700'
                                  : ayahDiv.isHizbStart
                                  ? 'bg-emerald-700/12 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-200 border-emerald-600/35'
                                  : 'bg-amber-500/12 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200 border-amber-500/35'
                              }`}
                            >
                              <span className="text-amber-500 dark:text-amber-300 text-sm leading-none">۞</span>
                              <span>{ui.juzLabel} {formatNum(ayahDiv.juz)}</span>
                              <span className="opacity-50">•</span>
                              <span>{ui.hizbLabel} {formatNum(ayahDiv.hizb)}</span>
                              <span className="opacity-50">•</span>
                              <span>{ui.rubLabel} {formatNum(ayahDiv.globalQuarter)} ({formatQuarterPosition(ayahDiv)})</span>
                            </div>
                          )}
                          <div
                            id={`ayah-${ayah.numberInSurah}`}
                            data-ayah={ayah.numberInSurah}
                            className={`ayah-wrapper bg-[var(--card-bg)] rounded-2xl p-4.5 border transition-all duration-300 ${
                              isThisAyahBookmarked
                                ? 'border-amber-500 ring-2 ring-amber-500/35 dark:ring-amber-400/25 shadow-md'
                                : 'border-[var(--card-border)] shadow-xs hover:border-emerald-600/30'
                            }`}
                          >
                          {/* Ayah Header Action Row */}
                          <div className="flex items-center justify-between mb-3 pb-2 border-b border-stone-200/50 dark:border-stone-800/60 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-emerald-950 dark:text-emerald-300 bg-emerald-700/10 dark:bg-emerald-500/20 px-2.5 py-0.5 rounded-lg border border-emerald-600/20">
                                {ui.dir === 'rtl' ? `آية ${ayah.numberInSurah}` : `Verse ${ayah.numberInSurah}`}
                              </span>
                              {isThisAyahBookmarked && (
                                <span className="flex items-center gap-1 font-bold text-amber-800 dark:text-amber-300 bg-amber-500/20 px-2.5 py-0.5 rounded-lg border border-amber-500/40 text-[11px]">
                                  <i className="fas fa-bookmark text-amber-500 text-xs"></i>
                                  <span>{ui.bookmarkBadgeLabel}</span>
                                </span>
                              )}
                            </div>

                            <button
                              onClick={() => saveAyahBookmark(currentSurahId, ayah.numberInSurah)}
                              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                                isThisAyahBookmarked
                                  ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs'
                                  : 'text-stone-700 dark:text-stone-300 hover:text-amber-700 dark:hover:text-amber-300 bg-stone-100 dark:bg-stone-800 hover:bg-amber-500/15 border border-stone-200 dark:border-stone-700'
                              }`}
                              title={ui.saveAyahBookmarkTitle}
                            >
                              <i className={isThisAyahBookmarked ? 'fas fa-bookmark text-amber-100' : 'far fa-bookmark'}></i>
                              <span>
                                {isThisAyahBookmarked ? ui.bookmarkSavedLabel : ui.saveBookmark}
                              </span>
                            </button>
                          </div>

                          {/* Arabic text (hidden when user chooses Translation-only mode and a translation is available) */}
                          {(!showTranslationOnly || !translationText) && (
                            <div
                              dir="rtl"
                              className="quran-text"
                              style={{ fontSize: '1.9rem', lineHeight: 2.35 }}
                            >
                              <span>{text}</span>
                              <span className="ayah-end">
                                ۝
                                <span className="ayah-end-num">
                                  {toArabicNumeral(ayah.numberInSurah)}
                                </span>
                              </span>
                            </div>
                          )}

                          {/* Harmonious Translation Box in the selected language (Doubled Size for High Readability) */}
                          {translationText ? (
                            <div
                              dir={currentTranslationMeta.dir}
                              className={`${showTranslationOnly ? '' : 'mt-4 pt-3.5 border-t border-[var(--card-border)]'} bg-[var(--translation-box-bg)] rounded-2xl p-4 sm:p-5 shadow-xs ${
                                currentTranslationMeta.dir === 'rtl' ? 'text-right font-cairo' : 'text-left font-sans'
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-2.5 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">
                                <span className="bg-emerald-700/15 dark:bg-emerald-500/25 px-3 py-1 rounded-lg border border-emerald-600/30 dark:border-emerald-500/40 font-bold">
                                  {currentTranslationMeta.nameNative} • {ayah.numberInSurah}
                                </span>
                              </div>
                              <p
                                className="leading-relaxed translation-content font-medium text-stone-900 dark:text-stone-100"
                                style={{
                                  fontSize: '2.01rem',
                                  lineHeight: 1.85,
                                }}
                              >
                                {translationText}
                              </p>
                            </div>
                          ) : null}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                )
              ) : (
                <div className="text-center py-16 text-gray-500">
                  <i className="fas fa-spinner fa-spin text-2xl text-emerald-700 mb-2"></i>
                  <p>Loading...</p>
                </div>
              )}
            </div>

            {/* Harmonious Bottom Navigation Between Surahs */}
            <div className="flex justify-between mt-6 pb-10 border-t border-[var(--card-border)] pt-5">
              <button
                onClick={handleNextSurah}
                disabled={currentSurahId >= 114}
                className={`bg-emerald-800/10 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 px-4 py-2.5 rounded-xl font-semibold flex items-center gap-2 active:bg-emerald-700/20 border border-emerald-600/20 cursor-pointer shadow-xs ${
                  currentSurahId >= 114 ? 'opacity-40 pointer-events-none' : ''
                }`}
              >
                <i className={`fas ${ui.dir === 'rtl' ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i>
                <span>{ui.nextSurah}</span>
              </button>
              <button
                onClick={handlePrevSurah}
                disabled={currentSurahId <= 1}
                className={`bg-emerald-800/10 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 px-4 py-2.5 rounded-xl font-semibold flex items-center gap-2 active:bg-emerald-700/20 border border-emerald-600/20 cursor-pointer shadow-xs ${
                  currentSurahId <= 1 ? 'opacity-40 pointer-events-none' : ''
                }`}
              >
                <span>{ui.prevSurah}</span>
                <i className={`fas ${ui.dir === 'rtl' ? 'fa-chevron-left' : 'fa-chevron-right'}`}></i>
              </button>
            </div>
          </section>
        )}

        {/* VIEW: DUAA (دعاء ختم القرآن) */}
        {currentView === 'dua' && (() => {
          const duaTranslated = KHATM_DUA_TRANSLATIONS[selectedLanguage] || KHATM_DUA_TRANSLATIONS['ar'];
          const showDuaTranslation = selectedLanguage !== 'ar' && selectedLanguage !== 'ar_muyassar' && duaTranslated;

          return (
            <section className="view-section active p-4 pb-28">
              <div className="bg-[var(--card-bg)] rounded-2xl shadow-xs border border-[var(--card-border)] p-5 sm:p-6 text-center max-w-2xl mx-auto">
                <i className="fas fa-hands-praying text-amber-500 text-4xl mb-3"></i>
                <h2 className="font-amiri text-2xl sm:text-3xl text-emerald-900 dark:text-emerald-300 font-bold mb-2">
                  {duaTranslated ? duaTranslated.title : ui.duaKhatmHeading}
                </h2>
                {showDuaTranslation && !showTranslationOnly && (
                  <p className="font-amiri text-xl text-emerald-800/80 dark:text-emerald-400/80 mb-4">
                    دعاء ختم القرآن الكريم
                  </p>
                )}

                {/* Language Selector inside Dua View for instant switching */}
                <div className="bg-stone-50 dark:bg-stone-900/70 border border-[var(--card-border)] rounded-xl p-2.5 mb-6 flex flex-col gap-1.5 text-start">
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5 px-1">
                    <i className="fas fa-language text-amber-500"></i>
                    <span dir="ltr" className="font-sans">Translation:</span>
                  </span>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg py-1.5 px-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-700 cursor-pointer text-gray-800 dark:text-gray-200"
                  >
                    {AVAILABLE_TRANSLATIONS.map((tr) => (
                      <option key={tr.key} value={tr.key}>
                        {tr.name}
                      </option>
                    ))}
                  </select>
                  {showDuaTranslation && (
                    <button
                      type="button"
                      onClick={toggleTranslationOnly}
                      aria-pressed={translationOnly}
                      className={`mt-1 w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        translationOnly
                          ? 'bg-emerald-800 text-amber-50 border-emerald-700 shadow-xs'
                          : 'bg-white dark:bg-stone-900 text-emerald-900 dark:text-emerald-300 border-stone-300 dark:border-stone-700 hover:border-emerald-600/50'
                      }`}
                    >
                      <i className={translationOnly ? 'fas fa-square-check text-amber-300' : 'far fa-square text-emerald-700 dark:text-emerald-400'}></i>
                      <span>{ui.translationOnlyMode}</span>
                    </button>
                  )}
                </div>

                {/* Authentic Arabic Khatm Dua + Localized Translation per Paragraph */}
                <div className="space-y-5">
                  {ARABIC_KHATM_DUA.map((arabicPara, idx) => (
                    <div
                      key={idx}
                      className={showDuaTranslation ? 'bg-stone-50/60 dark:bg-stone-900/40 rounded-2xl p-4 border border-[var(--card-border)]' : ''}
                    >
                      {(!showTranslationOnly || !showDuaTranslation || !duaTranslated.paragraphs[idx]) && (
                        <p
                          dir="rtl"
                          className={`font-amiri text-2xl leading-loose text-justify ${
                            idx === 1
                              ? 'text-emerald-900 dark:text-emerald-400 font-bold'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {arabicPara}
                        </p>
                      )}

                      {showDuaTranslation && duaTranslated.paragraphs[idx] && (
                        <div
                          dir={duaTranslated.dir}
                          className={`${showTranslationOnly ? '' : 'mt-3 pt-3 border-t border-[var(--card-border)]'} bg-[var(--translation-box-bg)] rounded-xl p-3.5 shadow-xs ${
                            duaTranslated.dir === 'rtl' ? 'text-right font-cairo' : 'text-left font-sans'
                          }`}
                        >
                          <p
                            className="leading-relaxed translation-content font-medium text-stone-900 dark:text-stone-100"
                            style={{
                              fontSize: '1.66rem',
                              lineHeight: 1.8,
                            }}
                          >
                            {duaTranslated.paragraphs[idx]}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })()}

        {/* VIEW: INSTALL (خانة تثبيت التطبيق) */}
        {currentView === 'install' && (
          <section className="view-section active p-4 pb-28">
            <div className="bg-[var(--card-bg)] rounded-2xl shadow-xs border border-[var(--card-border)] p-6 text-center max-w-lg mx-auto">
              <div className="w-20 h-20 mx-auto mb-4 bg-emerald-900 rounded-2xl p-2 shadow-md flex items-center justify-center">
                <img src="/icon.svg" alt="App Icon" className="w-16 h-16 object-contain" />
              </div>

              <h2 className="font-amiri text-2xl font-bold text-emerald-900 dark:text-emerald-300 mb-2">
                {ui.installTitle}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                {ui.installSubtitle}
              </p>

              {isInstalled ? (
                <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 text-emerald-800 dark:text-emerald-300 mb-4">
                  <i className="fas fa-check-circle text-2xl mb-1 text-emerald-600 block"></i>
                  <p className="font-bold">{ui.alreadyInstalled}</p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">{ui.alreadyInstalledDesc}</p>
                </div>
              ) : isInstallable ? (
                <button
                  onClick={install}
                  className="w-full bg-emerald-900 hover:bg-emerald-800 text-white font-bold py-3 px-6 rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 mb-4 cursor-pointer text-base"
                >
                  <i className="fas fa-download"></i>
                  <span>{ui.installNowBtn}</span>
                </button>
              ) : isIOS ? (
                <div className="bg-amber-500/10 border border-amber-400/30 rounded-xl p-4 text-amber-950 dark:text-amber-200 mb-4 text-start">
                  <h4 className="font-bold mb-2 flex items-center gap-2 text-sm">
                    <i className="fab fa-apple text-lg"></i>
                    {ui.iosTitle}
                  </h4>
                  <ol className="text-xs space-y-2 list-decimal list-inside px-1 text-gray-700 dark:text-gray-300">
                    <li>{ui.iosStep1}</li>
                    <li>{ui.iosStep2}</li>
                    <li>{ui.iosStep3}</li>
                  </ol>
                </div>
              ) : (
                <div className="bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 text-gray-700 dark:text-gray-300 mb-4 text-xs">
                  <i className="fas fa-info-circle text-amber-500 text-lg mb-2 block"></i>
                  <p>{ui.installBannerDesc}</p>
                </div>
              )}

              {/* Feature Checklist */}
              <div className="mt-6 border-t border-[var(--card-border)] pt-4 text-start space-y-2">
                <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                  <i className="fas fa-check text-emerald-600"></i>
                  <span>{ui.featureOffline}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                  <i className="fas fa-check text-emerald-600"></i>
                  <span>{ui.featureLanguages}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                  <i className="fas fa-check text-emerald-600"></i>
                  <span>{ui.featureBookmarks}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                  <i className="fas fa-check text-emerald-600"></i>
                  <span>{ui.featureTypography}</span>
                </div>
              </div>
            </div>
          </section>
        )}

      </main>

      {/* Harmonious Bottom Navigation Bar */}
      <nav className="bg-[var(--bottom-nav-bg)] border-t border-[var(--bottom-nav-border)] fixed bottom-0 w-full flex justify-around p-2 text-gray-500 dark:text-gray-400 z-30 shadow-[0_-5px_15px_rgba(0,0,0,0.03)] pb-safe">
        <button
          onClick={() => setCurrentView('home')}
          className={`flex flex-col items-center p-2 transition-colors flex-1 cursor-pointer ${
            currentView === 'home' ? 'text-emerald-800 dark:text-emerald-400 font-bold' : 'hover:text-emerald-700 dark:hover:text-emerald-300'
          }`}
        >
          <i className="fas fa-quran text-xl mb-1"></i>
          <span className="text-xs">{ui.navIndex}</span>
        </button>

        <button
          onClick={loadBookmark}
          className={`flex flex-col items-center p-2 transition-colors flex-1 cursor-pointer relative ${
            bookmark ? 'text-amber-600 dark:text-amber-400 font-bold' : 'hover:text-emerald-700 dark:hover:text-emerald-300'
          }`}
          title={
            bookmark
              ? (ui.dir === 'rtl'
                ? `العلامة المحفوظة: ${getLocalizedSurahName(bookmark.surah, selectedLanguage).title} - آية ${bookmark.ayah}`
                : `Bookmark: ${getLocalizedSurahName(bookmark.surah, selectedLanguage).title} - v${bookmark.ayah}`)
              : ui.navBookmark
          }
        >
          <div className="relative">
            <i className={`fas fa-bookmark text-xl mb-1 ${bookmark ? 'text-amber-500' : ''}`}></i>
            {bookmark && (
              <span className="absolute -top-0.5 -right-1 w-2 h-2 bg-amber-500 rounded-full"></span>
            )}
          </div>
          <span className="text-xs font-bold">{ui.navBookmark}</span>
        </button>

        <button
          onClick={() => setCurrentView('dua')}
          className={`flex flex-col items-center p-2 transition-colors flex-1 cursor-pointer ${
            currentView === 'dua' ? 'text-emerald-800 dark:text-emerald-400 font-bold' : 'hover:text-emerald-700 dark:hover:text-emerald-300'
          }`}
        >
          <i className="fas fa-hands-praying text-xl mb-1"></i>
          <span className="text-xs font-bold">{ui.navDua}</span>
        </button>

        {/* خانة تثبيت التطبيق */}
        <button
          onClick={() => {
            if (isInstallable) {
              install();
            } else if (isIOS) {
              setShowIOSInstallGuide(true);
            } else {
              setCurrentView('install');
            }
          }}
          className={`flex flex-col items-center p-2 transition-colors flex-1 cursor-pointer ${
            currentView === 'install' ? 'text-emerald-800 dark:text-emerald-400 font-bold' : 'hover:text-emerald-700 dark:hover:text-emerald-300'
          }`}
        >
          <i className="fas fa-download text-xl mb-1 text-amber-600"></i>
          <span className="text-xs font-bold">{ui.navInstall}</span>
        </button>
      </nav>

      {/* iOS Install Guide Modal */}
      {showIOSInstallGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-[var(--card-bg)] p-6 shadow-2xl text-start border border-[var(--card-border)]">
            <div className="flex items-center justify-between mb-3 border-b border-[var(--card-border)] pb-2">
              <h3 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                <i className="fab fa-apple text-xl text-emerald-700 dark:text-emerald-400"></i>
                {ui.iosTitle}
              </h3>
              <button
                onClick={() => setShowIOSInstallGuide(false)}
                className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
              {ui.installSubtitle}
            </p>
            <ol className="text-xs space-y-2.5 list-decimal list-inside px-1 text-gray-700 dark:text-gray-300 bg-stone-50 dark:bg-stone-900 p-3.5 rounded-xl border border-stone-200 dark:border-stone-800">
              <li>{ui.iosStep1}</li>
              <li>{ui.iosStep2}</li>
              <li>{ui.iosStep3}</li>
            </ol>
            <button
              onClick={() => setShowIOSInstallGuide(false)}
              className="mt-4 w-full rounded-xl bg-emerald-900 dark:bg-emerald-800 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 transition cursor-pointer"
            >
              {ui.iUnderstood}
            </button>
          </div>
        </div>
      )}

      {/* Harmonious Toast Notification */}
      <div
        id="toast"
        className={`bg-stone-900/95 dark:bg-stone-800/95 border border-stone-700 text-white px-6 py-3 rounded-full shadow-xl font-cairo text-sm flex items-center gap-3 backdrop-blur-md ${
          toast ? 'show' : ''
        }`}
      >
        <i
          className={
            toast?.type === 'success'
              ? 'fas fa-check-circle text-emerald-400'
              : toast?.type === 'error'
              ? 'fas fa-exclamation-circle text-red-400'
              : 'fas fa-info-circle text-amber-400'
          }
        ></i>
        <span>{toast?.message}</span>
      </div>
    </div>
  );
}
