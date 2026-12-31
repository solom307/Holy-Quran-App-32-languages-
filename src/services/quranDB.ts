import { SURAH_BASE_NAMES } from '../i18n/surahTranslations';

export interface TranslationMeta {
  key: string;
  name: string;
  nameNative: string;
  author: string;
  dir: 'ltr' | 'rtl';
  code: string;
}

export const AVAILABLE_TRANSLATIONS: TranslationMeta[] = [
  { key: 'ar', name: 'العربية (النص القرآني فقط - بدون ترجمة)', nameNative: 'العربية (المصحف فقط)', author: 'الرسم العثماني — بدون حقوق ملكية', dir: 'rtl', code: 'ar' },
  { key: 'ar_muyassar', name: 'العربية (التفسير الميسر)', nameNative: 'التفسير الميسر', author: 'وقف خيري مفتوح — بدون حقوق ملكية', dir: 'rtl', code: 'ar_muyassar' },
  { key: 'en', name: 'English (Clear Quran — Public Domain)', nameNative: 'English', author: 'Talal Itani (CC0 Public Domain)', dir: 'ltr', code: 'en' },
  { key: 'fr', name: 'Français (Rachid Maach — Libre)', nameNative: 'Français', author: 'Rachid Maach (Waqf / Open)', dir: 'ltr', code: 'fr' },
  { key: 'ur', name: 'اردو — الباكستانية (فتح محمد جالندھری)', nameNative: 'اردو (الباكستانية)', author: 'فتح محمد جالندھری (Public Domain)', dir: 'rtl', code: 'ur' },
  { key: 'pa', name: 'ਪੰਜਾਬੀ — الباكستانية البنجابية (Waqf)', nameNative: 'ਪੰਜਾਬੀ', author: 'Arif Haleem (Waqf / Open)', dir: 'ltr', code: 'pa' },
  { key: 'ps', name: 'پښتو — الأفغانية (زکریا عبدالسلام)', nameNative: 'پښتو (الأفغانية)', author: 'زکریا عبدالسلام (Waqf / Open)', dir: 'rtl', code: 'ps' },
  { key: 'ko', name: '한국어 — الكورية (Public Domain)', nameNative: '한국어 (الكورية)', author: 'Korean Public Edition (No Copyright)', dir: 'ltr', code: 'ko' },
  { key: 'id', name: 'Bahasa Indonesia — الإندونيسية (Kemenag)', nameNative: 'Bahasa Indonesia', author: 'Kemenag RI (Public Government Edition)', dir: 'ltr', code: 'id' },
  { key: 'ms', name: 'Bahasa Melayu — الماليزية (JAKIM)', nameNative: 'Bahasa Melayu', author: 'JAKIM / Basmeih (Public Edition)', dir: 'ltr', code: 'ms' },
  { key: 'kn', name: 'ಕನ್ನಡ — الكندية (Waqf / Open)', nameNative: 'ಕನ್ನಡ (الكندية)', author: 'Hamza Butur (Waqf / Open)', dir: 'ltr', code: 'kn' },
  { key: 'tr', name: 'Türkçe (Rowwad — Waqf / Open)', nameNative: 'Türkçe', author: 'Rowwad Center (Waqf / Open)', dir: 'ltr', code: 'tr' },
  { key: 'ru', name: 'Русский (И. Ю. Крачковский)', nameNative: 'Русский', author: 'И. Ю. Крачковский (Public Domain)', dir: 'ltr', code: 'ru' },
  { key: 'es', name: 'Español (México / Latinoamérica / España) — المكسيكية / الإسبانية', nameNative: 'Español (México)', author: 'Isa García (Waqf / Open)', dir: 'ltr', code: 'es' },
  { key: 'de', name: 'Deutsch — الألمانية (Rowwad — Waqf / Open)', nameNative: 'Deutsch (الألمانية)', author: 'Rowwad Center (Waqf / Open)', dir: 'ltr', code: 'de' },
  { key: 'fa', name: 'فارسی (ترجمه آزاد وقف)', nameNative: 'فارسی', author: 'تیم فارسی (Waqf / Open)', dir: 'rtl', code: 'fa' },
  { key: 'bn', name: 'বাংলা (Rowwad — Waqf / Open)', nameNative: 'বাংলা', author: 'Rowwad Center (Waqf / Open)', dir: 'ltr', code: 'bn' },
  { key: 'hi', name: 'हिन्दी (अज़ीज़ुल हक़ उमरी — Waqf)', nameNative: 'हिन्दी', author: 'Azizul Haq Al-Omari (Waqf / Open)', dir: 'ltr', code: 'hi' },
  { key: 'zh', name: '简体中文 (马坚 — 公开版)', nameNative: '中文', author: '马坚 Ma Jian (Public Edition)', dir: 'ltr', code: 'zh' },
  { key: 'ja', name: '日本語 (サイード佐藤 — Waqf)', nameNative: '日本語', author: 'Saeed Sato (Waqf / Open)', dir: 'ltr', code: 'ja' },
  { key: 'it', name: 'Italiano (Hamza Piccardo — Open)', nameNative: 'Italiano', author: 'Hamza Piccardo (Open Islamic Waqf)', dir: 'ltr', code: 'it' },
  { key: 'pt', name: 'Português (Brasil) — البرازيلية / البرتغالية (Helmi Nasr — Waqf)', nameNative: 'Português (Brasil)', author: 'Helmi Nasr (King Fahd Waqf)', dir: 'ltr', code: 'pt' },
  { key: 'bs', name: 'Bosanski (Muhamed Mehanović)', nameNative: 'Bosanski', author: 'Muhamed Mehanović (Waqf / Open)', dir: 'ltr', code: 'bs' },
  { key: 'ku', name: 'کوردی (موحەممەد ساڵح بامۆکی)', nameNative: 'کوردی', author: 'موحەممەد ساڵح بامۆکی (Waqf / Open)', dir: 'rtl', code: 'ku' },
  { key: 'sw', name: 'Kiswahili (Abdullah M. Abu Bakr)', nameNative: 'Kiswahili', author: 'Abdullah M. Abu Bakr (Waqf / Open)', dir: 'ltr', code: 'sw' },
  { key: 'th', name: 'ภาษาไทย — التايلاندية (King Fahd Waqf)', nameNative: 'ภาษาไทย (التايلاندية)', author: 'King Fahad Quran Complex (Waqf / Open)', dir: 'ltr', code: 'th' },
  { key: 'vi', name: 'Tiếng Việt — الفيتنامية (Rowwad — Waqf)', nameNative: 'Tiếng Việt (الفيتنامية)', author: 'Rowwad Center (Waqf / Open)', dir: 'ltr', code: 'vi' },
  { key: 'fil', name: 'Filipino / Tagalog — الفلبينية (IslamHouse)', nameNative: 'Filipino (الفلبينية)', author: 'IslamHouse.com (Waqf / Open)', dir: 'ltr', code: 'fil' },
  { key: 'hr', name: 'Hrvatski — الكرواتية (Rowwad — Waqf)', nameNative: 'Hrvatski (الكرواتية)', author: 'Rowwad Center (Waqf / Open)', dir: 'ltr', code: 'hr' },
  { key: 'uk', name: 'Українська — الأوكرانية (Mykhaylo Yakubovych — Waqf)', nameNative: 'Українська (الأوكرانية)', author: 'Mykhaylo Yakubovych (King Fahd Waqf)', dir: 'ltr', code: 'uk' },
  { key: 'nl', name: 'Nederlands — الهولندية (Rowwad — Waqf)', nameNative: 'Nederlands (الهولندية)', author: 'Rowwad Center (Waqf / Open)', dir: 'ltr', code: 'nl' },
  { key: 'el', name: 'Ελληνικά — اليونانية / القبرصية (Rowwad — Waqf)', nameNative: 'Ελληνικά (اليونانية)', author: 'Rowwad Center (Waqf / Open)', dir: 'ltr', code: 'el' },
  { key: 'fi', name: 'Suomi — الفنلندية (Ahsen Böre 1942 — Public Domain)', nameNative: 'Suomi (الفنلندية)', author: 'Z. I. Ahsen Böre (1942, Public Domain)', dir: 'ltr', code: 'fi' }
];

