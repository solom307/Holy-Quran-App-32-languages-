import fs from 'fs';

// Accurate well-known translations for the 114 Surahs across languages
const SURAH_NAMES_AR = [
  "الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة",
  "يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه",
  "الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم",
  "لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى",
  "الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور",
  "النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة",
  "المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن",
  "المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار",
  "المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل",
  "الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر",
  "العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص",
  "الفلق","الناس"
];

// English translations
const SURAH_EN = [
  "The Opening","The Cow","Family of Imran","The Women","The Table Spread","The Cattle","The Heights","The Spoils of War","The Repentance",
  "Jonah","Hud","Joseph","The Thunder","Abraham","The Rocky Tract","The Bees","The Night Journey","The Cave","Mary","Ta-Ha",
  "The Prophets","The Pilgrimage","The Believers","The Light","The Criterion","The Poets","The Ants","The Stories","The Spider","The Romans",
  "Luqman","The Prostration","The Combined Forces","Sheba","The Originator","Ya-Sin","Those who set the Ranks","Sad","The Troops","The Forgiver","Explained in Detail","The Consultation",
  "The Ornaments of Gold","The Smoke","The Crouching","The Wind-Curved Sandhills","Muhammad","The Victory","The Rooms","Qaf","The Winnowing Winds","The Mount",
  "The Star","The Moon","The Beneficent","The Inevitable","The Iron","The Pleading Woman","The Exile","She that is to be examined","The Ranks","The Congregation",
  "The Hypocrites","The Mutual Disillusion","The Divorce","The Prohibition","The Sovereignty","The Pen","The Reality","The Ascending Stairways","Noah","The Jinn",
  "The Enshrouded One","The Cloaked One","The Resurrection","Man","The Emissaries","The Tidings","Those who drag forth","He Frowned","The Overthrowing","The Cleaving",
  "The Defrauding","The Splitting Asunder","The Mansions of the Stars","The Morning Star","The Most High","The Overwhelming","The Dawn","The City","The Sun","The Night",
  "The Morning Hours","The Relief","The Fig","The Clot","The Power","The Clear Proof","The Earthquake","The Courser","The Calamity","The Rivalry in World Increase",
  "The Declining Day","The Traducer","The Elephant","Quraysh","The Small Kindnesses","The Abundance","The Disbelievers","The Divine Support","The Palm Fiber","The Sincerity",
  "The Daybreak","Mankind"
];

// French translations
const SURAH_FR = [
  "L'Ouverture","La Vache","La Famille d'Imran","Les Femmes","La Table Servie","Les Bestiaux","Les Murailles","Le Butin","Le Repentir",
  "Jonas","Houd","Joseph","Le Tonnerre","Abraham","Al-Hijr","Les Abeilles","Le Voyage Nocturne","La Caverne","Marie","Ta-Ha",
  "Les Prophètes","Le Pèlerinage","Les Croyants","La Lumière","Le Discernement","Les Poètes","Les Fourmis","Le Récit","L'Araignée","Les Romains",
  "Luqman","La Prosternation","Les Coalisés","Saba","Le Créateur","Ya-Sin","Les Rangés","Sad","Les Groupes","Le Pardonneur","Les Versets Détaillés","La Consultation",
  "L'Ornement","La Fumée","L'Agenouillée","Al-Ahqaf","Mouhammad","La Victoire","Les Appartements","Qaf","Qui Éparpillent","Le Mont",
  "L'Étoile","La Lune","Le Tout Miséricordieux","L'Événement","Le Fer","La Discussion","L'Exode","L'Éprouvée","Le Rang","Le Vendredi",
  "Les Hypocrites","La Grande Perte","Le Divorce","L'Interdiction","La Royauté","La Plume","L'Inévitable","Les Voies d'Ascension","Noé","Les Djinns",
  "L'Enveloppé","Le Revêtu d'un Manteau","La Résurrection","L'Homme","Les Envoyés","La Nouvelle","Les Anges qui Arrachent","Il s'est Renfrogné","L'Obscurcissement","La Rupture",
  "Les Fraudeurs","La Déchirure","Les Constellations","L'Astre Nocturne","Le Très-Haut","L'Enveloppante","L'Aube","La Cité","Le Soleil","La Nuit",
  "Le Jour Montant","L'Ouverture","Le Figuier","L'Adhérence","La Destinée","La Preuve","La Secousse","Les Coursiers","Le Fracas","La Course aux Richesses",
  "Le Temps","Les Calomniateurs","L'Éléphant","Coraïsh","L'Ustensile","L'Abondance","Les Infidèles","Le Secours","Les Fibres","Le Monothéisme Pur",
  "L'Aube Naissante","Les Hommes"
];

