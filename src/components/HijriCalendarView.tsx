import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { GenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';

interface HijriCalendarViewProps {
  genderTheme: GenderTheme;
}

type CalendarSystem = 'hijri' | 'gregorian';

interface CalendarParts {
  year: number;
  month: number; // 1..12
  day: number;
}

interface CalendarCell {
  dateKey: string;
  gregorianDate: Date;
  gregorianYear: number;
  gregorianMonth: number; // 1..12
  gregorianDay: number;
  hijriYear: number;
  hijriMonth: number; // 1..12
  hijriDay: number;
  weekday: number; // 0 = Sunday .. 6 = Saturday
}

interface MonthEvent {
  month: number; // Hijri month 1..12
  day: number;
  title: string;
  enTitle: string;
  shortLabel: string;
  enShortLabel: string;
  description: string;
  enDescription: string;
  emoji: string;
}

const CALENDAR_SYSTEM_KEY = 'routineher_calendar_system';
const CALENDAR_DUAL_KEY = 'routineher_calendar_dual';

const HIJRI_MONTHS = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  'Rabi al-Awwal',
  'Rabi al-Thani',
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  'Shaban',
  'Ramadan',
  'Shawwal',
  'Dhul-Qadah',
  'Dhul-Hijjah',
];

const GREGORIAN_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

