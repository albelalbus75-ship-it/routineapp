import { QuranReciter, ReciterCategory } from '../types/quran';

export const RECITER_CATEGORIES: { id: 'ALL' | ReciterCategory; label: string }[] = [
  { id: 'ALL', label: 'جميع القراء' },
  { id: 'haramain', label: 'أئمة الحرم المكي' },
  { id: 'madinah', label: 'أئمة المسجد النبوي' },
  { id: 'khushu', label: 'تلاوات خاشعة' },
  { id: 'egyptian', label: 'المدرسة المصرية' },
];

export const QURAN_RECITERS: QuranReciter[] = [
  {
    id: 'alafasy',
    name: 'مشاري راشد العفاسي',
    riwayah: 'حفص عن عاصم',
    category: 'khushu',
    baseUrl: 'https://server8.mp3quran.net/afs',
    ayahBaseUrl: 'https://everyayah.com/data/Alafasy_128kbps',
  },
  {
    id: 'sudais',
    name: 'عبد الرحمن السديس',
    riwayah: 'حفص عن عاصم',
    category: 'haramain',
    baseUrl: 'https://server11.mp3quran.net/sds',
    ayahBaseUrl: 'https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps',
  },
  {
    id: 'maher',
    name: 'ماهر المعيقلي',
    riwayah: 'حفص عن عاصم',
    category: 'haramain',
    baseUrl: 'https://server12.mp3quran.net/maher',
    ayahBaseUrl: 'https://everyayah.com/data/MaherAlMuaiqly128kbps',
  },
  {
    id: 'yasser',
    name: 'ياسر الدوسري',
    riwayah: 'حفص عن عاصم',
    category: 'haramain',
    baseUrl: 'https://server11.mp3quran.net/yasser',
    ayahBaseUrl: 'https://everyayah.com/data/Yasser_Ad-Dussary_128kbps',
  },
  {
    id: 'shuraym',
    name: 'سعود الشريم',
    riwayah: 'حفص عن عاصم',
    category: 'haramain',
    baseUrl: 'https://server7.mp3quran.net/shur',
    ayahBaseUrl: 'https://everyayah.com/data/Saood_ash-Shuraym_128kbps',
  },
  {
    id: 'hudhaify',
    name: 'علي بن عبد الرحمن الحذيفي',
    riwayah: 'حفص عن عاصم',
    category: 'madinah',
    baseUrl: 'https://server8.mp3quran.net/ahmad_huth',
    ayahBaseUrl: 'https://everyayah.com/data/Hudhaify_128kbps',
  },
  {
    id: 'ayyub',
    name: 'محمد أيوب',
    riwayah: 'حفص عن عاصم',
    category: 'madinah',
    baseUrl: 'https://server8.mp3quran.net/ayyub',
    ayahBaseUrl: 'https://everyayah.com/data/Muhammad_Ayyoub_128kbps',
  },
  {
    id: 'qatami',
    name: 'ناصر القطامي',
    riwayah: 'حفص عن عاصم',
    category: 'khushu',
    baseUrl: 'https://server6.mp3quran.net/qtm',
    ayahBaseUrl: 'https://everyayah.com/data/Nasser_Alqatami_128kbps',
  },
  {
    id: 'abkr',
    name: 'إدريس أبكر',
    riwayah: 'حفص عن عاصم',
    category: 'khushu',
    baseUrl: 'https://server6.mp3quran.net/abkr',
  },
  {
    id: 'jleel',
    name: 'خالد الجليل',
    riwayah: 'حفص عن عاصم',
    category: 'khushu',
    baseUrl: 'https://server10.mp3quran.net/jleel',
  },
  {
    id: 'fares',
    name: 'فارس عباد',
    riwayah: 'حفص عن عاصم',
    category: 'khushu',
    baseUrl: 'https://server8.mp3quran.net/frs_a',
    ayahBaseUrl: 'https://everyayah.com/data/Fares_Abbad_64kbps',
  },
  {
    id: 'ghamdi',
    name: 'سعد الغامدي',
    riwayah: 'حفص عن عاصم',
    category: 'khushu',
    baseUrl: 'https://server7.mp3quran.net/s_gmd',
    ayahBaseUrl: 'https://everyayah.com/data/Ghamadi_40kbps',
  },
  {
    id: 'ajmi',
    name: 'أحمد بن علي العجمي',
    riwayah: 'حفص عن عاصم',
    category: 'khushu',
    baseUrl: 'https://server10.mp3quran.net/ajm',
    ayahBaseUrl: 'https://everyayah.com/data/ahmed_ibn_ali_al_ajamy_128kbps',
  },
  {
    id: 'shatri',
    name: 'أبو بكر الشاطري',
    riwayah: 'حفص عن عاصم',
    category: 'khushu',
    baseUrl: 'https://server11.mp3quran.net/shatri',
    ayahBaseUrl: 'https://everyayah.com/data/Abu_Bakr_Ash-Shaatree_128kbps',
  },
  {
    id: 'husary',
    name: 'محمود خليل الحصري',
    riwayah: 'حفص عن عاصم · مرتل',
    category: 'egyptian',
    baseUrl: 'https://server13.mp3quran.net/husr',
    ayahBaseUrl: 'https://everyayah.com/data/Husary_128kbps',
  },
  {
    id: 'minshawi',
    name: 'محمد صديق المنشاوي',
    riwayah: 'حفص عن عاصم · مرتل',
    category: 'egyptian',
    baseUrl: 'https://server10.mp3quran.net/minsh',
    ayahBaseUrl: 'https://everyayah.com/data/Minshawy_Murattal_128kbps',
  },
  {
    id: 'abdulbasit',
    name: 'عبد الباسط عبد الصمد',
    riwayah: 'حفص عن عاصم · مرتل',
    category: 'egyptian',
    baseUrl: 'https://server7.mp3quran.net/basit',
    ayahBaseUrl: 'https://everyayah.com/data/Abdul_Basit_Murattal_192kbps',
  },
];

