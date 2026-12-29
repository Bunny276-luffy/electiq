export type UiLocale =
  | 'en' | 'hi' | 'te' | 'ta' | 'bn' | 'ur' | 'ne' | 'si' | 'dv' | 'dz' | 'ps'
  | 'mr' | 'gu' | 'kn' | 'ml' | 'or' | 'pa' | 'as' | 'mai' | 'sat' | 'ks' | 'sd'
  | 'kok' | 'doi' | 'mni' | 'brx' | 'sa' | 'bho' | 'bal'
  | 'ar' | 'fa' | 'he' | 'tr' | 'hy' | 'az' | 'ka' | 'el' | 'ckb' | 'ku' | 'fr' | 'ab'
  | 'zh' | 'ja' | 'ko' | 'mn' | 'yue' | 'bo' | 'ug'
  | 'id' | 'ms' | 'vi' | 'th' | 'my' | 'km' | 'lo' | 'tl' | 'pt' | 'tet' | 'ceb' | 'ilo' | 'jv' | 'su' | 'shn'
  | 'ru' | 'kk' | 'uz' | 'ky' | 'tg' | 'tk' | 'kaa'

export interface LocaleMeta {
  code: UiLocale
  nativeName: string
  englishName: string
  dir: 'ltr' | 'rtl'
  isNonLatin: boolean
}

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  // Global Base
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr', isNonLatin: false },

  // South Asia & India Eighth Schedule + Bhojpuri + Balochi
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', dir: 'ltr', isNonLatin: true },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', dir: 'ltr', isNonLatin: true },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', dir: 'ltr', isNonLatin: true },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', dir: 'ltr', isNonLatin: true },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', dir: 'ltr', isNonLatin: true },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', dir: 'rtl', isNonLatin: true },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', dir: 'ltr', isNonLatin: true },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', dir: 'ltr', isNonLatin: true },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam', dir: 'ltr', isNonLatin: true },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia', dir: 'ltr', isNonLatin: true },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', dir: 'ltr', isNonLatin: true },
  { code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese', dir: 'ltr', isNonLatin: true },
  { code: 'mai', nativeName: 'मैथिली', englishName: 'Maithili', dir: 'ltr', isNonLatin: true },
  { code: 'sat', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', englishName: 'Santali', dir: 'ltr', isNonLatin: true },
  { code: 'ks', nativeName: 'کٲشُر', englishName: 'Kashmiri', dir: 'rtl', isNonLatin: true },
  { code: 'ne', nativeName: 'नेपाली', englishName: 'Nepali', dir: 'ltr', isNonLatin: true },
  { code: 'sd', nativeName: 'سنڌي', englishName: 'Sindhi', dir: 'rtl', isNonLatin: true },
  { code: 'kok', nativeName: 'कोंकणी', englishName: 'Konkani', dir: 'ltr', isNonLatin: true },
  { code: 'doi', nativeName: 'डोगरी', englishName: 'Dogri', dir: 'ltr', isNonLatin: true },
  { code: 'mni', nativeName: 'ꯃꯩꯇꯩꯂꯣꯟ', englishName: 'Manipuri', dir: 'ltr', isNonLatin: true },
  { code: 'brx', nativeName: 'बड़ो', englishName: 'Bodo', dir: 'ltr', isNonLatin: true },
  { code: 'sa', nativeName: 'संस्कृतम्', englishName: 'Sanskrit', dir: 'ltr', isNonLatin: true },
  { code: 'bho', nativeName: 'भोजपुरी', englishName: 'Bhojpuri', dir: 'ltr', isNonLatin: true },
  { code: 'bal', nativeName: 'بلوچی', englishName: 'Balochi', dir: 'rtl', isNonLatin: true },
  { code: 'si', nativeName: 'සිංහල', englishName: 'Sinhala', dir: 'ltr', isNonLatin: true },
  { code: 'dv', nativeName: 'ދިވެހި', englishName: 'Dhivehi', dir: 'rtl', isNonLatin: true },
  { code: 'dz', nativeName: 'རྫོང་ཁ', englishName: 'Dzongkha', dir: 'ltr', isNonLatin: true },
  { code: 'ps', nativeName: 'پښتو', englishName: 'Pashto', dir: 'rtl', isNonLatin: true },

  // West Asia & Caucasus
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl', isNonLatin: true },
  { code: 'fa', nativeName: 'فارسی', englishName: 'Persian / Dari', dir: 'rtl', isNonLatin: true },
  { code: 'he', nativeName: 'עברית', englishName: 'Hebrew', dir: 'rtl', isNonLatin: true },
  { code: 'ckb', nativeName: 'کوردیی ناوەندی', englishName: 'Kurdish (Sorani)', dir: 'rtl', isNonLatin: true },
  { code: 'ku', nativeName: 'Kurdî (Kurmancî)', englishName: 'Kurdish (Kurmanji)', dir: 'ltr', isNonLatin: false },
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', dir: 'ltr', isNonLatin: false },
  { code: 'hy', nativeName: 'Հայերեն', englishName: 'Armenian', dir: 'ltr', isNonLatin: true },
  { code: 'az', nativeName: 'Azərbaycanca', englishName: 'Azerbaijani', dir: 'ltr', isNonLatin: false },
  { code: 'ka', nativeName: 'ქართული', englishName: 'Georgian', dir: 'ltr', isNonLatin: true },
  { code: 'ab', nativeName: 'Аҧсшәа', englishName: 'Abkhaz', dir: 'ltr', isNonLatin: true },
  { code: 'el', nativeName: 'Ελληνικά', englishName: 'Greek', dir: 'ltr', isNonLatin: true },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr', isNonLatin: false },

  // East Asia
  { code: 'zh', nativeName: '中文', englishName: 'Chinese', dir: 'ltr', isNonLatin: true },
  { code: 'yue', nativeName: '粵語', englishName: 'Cantonese', dir: 'ltr', isNonLatin: true },
  { code: 'bo', nativeName: 'བོད་ཡིག', englishName: 'Tibetan', dir: 'ltr', isNonLatin: true },
  { code: 'ug', nativeName: 'ئۇيغۇرچە', englishName: 'Uyghur', dir: 'rtl', isNonLatin: true },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', dir: 'ltr', isNonLatin: true },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', dir: 'ltr', isNonLatin: true },
  { code: 'mn', nativeName: 'Монгол', englishName: 'Mongolian', dir: 'ltr', isNonLatin: true },

  // Southeast Asia
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', dir: 'ltr', isNonLatin: false },
  { code: 'jv', nativeName: 'Basa Jawa', englishName: 'Javanese', dir: 'ltr', isNonLatin: false },
  { code: 'su', nativeName: 'Basa Sunda', englishName: 'Sundanese', dir: 'ltr', isNonLatin: false },
  { code: 'ms', nativeName: 'Bahasa Melayu', englishName: 'Malay', dir: 'ltr', isNonLatin: false },
  { code: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese', dir: 'ltr', isNonLatin: false },
  { code: 'th', nativeName: 'ไทย', englishName: 'Thai', dir: 'ltr', isNonLatin: true },
  { code: 'my', nativeName: 'မြန်မာ', englishName: 'Burmese', dir: 'ltr', isNonLatin: true },
  { code: 'shn', nativeName: 'လိၵ်ႈတႆး', englishName: 'Shan', dir: 'ltr', isNonLatin: true },
  { code: 'km', nativeName: 'ខ្មែរ', englishName: 'Khmer', dir: 'ltr', isNonLatin: true },
  { code: 'lo', nativeName: 'ລາວ', englishName: 'Lao', dir: 'ltr', isNonLatin: true },
  { code: 'tl', nativeName: 'Filipino', englishName: 'Filipino', dir: 'ltr', isNonLatin: false },
  { code: 'ceb', nativeName: 'Cebuano', englishName: 'Cebuano', dir: 'ltr', isNonLatin: false },
  { code: 'ilo', nativeName: 'Ilokano', englishName: 'Ilocano', dir: 'ltr', isNonLatin: false },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', dir: 'ltr', isNonLatin: false },
  { code: 'tet', nativeName: 'Tetun', englishName: 'Tetum', dir: 'ltr', isNonLatin: false },

  // Central Asia
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', dir: 'ltr', isNonLatin: true },
  { code: 'kk', nativeName: 'Қазақша', englishName: 'Kazakh', dir: 'ltr', isNonLatin: true },
  { code: 'uz', nativeName: 'Oʻzbekcha', englishName: 'Uzbek', dir: 'ltr', isNonLatin: false },
  { code: 'kaa', nativeName: 'Qaraqalpaqsha', englishName: 'Karakalpak', dir: 'ltr', isNonLatin: false },
  { code: 'ky', nativeName: 'Кыргызча', englishName: 'Kyrgyz', dir: 'ltr', isNonLatin: true },
  { code: 'tg', nativeName: 'Тоҷикӣ', englishName: 'Tajik', dir: 'ltr', isNonLatin: true },
  { code: 'tk', nativeName: 'Türkmençe', englishName: 'Turkmen', dir: 'ltr', isNonLatin: false },
]

export const LOCALE_BY_CODE = new Map<UiLocale, LocaleMeta>(
  SUPPORTED_LOCALES.map((l) => [l.code, l])
)

export const RTL_LOCALES = new Set<UiLocale>(
  SUPPORTED_LOCALES.filter((l) => l.dir === 'rtl').map((l) => l.code)
)

export const NON_LATIN_LOCALES = new Set<UiLocale>(
  SUPPORTED_LOCALES.filter((l) => l.isNonLatin).map((l) => l.code)
)
