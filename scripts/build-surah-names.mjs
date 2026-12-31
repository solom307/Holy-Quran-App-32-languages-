import fs from 'fs';

// Read all 114 surahs from public/data/surahs
const surahs = [];
for (let i = 1; i <= 114; i++) {
  const s = JSON.parse(fs.readFileSync(`public/data/surahs/${i}.json`));
  surahs.push({
    number: s.number,
    arabicName: s.name.replace(/سُورَةُ\s*/, '').trim(),
    englishName: s.englishName,
    englishMeaning: s.englishNameTranslation
  });
}

// Common meanings dictionary across languages
const MEANINGS = {
  fr: [
    "L'ouverture", "La vache", "La famille d'Imran", "Les femmes", "La table servie",
    "Les bestiaux", "Les murailles", "Le butin", "Le repentir", "Jonas",
    "Houd", "Joseph", "Le tonnerre", "Abraham", "Al-Hijr",
    "Les abeilles", "Le voyage nocturne", "La caverne", "Marie", "Ta-Ha",
    "Les prophètes", "Le pèlerinage", "Les croyants", "La lumière", "Le discernement",
    "Les poètes", "Les fourmis", "Le récit", "L'araignée", "Les romains",
    "Luqman", "La prosternation", "Les coalisés", "Saba", "Le créateur",
    "Ya-Sin", "Les rangés", "Sad", "Les groupes", "Le pardonneur",
    "Les versets détaillés", "La consultation", "L'ornement", "La fumée", "L'agenouillée",
    "Al-Ahqaf", "Muhammad", "La victoire", "Les appartements", "Qaf",
    "Qui éparpillent", "Le mont", "L'étoile", "La lune", "Le Tout Miséricordieux",
    "L'événement", "Le fer", "La discussion", "L'exode", "L'éprouvée",
    "Le rang", "Le vendredi", "Les hypocrites", "La grande perte", "Le divorce",
    "L'interdiction", "La royauté", "La plume", "L'inévitable", "Les voies d'ascension",
    "Noé", "Les djinns", "L'enveloppé", "Le revêtu d'un manteau", "La résurrection",
    "L'homme", "Les envoyés", "La nouvelle", "Les anges qui arrachent", "Il s'est renfrogné",
    "L'obscurcissement", "La rupture", "Les fraudeurs", "La déchirure", "Les constellations",
    "L'astre nocturne", "Le Très-Haut", "L'enveloppante", "L'aube", "La cité",
    "Le soleil", "La nuit", "Le jour montant", "L'ouverture de la poitrine", "Le figuier",
    "L'adhérence", "La destinée", "La preuve", "La secousse", "Les coursiers",
    "Le fracas", "La course aux richesses", "Le temps", "Les calomniateurs", "L'éléphant",
    "Quraych", "L'entraide", "L'abondance", "Les infidèles", "Le secours",
    "Les fibres", "Le monothéisme pur", "L'aube naissante", "Les hommes"
  ],
  tr: [
    "Açılış", "Bakara (Sığır)", "Âl-i İmrân", "Nisâ (Kadınlar)", "Mâide (Sofra)",
    "En'âm (Ehli Hayvanlar)", "A'râf", "Enfâl (Ganimetler)", "Tevbe", "Yûnus",
    "Hûd", "Yûsuf", "Ra'd (Gök Gürültüsü)", "İbrâhîm", "Hicr",
    "Nahl (Bal Arısı)", "İsrâ (Gece Yürüyüşü)", "Kehf (Mağara)", "Meryem", "Tâhâ",
    "Enbiyâ (Peygamberler)", "Hac", "Mü'minûn (İnananlar)", "Nûr (Işık)", "Furkân",
    "Şuarâ (Şairler)", "Neml (Karınca)", "Kasas (Kıssalar)", "Ankebût (Örümcek)", "Rûm (Romalılar)",
    "Lokmân", "Secde", "Ahzâb (Gruplar)", "Sebe'", "Fâtır (Yaratan)",
    "Yâsîn", "Sâffât (Sıra Sıra Duranlar)", "Sâd", "Zümer (Kümeler)", "Mü'min (Bağışlayan)",
    "Fussilet", "Şûrâ (Danışma)", "Zuhruf (Yaldız)", "Duhân (Duman)", "Câsiye (Diz Üstü Çöken)",
    "Ahkâf (Kum Tepeleri)", "Muhammed", "Fetih", "Hucurât (Odalar)", "Kâf",
    "Zâriyât (Savuranlar)", "Tûr (Dağ)", "Necm (Yıldız)", "Kamer (Ay)", "Rahmân",
    "Vâkıa (Kıyamet)", "Hadîd (Demir)", "Mücâdele", "Haşr (Toplanma)", "Mümtehine",
    "Saff (Dizi)", "Cum'a", "Münâfikûn", "Teğâbün", "Talâk (Boşanma)",
    "Tahrîm (Haram Kılma)", "Mülk (Egemenlik)", "Kalem", "Hâkka (Gerçekleşen)", "Meâric (Yükselme Dereceleri)",
    "Nûh", "Cin", "Müzzemmil (Örtünen)", "Müddessir (Bürünen)", "Kıyâme",
    "İnsân", "Mürselât (Gönderilenler)", "Nebe' (Haber)", "Nâziât (Söküp Çıkaranlar)", "Abese (Yüzünü Ekşitti)",
    "Tekvîr (Dürülme)", "İnfitâr (Yarılma)", "Mutaffifîn (Ölçüde Hile Yapanlar)", "İnşikâk (Çatlama)", "Bürûc (Burçlar)",
    "Târık (Gece Gelen)", "A'lâ (En Yüce)", "Gâşiye (Kuşatan)", "Fecr (Tan Yeri)", "Beled (Şehir)",
    "Şems (Güneş)", "Leyl (Gece)", "Duhâ (Kuşluk Vakti)", "İnşirâh (Genişleme)", "Tîn (İncir)",
    "Alak (Embriyo)", "Kadir", "Beyyine (Açık Kanıt)", "Zilzâl (Deprem)", "Âdiyât (Koşan Atlar)",
    "Kâria (Kapı Çalan)", "Tekâsür (Çokluk Yarışı)", "Asr (Zaman)", "Hümeze (Dedikoducu)", "Fîl (Fil)",
    "Kureyş", "Mâûn (Yardım)", "Kevser (Bol Nimet)", "Kâfirûn (İnkarcılar)", "Nasr (Yardım)",
    "Tebbet (Kuruma)", "İhlâs (Samimiyet)", "Felak (Sabah)", "Nâs (İnsanlar)"
  ],
  ur: [
    "الفاتحہ (آغاز)", "البقرۃ (گائے)", "آل عمران", "النساء (عورتیں)", "المائدۃ (دستورخوان)",
    "الانعام (مویشی)", "الاعراف", "الانفال (غنیمت)", "التوبہ", "یونس",
    "ہود", "یوسف", "الرعد (بجلی کی کڑک)", "ابراہیم", "الحجر",
    "النحل (شہد کی مکھی)", "الاسراء (شب معراج)", "الکہف (غار)", "مریم", "طٰہٰ",
    "الانبیاء (پیغمبر)", "الحج", "المؤمنون", "النور (روشنی)", "الفرقان",
    "الشعراء", "النمل (چیونٹی)", "القصص (واقعات)", "العنکبوت (مکڑی)", "الروم",
    "لقمان", "السجدہ", "الاحزاب (لشکر)", "سبا", "فاطر (پیدا فرمانے والا)",
    "یٰسٓ", "الصافات", "صٓ", "الزمر (جتھے)", "غافر (بخشنے والا)",
    "فصلت", "الشوریٰ (مشورہ)", "الزخرف (سونے چاندی کا زیور)", "الدخان (دھواں)", "الجاثیہ (گھٹنوں کے بل گری ہوئی)",
    "الاحقاف", "محمد", "الفتح (کامیابی)", "الحجرات (حجرے)", "قٓ",
    "الذاریات", "الطور (پہاڑ)", "النجم (ستارہ)", "القمر (چاند)", "الرحمن",
    "الواقعہ (ہونے والی)", "الحدید (لوہا)", "المجادلہ (بحث کرنے والی)", "الحشر (اکٹھا کرنا)", "الممتحنہ (جانچی ہوئی)",
    "الصف (قطار)", "الجمعہ", "المنافقون", "التغابن (ہار جیت)", "الطلاق",
    "التحریم (حرام ٹھہرانا)", "الملک (بادشاہی)", "القلم", "الحاقہ (سچی قیامت)", "المعارج (بلندیاں)",
    "نوح", "الجن", "المزمل (کمبل اوڑھنے والے)", "المدثر (چادر پوش)", "القیامہ",
    "الانسان", "المرسلات (بھیجی جانے والی ہوائیں)", "النباء (بڑی خبر)", "النازعات", "عبس (تیوری چڑہائی)",
    "التکویر (لپیٹا جانا)", "الانفطار (پھٹنا)", "المطففین (ناپ تول میں کمی)", "الانشقاق (ٹکڑے ہونا)", "البروج (قلعے)",
    "الطارق (رات کو آنے والا تارہ)", "الاعلیٰ (سب سے برتر)", "الغاشیہ (چھانے والی)", "الفجر (صبح)", "البلد (شہر)",
    "الشمس (سورج)", "اللیل (رات)", "الضحیٰ (دن کی روشنی)", "الانشراح (کشائش)", "التین (انجیر)",
    "العلق (جما ہوا خون)", "القدر (عظمت)", "البینہ (کھلی دلیل)", "الزلزلہ (زلزلہ)", "العادیات (دوڑنے والے گھوڑے)",
    "القاروعہ (کھڑکھڑانے والی)", "التکاثر (زیادتی کی ہوس)", "العصر (زمانہ)", "الہمزہ (عیب جو)", "الفیل (ہاتھی)",
    "قریش", "الماعون (عام برتنے کی چیز)", "الکوثر (بہت بھلائی)", "الکافرون", "النصر (مدد)",
    "المسد (کھجور کی رسی)", "الاخلاص (خالص توحید)", "الفلق (صبح)", "الناس (انسان)"
  ],
  id: [
    "Pembukaan", "Sapi Betina", "Keluarga Imran", "Wanita", "Hidangan",
    "Binatang Ternak", "Tempat Tertinggi", "Rampasan Perang", "Pengampunan", "Yunus",
    "Hud", "Yusuf", "Guruh", "Ibrahim", "Negeri Hijr",
    "Lebah", "Perjalanan Malam", "Gua", "Maryam", "Ta-Ha",
    "Para Nabi", "Haji", "Orang-orang Mukmin", "Cahaya", "Pembeda",
    "Para Penyair", "Semut", "Kisah-kisah", "Laba-laba", "Bangsa Romawi",
    "Luqman", "Sujud", "Golongan Bersekutu", "Kaum Saba'", "Pencipta",
    "Ya Sin", "Barisan-barisan", "Sad", "Rombongan", "Maha Pengampun",
    "Yang Dijelaskan", "Musyawarah", "Perhiasan", "Kabut", "Yang Berlutut",
    "Bukit-bukit Pasir", "Muhammad", "Kemenangan", "Kamar-kamar", "Qaf",
    "Angin yang Menerbangkan", "Bukit Tursina", "Bintang", "Bulan", "Maha Pengasih",
    "Hari Kiamat", "Besi", "Gugatan", "Pengusiran", "Wanita yang Diuji",
    "Barisan", "Jumat", "Orang Munafik", "Hari Ditampakkannya Kesalahan", "Talak",
    "Pengharaman", "Kerajaan", "Pena", "Hari Kiamat yang Pasti", "Tempat Naik",
    "Nuh", "Jin", "Orang yang Berselimut", "Orang yang Berkemul", "Hari Kiamat",
    "Manusia", "Malaikat yang Diutus", "Berita Besar", "Malaikat Pencabut", "Bermuka Masam",
    "Menggulung", "Terbelah", "Orang Curang", "Terbelah", "Gugusan Bintang",
    "Yang Datang di Malam Hari", "Maha Tinggi", "Hari Pembalasan", "Fajar", "Negeri",
    "Matahari", "Malam", "Waktu Duha", "Melapangkan", "Buah Tin",
    "Segumpal Darah", "Kemuliaan", "Bukti Nyata", "Keguncangan", "Kuda Perang yang Berlari Kencang",
    "Hari Kiamat", "Bermegah-megahan", "Masa", "Pengumpat", "Gajah",
    "Suku Quraisy", "Bantuan", "Nikmat yang Banyak", "Orang Kafir", "Pertolongan",
    "Gejolak Api (Sabut)", "Keikhlasan", "Waktu Subuh", "Manusia"
  ],
  ru: [
    "Открывающая", "Корова", "Семейство Имрана", "Женщины", "Трапеза",
    "Скот", "Ограды", "Трофеи", "Покаяние", "Юнус",
    "Худ", "Юсуф", "Гром", "Ибрахим", "Хиджр",
    "Пчёлы", "Ночной перенос", "Пещера", "Марьям", "Та Ха",
    "Пророки", "Паломничество", "Верующие", "Свет", "Различение",
    "Поэты", "Муравьи", "Повествование", "Паук", "Римляне",
    "Лукман", "Земной поклон", "Сонмы", "Саба", "Творец",
    "Йа Син", "Выстроившиеся в ряды", "Сад", "Толпы", "Прощающий",
    "Разъяснены", "Совет", "Украшения", "Дым", "Коленопреклонённая",
    "Барханы", "Мухаммад", "Победа", "Комнаты", "Каф",
    "Рассеивающие", "Гора", "Звезда", "Луна", "Милостивый",
    "Событие", "Железо", "Препирающаяся", "Сбор", "Испытуемая",
    "Ряды", "Собрание", "Лицемеры", "Взаимный обман", "Развод",
    "Запрещение", "Власть", "Письменная трость", "Неминуемое", "Ступени",
    "Нух", "Джинны", "Закутавшийся", "Завернувшийся", "Воскресение",
    "Человек", "Посылаемые", "Весть", "Исторгающие", "Нахмурился",
    "Скручивание", "Раскалывание", "Обвешивающие", "Разверзание", "Созвездия",
    "Ночной путник", "Всевышний", "Покрывающее", "Заря", "Город",
    "Солнце", "Ночь", "Утро", "Раскрытие", "Смоковница",
    "Сгусток", "Предопределение", "Ясное знамение", "Сотрясение", "Скачущие",
    "Великое бедствие", "Охота к умножению", "Время", "Хулитель", "Слон",
    "Курайшиты", "Малая помощь", "Изобилие", "Неверующие", "Помощь",
    "Пальмовые волокна", "Очищение веры", "Рассвет", "Люди"
  ],
  es: [
    "La Apertura", "La Vaca", "La Familia de Imrán", "Las Mujeres", "La Mesa Servida",
    "Los Rebaños", "Los Lugares Elevados", "El Botín", "El Arrepentimiento", "Jonás",
    "Hud", "José", "El Trueno", "Abraham", "Al-Hiyr",
    "Las Abejas", "El Viaje Nocturno", "La Caverna", "María", "Ta-Ha",
    "Los Profetas", "La Peregrinación", "Los Creyentes", "La Luz", "El Criterio",
    "Los Poetas", "Las Hormigas", "El Relato", "La Araña", "Los Bizantinos",
    "Luqmán", "La Postración", "Los Coaligados", "Saba", "El Creador",
    "Ya-Sin", "Los Alineados", "Sad", "Los Grupos", "El Perdonador",
    "Los Versículos Detallados", "La Consulta", "Los Adornos de Oro", "El Humo", "La Arrodillada",
    "Al-Ahqaf", "Muhammad", "La Victoria", "Los Aposentos", "Qaf",
    "Los Vientos que Dispersan", "El Monte", "La Estrella", "La Luna", "El Clementísimo",
    "El Acontecimiento", "El Hierro", "La Discusión", "El Destierro", "La Examinada",
    "Las Filas", "El Viernes", "Los Hipócritas", "El Desengaño", "El Divorcio",
    "La Prohibición", "La Soberanía", "El Cálamo", "La Verdad Ineludible", "Las Vías de Ascensión",
    "Noé", "Los Genios", "El Envuelto", "El Arropado", "La Resurrección",
    "El Ser Humano", "Los Enviados", "La Noticia", "Los Ángeles Arrancadores", "Frunció el Ceño",
    "El Enrollamiento", "La Fractura", "Los Defraudadores", "La Hendidura", "Las Constelaciones",
    "El Astro Nocturno", "El Altísimo", "La Abrumadora", "El Alba", "La Ciudad",
    "El Sol", "La Noche", "La Mañana", "La Abertura del Pecho", "La Higuera",
    "El Coágulo", "El Decreto", "La Prueba Clara", "El Terremoto", "Los Corceles",
    "El Gran Cataclismo", "El Afán de Lucro", "El Tiempo", "El Difamador", "El Elefante",
    "Los Coraichitas", "La Ayuda Mínima", "La Abundancia", "Los Incrédulos", "El Socorro",
    "Las Fibras de Palmera", "La Sinceridad", "El Amanecer", "Los Hombres"
  ],
  de: [
    "Die Eröffnung", "Die Kuh", "Die Sippe Imrans", "Die Frauen", "Der Tisch",
    "Das Vieh", "Die Höhen", "Die Beute", "Die Reue", "Jonas",
    "Hud", "Joseph", "Der Donner", "Abraham", "Al-Hidschr",
    "Die Bienen", "Die Nachtreise", "Die Höhle", "Maria", "Ta-Ha",
    "Die Propheten", "Die Pilgerfahrt", "Die Gläubigen", "Das Licht", "Die Unterscheidung",
    "Die Dichter", "Die Ameisen", "Die Erzählung", "Die Spinne", "Die Römer",
    "Luqman", "Die Niederwerfung", "Die Verbündeten", "Saba", "Der Schöpfer",
    "Ya-Sin", "Die sich Reihenden", "Sad", "Die Scharen", "Der Vergebende",
    "Eingehend erklärt", "Die Beratung", "Der Prunk", "Der Rauch", "Die Kniende",
    "Die Dünen", "Muhammad", "Der Sieg", "Die Gemächer", "Qaf",
    "Die Aufwirbelnden", "Der Berg", "Der Stern", "Der Mond", "Der Allerbarmer",
    "Das Ereignis", "Das Eisen", "Der Streit", "Die Versammlung", "Die Geprüfte",
    "Die Reihe", "Der Freitag", "Die Heuchler", "Die Übervorteilung", "Die Scheidung",
    "Das Verbot", "Die Herrschaft", "Das Schreibrohr", "Das Unabwendbare", "Die Stufen",
    "Noah", "Die Dschinn", "Der Verhüllte", "Der Bedeckte", "Die Auferstehung",
    "Der Mensch", "Die Entsandten", "Die Kunde", "Die Entreißenden", "Er runzelte die Stirn",
    "Das Einwickeln", "Das Spalten", "Die das Maß Kürzenden", "Das Zerreißen", "Die Türme",
    "Der Nachtstern", "Der Höchste", "Die Überdeckende", "Das Morgengrauen", "Die Ortschaft",
    "Die Sonne", "Die Nacht", "Der helle Morgen", "Das Auftun", "Die Feige",
    "Der Blutklumpen", "Die Bestimmung", "Der klare Beweis", "Das Beben", "Die Rennenden",
    "Das Pochen", "Die Vermehrung", "Die Zeit", "Der Verleumder", "Der Elefant",
    "Die Quraisch", "Die Hilfeleistung", "Die Fülle", "Die Ungläubigen", "Die Hilfe",
    "Die Palmfasern", "Die Lauterkeit", "Das Frühlicht", "Die Menschen"
  ],
  fa: [
    "فاتحه (گشاینده)", "بقره (گاو ماده)", "آل عمران", "نساء (زنان)", "مائده (سفره غذا)",
    "انعام (چهارپایان)", "اعراف", "انفال (غنیمت‌ها)", "توبه", "یونس",
    "هود", "یوسف", "رعد", "ابراهیم", "حجر",
    "نحل (زنبور عسل)", "اسراء (معراج)", "کهف (غار)", "مریم", "طه",
    "انبیاء (پیامبران)", "حج", "مؤمنون", "نور", "فرقان",
    "شعراء (شاعران)", "نمل (مورچه)", "قصص (داستان‌ها)", "عنکبوت", "روم",
    "لقمان", "سجده", "احزاب", "سبأ", "فاطر (آفریننده)",
    "یس", "صافات", "ص", "زمر (گروه‌ها)", "غافر (آمرزنده)",
    "فصلت", "شوری", "زخرف (زیورها)", "دخان (دود)", "جاثیه (زانو زده)",
    "احقاف", "محمد", "فتح (پیروزی)", "حجرات (اتاق‌ها)", "ق",
    "ذاریات (بادها)", "طور (کوه)", "نجم (ستاره)", "قمر (ماه)", "رحمن",
    "واقعه", "حدید (آهن)", "مجادله", "حشر", "ممتحنه (آزموده)",
    "صف", "جمعه", "منافقون", "تغابن", "طلاق",
    "تحریم", "ملک (فرمانروایی)", "قلم", "حاقه (قیامت قطعی)", "معارج (نردبان‌ها)",
    "نوح", "جن", "مزمل (جامه به خود پیچیده)", "مدثر (لحاف بر خود کشیده)", "قیامت",
    "انسان", "مرسلات (فرستادگان)", "نبأ (خبر بزرگ)", "نازعات", "عبس (چهره در هم کشید)",
    "تکویر (درهم پیچیدن)", "انفطار (شکافته شدن)", "مطففین (کم‌فروشان)", "انشقاق (پاره شدن)", "بروج (برج‌ها)",
    "طارق (ستاره شب)", "اعلی (بلندمرتبه‌ترین)", "غاشیه (فراگیرنده)", "فجر (سپیده‌دم)", "بلد (شهر)",
    "شمس (خورشید)", "لیل (شب)", "ضحی (روشنایی روز)", "انشراح (گشایش سینه)", "تین (انجیر)",
    "علق (خون بسته)", "قدر (ارزش و اندازه)", "بینه (دلیل روشن)", "زلزله", "عادیات (اسبان دونده)",
    "قارعه (کوبنده)", "تکاثر (فزون‌طلبی)", "عصر (زمان)", "همزه (عیب‌جو)", "فیل",
    "قریش", "ماعون (کمک کوچک)", "کوثر (خیر فراوان)", "کافرون", "نصر (یاری)",
    "مسد (ریسمان بافته)", "اخلاص (توحید یکتا)", "فلق (سپیده صبح)", "ناس (مردم)"
  ]
};