export function getSurahAudioUrl(reciter: QuranReciter, surahNumber: number): string {
  const padded = String(surahNumber).padStart(3, '0');
  return `${reciter.baseUrl}/${padded}.mp3`;
}

export function getAyahAudioUrl(
  reciter: QuranReciter,
  surahNumber: number,
  ayahNumberInSurah: number
): string | null {
  if (!reciter.ayahBaseUrl) return null;
  const s = String(surahNumber).padStart(3, '0');
  const a = String(ayahNumberInSurah).padStart(3, '0');
  return `${reciter.ayahBaseUrl}/${s}${a}.mp3`;
}

const RECITER_CATEGORY_EN: Record<'ALL' | ReciterCategory, string> = {
  ALL: 'All Reciters',
  haramain: 'Makkah Imams',
  madinah: 'Madinah Imams',
  khushu: 'Reflective Recitations',
  egyptian: 'Egyptian School',
};

export function getReciterCategoryLabel(
  category: 'ALL' | ReciterCategory,
  lang: 'ar' | 'en' = 'ar'
): string {
  if (lang === 'en') return RECITER_CATEGORY_EN[category] ?? category;
  return RECITER_CATEGORIES.find((c) => c.id === category)?.label ?? category;
}

const RECITER_EN_MAP: Record<string, { name: string; riwayah: string }> = {
  alafasy: { name: 'Mishary Rashid Alafasy', riwayah: 'Hafs an Asim' },
  sudais: { name: 'Abdul Rahman Al-Sudais', riwayah: 'Hafs an Asim' },
  maher: { name: 'Maher Al-Muaiqly', riwayah: 'Hafs an Asim' },
  yasser: { name: 'Yasser Al-Dosari', riwayah: 'Hafs an Asim' },
  shuraym: { name: 'Saud Al-Shuraim', riwayah: 'Hafs an Asim' },
  hudhaify: { name: 'Ali Al-Hudhaify', riwayah: 'Hafs an Asim' },
  ayyub: { name: 'Muhammad Ayyub', riwayah: 'Hafs an Asim' },
  qatami: { name: 'Nasser Al-Qatami', riwayah: 'Hafs an Asim' },
  abkr: { name: 'Idris Abkar', riwayah: 'Hafs an Asim' },
  jleel: { name: 'Khalid Al-Jleel', riwayah: 'Hafs an Asim' },
  fares: { name: 'Fares Abbad', riwayah: 'Hafs an Asim' },
  ghamdi: { name: 'Saad Al-Ghamdi', riwayah: 'Hafs an Asim' },
  ajmi: { name: 'Ahmed Al-Ajmi', riwayah: 'Hafs an Asim' },
  shatri: { name: 'Abu Bakr Al-Shatri', riwayah: 'Hafs an Asim' },
  husary: { name: 'Mahmoud Khalil Al-Husary', riwayah: 'Hafs an Asim · Murattal' },
  minshawi: { name: 'Muhammad Siddiq Al-Minshawi', riwayah: 'Hafs an Asim · Murattal' },
  abdulbasit: { name: 'Abdul Basit Abdul Samad', riwayah: 'Hafs an Asim · Murattal' },
};

export function getLocalizedReciter(
  reciter: QuranReciter,
  lang: 'ar' | 'en' = 'ar'
): QuranReciter {
  if (lang !== 'en') return reciter;
  const en = RECITER_EN_MAP[reciter.id];
  return en ? { ...reciter, ...en } : reciter;
}