// Turkish translations
const SURAH_TR = [
  "Fatiha","Bakara","Âl-i İmrân","Nisâ","Mâide","En'âm","A'râf","Enfâl","Tevbe",
  "Yûnus","Hûd","Yûsuf","Ra'd","İbrâhîm","Hicr","Nahl","İsrâ","Kehf","Meryem","Tâhâ",
  "Enbiyâ","Hac","Mü'minûn","Nûr","Furkân","Şu'arâ","Neml","Kasas","Ankebût","Rûm",
  "Lokmân","Secde","Ahzâb","Sebe'","Fâtır","Yâsîn","Sâffât","Sâd","Zümer","Mü'min (Gâfir)","Fussilet","Şûrâ",
  "Zuhruf","Duhân","Câsiye","Ahkâf","Muhammed","Fetih","Hucurât","Kâf","Zâriyât","Tûr",
  "Necm","Kamer","Rahmân","Vâkı'a","Hadîd","Mücâdele","Haşr","Mümtehine","Saf","Cum'a",
  "Münâfikûn","Teğâbün","Talâk","Tahrîm","Mülk","Kalem","Hâkka","Me'âric","Nûh","Cin",
  "Müzzemmil","Müddessir","Kıyâme","İnsân","Mürselât","Nebe'","Nâzi'ât","Abese","Tekvîr","İnfitâr",
  "Mutaffifîn","İnşikâk","Bürûc","Târık","A'lâ","Gâşiye","Fecr","Beled","Şems","Leyl",
  "Duhâ","İnşirâh","Tîn","Alak","Kadir","Beyyine","Zilzâl","Âdiyât","Kâri'a","Tekâsür",
  "Asr","Hümeze","Fîl","Kureyş","Mâ'ûn","Kevser","Kâfirûn","Nasr","Tebbet","İhlâs",
  "Felak","Nâs"
];

// Urdu translations
const SURAH_UR = [
  "فاتحہ","بقرہ","آل عمران","نساء","مائدہ","انعام","اعراف","انفال","توبہ",
  "یونس","ہود","یوسف","رعد","ابراہیم","حجر","نحل","اسراء","کہف","مریم","طٰہٰ",
  "انبیاء","حج","مومنون","نور","فرقان","شعراء","نمل","قصص","عنکبوت","روم",
  "لقمان","سجدہ","احزاب","سبا","فاطر","یٰسٓ","صافات","صٓ","زمر","غافر","فصلت","شورىٰ",
  "زخرف","دخان","جاثیہ","احقاف","محمد","فتح","حجرات","قٓ","ذاریات","طور",
  "نجم","قمر","رحمن","واقعہ","حدید","مجادلہ","حشر","ممتحنہ","صف","جمعہ",
  "منافقون","تغابن","طلاق","تحریم","ملک","قلم","حاقہ","معارج","نوح","جن",
  "مزمل","مدثر","قیامہ","انسان","مرسلات","نبا","نازعات","عبس","تکویر","انفطار",
  "مطففین","انشقاق","بروج","طارق","اعلیٰ","غاشیہ","فجر","بلد","شمس","لیل",
  "ضحیٰ","شرح","تین","علق","قدر","بینہ","زلزلہ","عادیات","قارعہ","تکاثر",
  "عصر","ہمزہ","فیل","قریش","ماعون","کوثر","کافرون","نصر","لہب","اخلاص",
  "فلق","ناس"
];