export interface AyahData {
  number: number;
  numberInSurah: number;
  juz: number;
  page: number;
  text: string;
  translations?: Record<string, string>;
}

export interface SurahData {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  ayahs: AyahData[];
}

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

const DATA_VERSION = 'v14';
const DB_NAME = 'QuranOfflineDB_v14';
const DB_VERSION = 14;
const LEGACY_DBS = ['QuranOfflineDB_v11', 'QuranOfflineDB_v12', 'QuranOfflineDB_v13'];
let dbPromise: Promise<IDBDatabase> | null = null;
let legacyCleaned = false;

function hasLegacyTanzilMarks(surah: SurahData): boolean {
  return Boolean(surah?.ayahs?.some(a => a.text && a.text.includes('\u06DF')));
}

// Defensive offline fallback if a browser still returns a stale Tanzil-encoded JSON:
// Maps Tanzil sukun (U+0652) -> KFGQPC dotless khah sukun (U+06E1),
// and Tanzil sifr mustadeer (U+06DF) -> KFGQPC sifr mustadeer (U+0652).
function normalizeLegacyMarks(surah: SurahData): SurahData {
  if (!hasLegacyTanzilMarks(surah)) return surah;
  return {
    ...surah,
    ayahs: surah.ayahs.map(a => ({
      ...a,
      text: a.text
        .replace(/\u0652/g, '\u06E1')
        .replace(/\u06DF/g, '\u0652'),
    })),
  };
}