const GREGORIAN_MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS_AR = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_EN_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const HIJRI_EVENTS: MonthEvent[] = [
  {
    month: 1,
    day: 1,
    title: 'رأس السنة الهجرية',
    enTitle: 'Islamic New Year',
    shortLabel: 'رأس السنة',
    enShortLabel: 'New Year',
    description: 'بداية العام الهجري الجديد، وذكرى هجرة النبي ﷺ من مكة إلى المدينة.',
    enDescription: 'Start of the new Hijri year, commemorating the Prophet’s ﷺ migration from Makkah to Madinah.',
    emoji: '🌙',
  },
  {
    month: 1,
    day: 9,
    title: 'يوم تاسوعاء',
    enTitle: 'Day of Tasua',
    shortLabel: 'تاسوعاء',
    enShortLabel: 'Tasua',
    description: 'يُستحب صيامه مع يوم عاشوراء اتباعاً لسنة النبي ﷺ.',
    enDescription: 'Recommended to fast alongside Ashura following the Sunnah of the Prophet ﷺ.',
    emoji: '🤍',
  },
  {
    month: 1,
    day: 10,
    title: 'يوم عاشوراء',
    enTitle: 'Day of Ashura',
    shortLabel: 'عاشوراء',
    enShortLabel: 'Ashura',
    description: 'يوم نجّى الله فيه موسى عليه السلام، وصيامه يكفّر ذنوب السنة الماضية.',
    enDescription: 'The day Allah saved Musa (AS); fasting it expiates the sins of the previous year.',
    emoji: '✨',
  },
  {
    month: 3,
    day: 12,
    title: 'ذكرى المولد النبوي الشريف',
    enTitle: 'Mawlid Al-Nabi',
    shortLabel: 'المولد',
    enShortLabel: 'Mawlid',
    description: 'ذكرى ميلاد سيد الخلق محمد ﷺ رحمةً للعالمين.',
    enDescription: 'Commemoration of the birth of Prophet Muhammad ﷺ, a mercy to the worlds.',
    emoji: '🕌',
  },
  {
    month: 7,
    day: 27,
    title: 'ذكرى الإسراء والمعراج',
    enTitle: 'Al-Isra wal-Miraj',
    shortLabel: 'الإسراء',
    enShortLabel: 'Isra',
    description: 'معجزة الإسراء والمعراج وفيها فُرضت الصلوات الخمس.',
    enDescription: 'The Night Journey and Ascension, during which the five daily prayers were prescribed.',
    emoji: '🌌',
  },
  {
    month: 8,
    day: 15,
    title: 'ليلة النصف من شعبان',
    enTitle: 'Mid-Shaban Night',
    shortLabel: 'النصف',
    enShortLabel: 'Mid-Shaban',
    description: 'ليلة مباركة يُستحب فيها الذكر والدعاء والاستغفار.',
    enDescription: 'A blessed night encouraged for remembrance, supplication, and seeking forgiveness.',
    emoji: '🌟',
  },
  {
    month: 9,
    day: 1,
    title: 'بداية شهر رمضان المبارك',
    enTitle: 'Start of Ramadan',
    shortLabel: 'رمضان',
    enShortLabel: 'Ramadan',
    description: 'شهر الصيام والقرآن والرحمة والمغفرة والعتق من النار.',
    enDescription: 'The blessed month of fasting, Quran, mercy, forgiveness, and salvation.',
    emoji: '🌙',
  },
  {
    month: 9,
    day: 17,
    title: 'ذكرى غزوة بدر الكبرى',
    enTitle: 'Battle of Badr Anniversary',
    shortLabel: 'بدر',
    enShortLabel: 'Badr',
    description: 'يوم الفرقان الذي أعزّ الله فيه الإسلام والمسلمين.',
    enDescription: 'The Day of Criterion when Allah granted honor and victory to the believers.',
    emoji: '⚔️',
  },
  {
    month: 9,
    day: 27,
    title: 'ليلة القدر المباركة (متحراة)',
    enTitle: 'Laylat al-Qadr (Sought Night)',
    shortLabel: 'القدر',
    enShortLabel: 'Al-Qadr',
    description: 'خير من ألف شهر، تُتحرّى في الوتر من العشر الأواخر من رمضان.',
    enDescription: 'Better than a thousand months; sought in the odd nights of the last ten nights of Ramadan.',
    emoji: '✨',
  },
  {
    month: 10,
    day: 1,
    title: 'عيد الفطر المبارك',
    enTitle: 'Eid Al-Fitr',
    shortLabel: 'عيد الفطر',
    enShortLabel: 'Eid Fitr',
    description: 'يوم الجائزة والفرح بعد إتمام صيام شهر رمضان المبارك.',
    enDescription: 'Day of reward and celebration upon completing the fasting of Ramadan.',
    emoji: '🎉',
  },
  {
    month: 10,
    day: 2,
    title: 'بداية صيام الست من شوال',
    enTitle: 'Start of Six Days of Shawwal',
    shortLabel: 'الست',
    enShortLabel: 'Shawwal 6',
    description: 'من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر.',
    enDescription: 'Whoever fasts Ramadan and follows it with six days of Shawwal is rewarded as if fasting a lifetime.',
    emoji: '🌿',
  },
  {
    month: 12,
    day: 1,
    title: 'بداية عشر ذي الحجة',
    enTitle: 'First 10 Days of Dhul-Hijjah',
    shortLabel: 'ذو الحجة',
    enShortLabel: 'Dhul-Hijjah',
    description: 'أفضل أيام الدنيا التي يُضاعف فيها أجر العمل الصالح والذكر والتكبير.',
    enDescription: 'The most blessed days of the year for righteous deeds, dhikr, and takbir.',
    emoji: '🕋',
  },
  {
    month: 12,
    day: 8,
    title: 'يوم التروية',
    enTitle: 'Day of Tarwiyah',
    shortLabel: 'التروية',
    enShortLabel: 'Tarwiyah',
    description: 'بداية مناسك الحج وتوجه الحجاج إلى منى.',
    enDescription: 'Beginning of Hajj rituals as pilgrims proceed to Mina.',
    emoji: '🕌',
  },
  {
    month: 12,
    day: 9,
    title: 'يوم عرفة',
    enTitle: 'Day of Arafah',
    shortLabel: 'عرفة',
    enShortLabel: 'Arafah',
    description: 'خير يوم طلعت عليه الشمس، وصيامه لغير الحاج يكفّر سنتين.',
    enDescription: 'The best day upon which the sun rises; fasting it for non-pilgrims expiates two years.',
    emoji: '🤲',
  },
  {
    month: 12,
    day: 10,
    title: 'عيد الأضحى المبارك',
    enTitle: 'Eid Al-Adha',
    shortLabel: 'عيد الأضحى',
    enShortLabel: 'Eid Adha',
    description: 'يوم النحر الأكبر وفرحة المسلمين في مشارق الأرض ومغاربها.',
    enDescription: 'The Festival of Sacrifice and joy for Muslims around the world.',
    emoji: '🎊',
  },
];