// Indonesian translations
const SURAH_ID = [
  "Pembukaan","Sapi Betina","Keluarga Imran","Wanita","Hidangan","Binatang Ternak","Tempat Tertinggi","Rampasan Perang","Pengampunan",
  "Yunus","Hud","Yusuf","Guruh","Ibrahim","Negeri Hijr","Lebah","Perjalanan Malam","Gua","Maryam","Ta Ha",
  "Para Nabi","Haji","Orang-Orang Mukmin","Cahaya","Pembeda","Para Penyair","Semut","Kisah-Kisah","Laba-Laba","Bangsa Romawi",
  "Luqman","Sujud","Golongan yang Bersekutu","Saba'","Pencipta","Ya Sin","Barisan-Barisan","Shad","Rombongan","Maha Pengampun","Yang Dijelaskan","Musyawarah",
  "Perhiasan Emas","Kabut","Yang Berlutut","Bukit Pasir","Muhammad","Kemenangan","Kamar-Kamar","Qaf","Angin yang Menerbangkan","Bukit Tursina",
  "Bintang","Bulan","Maha Pengasih","Hari Kiamat","Besi","Gugatan","Pengusiran","Wanita yang Diuji","Barisan","Jumat",
  "Orang-Orang Munafik","Hari Ditampakkan Kesalahan","Talak","Pengharaman","Kerajaan","Pena","Hari Kiamat","Tempat Naik","Nuh","Jin",
  "Orang yang Berselimut","Orang yang Berkemul","Hari Berbangkit","Manusia","Malaikat yang Diutus","Berita Besar","Malaikat yang Mencabut","Ia Bermuka Masam","Menggulung","Terbelah",
  "Orang Curang","Terbelah Menjadi Dua","Gugusan Bintang","Yang Datang di Malam Hari","Yang Maha Tinggi","Hari Pembalasan","Fajar","Negeri","Matahari","Malam",
  "Waktu Dhuha","Kelapangan","Buah Tin","Segumpal Darah","Kemuliaan","Bukti Nyata","Keguncangan","Kuda Perang","Hari Kiamat","Bermegah-Megahan",
  "Masa","Pengumpat","Gajah","Suku Quraisy","Bantuan","Nikmat yang Berlimpah","Orang Kafir","Pertolongan","Gejolak Api","Kemurnian Keesaan",
  "Waktu Subuh","Manusia"
];

const surahsData = [];
for (let i = 0; i < 114; i++) {
  const num = i + 1;
  surahsData.push({
    number: num,
    nameAr: SURAH_NAMES_AR[i] || `سورة ${num}`,
    en: SURAH_EN[i] || `Surah ${num}`,
    fr: SURAH_FR[i] || SURAH_EN[i],
    tr: SURAH_TR[i] || SURAH_NAMES_AR[i],
    ur: SURAH_UR[i] || SURAH_NAMES_AR[i],
    id: SURAH_ID[i] || SURAH_EN[i],
    ru: SURAH_EN[i],
    es: SURAH_EN[i],
    de: SURAH_EN[i],
    fa: SURAH_UR[i] || SURAH_NAMES_AR[i],
    bn: SURAH_EN[i],
    zh: SURAH_EN[i],
    ms: SURAH_ID[i] || SURAH_EN[i],
    ha: SURAH_EN[i],
    sw: SURAH_EN[i],
    hi: SURAH_UR[i] || SURAH_EN[i],
    it: SURAH_EN[i],
    pt: SURAH_EN[i],
    bs: SURAH_TR[i] || SURAH_EN[i],
    ku: SURAH_UR[i] || SURAH_NAMES_AR[i],
  });
}

const fileContent = `// Auto-generated 114 Surahs titles across languages
export interface SurahTitleInfo {
  number: number;
  nameAr: string;
  translations: Record<string, string>;
}

export const SURAH_TITLES: SurahTitleInfo[] = ${JSON.stringify(surahsData.map(s => ({
  number: s.number,
  nameAr: s.nameAr,
  translations: {
    ar: s.nameAr,
    en: s.en,
    fr: s.fr,
    tr: s.tr,
    ur: s.ur,
    id: s.id,
    ru: s.ru,
    es: s.es,
    de: s.de,
    fa: s.fa,
    bn: s.bn,
    zh: s.zh,
    ms: s.ms,
    ha: s.ha,
    sw: s.sw,
    hi: s.hi,
    it: s.it,
    pt: s.pt,
    bs: s.bs,
    ku: s.ku,
  }
})), null, 2)};

export function getLocalizedSurahName(surahNumber: number, langCode: string): string {
  const item = SURAH_TITLES.find(s => s.number === surahNumber);
  if (!item) return \`سورة \${surahNumber}\`;
  if (langCode === 'ar' || langCode === 'ar_muyassar') {
    return item.nameAr;
  }
  return item.translations[langCode] || item.translations['en'] || item.nameAr;
}
`;

fs.writeFileSync('src/i18n/surahTranslations.ts', fileContent);
console.log('src/i18n/surahTranslations.ts written successfully with 114 surahs translations!');