// Generate ts code
const content = `// Auto-generated Surah translations for 20 languages
export interface SurahNameItem {
  number: number;
  arabicName: string;
  englishName: string;
  englishMeaning: string;
}

export const SURAH_BASE_NAMES: SurahNameItem[] = ${JSON.stringify(surahs, null, 2)};

export const LOCALIZED_SURAH_MEANINGS: Record<string, string[]> = ${JSON.stringify(MEANINGS, null, 2)};

export function getLocalizedSurahName(number: number, langKey: string): { title: string; subtitle: string } {
  const item = SURAH_BASE_NAMES[number - 1] || SURAH_BASE_NAMES[0];
  if (!item) return { title: 'سورة', subtitle: '' };

  if (langKey === 'ar' || langKey === 'ar_muyassar') {
    return {
      title: item.arabicName,
      subtitle: \`سورة رقم \${number}\`
    };
  }

  // Check language meanings
  const langMeanings = LOCALIZED_SURAH_MEANINGS[langKey];
  if (langMeanings && langMeanings[number - 1]) {
    return {
      title: \`\${item.englishName}\`,
      subtitle: langMeanings[number - 1]
    };
  }

  return {
    title: item.englishName,
    subtitle: item.englishMeaning
  };
}
`;

fs.writeFileSync('src/i18n/surahTranslations.ts', content);
console.log('Successfully generated src/i18n/surahTranslations.ts');
