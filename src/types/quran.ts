export interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
  juz: number;
  page: number;
}

export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface Surah extends SurahMeta {
  ayahs: Ayah[];
}

export interface QuranLastRead {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  timestamp: number;
}

export type ReciterCategory = 'haramain' | 'khushu' | 'egyptian' | 'madinah';

export interface QuranReciter {
  id: string;
  name: string;
  riwayah: string;
  category: ReciterCategory;
  baseUrl: string;
  ayahBaseUrl?: string;
}

export interface FavoriteRecitation {
  id: string;
  surahNumber: number;
  surahName: string;
  reciterId: string;
  reciterName: string;
  ayahNumber: number;
  savedAt: number;
}

export interface OfflineSurahMeta {
  key: string;
  reciterId: string;
  reciterName: string;
  surahNumber: number;
  surahName: string;
  totalBytes: number;
  downloadedAt: number;
}

export interface BatchDownloadProgress {
  active: boolean;
  reciterId: string;
  label: string;
  completed: number;
  total: number;
  currentSurahNumber: number | null;
  currentSurahName: string;
}
