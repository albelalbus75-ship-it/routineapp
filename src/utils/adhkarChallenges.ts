import { toDateKey } from '../data/defaults';
import type { AppLanguage } from '../i18n/translations';

const HISN_COUNTS_KEY = 'routineher_hisn_counts_v1';
const HISN_TOTALS_KEY = 'routineher_hisn_totals_v1';
const ADHKAR_COUNTS_KEY = 'routineher_adhkar_counts_v1';
const QUICK_TASBEEH_KEY = 'routineher_quick_tasbeeh_v1';
const HISN_FAVORITES_KEY = 'routineher_hisn_favorites_v1';
const CHALLENGES_STATE_KEY = 'routineher_adhkar_challenges_v1';

export interface ChallengeSettingsState {
  dailyTarget: number;
  sevenDayStartedAt: string; // YYYY-MM-DD
  unlockedBadges: Record<string, string>; // badgeId -> YYYY-MM-DD unlocked
}

export interface AdhkarChallengeItem {
  id: string;
  title: string;
  description: string;
  badgeTitle: string;
  badgeEmoji: string;
  accentHex: string;
  current: number;
  target: number;
  unitLabel: string;
  unlocked: boolean;
  unlockedDate?: string;
}

export interface SevenDaySlot {
  dayIndex: number;
  dateKey: string;
  dayName: string;
  count: number;
  completed: boolean;
  isToday: boolean;
}

export interface AdhkarStatsSummary {
  todayTotal: number;
  allTimeTotal: number;
  currentStreak: number;
  longestStreak: number;
  activeDaysCount: number;
  favoritesCount: number;
  maxSingleDay: number;
  dailyTarget: number;
  sevenDaySlots: SevenDaySlot[];
  sevenDayCompletedCount: number;
  challenges: AdhkarChallengeItem[];
  unlockedCount: number;
}

const ARABIC_SHORT_DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const ENGLISH_SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function addDaysToKey(key: string, delta: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}

export function loadChallengeSettings(): ChallengeSettingsState {
  const todayKey = toDateKey(new Date());
  try {
    const raw = window.localStorage.getItem(CHALLENGES_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ChallengeSettingsState>;
      return {
        dailyTarget:
          typeof parsed.dailyTarget === 'number' && parsed.dailyTarget > 0
            ? parsed.dailyTarget
            : 33,
        sevenDayStartedAt: parsed.sevenDayStartedAt || addDaysToKey(todayKey, -6),
        unlockedBadges: parsed.unlockedBadges ?? {},
      };
    }
  } catch {}
  return {
    dailyTarget: 33,
    sevenDayStartedAt: addDaysToKey(todayKey, -6),
    unlockedBadges: {},
  };
}

export function saveChallengeSettings(settings: ChallengeSettingsState): void {
  try {
    window.localStorage.setItem(CHALLENGES_STATE_KEY, JSON.stringify(settings));
  } catch {}
}

function collectDailyAdhkarTotals(): {
  dailyTotals: Record<string, number>;
  allTimeTotal: number;
  favoritesCount: number;
} {
  const dailyTotals: Record<string, number> = {};
  let sumFromDaily = 0;

  // 1. Hisn Al-Muslim + TodayAdhkarWidget + quick_general
  try {
    const rawHisn = window.localStorage.getItem(HISN_COUNTS_KEY);
    if (rawHisn) {
      const parsed = JSON.parse(rawHisn) as Record<string, number>;
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v !== 'number' || v <= 0) continue;
        const datePart = k.slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
          dailyTotals[datePart] = (dailyTotals[datePart] || 0) + v;
          sumFromDaily += v;
        }
      }
    }
  } catch {}

  // 2. Quick Floating Tasbeeh (ensure at least the quick tasbeeh count is represented if quick_general wasn't tracked)
  try {
    const rawQuick = window.localStorage.getItem(QUICK_TASBEEH_KEY);
    if (rawQuick) {
      const parsed = JSON.parse(rawQuick) as Record<string, number>;
      for (const [dateKey, v] of Object.entries(parsed)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && typeof v === 'number' && v > 0) {
          if ((dailyTotals[dateKey] || 0) < v) {
            sumFromDaily += v - (dailyTotals[dateKey] || 0);
            dailyTotals[dateKey] = v;
          }
        }
      }
    }
  } catch {}

  // 3. AdhkarView daily counts
  try {
    const rawAdhkar = window.localStorage.getItem(ADHKAR_COUNTS_KEY);
    if (rawAdhkar) {
      const parsed = JSON.parse(rawAdhkar) as Record<string, number>;
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v !== 'number' || v <= 0) continue;
        const datePart = k.slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
          dailyTotals[datePart] = (dailyTotals[datePart] || 0) + v;
          sumFromDaily += v;
        }
      }
    }
  } catch {}

  // 4. Lifetime totals if stored higher
  let lifetimeSum = 0;
  try {
    const rawTotals = window.localStorage.getItem(HISN_TOTALS_KEY);
    if (rawTotals) {
      const parsed = JSON.parse(rawTotals) as Record<string, number>;
      for (const v of Object.values(parsed)) {
        if (typeof v === 'number' && v > 0) lifetimeSum += v;
      }
    }
  } catch {}

  let favoritesCount = 0;
  try {
    const rawFav = window.localStorage.getItem(HISN_FAVORITES_KEY);
    if (rawFav) {
      const parsed = JSON.parse(rawFav);
      if (Array.isArray(parsed)) favoritesCount = parsed.length;
    }
  } catch {}

  return {
    dailyTotals,
    allTimeTotal: Math.max(sumFromDaily, lifetimeSum),
    favoritesCount,
  };
}

