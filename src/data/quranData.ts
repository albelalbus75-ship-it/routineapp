import quranMetaRaw from './quranMeta.json';
import { Ayah, Surah, SurahMeta } from '../types/quran';

interface RawCompactAyah {
  n: number;
  i: number;
  t: string;
  j: number;
  p: number;
}

interface RawCompactSurah extends SurahMeta {
  ayahs: RawCompactAyah[];
}

export const ALL_114_SURAHS: SurahMeta[] = quranMetaRaw as SurahMeta[];

let cachedFullQuran: RawCompactSurah[] | null = null;

export async function loadFullSurah(surahNumber: number): Promise<Surah | null> {
  if (!cachedFullQuran) {
    const mod = await import('./quranFull.json');
    cachedFullQuran = (mod.default ?? mod) as RawCompactSurah[];
  }

  const found = cachedFullQuran.find((s) => s.number === surahNumber);
  if (!found) return null;

  const ayahs: Ayah[] = found.ayahs.map((a) => ({
    number: a.n,
    numberInSurah: a.i,
    text: a.t,
    juz: a.j,
    page: a.p,
  }));

  return {
    number: found.number,
    name: found.name,
    englishName: found.englishName,
    englishNameTranslation: found.englishNameTranslation,
    numberOfAyahs: found.numberOfAyahs,
    revelationType: found.revelationType,
    ayahs,
  };
}
