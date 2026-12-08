import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Check,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Lock,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  addDays,
  calculateRoutineStreak,
  getCategoryLabel,
  getDayLabelsShort,
  resolveCategoryMeta,
  toDateKey,
} from '../data/defaults';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CategoryConfig,
  DailyLog,
  FocusSessionLog,
  Gender,
  RoutineItem,
  WorkoutLog,
} from '../types/routine';
import {
  computeAdhkarStats,
  loadChallengeSettings,
  saveChallengeSettings,
} from '../utils/adhkarChallenges';

interface StatsHubViewProps {
  gender?: Gender;
  logs?: Record<string, DailyLog>;
  routines?: RoutineItem[];
  workoutLogs?: WorkoutLog[];
  focusSessions?: FocusSessionLog[];
  dailyWaterGoal?: number;
  categories?: Record<string, CategoryConfig>;
  onOpenAdhkar?: () => void;
}

const DAILY_TARGET_PRESETS = [33, 66, 100, 300];

export function StatsHubView({
  gender = 'male',
  logs = {},
  routines = [],
  workoutLogs = [],
  focusSessions = [],
  dailyWaterGoal = 8,
  categories,
  onOpenAdhkar,
}: StatsHubViewProps) {
  const { lang, isEn, tr } = useLanguage();
  const [challengeSettings, setChallengeSettings] = useState(() => loadChallengeSettings());
  const [refreshTick, setRefreshTick] = useState(0);

  // تحديث إحصائيات التسبيح تلقائياً عند استخدام العداد العائم
  useEffect(() => {
    const id = window.setInterval(() => {
      setRefreshTick((t) => t + 1);
    }, 2000);
    return () => window.clearInterval(id);
  }, []);

  const adhkarStats = useMemo(
    () => computeAdhkarStats(challengeSettings, lang),
    [challengeSettings, refreshTick, lang]
  );

  const handleChangeDailyTarget = (target: number) => {
    const next = { ...challengeSettings, dailyTarget: target };
    setChallengeSettings(next);
    saveChallengeSettings(next);
  };

  const dayLabelsShort = getDayLabelsShort(lang);

  // حساب الإحصائيات الأسبوعية الحقيقية للروتين والماء والتمارين والتركيز خلال آخر 7 أيام
  const weeklyStats = useMemo(() => {
    const today = new Date();
    const enabledRoutines = routines.filter((r) => r.enabled);
    const weekLabels: string[] = [];
    const routinePoints: number[] = [];
    const waterSeries: { label: string; glasses: number; goal: number; pct: number }[] = [];
    const workoutSeries: { label: string; count: number; calories: number }[] = [];

    let waterSum = 0;
    let totalDone = 0;
    let totalScheduled = 0;
    let totalWorkouts = 0;
    let totalCalories = 0;
    let totalFocusMinutes = 0;

    const sevenDayKeys = new Set<string>();

    for (let i = -6; i <= 0; i++) {
      const d = addDays(today, i);
      const key = toDateKey(d);
      sevenDayKeys.add(key);
      const dow = d.getDay();
      const label = dayLabelsShort[dow];
      weekLabels.push(label);

      // 1. الروتين
      const scheduled = enabledRoutines.filter((r) => r.daysOfWeek.includes(dow));
      const log = logs[key];
      const doneCount = log
        ? scheduled.filter((r) => log.completedRoutineIds.includes(r.id)).length
        : 0;

      if (scheduled.length > 0) {
        routinePoints.push(doneCount / scheduled.length);
        totalDone += doneCount;
        totalScheduled += scheduled.length;
      } else {
        routinePoints.push(0);
      }

      // 2. الماء
      const glasses = log?.waterGlasses ?? 0;
      const goal = log?.waterGoal ?? dailyWaterGoal;
      waterSum += glasses;
      waterSeries.push({
        label,
        glasses,
        goal,
        pct: Math.min(100, Math.round((glasses / Math.max(1, goal)) * 100)),
      });

      // 3. التمارين
      const dayWorkouts = workoutLogs.filter((w) => w.date === key);
      const dayCalories = dayWorkouts.reduce((acc, w) => acc + (w.calories || 0), 0);
      totalWorkouts += dayWorkouts.length;
      totalCalories += dayCalories;
      workoutSeries.push({
        label,
        count: dayWorkouts.length,
        calories: dayCalories,
      });
    }

    // 4. دقائق التركيز (بومودورو) خلال آخر 7 أيام
    for (const session of focusSessions) {
      if (sevenDayKeys.has(session.date) && session.mode === 'focus') {
        totalFocusMinutes += session.durationMinutes;
      }
    }

    const commitmentPct =
      totalScheduled > 0 ? Math.round((totalDone / totalScheduled) * 100) : 0;
    const avgWater = (waterSum / 7).toFixed(1);
    const routineStreak = calculateRoutineStreak(logs, routines);

    return {
      weeklyProgress: routinePoints,
      weekLabels,
      waterSeries,
      workoutSeries,
      commitmentPct,
      avgWater,
      waterSum,
      totalDone,
      totalScheduled,
      totalWorkouts,
      totalCalories,
      totalFocusMinutes,
      routineStreak,
    };
  }, [logs, routines, workoutLogs, focusSessions, dailyWaterGoal, dayLabelsShort]);

  // تفصيل الالتزام الحقيقي حسب التصنيف خلال آخر 7 أيام
  const categoryBreakdown = useMemo(() => {
    const today = new Date();
    const enabledRoutines = routines.filter((r) => r.enabled);
    const catKeys = Array.from(
      new Set([
        ...enabledRoutines.map((r) => r.category),
        ...(categories ? Object.keys(categories) : []),
      ])
    );

    return catKeys
      .map((catKey) => {
        const catRoutines = enabledRoutines.filter((r) => r.category === catKey);
        let scheduled = 0;
        let done = 0;
        for (let i = -6; i <= 0; i++) {
          const d = addDays(today, i);
          const dow = d.getDay();
          const dayLog = logs[toDateKey(d)];
          for (const r of catRoutines) {
            if (r.daysOfWeek.includes(dow)) {
              scheduled += 1;
              if (dayLog?.completedRoutineIds.includes(r.id)) {
                done += 1;
              }
            }
          }
        }
        const meta = resolveCategoryMeta(catKey, categories);
        return {
          key: catKey,
          name: getCategoryLabel(catKey, gender, categories, lang),
          value: scheduled > 0 ? done / scheduled : 0,
          done,
          scheduled,
          color: meta.colorHex,
        };
      })
      .filter((item) => item.scheduled > 0);
  }, [routines, logs, gender, categories, lang]);

  const sevenDayChallenge = adhkarStats.challenges.find((c) => c.id === 'streak_7');
  const todayTargetPct = Math.min(
    100,
    Math.round((adhkarStats.todayTotal / Math.max(1, adhkarStats.dailyTarget)) * 100)
  );
  const maxWorkoutCount = Math.max(1, ...weeklyStats.workoutSeries.map((d) => d.count));

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-16">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
          {tr('الإحصائيات والأوسمة 📊', 'Stats & Badges 📊')}
        </h1>
        <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
          {tr(
            'متابعة دقيقة لسلسلة أيامك المتتالية، تحديات الأذكار والتسبيح، والأوسمة المنجزة.',
            'Track your consecutive streaks, adhkar & tasbeeh challenges, and earned badges.'
          )}
        </p>
      </div>

      {/* بطاقات المؤشرات الأسبوعية الحقيقية */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-[#EF5350]/10 border border-[#EF5350]/20 p-5 space-y-2">
          <Flame className="h-6 w-6 text-[#EF5350]" />
          <p className="font-mono text-2xl font-bold text-[#EF5350] tabular-nums">
            {weeklyStats.routineStreak}
          </p>
          <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
            {tr('سلسلة أيام الروتين', 'Routine Day Streak')}
          </p>
        </div>

        <div className="rounded-3xl bg-[#66BB6A]/10 border border-[#66BB6A]/20 p-5 space-y-2">
          <TrendingUp className="h-6 w-6 text-[#66BB6A]" />
          <p className="font-mono text-2xl font-bold text-[#66BB6A] tabular-nums">
            {weeklyStats.commitmentPct}%
          </p>
          <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
            {tr(
              `التزام الأسبوع (${weeklyStats.totalDone}/${weeklyStats.totalScheduled})`,
              `Weekly Consistency (${weeklyStats.totalDone}/${weeklyStats.totalScheduled})`
            )}
          </p>
        </div>

        <div className="rounded-3xl bg-[#03A9F4]/10 border border-[#03A9F4]/20 p-5 space-y-2">
          <Zap className="h-6 w-6 text-[#03A9F4]" />
          <p className="font-mono text-2xl font-bold text-[#03A9F4] tabular-nums">
            {weeklyStats.avgWater}
          </p>
          <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
            {tr('متوسط الماء/يوم', 'Avg Water / Day')}
          </p>
        </div>

        <div className="rounded-3xl bg-[#9F7AEA]/10 border border-[#9F7AEA]/20 p-5 space-y-2">
          <Award className="h-6 w-6 text-[#9F7AEA]" />
          <p className="font-mono text-2xl font-bold text-[#9F7AEA] tabular-nums">
            {adhkarStats.unlockedCount} / {adhkarStats.challenges.length}
          </p>
          <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
            {tr(
              `أوسمة الذكر (${adhkarStats.currentStreak}ي)`,
              `Dhikr Badges (${adhkarStats.currentStreak}d)`
            )}
          </p>
        </div>
      </div>

      {/* 7-Day Adhkar & Tasbeeh Challenge Spotlight */}
      <section
        aria-label={tr('تحدي الـ 7 أيام للأذكار والتسبيح', '7-Day Adhkar & Tasbeeh Challenge')}
        className="rounded-3xl bg-white dark:bg-[#171B20] border border-teal-500/35 p-6 space-y-5 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EEF0F3] dark:border-[#242A33]">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500/15 text-2xl shrink-0">
              {sevenDayChallenge?.unlocked ? '🏅' : '📿'}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
                  {tr('تحدي الـ 7 أيام للأذكار والتسبيح', '7-Day Adhkar & Tasbeeh Challenge')}
                </h2>
                {sevenDayChallenge?.unlocked && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-300 border border-amber-500/30">
                    <Trophy className="w-3 h-3" />
                    <span>{tr('مكتمل — وسام حافظ الذكر', 'Completed — Dhikr Keeper Badge')}</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] mt-0.5">
                {tr(
                  'أنجز هدفك اليومي من التسبيح والأذكار لمدة 7 أيام لنيل وسام الإنجاز الأسبوعي.',
                  'Complete your daily tasbeeh and adhkar goal for 7 days to earn the weekly achievement badge.'
                )}
              </p>
            </div>
          </div>

          {onOpenAdhkar && (
            <button
              type="button"
              onClick={onOpenAdhkar}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
            >
              {tr('ابدأ التسبيح الآن', 'Start Tasbeeh Now')}
            </button>
          )}
        </div>

        {/* Daily Goal Selector & Today's Live Progress */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#181D24] dark:text-[#F1F4F8]">
              <Target className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>{tr('هدف اليوم:', "Today's Goal:")}</span>
              <span className="font-mono text-teal-600 dark:text-teal-400 tabular-nums">
                {adhkarStats.todayTotal} / {adhkarStats.dailyTarget}
              </span>
              <span className="text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2]">
                ({todayTargetPct}%)
              </span>
            </div>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
              {tr('الإجمالي التراكمي المحفوظ:', 'Saved lifetime total:')}{' '}
              <strong className="font-mono">{adhkarStats.allTimeTotal}</strong>{' '}
              {tr('تسبيحة', 'tasbeeh')}
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2] ${isEn ? 'mr-1' : 'ml-1'}`}>
              {tr('الهدف اليومي:', 'Daily Goal:')}
            </span>
            {DAILY_TARGET_PRESETS.map((preset) => {
              const active = adhkarStats.dailyTarget === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleChangeDailyTarget(preset)}
                  className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-white dark:bg-[#1C2128] border border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>

        {/* 7-Day Stamps Grid */}
        <div className="grid grid-cols-7 gap-2">
          {adhkarStats.sevenDaySlots.map((slot) => (
            <div
              key={slot.dateKey}
              className={`flex flex-col items-center justify-between rounded-2xl border p-2.5 text-center transition-all ${
                slot.completed
                  ? 'bg-teal-500/12 border-teal-500/45 text-teal-700 dark:text-teal-300'
                  : slot.isToday
                    ? 'bg-amber-500/8 border-amber-500/40 text-[#181D24] dark:text-[#F1F4F8]'
                    : 'bg-[#F8F9FB] dark:bg-[#12161B] border-[#E6E8EC] dark:border-[#262C34] text-[#5B6472] dark:text-[#9BA4B2]'
              }`}
            >
              <span className="text-[10px] font-bold truncate w-full">{slot.dayName}</span>
              <span
                className={`my-2 flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-xs font-bold ${
                  slot.completed
                    ? 'bg-teal-600 border-teal-600 text-white'
                    : slot.isToday
                      ? 'border-amber-500 text-amber-600 dark:text-amber-400'
                      : 'border-[#D5DBE3] dark:border-[#323A46] text-[#7A8494]'
                }`}
              >
                {slot.completed ? <Check className="w-4 h-4" strokeWidth={2.75} /> : slot.dayIndex}
              </span>
              <span className="font-mono text-[10px] font-semibold tabular-nums">
                {slot.count}
              </span>
            </div>
          ))}
        </div>

        {/* 7-Day Summary Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              {tr('تقدم تحدي الـ 7 أيام', '7-Day Challenge Progress')}
            </span>
            <span className="font-mono font-bold text-teal-600 dark:text-teal-400 tabular-nums">
              {tr(
                `${adhkarStats.sevenDayCompletedCount} / 7 أيام مكتملة`,
                `${adhkarStats.sevenDayCompletedCount} / 7 days completed`
              )}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EEF0F3] dark:bg-[#232931]">
            <div
              className="h-full rounded-full bg-teal-600 transition-all duration-300"
              style={{
                width: `${Math.round((adhkarStats.sevenDayCompletedCount / 7) * 100)}%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Earned Badges & Challenges Cabinet */}
      <section
        aria-label={tr('الأوسمة وتحديات الأذكار', 'Badges & Adhkar Challenges')}
        className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h2 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              {tr(
                `أوسمة وتحديات الأذكار (${adhkarStats.unlockedCount} / ${adhkarStats.challenges.length})`,
                `Badges & Adhkar Challenges (${adhkarStats.unlockedCount} / ${adhkarStats.challenges.length})`
              )}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {adhkarStats.challenges.map((challenge) => {
            const pct = Math.min(
              100,
              Math.round((challenge.current / Math.max(1, challenge.target)) * 100)
            );
            return (
              <div
                key={challenge.id}
                className={`rounded-2xl border p-4 space-y-3 transition-all ${
                  challenge.unlocked
                    ? 'bg-amber-500/8 dark:bg-amber-500/10 border-amber-500/40 shadow-xs'
                    : 'bg-[#F8F9FB] dark:bg-[#12161B] border-[#E6E8EC] dark:border-[#262C34]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl ${
                        challenge.unlocked ? 'shadow-xs' : 'opacity-60 grayscale'
                      }`}
                      style={{ backgroundColor: `${challenge.accentHex}20` }}
                    >
                      {challenge.badgeEmoji}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8]">
                        {challenge.title}
                      </p>
                      <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] mt-0.5 leading-snug">
                        {challenge.description}
                      </p>
                    </div>
                  </div>

                  {challenge.unlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                      <Award className="w-3 h-3" />
                      <span>{tr('مكتمل', 'Unlocked')}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-black/5 dark:bg-white/10 px-2 py-1 text-[10px] font-semibold text-[#5B6472] dark:text-[#9BA4B2] shrink-0">
                      <Lock className="w-3 h-3" />
                      <span>{tr('قيد التقدم', 'In Progress')}</span>
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className="font-bold"
                      style={{ color: challenge.unlocked ? challenge.accentHex : undefined }}
                    >
                      {challenge.badgeTitle}
                    </span>
                    <span className="font-mono font-bold tabular-nums text-[#5B6472] dark:text-[#9BA4B2]">
                      {challenge.current} / {challenge.target} {challenge.unitLabel}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E8ED] dark:bg-[#232931]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: challenge.unlocked ? '#10B981' : challenge.accentHex,
                      }}
                    />
                  </div>
                  {challenge.unlocked && challenge.unlockedDate && (
                    <p className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
                      {tr('تم نيل الوسام بتاريخ', 'Earned on')}{' '}
                      <span className="font-mono">{challenge.unlockedDate}</span>
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* التقدم الأسبوعي للروتين */}
      <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
            {tr('التقدم الأسبوعي للروتين والمهام', 'Weekly Routine & Task Progress')}
          </h2>
          <span className="font-mono text-xs text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
            {weeklyStats.totalDone} / {weeklyStats.totalScheduled} {tr('مهمة', 'tasks')}
          </span>
        </div>
        <div className="grid grid-cols-7 gap-2 pt-4 items-end h-40">
          {weeklyStats.weeklyProgress.map((val, idx) => (
            <div key={idx} className="flex flex-col items-center justify-end h-full gap-2">
              <span className="font-mono text-xs font-medium tabular-nums text-[#5B6472] dark:text-[#9BA4B2]">
                {Math.round(val * 100)}%
              </span>
              <div className="w-full max-w-[32px] bg-[#EEF0F3] dark:bg-[#232931] rounded-t-xl overflow-hidden h-28 flex items-end">
                <div
                  className="w-full bg-[#6B46C1] rounded-t-xl transition-all duration-300"
                  style={{ height: `${val > 0 ? Math.max(12, val * 100) : 4}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-[#5B6472] dark:text-[#9BA4B2]">
                {weeklyStats.weekLabels[idx]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* إحصائيات الماء والتمارين الأسبوعية */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* رسم أسبوعي للماء */}
        <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-[#2F79B8] dark:text-[#8BC2F0]" />
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('أكواب الماء خلال الأسبوع', 'Water Cups This Week')}
              </h2>
            </div>
            <span className="font-mono text-xs font-semibold text-[#2F79B8] dark:text-[#8BC2F0] tabular-nums">
              {weeklyStats.waterSum} {tr('كوب', 'cups')}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-2 pt-2 items-end h-36">
            {weeklyStats.waterSeries.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center justify-end h-full gap-1.5">
                <span className="font-mono text-[11px] font-medium tabular-nums text-[#5B6472] dark:text-[#9BA4B2]">
                  {item.glasses}
                </span>
                <div className="w-full max-w-[26px] bg-[#EEF0F3] dark:bg-[#232931] rounded-t-lg overflow-hidden h-24 flex items-end">
                  <div
                    className="w-full bg-[#2F79B8] dark:bg-[#60A5FA] rounded-t-lg transition-all duration-300"
                    style={{ height: `${item.glasses > 0 ? Math.max(10, item.pct) : 4}%` }}
                  />
                </div>
                <span className="text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* رسم أسبوعي للتمارين والتركيز */}
        <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-[#3B8A5E] dark:text-[#8AD4AA]" />
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('التمارين والسعرات الأسبوعية', 'Weekly Workouts & Calories')}
              </h2>
            </div>
            <span className="font-mono text-xs font-semibold text-[#3B8A5E] dark:text-[#8AD4AA] tabular-nums">
              {weeklyStats.totalWorkouts} {tr('تمرين', 'workouts')} · {weeklyStats.totalCalories}{' '}
              {tr('سعرة', 'kcal')}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-2 pt-2 items-end h-36">
            {weeklyStats.workoutSeries.map((item, idx) => {
              const barPct = Math.round((item.count / maxWorkoutCount) * 100);
              return (
                <div key={idx} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="font-mono text-[11px] font-medium tabular-nums text-[#5B6472] dark:text-[#9BA4B2]">
                    {item.count}
                  </span>
                  <div className="w-full max-w-[26px] bg-[#EEF0F3] dark:bg-[#232931] rounded-t-lg overflow-hidden h-24 flex items-end">
                    <div
                      className="w-full bg-[#3B8A5E] dark:bg-[#52B788] rounded-t-lg transition-all duration-300"
                      style={{ height: `${item.count > 0 ? Math.max(14, barPct) : 4}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2]">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="pt-2 border-t border-[#EEF0F3] dark:border-[#242A33] flex items-center justify-between text-xs text-[#5B6472] dark:text-[#9BA4B2]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#C26D1F] dark:text-[#F0B478]" />
              <span>
                {tr(
                  'دقائق التركيز (بومودورو) هذا الأسبوع:',
                  'Focus minutes (Pomodoro) this week:'
                )}
              </span>
            </span>
            <strong className="font-mono text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
              {weeklyStats.totalFocusMinutes} {tr('دقيقة', 'min')}
            </strong>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
          {tr('الالتزام الأسبوعي حسب الفئة', 'Weekly Consistency by Category')}
        </h2>
        {categoryBreakdown.length === 0 ? (
          <p className="text-sm text-[#5B6472] dark:text-[#9BA4B2]">
            {tr(
              'فعّل مهامك اليومية لعرض نسب الالتزام لكل فئة.',
              'Enable your daily routines to view consistency per category.'
            )}
          </p>
        ) : (
          <div className="space-y-4">
            {categoryBreakdown.map((item) => (
              <div key={item.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#181D24] dark:text-[#E8EDF4]">
                    {item.name}
                  </span>
                  <span className="font-mono text-[#5B6472] dark:text-[#9BA4B2] tabular-nums" dir="ltr">
                    {item.done}/{item.scheduled} ({Math.round(item.value * 100)}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EEF0F3] dark:bg-[#232931]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.round(item.value * 100)}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
