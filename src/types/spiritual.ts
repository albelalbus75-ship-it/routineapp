export type SpiritualSectionType =
  | 'quran'
  | 'adhkar'
  | 'hisn'
  | 'prayer'
  | 'hadith'
  | 'asma'
  | 'knowledge'
  | 'events'
  | 'calendar'
  | 'goals';

export interface Hadith {
  id: string;
  text: string;
  narrator: string;
  source: string;
  category: 'FAITH' | 'MANNERS' | 'WORSHIP' | 'SOCIAL' | 'HEART';
  explanation?: string;
}

export interface AllahName {
  number: number;
  arabic: string;
  transliteration: string;
  meaning: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: 'FIQH' | 'SEERAH' | 'AQEEDAH' | 'TAZKIYAH';
  emoji: string;
}

export interface IslamicEvent {
  title: string;
  hijriDate: string;
  description: string;
  definition?: string;
  details?: string;
  recommendedDeeds?: string[];
  emoji: string;
  type: 'HOLIDAY' | 'BLESSED' | 'WORSHIP' | 'HISTORIC';
}

export interface SpiritualGoal {
  id: string;
  title: string;
  type: 'PRAYER' | 'QURAN_READING' | 'DHIKR' | 'FASTING';
  targetValue: number;
  currentValue: number;
  unit: string;
  isCompleted: boolean;
}
