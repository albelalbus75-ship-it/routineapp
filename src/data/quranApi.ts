import { ALL_114_SURAHS, loadFullSurah } from './quranData';

export interface AyahData {
  text: string;
  numberInSurah: number;
  surah: {
    id: number;
    number: number;
    name: string;
    englishName: string;
    numberOfAyahs: number;
  };
  audio: string;
}

export const SURAHS = ALL_114_SURAHS.map((s) => ({
  id: s.number,
  number: s.number,
  name: s.name,
  englishName: s.englishName,
  numberOfAyahs: s.numberOfAyahs,
}));

export async function fetchAyah(surahNumber: number, ayahNumber: number): Promise<AyahData> {
  const safeSurah = Math.max(1, Math.min(114, surahNumber));
  const sMeta = ALL_114_SURAHS.find((s) => s.number === safeSurah) || ALL_114_SURAHS[0];
  const safeAyah = Math.max(1, Math.min(sMeta.numberOfAyahs, ayahNumber));

  const sStr = String(safeSurah).padStart(3, '0');
  const aStr = String(safeAyah).padStart(3, '0');
  const everyayahAudio = `https://everyayah.com/data/Alafasy_128kbps/${sStr}${aStr}.mp3`;

  // 1. Instant local offline lookup
  try {
    const fullSurah = await loadFullSurah(safeSurah);
    if (fullSurah && fullSurah.ayahs.length > 0) {
      const foundAyah =
        fullSurah.ayahs.find((a) => a.numberInSurah === safeAyah) || fullSurah.ayahs[0];
      return {
        text: foundAyah.text,
        numberInSurah: foundAyah.numberInSurah,
        surah: {
          id: sMeta.number,
          number: sMeta.number,
          name: sMeta.name,
          englishName: sMeta.englishName,
          numberOfAyahs: sMeta.numberOfAyahs,
        },
        audio: everyayahAudio,
      };
    }
  } catch {
    // fallback to online fetch
  }

  // 2. Fallback network fetch if local dataset is ever unavailable
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/ayah/${safeSurah}:${safeAyah}/ar.alafasy`);
    const data = await res.json();
    if (data.status === 'OK' && data.data) {
      return {
        text: data.data.text,
        numberInSurah: data.data.numberInSurah,
        surah: {
          id: data.data.surah.number,
          number: data.data.surah.number,
          name: data.data.surah.name,
          englishName: data.data.surah.englishName,
          numberOfAyahs: data.data.surah.numberOfAyahs,
        },
        audio: data.data.audio || everyayahAudio,
      };
    }
  } catch {}

  return {
    text: '',
    numberInSurah: safeAyah,
    surah: {
      id: sMeta.number,
      number: sMeta.number,
      name: sMeta.name,
      englishName: sMeta.englishName,
      numberOfAyahs: sMeta.numberOfAyahs,
    },
    audio: everyayahAudio,
  };
}