export function computeAdhkarStats(
  settingsInput?: ChallengeSettingsState,
  lang: AppLanguage = 'ar'
): AdhkarStatsSummary {
  const isEn = lang === 'en';
  const todayKey = toDateKey(new Date());
  const settings = settingsInput ?? loadChallengeSettings();
  const { dailyTotals, allTimeTotal, favoritesCount } = collectDailyAdhkarTotals();

  const dailyTarget = settings.dailyTarget;
  const todayTotal = dailyTotals[todayKey] || 0;

  const qualifyingDates = Object.entries(dailyTotals)
    .filter(([, count]) => count >= dailyTarget)
    .map(([d]) => d)
    .sort();

  const activeDaysCount = Object.values(dailyTotals).filter((c) => c > 0).length;
  const maxSingleDay = Object.values(dailyTotals).reduce((max, c) => (c > max ? c : max), 0);

  // Current consecutive streak up to today (or yesterday if today hasn't met target yet)
  let currentStreak = 0;
  const qualifyingSet = new Set(qualifyingDates);
  let cursor = qualifyingSet.has(todayKey) ? todayKey : addDaysToKey(todayKey, -1);
  while (qualifyingSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysToKey(cursor, -1);
  }

  // Longest consecutive streak across all recorded dates
  let longestStreak = 0;
  let run = 0;
  let prevDate: string | null = null;
  for (const d of qualifyingDates) {
    if (prevDate && addDaysToKey(prevDate, 1) === d) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevDate = d;
  }

  const shortDays = isEn ? ENGLISH_SHORT_DAYS : ARABIC_SHORT_DAYS;

  // 7-day rolling window ending today (or starting from sevenDayStartedAt if within 7 days)
  const sevenDaySlots: SevenDaySlot[] = [];
  for (let i = -6; i <= 0; i++) {
    const dateKey = addDaysToKey(todayKey, i);
    const d = parseDateKey(dateKey);
    const count = dailyTotals[dateKey] || 0;
    sevenDaySlots.push({
      dayIndex: i + 7,
      dateKey,
      dayName: shortDays[d.getDay()],
      count,
      completed: count >= dailyTarget,
      isToday: dateKey === todayKey,
    });
  }
  const sevenDayCompletedCount = sevenDaySlots.filter((s) => s.completed).length;

  const unlockedMap = { ...settings.unlockedBadges };
  let changed = false;

  const rawChallenges: Omit<AdhkarChallengeItem, 'unlocked' | 'unlockedDate'>[] = [
    {
      id: 'streak_7',
      title: isEn ? '7-Day Consecutive Challenge' : 'تحدي الـ 7 أيام المتواصلة',
      description: isEn
        ? `Complete ${dailyTarget} tasbeeh daily for 7 consecutive days or within the week`
        : `أتمم ${dailyTarget} تسبيحة يومياً لمدة 7 أيام متتالية أو خلال الأسبوع`,
      badgeTitle: isEn ? 'Weekly Dhikr Keeper' : 'وسام حافظ الذكر الأسبوعي',
      badgeEmoji: '🏅',
      accentHex: '#0D9488',
      current: Math.min(7, Math.max(currentStreak, sevenDayCompletedCount)),
      target: 7,
      unitLabel: isEn ? 'days' : 'أيام',
    },
    {
      id: 'daily_100',
      title: isEn ? 'Daily Century Challenge' : 'تحدي المئوية اليومية',
      description: isEn
        ? 'Reach 100 tasbeeh or adhkar in a single day'
        : 'حقّق 100 تسبيحة أو ذكر في يوم واحد',
      badgeTitle: isEn ? 'Daily Momentum Badge' : 'وسام همة اليوم',
      badgeEmoji: '⚡',
      accentHex: '#F59E0B',
      current: Math.min(100, maxSingleDay),
      target: 100,
      unitLabel: isEn ? 'dhikr' : 'تسبيحة',
    },
    {
      id: 'streak_14',
      title: isEn ? 'Consistency Challenge (14 Days)' : 'تحدي المداومة (14 يوماً)',
      description: isEn
        ? `Maintain ${dailyTarget} tasbeeh daily for 14 days`
        : `حافظ على ${dailyTarget} تسبيحة يومياً لمدة 14 يوماً`,
      badgeTitle: isEn ? 'Light of Consistency' : 'وسام نور المداومة',
      badgeEmoji: '✨',
      accentHex: '#8B5CF6',
      current: Math.min(14, Math.max(longestStreak, activeDaysCount)),
      target: 14,
      unitLabel: isEn ? 'days' : 'يوم',
    },
    {
      id: 'total_1000',
      title: isEn ? '1,000 Tasbeeh Challenge' : 'تحدي الألف تسبيحة',
      description: isEn
        ? 'Accumulate 1,000 tasbeeh & adhkar in your lifetime total'
        : 'اجمع 1,000 تسبيحة وذكر في رصيدك التراكمي',
      badgeTitle: isEn ? 'Thousand Milestone Badge' : 'وسام سبّاق الألف',
      badgeEmoji: '📿',
      accentHex: '#EC4899',
      current: Math.min(1000, allTimeTotal),
      target: 1000,
      unitLabel: isEn ? 'dhikr' : 'تسبيحة',
    },
    {
      id: 'streak_30',
      title: isEn ? 'Month of Dhikr (30 Days)' : 'تحدي شهر الذكر (30 يوماً)',
      description: isEn
        ? 'Keep up your daily dhikr goal for 30 days'
        : 'المداومة على ورد الذكر اليومي لمدة 30 يوماً',
      badgeTitle: isEn ? 'Devoted Dhakir Badge' : 'وسام الذاكر المواظب',
      badgeEmoji: '👑',
      accentHex: '#10B981',
      current: Math.min(30, Math.max(longestStreak, activeDaysCount)),
      target: 30,
      unitLabel: isEn ? 'days' : 'يوم',
    },
    {
      id: 'favorites_5',
      title: isEn ? 'Fortress Guardian Challenge' : 'تحدي حارس الحصن',
      description: isEn
        ? 'Save 5 adhkar to your favorites list for quick access'
        : 'احفظ 5 أذكار في قائمتك المفضلة للوصول السريع',
      badgeTitle: isEn ? 'Fortress Guardian Badge' : 'وسام حارس الحصن',
      badgeEmoji: '🛡️',
      accentHex: '#3B82F6',
      current: Math.min(5, favoritesCount),
      target: 5,
      unitLabel: isEn ? 'adhkar' : 'أذكار',
    },
  ];

  const challenges: AdhkarChallengeItem[] = rawChallenges.map((c) => {
    const reached = c.current >= c.target || Boolean(unlockedMap[c.id]);
    if (c.current >= c.target && !unlockedMap[c.id]) {
      unlockedMap[c.id] = todayKey;
      changed = true;
    }
    return {
      ...c,
      unlocked: reached,
      unlockedDate: unlockedMap[c.id],
    };
  });

  if (changed) {
    saveChallengeSettings({
      ...settings,
      unlockedBadges: unlockedMap,
    });
  }

  return {
    todayTotal,
    allTimeTotal,
    currentStreak,
    longestStreak,
    activeDaysCount,
    favoritesCount,
    maxSingleDay,
    dailyTarget,
    sevenDaySlots,
    sevenDayCompletedCount,
    challenges,
    unlockedCount: challenges.filter((c) => c.unlocked).length,
  };
}
