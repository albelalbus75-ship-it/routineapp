import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Minus,
  Pencil,
  Play,
  Plus,
} from 'lucide-react';
import {
  addDays,
  calculateCycleDay,
  EDITORIAL_IMAGES,
  formatDurationArabic,
  formatTimeArabic,
  getCategoryLabel,
  getDayNames,
  getLocalizedRoutineNotes,
  getLocalizedRoutineStepLabel,
  getLocalizedRoutineTitle,
  getMoodLabel,
  getPhaseGuidance,
  getSkinTypeLabel,
  getUserGoalLabel,
  resolveCategoryMeta,
  toDateKey,
} from '../data/defaults';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AppTab,
  CategoryConfig,
  CycleSettings,
  DailyLog,
  MoodOption,
  RoutineCategory,
  RoutineItem,
  UserProfile,
  WorkoutLog,
} from '../types/routine';
import { DailyTimeline } from './DailyTimeline';
import { EditorialImage } from './EditorialImage';
import { ProgressRing } from './ProgressRing';
import { TodayAdhkarWidget } from './TodayAdhkarWidget';

interface TodayViewProps {
  user: UserProfile;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  routines: RoutineItem[];
  log: DailyLog;
  allLogs: Record<string, DailyLog>;
  cycle: CycleSettings;
  categories?: Record<string, CategoryConfig>;
  workoutLogs?: WorkoutLog[];
  streakDays?: number;
  onNavigateTab?: (tab: AppTab) => void;
  onToggleRoutine: (routineId: string) => void;
  onToggleStep: (routineId: string, stepId: string) => void;
  onUpdateWater: (delta: number) => void;
  onUpdateCheckIn: (
    patch: Partial<{ mood: MoodOption; energyLevel: number; reflection: string }>
  ) => void;
  onStartTimer: (routine: RoutineItem) => void;
  onEditRoutine: (routine: RoutineItem) => void;
  onOpenNewRoutine: () => void;
  onGoToAdhkar?: () => void;
}

const MOOD_OPTIONS: MoodOption[] = ['هادئة', 'مركّزة', 'نشيطة', 'متأمّلة', 'متعبة'];

const CATEGORY_FILTER_IDS: ('ALL' | RoutineCategory)[] = [
  'ALL',
  'RELIGIOUS',
  'SKINCARE',
  'FITNESS',
  'NUTRITION',
  'WORK',
  'SLEEP',
  'SELF_CARE',
];

function getGreeting(hour: number, isEn: boolean): string {
  if (isEn) {
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }
  if (hour < 12) return 'صباح الخير';
  if (hour < 17) return 'مساء النور';
  return 'مساء السكينة';
}

