import fs from 'fs';
import path from 'path';

const OUTPUT_DIR = './public/data/surahs';
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const EDITIONS = [
  'quran-uthmani',
  'ar.muyassar',
  'en.sahih',
  'fr.hamidullah',
  'ur.jalandhry',
  'tr.diyanet',
  'id.indonesian',
  'ru.kuliev',
  'es.cortes',
  'de.bubenheim',
  'fa.fooladvand',
  'bn.bengali',
  'hi.hindi',
  'zh.jian',
  'ja.japanese',
  'it.piccardo',
  'pt.elhayek',
  'ms.basmeih',
  'bs.korkut',
  'ku.asan',
  'sw.barwani'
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
  'fa.fooladvand': 'fa',
  'bn.bengali': 'bn',
  'hi.hindi': 'hi',
  'zh.jian': 'zh',
  'ja.japanese': 'ja',
  'it.piccardo': 'it',
  'pt.elhayek': 'pt',
  'ms.basmeih': 'ms',
  'bs.korkut': 'bs',
  'ku.asan': 'ku',
  'sw.barwani': 'sw'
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
  console.log(`Saved Surah ${surahNum} (${arabicEdition.name}) with 20 translations`);
}

async function run() {
  console.log('Fetching all 114 Surahs with 20 translations...');
  const BATCH_SIZE = 6;
  for (let i = 1; i <= 114; i += BATCH_SIZE) {
    const batch = [];
    for (let j = i; j < i + BATCH_SIZE && j <= 114; j++) {
      batch.push(fetchSurah(j));
    }
    await Promise.all(batch);
  }
  console.log('All 114 Surahs downloaded with 20 translations successfully!');
}

run().catch(console.error);
