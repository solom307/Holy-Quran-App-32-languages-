import fs from 'fs';
import path from 'path';

const OUTPUT_DIR = './public/data/surahs';
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// 20 World translations + Arabic Tafsir + Arabic text
const EDITIONS = [
  'quran-uthmani',
  'ar.muyassar',     // 1. العربية (التفسير الميسر)
  'en.sahih',        // 2. English
  'fr.hamidullah',   // 3. Français
  'ur.jalandhry',    // 4. Urdu
  'tr.diyanet',      // 5. Türkçe
  'id.indonesian',   // 6. Bahasa Indonesia
  'ru.kuliev',       // 7. Русский
  'es.cortes',       // 8. Español
  'de.bubenheim',    // 9. Deutsch
  'fa.ansarian',     // 10. فارسی (Persian)
  'bn.bengali',      // 11. বাংলা (Bengali)
  'zh.jian',         // 12. 简体中文 (Chinese)
  'ms.basmeih',      // 13. Bahasa Melayu (Malay)
  'ha.gumi',         // 14. Hausa
  'sw.barwani',      // 15. Kiswahili
  'hi.hindi',        // 16. हिन्दी (Hindi)
  'it.piccardo',     // 17. Italiano
  'pt.elhayek',      // 18. Português
  'bs.korkut',       // 19. Bosanski
  'ku.asan'          // 20. کوردی (Kurdish)
];

const EDITION_KEYS = {
  'quran-uthmani': 'ar',
  'ar.muyassar': 'ar_muyassar',
  'en.sahih': 'en',
  'fr.hamidullah': 'fr',
  'ur.jalandhry': 'ur',
  'tr.diyanet': 'tr',
  'id.indonesian': 'id',
  'ru.kuliev': 'ru',
  'es.cortes': 'es',
  'de.bubenheim': 'de',
  'fa.ansarian': 'fa',
  'bn.bengali': 'bn',
  'zh.jian': 'zh',
  'ms.basmeih': 'ms',
  'ha.gumi': 'ha',
  'sw.barwani': 'sw',
  'hi.hindi': 'hi',
  'it.piccardo': 'it',
  'pt.elhayek': 'pt',
  'bs.korkut': 'bs',
  'ku.asan': 'ku'
};

async function fetchWithRetry(url, retries = 4) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(r => setTimeout(r, 1200 * (i + 1)));
    }
  }
}

async function fetchSurah(surahNum) {
  const filePath = path.join(OUTPUT_DIR, `${surahNum}.json`);

  const url = `https://api.alquran.cloud/v1/surah/${surahNum}/editions/${EDITIONS.join(',')}`;
  const data = await fetchWithRetry(url);

  if (!data || !data.data || !data.data.length) {
    throw new Error(`Invalid data for surah ${surahNum}`);
  }

  const editionsData = data.data;
  const arabicEdition = editionsData.find(e => e.edition && e.edition.identifier === 'quran-uthmani') || editionsData[0];

  const ayahs = arabicEdition.ayahs.map((ayah, idx) => {
    const translations = {};
    for (const edition of editionsData) {
      const id = edition.edition?.identifier;
      if (id === 'quran-uthmani') continue;
      const key = EDITION_KEYS[id] || id;
      const trAyah = edition.ayahs[idx];
      if (key) {
        translations[key] = trAyah ? trAyah.text : '';
      }
    }

    return {
      number: ayah.number,
      numberInSurah: ayah.numberInSurah,
      juz: ayah.juz,
      page: ayah.page,
      text: ayah.text,
      translations
    };
  });

  const surahPayload = {
    number: arabicEdition.number,
    name: arabicEdition.name,
    englishName: arabicEdition.englishName,
    englishNameTranslation: arabicEdition.englishNameTranslation,
    revelationType: arabicEdition.revelationType,
    numberOfAyahs: arabicEdition.numberOfAyahs,
    ayahs
  };

  fs.writeFileSync(filePath, JSON.stringify(surahPayload));
  console.log(`Saved Surah ${surahNum} (${arabicEdition.name}) [20 Translations]`);
}

async function run() {
  console.log('Downloading all 114 Surahs with 20 Translations + Arabic Tafsir...');
  const BATCH_SIZE = 6;
  for (let i = 1; i <= 114; i += BATCH_SIZE) {
    const batch = [];
    for (let j = i; j < i + BATCH_SIZE && j <= 114; j++) {
      batch.push(fetchSurah(j));
    }
    await Promise.all(batch);
  }
  console.log('Done! All 114 Surahs saved with 20 translations.');
}

run().catch(console.error);