const hijriFormatterUtc = (() => {
  try {
    return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return null;
  }
})();

function toDateKey(utcDate: Date): string {
  const y = utcDate.getUTCFullYear();
  const m = String(utcDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utcDate.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getHijriPartsUtc(utcDate: Date): CalendarParts {
  if (hijriFormatterUtc) {
    try {
      const parts = hijriFormatterUtc.formatToParts(utcDate);
      const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
      const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
      const year = Number(parts.find((p) => p.type === 'year')?.value ?? 1446);
      if (!Number.isNaN(day) && !Number.isNaN(month) && !Number.isNaN(year)) {
        return { year, month, day };
      }
    } catch {
      // fallback below
    }
  }
  return { year: 1447, month: 6, day: 15 };
}

function buildCellFromUtcDate(utcDate: Date): CalendarCell {
  const hijri = getHijriPartsUtc(utcDate);
  return {
    dateKey: toDateKey(utcDate),
    gregorianDate: utcDate,
    gregorianYear: utcDate.getUTCFullYear(),
    gregorianMonth: utcDate.getUTCMonth() + 1,
    gregorianDay: utcDate.getUTCDate(),
    hijriYear: hijri.year,
    hijriMonth: hijri.month,
    hijriDay: hijri.day,
    weekday: utcDate.getUTCDay(),
  };
}

function buildHijriMonthCells(targetYear: number, targetMonth: number): CalendarCell[] {
  const approxGregYear = Math.floor((targetYear - 1) * 0.970224 + 622);
  let cursor = new Date(Date.UTC(approxGregYear, 0, 1));

  for (let i = 0; i < 420; i++) {
    const p = getHijriPartsUtc(cursor);
    const diff = (targetYear - p.year) * 12 + (targetMonth - p.month);
    if (diff === 0) break;
    const stepDays = Math.abs(diff) > 2 ? Math.sign(diff) * 28 : Math.sign(diff) * 10;
    cursor = new Date(cursor.getTime() + stepDays * 86400000);
  }

  for (let i = 0; i < 35; i++) {
    const p = getHijriPartsUtc(cursor);
    if (p.year === targetYear && p.month === targetMonth && p.day === 1) break;
    const prev = new Date(cursor.getTime() - 86400000);
    const prevP = getHijriPartsUtc(prev);
    if (prevP.year === targetYear && prevP.month === targetMonth) {
      cursor = prev;
    } else if (p.year === targetYear && p.month === targetMonth) {
      break;
    } else {
      cursor = new Date(cursor.getTime() + 86400000);
    }
  }

  const days: CalendarCell[] = [];
  for (let i = 0; i < 31; i++) {
    const d = new Date(cursor.getTime() + i * 86400000);
    const p = getHijriPartsUtc(d);
    if (p.year !== targetYear || p.month !== targetMonth) {
      if (days.length > 0) break;
      continue;
    }
    days.push(buildCellFromUtcDate(d));
  }

  if (days.length === 0) {
    const now = new Date();
    const base = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    for (let i = 1; i <= 30; i++) {
      const d = new Date(base.getTime() + (i - 15) * 86400000);
      days.push(buildCellFromUtcDate(d));
    }
  }

  return days;
}

function buildGregorianMonthCells(targetYear: number, targetMonth: number): CalendarCell[] {
  const daysInMonth = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
  const days: CalendarCell[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(Date.UTC(targetYear, targetMonth - 1, day));
    days.push(buildCellFromUtcDate(d));
  }
  return days;
}

function formatMonthSpan(
  cells: CalendarCell[],
  mode: 'gregorian' | 'hijri',
  isEn = false
): string {
  if (cells.length === 0) return '';
  const first = cells[0];
  const last = cells[cells.length - 1];

  const gregMonths = isEn ? GREGORIAN_MONTHS_EN : GREGORIAN_MONTHS;
  const hijriMonths = isEn ? HIJRI_MONTHS_EN : HIJRI_MONTHS;
  const gSuffix = isEn ? '' : ' م';
  const hSuffix = isEn ? ' AH' : ' هـ';

  if (mode === 'gregorian') {
    const m1 = gregMonths[first.gregorianMonth - 1];
    const m2 = gregMonths[last.gregorianMonth - 1];
    if (first.gregorianYear === last.gregorianYear) {
      if (first.gregorianMonth === last.gregorianMonth) {
        return `${m1} ${first.gregorianYear}${gSuffix}`;
      }
      return `${m1} – ${m2} ${first.gregorianYear}${gSuffix}`;
    }
    return `${m1} ${first.gregorianYear} – ${m2} ${last.gregorianYear}${gSuffix}`;
  }

  const h1 = hijriMonths[first.hijriMonth - 1];
  const h2 = hijriMonths[last.hijriMonth - 1];
  if (first.hijriYear === last.hijriYear) {
    if (first.hijriMonth === last.hijriMonth) {
      return `${h1} ${first.hijriYear}${hSuffix}`;
    }
    return `${h1} – ${h2} ${first.hijriYear}${hSuffix}`;
  }
  return `${h1} ${first.hijriYear} – ${h2} ${last.hijriYear}${hSuffix}`;
}

export function HijriCalendarView({ genderTheme }: HijriCalendarViewProps) {
  const { isEn, tr } = useLanguage();
  const hijriMonths = isEn ? HIJRI_MONTHS_EN : HIJRI_MONTHS;
  const gregMonths = isEn ? GREGORIAN_MONTHS_EN : GREGORIAN_MONTHS;
  const weekdaysHeader = isEn ? WEEKDAYS_EN : WEEKDAYS_AR;
  const weekdaysFull = isEn ? WEEKDAYS_EN_FULL : WEEKDAYS_AR;
  const todayUtc = useMemo(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  const todayKey = useMemo(() => toDateKey(todayUtc), [todayUtc]);
  const todayHijri = useMemo(() => getHijriPartsUtc(todayUtc), [todayUtc]);
  const todayGregorian: CalendarParts = useMemo(
    () => ({
      year: todayUtc.getUTCFullYear(),
      month: todayUtc.getUTCMonth() + 1,
      day: todayUtc.getUTCDate(),
    }),
    [todayUtc]
  );

  const [calendarSystem, setCalendarSystem] = useState<CalendarSystem>(() => {
    try {
      const saved = localStorage.getItem(CALENDAR_SYSTEM_KEY);
      if (saved === 'hijri' || saved === 'gregorian') return saved;
    } catch {}
    return 'hijri';
  });

  const [showDualDates, setShowDualDates] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(CALENDAR_DUAL_KEY);
      if (saved === 'false') return false;
    } catch {}
    return true;
  });

  const [hijriYear, setHijriYear] = useState<number>(todayHijri.year);
  const [hijriMonth, setHijriMonth] = useState<number>(todayHijri.month);
  const [gregYear, setGregYear] = useState<number>(todayGregorian.year);
  const [gregMonth, setGregMonth] = useState<number>(todayGregorian.month);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);

  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;

  const monthDays = useMemo(() => {
    return calendarSystem === 'hijri'
      ? buildHijriMonthCells(hijriYear, hijriMonth)
      : buildGregorianMonthCells(gregYear, gregMonth);
  }, [calendarSystem, hijriYear, hijriMonth, gregYear, gregMonth]);

  const leadingEmptyCount = monthDays[0]?.weekday ?? 0;

  const selectedCell = useMemo(
    () => monthDays.find((d) => d.dateKey === selectedDateKey) ?? monthDays[0],
    [monthDays, selectedDateKey]
  );

  const selectedEvent = useMemo(() => {
    if (!selectedCell) return undefined;
    return HIJRI_EVENTS.find(
      (e) => e.month === selectedCell.hijriMonth && e.day === selectedCell.hijriDay
    );
  }, [selectedCell]);

  const monthEvents = useMemo(() => {
    const matched: { cell: CalendarCell; event: MonthEvent }[] = [];
    for (const cell of monthDays) {
      const ev = HIJRI_EVENTS.find(
        (e) => e.month === cell.hijriMonth && e.day === cell.hijriDay
      );
      if (ev) matched.push({ cell, event: ev });
    }
    return matched;
  }, [monthDays]);

  const secondarySpanLabel = useMemo(() => {
    return calendarSystem === 'hijri'
      ? formatMonthSpan(monthDays, 'gregorian', isEn)
      : formatMonthSpan(monthDays, 'hijri', isEn);
  }, [calendarSystem, monthDays, isEn]);

  const handleSystemChange = (nextSystem: CalendarSystem) => {
    if (nextSystem === calendarSystem) return;
    const anchor = selectedCell ?? buildCellFromUtcDate(todayUtc);
    if (nextSystem === 'gregorian') {
      setGregYear(anchor.gregorianYear);
      setGregMonth(anchor.gregorianMonth);
    } else {
      setHijriYear(anchor.hijriYear);
      setHijriMonth(anchor.hijriMonth);
    }
    setSelectedDateKey(anchor.dateKey);
    setCalendarSystem(nextSystem);
    try {
      localStorage.setItem(CALENDAR_SYSTEM_KEY, nextSystem);
    } catch {}
  };

  const handleToggleDual = () => {
    const next = !showDualDates;
    setShowDualDates(next);
    try {
      localStorage.setItem(CALENDAR_DUAL_KEY, String(next));
    } catch {}
  };

  const handlePrevMonth = () => {
    if (calendarSystem === 'hijri') {
      const nextMonth = hijriMonth === 1 ? 12 : hijriMonth - 1;
      const nextYear = hijriMonth === 1 ? hijriYear - 1 : hijriYear;
      setHijriMonth(nextMonth);
      setHijriYear(nextYear);
      const nextDays = buildHijriMonthCells(nextYear, nextMonth);
      if (nextDays[0]) setSelectedDateKey(nextDays[0].dateKey);
    } else {
      const nextMonth = gregMonth === 1 ? 12 : gregMonth - 1;
      const nextYear = gregMonth === 1 ? gregYear - 1 : gregYear;
      setGregMonth(nextMonth);
      setGregYear(nextYear);
      const nextDays = buildGregorianMonthCells(nextYear, nextMonth);
      if (nextDays[0]) setSelectedDateKey(nextDays[0].dateKey);
    }
  };

  const handleNextMonth = () => {
    if (calendarSystem === 'hijri') {
      const nextMonth = hijriMonth === 12 ? 1 : hijriMonth + 1;
      const nextYear = hijriMonth === 12 ? hijriYear + 1 : hijriYear;
      setHijriMonth(nextMonth);
      setHijriYear(nextYear);
      const nextDays = buildHijriMonthCells(nextYear, nextMonth);
      if (nextDays[0]) setSelectedDateKey(nextDays[0].dateKey);
    } else {
      const nextMonth = gregMonth === 12 ? 1 : gregMonth + 1;
      const nextYear = gregMonth === 12 ? gregYear + 1 : gregYear;
      setGregMonth(nextMonth);
      setGregYear(nextYear);
      const nextDays = buildGregorianMonthCells(nextYear, nextMonth);
      if (nextDays[0]) setSelectedDateKey(nextDays[0].dateKey);
    }
  };

  const handleJumpToday = () => {
    setHijriYear(todayHijri.year);
    setHijriMonth(todayHijri.month);
    setGregYear(todayGregorian.year);
    setGregMonth(todayGregorian.month);
    setSelectedDateKey(todayKey);
  };

  const selectedWeekdayLabel = selectedCell ? weekdaysFull[selectedCell.weekday] : '';
  const todayWeekdayLabel = weekdaysFull[todayUtc.getUTCDay()];

  return (
    <div className="space-y-4 max-w-4xl mx-auto pb-20">
      {/* Compact Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
          {tr('التقويم والمناسبات', 'Calendar & Events')}
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleDual}
            aria-pressed={showDualDates}
            className={`min-h-[38px] px-3 rounded-xl text-xs font-bold border transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              showDualDates
                ? 'text-white border-transparent shadow-xs'
                : 'bg-white dark:bg-[#171B20] border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2]'
            }`}
            style={showDualDates ? { backgroundColor: primary } : undefined}
          >
            <CalendarDays className="h-3.5 w-3.5 shrink-0" />
            <span>{tr('عرض مزدوج', 'Dual Dates')}</span>
          </button>

          <button
            type="button"
            onClick={handleJumpToday}
            className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            style={{ backgroundColor: secondary }}
          >
            {tr('اليوم', 'Today')}
          </button>
        </div>
      </div>

      {/* Calendar System Switcher (Hijri vs Gregorian) */}
      <div
        role="tablist"
        aria-label={tr('اختيار نوع التقويم', 'Select calendar system')}
        className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#EEF1F5] dark:bg-[#171B20] border border-[#E2E6EC] dark:border-[#262C34]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={calendarSystem === 'hijri'}
          onClick={() => handleSystemChange('hijri')}
          className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
            calendarSystem === 'hijri'
              ? 'bg-white dark:bg-[#232932] text-[#181D24] dark:text-white shadow-xs'
              : 'text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
          }`}
          style={calendarSystem === 'hijri' ? { color: primary } : undefined}
        >
          {tr('التقويم الهجري (أم القرى)', 'Hijri Calendar (Umm Al-Qura)')}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={calendarSystem === 'gregorian'}
          onClick={() => handleSystemChange('gregorian')}
          className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
            calendarSystem === 'gregorian'
              ? 'bg-white dark:bg-[#232932] text-[#181D24] dark:text-white shadow-xs'
              : 'text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
          }`}
          style={calendarSystem === 'gregorian' ? { color: primary } : undefined}
        >
          {tr('التقويم الميلادي', 'Gregorian Calendar')}
        </button>
      </div>

      {/* Compact Today Banner (Dual Hijri & Gregorian) */}
      <section
        className="rounded-2xl p-4 text-white shadow-sm"
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="space-y-0.5 min-w-0">
            <p className="text-[11px] font-medium text-white/85">
              {tr('اليوم', 'Today')} · {todayWeekdayLabel}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h2 className="font-display text-base sm:text-lg font-bold tabular-nums">
                {todayHijri.day} {hijriMonths[todayHijri.month - 1]} {todayHijri.year}{' '}
                {tr('هـ', 'AH')}
              </h2>
              <span aria-hidden="true" className="text-white/60 text-xs">
                /
              </span>
              <span className="font-display text-sm sm:text-base font-semibold text-white/95 tabular-nums">
                {todayGregorian.day} {gregMonths[todayGregorian.month - 1]}{' '}
                {todayGregorian.year}
                {isEn ? '' : ' م'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
            <div className="rounded-xl bg-white/15 backdrop-blur-md px-3 py-1.5 text-center border border-white/20">
              <span className="block font-mono text-lg font-black leading-none tabular-nums">
                {todayHijri.day}
              </span>
              <span className="text-[10px] font-medium text-white/90">
                {tr('هجري', 'Hijri')}
              </span>
            </div>
            <div className="rounded-xl bg-white/15 backdrop-blur-md px-3 py-1.5 text-center border border-white/20">
              <span className="block font-mono text-lg font-black leading-none tabular-nums">
                {todayGregorian.day}
              </span>
              <span className="text-[10px] font-medium text-white/90">
                {tr('ميلادي', 'Gregorian')}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Month Calendar */}
      <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 sm:p-6 space-y-4 shadow-sm">
        {/* Month Switcher Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#EEF0F3] dark:border-[#242A33]">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label={tr('الشهر السابق', 'Previous month')}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3F5F8] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] text-[#181D24] dark:text-[#F1F4F8] hover:bg-black/5 transition-colors"
          >
            {isEn ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </button>

          <div className="text-center min-w-0 px-2">
            <h3 className="font-display text-base sm:text-lg font-bold text-[#181D24] dark:text-[#F1F4F8] flex items-center justify-center gap-1.5">
              <CalendarIcon className="h-4 w-4 shrink-0" style={{ color: primary }} />
              <span className="truncate">
                {calendarSystem === 'hijri'
                  ? `${hijriMonths[hijriMonth - 1]} ${hijriYear} ${tr('هـ', 'AH')}`
                  : `${gregMonths[gregMonth - 1]} ${gregYear}${isEn ? '' : ' م'}`}
              </span>
            </h3>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] tabular-nums truncate">
              {secondarySpanLabel} · {monthDays.length} {tr('يوماً', 'days')}
            </p>
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label={tr('الشهر التالي', 'Next month')}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3F5F8] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] text-[#181D24] dark:text-[#F1F4F8] hover:bg-black/5 transition-colors"
          >
            {isEn ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-[11px] sm:text-xs font-bold text-[#5B6472] dark:text-[#9BA4B2]">
          {weekdaysHeader.map((dayName) => (
            <span key={dayName}>{dayName}</span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {Array.from({ length: leadingEmptyCount }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-14 sm:h-16" />
          ))}

          {monthDays.map((cell) => {
            const isSelected = selectedDateKey === cell.dateKey;
            const isToday = todayKey === cell.dateKey;
            const isWhiteDay =
              cell.hijriDay === 13 || cell.hijriDay === 14 || cell.hijriDay === 15;
            const event = HIJRI_EVENTS.find(
              (e) => e.month === cell.hijriMonth && e.day === cell.hijriDay
            );

            const primaryNumber =
              calendarSystem === 'hijri' ? cell.hijriDay : cell.gregorianDay;

            const dualLabel =
              calendarSystem === 'hijri'
                ? `${cell.gregorianDay}/${cell.gregorianMonth}`
                : `${cell.hijriDay}/${cell.hijriMonth}${tr(' هـ', 'H')}`;

            const singleSecondaryLabel = event
              ? isEn
                ? event.enShortLabel
                : event.shortLabel
              : isWhiteDay
                ? tr('بيضاء', 'White Day')
                : '';

            return (
              <motion.button
                key={cell.dateKey}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedDateKey(cell.dateKey)}
                aria-label={
                  isEn
                    ? `${weekdaysFull[cell.weekday]}, ${cell.hijriDay} ${hijriMonths[cell.hijriMonth - 1]} / ${cell.gregorianDay} ${gregMonths[cell.gregorianMonth - 1]}`
                    : `${WEEKDAYS_AR[cell.weekday]} ${cell.hijriDay} ${HIJRI_MONTHS[cell.hijriMonth - 1]} الموافق ${cell.gregorianDay} ${GREGORIAN_MONTHS[cell.gregorianMonth - 1]}`
                }
                className={`relative flex flex-col items-center justify-center rounded-2xl h-14 sm:h-16 border transition-all px-0.5 ${
                  isSelected
                    ? 'text-white shadow-md border-transparent font-bold'
                    : isToday
                      ? 'bg-white dark:bg-[#1A2028] border-2 font-bold text-[#181D24] dark:text-[#F1F4F8]'
                      : 'bg-[#F7F8FA] dark:bg-[#12161A] border-[#E6E8EC] dark:border-[#262C34] text-[#181D24] dark:text-[#F1F4F8] hover:border-black/20'
                }`}
                style={
                  isSelected
                    ? { backgroundColor: primary }
                    : isToday
                      ? { borderColor: primary }
                      : undefined
                }
              >
                <span className="font-mono text-sm leading-none tabular-nums">
                  {primaryNumber}
                </span>

                {(showDualDates || singleSecondaryLabel) && (
                  <span
                    className={`text-[9px] sm:text-[10px] mt-1 truncate max-w-full tabular-nums ${
                      isSelected ? 'text-white/90' : 'text-[#5B6472] dark:text-[#9BA4B2]'
                    }`}
                  >
                    {showDualDates ? dualLabel : singleSecondaryLabel}
                  </span>
                )}

                {(event || isWhiteDay) && (
                  <span
                    className={`absolute top-1.5 ${isEn ? 'right-1.5' : 'left-1.5'} h-1.5 w-1.5 rounded-full`}
                    style={{
                      backgroundColor: isSelected
                        ? '#FFFFFF'
                        : event
                          ? primary
                          : '#F59E0B',
                    }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Compact Legend */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#EEF0F3] dark:border-[#242A33] text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: primary }} />
            <span>{tr('مناسبة إسلامية', 'Islamic Event')}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span>{tr('الأيام البيض (13–15 هـ)', 'White Days (13–15 AH)')}</span>
          </span>
          {showDualDates && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" style={{ color: primary }} />
              <span>
                {calendarSystem === 'hijri'
                  ? tr('الأرقام السفلية: يوم/شهر ميلادي', 'Sub-numbers: Gregorian day/month')
                  : tr('الأرقام السفلية: يوم/شهر هجري', 'Sub-numbers: Hijri day/month')}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Selected Day Details (Both Calendars Always Visible) */}
      {selectedCell && (
        <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 space-y-2.5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm sm:text-base font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
              {selectedWeekdayLabel} · {selectedCell.hijriDay}{' '}
              {hijriMonths[selectedCell.hijriMonth - 1]} {selectedCell.hijriYear}{' '}
              {tr('هـ', 'AH')}
            </h3>
            <span className="text-xs font-semibold text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
              {selectedCell.gregorianDay}{' '}
              {gregMonths[selectedCell.gregorianMonth - 1]}{' '}
              {selectedCell.gregorianYear}
              {isEn ? '' : ' م'}
            </span>
          </div>

          {selectedEvent ? (
            <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161A] p-3.5 space-y-1">
              <p className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {selectedEvent.emoji} {isEn ? selectedEvent.enTitle : selectedEvent.title}
              </p>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
                {isEn ? selectedEvent.enDescription : selectedEvent.description}
              </p>
            </div>
          ) : selectedCell.hijriDay === 13 ||
            selectedCell.hijriDay === 14 ||
            selectedCell.hijriDay === 15 ? (
            <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              {tr(
                '🌕 من الأيام البيض المستحب صيامها في كل شهر هجري.',
                '🌕 One of the blessed White Days recommended for fasting each Hijri month.'
              )}
            </p>
          ) : (
            <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              {isEn
                ? 'A great day to organize your professional & personal tasks alongside your daily wird.'
                : genderTheme.gender === 'female'
                  ? 'يوم مناسب لتنظيم مهامكِ المهنية والشخصية مع وردكِ اليومي.'
                  : 'يوم مناسب لتنظيم مهامك المهنية والشخصية مع وردك اليومي.'}
            </p>
          )}
        </div>
      )}

      {/* Events in Current View Month (Shows Both Hijri & Gregorian Dates) */}
      {monthEvents.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="font-display text-sm sm:text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
            {tr('مناسبات هذا الشهر', 'Events This Month')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {monthEvents.map(({ cell, event }) => (
              <button
                key={`${cell.dateKey}-${event.title}`}
                type="button"
                onClick={() => setSelectedDateKey(cell.dateKey)}
                className={`flex items-start gap-3 rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-3.5 ${
                  isEn ? 'text-left' : 'text-right'
                } hover:shadow-sm transition-all`}
              >
                <span className="text-xl shrink-0">{event.emoji}</span>
                <div className="space-y-1 min-w-0">
                  <p className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8] truncate">
                    {isEn ? event.enTitle : event.title}
                  </p>
                  <p className="text-[11px] font-medium text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
                    {cell.hijriDay} {hijriMonths[cell.hijriMonth - 1]} {tr('هـ', 'AH')} ·{' '}
                    {cell.gregorianDay} {gregMonths[cell.gregorianMonth - 1]}
                    {isEn ? '' : ' م'}
                  </p>
                  <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed line-clamp-2">
                    {isEn ? event.enDescription : event.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