async function cleanupLegacyOfflineStores(): Promise<void> {
  if (legacyCleaned) return;
  legacyCleaned = true;
  try {
    for (const name of LEGACY_DBS) {
      indexedDB.deleteDatabase(name);
    }
  } catch {}
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(k => /^quran-data-cache-v(?!14\b)\d+$/i.test(k))
          .map(k => caches.delete(k))
      );
    }
  } catch {}
}

export function getDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  cleanupLegacyOfflineStores();

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('surahs')) {
        db.createObjectStore('surahs', { keyPath: 'number' });
      }
    };
    request.onsuccess = () => resolve(request.result);
  });

  return dbPromise;
}

const memoryCache = new Map<number, SurahData>();

export async function getSurah(number: number, requiredLang?: string): Promise<SurahData> {
  // 1. Check in-memory cache (skip if stale Tanzil marks detected)
  if (memoryCache.has(number)) {
    const cached = memoryCache.get(number)!;
    if (!hasLegacyTanzilMarks(cached) && (!requiredLang || requiredLang === 'ar' || (cached.ayahs[0]?.translations && cached.ayahs[0].translations[requiredLang]))) {
      return cached;
    }
  }

  // 2. Check IndexedDB (skip if stale Tanzil marks detected)
  let staleFallback: SurahData | undefined;
  try {
    const db = await getDB();
    const tx = db.transaction(['surahs'], 'readonly');
    const store = tx.objectStore('surahs');
    const req = store.get(number);
    const surah = await new Promise<SurahData | undefined>((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

    if (surah && surah.ayahs && surah.ayahs.length > 0) {
      if (hasLegacyTanzilMarks(surah)) {
        staleFallback = surah;
      } else if (!requiredLang || requiredLang === 'ar' || (surah.ayahs[0]?.translations && surah.ayahs[0].translations[requiredLang])) {
        memoryCache.set(number, surah);
        return surah;
      }
    }
  } catch (e) {
    console.warn('IndexedDB read warning:', e);
  }

  // 3. Fetch fresh versioned static JSON (bypasses any stale HTTP/SW cache)
  try {
    const res = await fetch(`/data/surahs/${number}.json?v=${DATA_VERSION}`, {
      cache: 'no-cache',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    let data: SurahData = await res.json();
    const wasStale = hasLegacyTanzilMarks(data);
    if (wasStale) {
      // Retry bypassing HTTP cache completely
      try {
        const retryRes = await fetch(`/data/surahs/${number}.json?v=${DATA_VERSION}&t=${Date.now()}`, {
          cache: 'reload',
        });
        if (retryRes.ok) {
          const retryData: SurahData = await retryRes.json();
          if (!hasLegacyTanzilMarks(retryData)) {
            data = retryData;
          }
        }
      } catch {}
    }

    const cleanData = normalizeLegacyMarks(data);
    memoryCache.set(number, cleanData);

    // Save clean data to IndexedDB only if it is already authentic KFGQPC v18
    if (!hasLegacyTanzilMarks(data)) {
      try {
        const db = await getDB();
        const tx = db.transaction(['surahs'], 'readwrite');
        tx.objectStore('surahs').put(cleanData);
      } catch {}
    }

    return cleanData;
  } catch (err) {
    // If strictly offline, normalize any available fallback so no dotted circles appear
    if (staleFallback) {
      const normalized = normalizeLegacyMarks(staleFallback);
      memoryCache.set(number, normalized);
      return normalized;
    }

    try {
      const db = await getDB();
      const tx = db.transaction(['surahs'], 'readonly');
      const store = tx.objectStore('surahs');
      const req = store.get(number);
      const fallback = await new Promise<SurahData | undefined>((resolve) => {
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(undefined);
      });
      if (fallback) {
        const normalized = normalizeLegacyMarks(fallback);
        memoryCache.set(number, normalized);
        return normalized;
      }
    } catch {}

    throw new Error(`تعذر فتح سورة ${number} بدون اتصال`);
  }
}

export async function getSurahsMeta(): Promise<SurahSummary[]> {
  try {
    const res = await fetch('/data/surahs-meta.json');
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn('Using offline metadata fallback');
  }

  // Pure offline fallback
  return SURAH_BASE_NAMES.map((item) => ({
    number: item.number,
    name: `سورة ${item.arabicName}`,
    englishName: item.englishName,
    englishNameTranslation: item.englishMeaning,
    numberOfAyahs: 0,
    revelationType: 'Meccan'
  }));
}

// Background offline preloader: Seeds all 114 surahs into IndexedDB gently
let isSeeding = false;
export async function preseedAllSurahs(onProgress?: (loaded: number, total: number) => void): Promise<void> {
  if (isSeeding) return;
  isSeeding = true;
  const total = 114;

  try {
    const db = await getDB();
    for (let i = 1; i <= total; i++) {
      try {
        // Only fetch if missing or contains legacy Tanzil marks
        const txCheck = db.transaction(['surahs'], 'readonly');
        const storeCheck = txCheck.objectStore('surahs');
        const reqCheck = storeCheck.get(i);
        const existing = await new Promise<SurahData | undefined>((resolve) => {
          reqCheck.onsuccess = () => resolve(reqCheck.result);
          reqCheck.onerror = () => resolve(undefined);
        });

        if (!existing || !existing.ayahs || existing.ayahs.length === 0 || hasLegacyTanzilMarks(existing)) {
          const res = await fetch(`/data/surahs/${i}.json?v=${DATA_VERSION}`, {
            cache: 'no-cache',
          });
          if (res.ok) {
            const raw: SurahData = await res.json();
            const cleanData = normalizeLegacyMarks(raw);
            if (!hasLegacyTanzilMarks(raw)) {
              const txPut = db.transaction(['surahs'], 'readwrite');
              txPut.objectStore('surahs').put(cleanData);
            }
            memoryCache.set(i, cleanData);
          }
        } else {
          memoryCache.set(i, existing);
        }

        if (onProgress && (i % 10 === 0 || i === total)) {
          onProgress(i, total);
        }
      } catch (err) {
        // Continue loop silently
      }
      // Small pause to keep UI thread silky smooth
      if (i % 6 === 0) {
        await new Promise(r => setTimeout(r, 60));
      }
    }
  } catch (err) {
    console.warn('Preseed error:', err);
  } finally {
    isSeeding = false;
  }
}