export function TodayView({
  user,
  selectedDate,
  onSelectDate,
  routines,
  log,
  allLogs,
  cycle,
  categories,
  workoutLogs = [],
  streakDays = 0,
  onNavigateTab,
  onToggleRoutine,
  onToggleStep,
  onUpdateWater,
  onUpdateCheckIn,
  onStartTimer,
  onEditRoutine,
  onOpenNewRoutine,
  onGoToAdhkar,
}: TodayViewProps) {
  const { lang, isEn, tr } = useLanguage();
  const dayNames = getDayNames(lang);
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | RoutineCategory>('ALL');
  const [viewMode, setViewMode] = useState<'timeline' | 'list'>('timeline');
  const [expandedRoutineId, setExpandedRoutineId] = useState<string | null>(null);
  const [liveNow, setLiveNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setLiveNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const liveClockText = `${String(liveNow.getHours()).padStart(2, '0')}:${String(
    liveNow.getMinutes()
  ).padStart(2, '0')}`;

  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);
  const selectedDateKey = toDateKey(selectedDate);
  const isViewingToday = selectedDateKey === todayKey;
  const selectedDayOfWeek = selectedDate.getDay();

  const [todayTasbeehTotal, setTodayTasbeehTotal] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem('routineher_hisn_counts_v1');
      if (!raw) return 0;
      const counts = JSON.parse(raw) as Record<string, number>;
      let sum = 0;
      for (const [k, v] of Object.entries(counts)) {
        if (k.startsWith(`${selectedDateKey}_`) && typeof v === 'number') {
          sum += v;
        }
      }
      return sum;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    const calc = () => {
      try {
        const raw = window.localStorage.getItem('routineher_hisn_counts_v1');
        if (!raw) return 0;
        const counts = JSON.parse(raw) as Record<string, number>;
        let sum = 0;
        for (const [k, v] of Object.entries(counts)) {
          if (k.startsWith(`${selectedDateKey}_`) && typeof v === 'number') {
            sum += v;
          }
        }
        return sum;
      } catch {
        return 0;
      }
    };
    setTodayTasbeehTotal(calc());
    const interval = window.setInterval(() => setTodayTasbeehTotal(calc()), 2000);
    return () => window.clearInterval(interval);
  }, [selectedDateKey]);

  // 7-day interactive date strip (-4 days to +2 days)
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDays(today, i - 4));
  }, [today]);

  const scheduledRoutines = useMemo(() => {
    return routines
      .filter((r) => r.enabled && r.daysOfWeek.includes(selectedDayOfWeek))
      .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
  }, [routines, selectedDayOfWeek]);

  const filteredRoutines = useMemo(() => {
    if (categoryFilter === 'ALL') return scheduledRoutines;
    return scheduledRoutines.filter((r) => r.category === categoryFilter);
  }, [scheduledRoutines, categoryFilter]);

  const completedCount = scheduledRoutines.filter((r) =>
    log.completedRoutineIds.includes(r.id)
  ).length;
  const totalCount = scheduledRoutines.length;
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const cycleInfo = useMemo(
    () => calculateCycleDay(cycle.lastPeriodStart, cycle.cycleLengthDays, selectedDate),
    [cycle.lastPeriodStart, cycle.cycleLengthDays, selectedDate]
  );
  const phaseData = getPhaseGuidance(cycleInfo.phase, lang);

  const currentHour = liveNow.getHours();
  const heroImage =
    categoryFilter === 'SLEEP' || (categoryFilter === 'ALL' && currentHour >= 18)
      ? EDITORIAL_IMAGES.evening
      : categoryFilter === 'FITNESS'
        ? EDITORIAL_IMAGES.movement
        : EDITORIAL_IMAGES.morning;

  const formattedFullDate = selectedDate.toLocaleDateString(isEn ? 'en-US' : 'ar-SA', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const waterProgress = Math.min(
    100,
    Math.round((log.waterGlasses / Math.max(1, log.waterGoal)) * 100)
  );

  // ملخص تمارين اليوم المختار للعرض في لوحة التحكم
  const dayWorkouts = useMemo(
    () => workoutLogs.filter((w) => w.date === selectedDateKey),
    [workoutLogs, selectedDateKey]
  );
  const dayWorkoutCalories = useMemo(
    () => dayWorkouts.reduce((sum, w) => sum + (w.calories || 0), 0),
    [dayWorkouts]
  );

  return (
    <div className="space-y-6">
      {/* Horizontal 7-Day Date Scroller */}
      <section aria-label={tr('اختيار اليوم', 'Select day')}>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {weekDays.map((d) => {
            const key = toDateKey(d);
            const isSelected = key === selectedDateKey;
            const isToday = key === todayKey;
            const dayDow = d.getDay();
            const dayTotal = routines.filter(
              (r) => r.enabled && r.daysOfWeek.includes(dayDow)
            ).length;
            const dayDone = (allLogs[key]?.completedRoutineIds ?? []).filter((id) =>
              routines.some((r) => r.id === id && r.enabled && r.daysOfWeek.includes(dayDow))
            ).length;

            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectDate(d)}
                aria-pressed={isSelected}
                className={`flex min-w-[74px] flex-1 min-h-[66px] flex-col items-center justify-center rounded-2xl px-3 py-2 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2D5C] ${
                  isSelected
                    ? 'bg-[#181D24] text-white dark:bg-[#F1F4F8] dark:text-[#14181D]'
                    : 'bg-white text-[#181D24] border border-[#E6E8EC] hover:border-[#CFD5DE] dark:bg-[#171B20] dark:text-[#F1F4F8] dark:border-[#262C34] dark:hover:border-[#39414E]'
                }`}
              >
                <span
                  className={`text-xs font-medium ${
                    isSelected
                      ? 'text-white/75 dark:text-[#14181D]/70'
                      : 'text-[#5B6472] dark:text-[#9BA4B2]'
                  }`}
                >
                  {dayNames[dayDow]}
                </span>
                <span className="mt-0.5 font-mono text-base font-medium tabular-nums">
                  {d.getDate()}
                </span>
                <span
                  className={`mt-0.5 font-mono text-[11px] tabular-nums ${
                    isSelected
                      ? 'text-white/80 dark:text-[#14181D]/75'
                      : isToday
                        ? 'text-[#6B2D5C] dark:text-[#DBA3CE]'
                        : 'text-[#7A8494] dark:text-[#7E8796]'
                  }`}
                >
                  {dayDone}/{dayTotal}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Hero Overview Banner — Mirrors DashboardScreen Summary */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E6E8EC] dark:border-[#262C34] bg-[#181D24]">
        <div className="relative min-h-[215px] sm:min-h-[240px] flex items-end">
          <EditorialImage
            src={heroImage}
            alt={tr('أجواء الروتين اليومي الهادئ', 'Calm daily routine backdrop')}
            fallbackTitle={tr('يومي', 'Today')}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/48 to-black/15"
          />

          <div className="relative z-10 flex w-full flex-col sm:flex-row sm:items-end justify-between gap-5 p-6 sm:p-8">
            <div className="max-w-xl">
              <p className="text-xs sm:text-sm text-white/85">
                {formattedFullDate}
                {user.city ? (
                  <>
                    {' '}
                    <span aria-hidden="true">·</span> {user.city}
                  </>
                ) : null}
                {user.gender !== 'male' && user.cycleTrackingEnabled ? (
                  <>
                    {' '}
                    <span aria-hidden="true">·</span> {tr('اليوم', 'Day')}{' '}
                    <span className="font-mono tabular-nums">{cycleInfo.cycleDay}</span> (
                    {phaseData.label})
                  </>
                ) : null}
              </p>
              <h1 className="mt-2 font-display text-2xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
                {selectedDateKey === todayKey
                  ? `${getGreeting(currentHour, isEn)}${isEn ? ', ' : '، '}${user.name}`
                  : `${tr('يومي', 'My Day')} — ${formattedFullDate}`}
              </h1>
              <p className="mt-2 text-sm text-white/90">
                {isEn
                  ? 'Your balanced daily routine'
                  : user.gender === 'male'
                    ? 'نظامك اليومي المتكامل'
                    : 'روتينكِ اليومي المتناغم'}{' '}
                <span aria-hidden="true">·</span>{' '}
                {isEn ? (
                  <>
                    Completed <span className="font-mono font-medium tabular-nums">{completedCount}</span> of{' '}
                    <span className="font-mono font-medium tabular-nums">{totalCount}</span> tasks
                  </>
                ) : (
                  <>
                    {user.gender === 'male' ? 'أنجزت' : 'أنجزتِ'}{' '}
                    <span className="font-mono font-medium tabular-nums">{completedCount}</span> من{' '}
                    <span className="font-mono font-medium tabular-nums">{totalCount}</span> مهام
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {/* Prominent Tasbeeh Counter Widget co-located left of progress ring */}
              <button
                type="button"
                onClick={onGoToAdhkar}
                className="group cursor-pointer rounded-2xl bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/25 px-4 py-3 text-center text-white transition-all flex flex-col items-center justify-center min-w-[100px] shadow-sm"
                title={tr('اضغط لفتح أذكار حصن المسلم والتسبيح', 'Tap to open Hisn Al-Muslim Adhkar & Tasbeeh')}
              >
                <span className="text-xs text-teal-300 font-semibold flex items-center gap-1">
                  <span>📿</span> {tr('تسبيحات اليوم', "Today's Tasbeeh")}
                </span>
                <span className="font-mono text-2xl font-black tabular-nums mt-0.5 tracking-tight">
                  {todayTasbeehTotal}
                </span>
                <span className="text-[10px] text-white/80 group-hover:underline">
                  {tr('انقر للمتابعة', 'Tap to continue')}
                </span>
              </button>

              <ProgressRing
                progress={completionPct}
                size={96}
                strokeWidth={6}
                subLabel={tr('إنجاز اليوم', "Today's Goal")}
                inverted
              />
            </div>
          </div>
        </div>
      </section>

      {/* شريط ملخص لوحة التحكم اليومية السريع */}
      <section
        aria-label={tr('ملخص لوحة التحكم اليومية', 'Daily dashboard summary')}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        {/* بطاقة المهام */}
        <button
          type="button"
          onClick={() => onNavigateTab?.('routines')}
          className={`${isEn ? 'text-left' : 'text-right'} rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 hover:border-[#6B2D5C]/45 dark:hover:border-[#DBA3CE]/45 transition-colors cursor-pointer`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2]">
              {tr('المهام المنجزة', 'Completed Tasks')}
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#6B2D5C] dark:text-[#DBA3CE] shrink-0" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
            {completedCount}
            <span className="text-sm font-normal text-[#7A8494]"> / {totalCount}</span>
          </p>
          <p className="mt-1 text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
            {tr('نسبة الإنجاز', 'Completion')} <span className="font-mono tabular-nums">{completionPct}%</span>
          </p>
        </button>

        {/* بطاقة الماء مع إضافة سريعة */}
        <div className="rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab?.('water')}
              className={`text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-[#F1F4F8] ${isEn ? 'text-left' : 'text-right'} cursor-pointer`}
            >
              {tr('شرب الماء', 'Hydration')}
            </button>
            <Droplets className="h-4 w-4 text-[#2F79B8] dark:text-[#8BC2F0] shrink-0" />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab?.('water')}
              className="font-mono text-2xl font-semibold text-[#181D24] dark:text-[#F1F4F8] tabular-nums cursor-pointer"
            >
              {log.waterGlasses}
              <span className="text-sm font-normal text-[#7A8494]"> / {log.waterGoal}</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateWater(1)}
              aria-label={tr('إضافة كوب ماء سريع', 'Quick add water glass')}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF5FB] text-[#2F79B8] hover:bg-[#DDEBF8] dark:bg-[#162431] dark:text-[#8BC2F0] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
            {waterProgress >= 100
              ? tr('تم بلوغ الهدف اليومي', 'Daily goal reached')
              : isEn
                ? `${waterProgress}% of goal`
                : `${waterProgress}% من الهدف`}
          </p>
        </div>

        {/* بطاقة التمارين اليومية */}
        <button
          type="button"
          onClick={() => onNavigateTab?.('fitness')}
          className={`${isEn ? 'text-left' : 'text-right'} rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 hover:border-[#3B8A5E]/45 transition-colors cursor-pointer`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2]">
              {tr('التمارين اليوم', "Today's Workouts")}
            </span>
            <Dumbbell className="h-4 w-4 text-[#3B8A5E] dark:text-[#8AD4AA] shrink-0" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
            {dayWorkouts.length}
            <span className={`text-xs font-sans font-normal text-[#7A8494] ${isEn ? 'ml-1' : 'mr-1'}`}>
              {tr('تمرين', 'workouts')}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
            {dayWorkoutCalories > 0 ? (
              <>
                {tr('حرق', 'Burned')} <span className="font-mono tabular-nums">{dayWorkoutCalories}</span> {tr('سعرة', 'kcal')}
              </>
            ) : (
              tr('ابدأ تمرينك الآن', 'Start your workout')
            )}
          </p>
        </button>

        {/* بطاقة السلسلة والإحصائيات */}
        <button
          type="button"
          onClick={() => onNavigateTab?.('stats')}
          className={`${isEn ? 'text-left' : 'text-right'} rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 hover:border-[#C26D1F]/45 transition-colors cursor-pointer`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2]">
              {tr('سلسلة الالتزام', 'Active Streak')}
            </span>
            <Flame className="h-4 w-4 text-[#C26D1F] dark:text-[#F0B478] shrink-0" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
            {streakDays}
            <span className={`text-xs font-sans font-normal text-[#7A8494] ${isEn ? 'ml-1' : 'mr-1'}`}>
              {tr('يوم', 'days')}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
            {tr('عرض الإحصائيات الأسبوعية', 'View weekly stats')}
          </p>
        </button>
      </section>

      {/* Main Responsive 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right/Primary 8 Columns: خط سير يومك (Timeline + Compact List) */}
        <section className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 sm:p-6">
          <div className="flex flex-col gap-4 pb-5 border-b border-[#EEF0F3] dark:border-[#242A33]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                  {viewMode === 'timeline'
                    ? tr('خط سير اليوم', "Today's Timeline")
                    : tr('روتين اليوم', "Today's Routine")}
                </h2>
                <p className="mt-0.5 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                  {isEn
                    ? `From wake-up (${formatTimeArabic(user.wakeUpTime, lang)}) to bedtime (${formatTimeArabic(user.sleepTime, lang)})`
                    : `من الفجر (${formatTimeArabic(user.wakeUpTime, lang)}) إلى النوم (${formatTimeArabic(user.sleepTime, lang)})`}
                </p>
              </div>

              {/* Segmented Timeline / List Toggle */}
              <div
                role="group"
                aria-label={tr('طريقة العرض', 'View mode')}
                className="inline-flex items-center gap-1 rounded-xl bg-[#EFF2F5] dark:bg-[#111418] p-1"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('timeline')}
                  aria-pressed={viewMode === 'timeline'}
                  className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'timeline'
                      ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                      : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2]'
                  }`}
                >
                  {tr('خط سير', 'Timeline')}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-pressed={viewMode === 'list'}
                  className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'list'
                      ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                      : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2]'
                  }`}
                >
                  {tr('قائمة', 'List')}
                </button>
              </div>
            </div>

            {/* Linear Daily Progress Summary Bar matching TimelineScreen */}
            <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#1C2128] px-4 py-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                  {tr('تقدّم اليوم', "Today's Progress")}
                </span>
                <div className="flex items-center gap-2 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums" dir="ltr">
                    <Clock className="h-3.5 w-3.5 text-[#6B2D5C] dark:text-[#DBA3CE]" />
                    {liveClockText}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className="font-mono font-semibold text-[#6B2D5C] dark:text-[#DBA3CE] tabular-nums"
                    dir="ltr"
                  >
                    {completedCount} / {totalCount}
                  </span>
                </div>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5E8ED] dark:bg-[#2A313C]">
                <div
                  className="h-full rounded-full bg-[#6B2D5C] dark:bg-[#C984B8] transition-[width] duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>

            {/* Category Interactive Filter Bar */}
            <div
              role="tablist"
              aria-label={tr('تصفية حسب التصنيف', 'Filter by category')}
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
            >
              {CATEGORY_FILTER_IDS.map((catId) => {
                const active = categoryFilter === catId;
                const tabLabel =
                  catId === 'ALL'
                    ? tr('الكل', 'All')
                    : getCategoryLabel(catId, user.gender, categories, lang);
                return (
                  <button
                    key={catId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryFilter(catId)}
                    className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#6B2D5C] text-white dark:bg-[#8E437C]'
                        : 'bg-[#EFF2F5] text-[#5B6472] hover:text-[#181D24] dark:bg-[#1E232A] dark:text-[#9BA4B2] dark:hover:text-[#F1F4F8]'
                    }`}
                  >
                    {tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Vertical Timeline OR Compact List */}
          {viewMode === 'timeline' ? (
            <DailyTimeline
              routines={filteredRoutines}
              completedRoutineIds={log.completedRoutineIds}
              completedStepIds={log.completedStepIds}
              isViewingToday={isViewingToday}
              gender={user.gender}
              categories={categories}
              onToggleRoutine={onToggleRoutine}
              onToggleStep={onToggleStep}
              onStartTimer={onStartTimer}
              onEditRoutine={onEditRoutine}
              onOpenNewRoutine={onOpenNewRoutine}
            />
          ) : filteredRoutines.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('لا توجد مهام مجدولة في هذا التصنيف لهذا اليوم.', 'No scheduled routines in this category for today.')}
              </p>
              <button
                type="button"
                onClick={onOpenNewRoutine}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCE0E6] dark:border-[#2E3540] px-4 py-2 text-sm font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>{tr('إضافة مهمة', 'Add Routine')}</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#EEF0F3] dark:divide-[#242A33]">
              {filteredRoutines.map((routine) => {
                const isDone = log.completedRoutineIds.includes(routine.id);
                const isExpanded = expandedRoutineId === routine.id;
                const doneSteps = log.completedStepIds[routine.id] ?? [];
                const catMeta = resolveCategoryMeta(routine.category, categories);
                const routineTitle = getLocalizedRoutineTitle(routine, lang);
                const routineNotes = getLocalizedRoutineNotes(routine, lang);

                return (
                  <li
                    key={routine.id}
                    className={`py-2 px-2 -mx-2 rounded-2xl transition-colors duration-150 ${
                      isDone ? catMeta.softBgClass : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-h-[64px]">
                      {/* 44px Touch Completion Button */}
                      <button
                        type="button"
                        onClick={() => onToggleRoutine(routine.id)}
                        aria-label={
                          isDone
                            ? isEn
                              ? `Mark ${routineTitle} incomplete`
                              : `إلغاء إكمال ${routineTitle}`
                            : isEn
                              ? `Mark ${routineTitle} complete`
                              : `تحديد ${routineTitle} كمكتملة`
                        }
                        aria-pressed={isDone}
                        className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-[#6B2D5C]"
                      >
                        <span
                          style={
                            isDone
                              ? {
                                  backgroundColor: catMeta.colorHex,
                                  borderColor: catMeta.colorHex,
                                }
                              : undefined
                          }
                          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors duration-150 ${
                            isDone
                              ? 'text-white'
                              : 'border-[#C5CCD6] hover:border-[#6B2D5C] dark:border-[#434D5B] dark:hover:border-[#C984B8]'
                          }`}
                        >
                          {isDone && <Check className="h-3.5 w-3.5" strokeWidth={2.75} />}
                        </span>
                      </button>

                      {/* Main Row Content */}
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedRoutineId(isExpanded ? null : routine.id)
                        }
                        aria-expanded={isExpanded}
                        className={`flex-1 min-w-0 py-1.5 ${isEn ? 'text-left' : 'text-right'} focus-visible:outline-2 focus-visible:outline-[#6B2D5C] rounded-lg`}
                      >
                        <p
                          className={`text-[15px] font-medium leading-snug transition-colors ${
                            isDone
                              ? 'text-[#6B7483] line-through dark:text-[#8E97A6]'
                              : 'text-[#181D24] dark:text-[#F1F4F8]'
                          }`}
                        >
                          {routineTitle}
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                          <span className="font-mono tabular-nums" dir="ltr">
                            {routine.scheduledTime}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatDurationArabic(routine.durationMinutes, lang)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-medium ${catMeta.textClass}`}>
                            {getCategoryLabel(routine.category, user.gender, categories, lang)}
                          </span>
                          {routine.steps.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {doneSteps.length}/{routine.steps.length} {tr('خطوات', 'steps')}
                              </span>
                            </>
                          )}
                        </p>
                      </button>

                      {/* Contextual Affordances */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onStartTimer(routine)}
                          aria-label={isEn ? `Start timer for ${routineTitle}` : `تشغيل مؤقّت ${routineTitle}`}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#6B2D5C] hover:bg-white/70 dark:text-[#DBA3CE] dark:hover:bg-white/10 transition-colors"
                        >
                          <Play className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditRoutine(routine)}
                          aria-label={isEn ? `Edit ${routineTitle}` : `تعديل ${routineTitle}`}
                          className="hidden sm:flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5B6472] hover:bg-white/70 hover:text-[#181D24] dark:text-[#9BA4B2] dark:hover:bg-white/10 dark:hover:text-[#F1F4F8] transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedRoutineId(isExpanded ? null : routine.id)
                          }
                          aria-label={isExpanded ? tr('إخفاء التفاصيل', 'Hide details') : tr('عرض التفاصيل', 'Show details')}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#7A8494] hover:bg-white/70 dark:hover:bg-white/10 transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Checklist & Notes */}
                    {isExpanded && (
                      <div className={`${isEn ? 'pl-12 pr-2' : 'pr-12 pl-2'} pb-3 pt-1 space-y-3`}>
                        {routine.steps.length > 0 && (
                          <ul className="space-y-1.5">
                            {routine.steps.map((step) => {
                              const stepChecked = doneSteps.includes(step.id);
                              const stepLabel = getLocalizedRoutineStepLabel(
                                routine.id,
                                step.id,
                                step.label,
                                lang
                              );
                              return (
                                <li key={step.id}>
                                  <button
                                    type="button"
                                    onClick={() => onToggleStep(routine.id, step.id)}
                                    className={`flex w-full min-h-[40px] items-center gap-2.5 rounded-lg px-2 py-1 ${isEn ? 'text-left' : 'text-right'} hover:bg-white/60 dark:hover:bg-white/5 transition-colors`}
                                  >
                                    <span
                                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                        stepChecked
                                          ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white'
                                          : 'border-[#C5CCD6] dark:border-[#434D5B]'
                                      }`}
                                    >
                                      {stepChecked && (
                                        <Check className="h-3 w-3" strokeWidth={2.75} />
                                      )}
                                    </span>
                                    <span
                                      className={`text-sm ${
                                        stepChecked
                                          ? 'text-[#7A8494] line-through dark:text-[#6D7685]'
                                          : 'text-[#374151] dark:text-[#D1D8E2]'
                                      }`}
                                    >
                                      {stepLabel}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                        {routineNotes && (
                          <p className="text-xs leading-relaxed text-[#5B6472] dark:text-[#9BA4B2]">
                            {routineNotes}
                          </p>
                        )}
                        <div className="flex items-center gap-4 pt-1 sm:hidden">
                          <button
                            type="button"
                            onClick={() => onEditRoutine(routine)}
                            className="min-h-[40px] text-xs font-medium text-[#6B2D5C] dark:text-[#DBA3CE] underline underline-offset-4"
                          >
                            {tr('تعديل المهمة', 'Edit Routine')}
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-6 pt-6 border-t border-[#EEF0F3] dark:border-[#242A33]">
            <TodayAdhkarWidget
              selectedDateKey={selectedDateKey}
              onOpenHisn={onGoToAdhkar}
            />
          </div>
        </section>

        {/* Secondary 4 Columns: Hydration & Daily Check-In */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Hydration Card */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                  {tr('شرب الماء', 'Hydration')}
                </h2>
                <p className="mt-0.5 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr('الهدف اليومي', 'Daily goal')}{' '}
                  <span className="font-mono tabular-nums">{log.waterGoal}</span>{' '}
                  {tr('أكواب', 'cups')}
                </p>
              </div>
              <Droplets
                className="h-5 w-5 text-[#6B2D5C] dark:text-[#DBA3CE] shrink-0"
                strokeWidth={1.75}
              />
            </div>

            <div className="mt-5 flex items-center justify-between gap-4">
              <div dir="ltr" className="flex items-baseline">
                <span className="font-mono text-3xl font-medium tabular-nums text-[#181D24] dark:text-[#F1F4F8]">
                  {log.waterGlasses}
                </span>
                <span className="ml-1.5 font-mono text-sm text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
                  / {log.waterGoal}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateWater(-1)}
                  disabled={log.waterGlasses <= 0}
                  aria-label={tr('إنقاص كوب ماء', 'Decrease water cup')}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DCE0E6] dark:border-[#2E3540] text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] disabled:opacity-40 transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateWater(1)}
                  aria-label={tr('إضافة كوب ماء', 'Add water cup')}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#6B2D5C] text-white hover:bg-[#552349] active:scale-95 transition-all dark:bg-[#8E437C] dark:hover:bg-[#7A376A]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EFF2F5] dark:bg-[#232931]">
              <div
                className="h-full rounded-full bg-[#6B2D5C] dark:bg-[#C984B8] transition-[width] duration-200"
                style={{ width: `${waterProgress}%` }}
              />
            </div>
          </div>

          {/* Daily Check-In Card */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('تسجيل الشعور اليومي', 'Daily Check-In')}
              </h2>
              <p className="mt-0.5 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('يُحفظ تلقائياً في سجل يومياتك.', 'Automatically saved to your journal.')}
              </p>
            </div>

            {/* Mood Selection */}
            <div>
              <span className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-2">
                {tr('المزاج', 'Mood')}
              </span>
              <div className="flex flex-wrap gap-2">
                {MOOD_OPTIONS.map((mood) => {
                  const active = log.mood === mood;
                  return (
                    <button
                      key={mood}
                      type="button"
                      onClick={() => onUpdateCheckIn({ mood })}
                      aria-pressed={active}
                      className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#6B2D5C] text-white dark:bg-[#8E437C]'
                          : 'bg-[#EFF2F5] text-[#374151] hover:bg-[#E4E8EE] dark:bg-[#1E232A] dark:text-[#CBD5E1] dark:hover:bg-[#272E37]'
                      }`}
                    >
                      {getMoodLabel(mood, user.gender, lang)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Energy Level */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr('مستوى الطاقة', 'Energy Level')}
                </span>
                <span className="font-mono text-xs text-[#5B6472] dark:text-[#9BA4B2] tabular-nums" dir="ltr">
                  {log.energyLevel ? `${log.energyLevel}/5` : '—'}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((level) => {
                  const active = log.energyLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => onUpdateCheckIn({ energyLevel: level })}
                      aria-pressed={active}
                      className={`min-h-[40px] rounded-xl font-mono text-xs font-medium tabular-nums transition-colors ${
                        active
                          ? 'bg-[#181D24] text-white dark:bg-[#F1F4F8] dark:text-[#14181D]'
                          : 'bg-[#EFF2F5] text-[#374151] hover:bg-[#E4E8EE] dark:bg-[#1E232A] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reflection Note */}
            <div>
              <label
                htmlFor="daily-reflection-input"
                className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-2"
              >
                {tr('ملاحظة اليوم', "Today's Note")}
              </label>
              <textarea
                id="daily-reflection-input"
                rows={3}
                value={log.reflection}
                onChange={(e) => onUpdateCheckIn({ reflection: e.target.value })}
                placeholder={
                  isEn
                    ? 'A happy moment or gratitude you want to remember from today...'
                    : user.gender === 'male'
                      ? 'لحظة جميلة أو امتنان تودّ تذكّره من يومك...'
                      : 'لحظة جميلة أو امتنان تودّين تذكّره من يومك...'
                }
                className="w-full rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2.5 text-sm leading-relaxed text-[#181D24] dark:text-[#F1F4F8] placeholder:text-[#8E97A6] focus:border-[#6B2D5C] focus:outline-none"
              />
            </div>

            {/* Profile & Phase Quiet Note */}
            <div
              className={`rounded-2xl p-4 ${
                user.gender !== 'male' && user.cycleTrackingEnabled
                  ? phaseData.surfaceTintClass
                  : 'bg-[#F7F8FA] dark:bg-[#1E232A]'
              }`}
            >
              {user.gender !== 'male' && user.cycleTrackingEnabled ? (
                <>
                  <p className={`text-xs font-semibold ${phaseData.accentTextClass}`}>
                    {phaseData.label} <span aria-hidden="true">·</span> {phaseData.dayRange}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#374151] dark:text-[#CBD5E1]">
                    {phaseData.energyNote}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                    {getUserGoalLabel(user.goal, user.gender, lang)}
                  </p>
                  <p className="mt-1 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                    {user.gender === 'male' ? (
                      <>
                        {tr('الاستيقاظ', 'Wake-up')}{' '}
                        <span className="font-mono tabular-nums" dir="ltr">
                          {user.wakeUpTime}
                        </span>{' '}
                        <span aria-hidden="true">·</span> {tr('النوم', 'Sleep')}{' '}
                        <span className="font-mono tabular-nums" dir="ltr">
                          {user.sleepTime}
                        </span>
                      </>
                    ) : (
                      <>
                        {getSkinTypeLabel(user.skinType, lang)} <span aria-hidden="true">·</span>{' '}
                        {tr('الاستيقاظ', 'Wake-up')}{' '}
                        <span className="font-mono tabular-nums" dir="ltr">
                          {user.wakeUpTime}
                        </span>
                      </>
                    )}
                  </p>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
