import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Check,
  Flame,
  Lock,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { toDateKey } from '../data/defaults';
import { DailyLog, Gender, RoutineItem } from '../types/routine';
import {
  computeAdhkarStats,
  loadChallengeSettings,
  saveChallengeSettings,
} from '../utils/adhkarChallenges';

interface StatsHubViewProps {
  gender?: Gender;
  logs?: Record<string, DailyLog>;
  routines?: RoutineItem[];
  onOpenAdhkar?: () => void;
}

const DAILY_TARGET_PRESETS = [33, 66, 100, 300];

export function StatsHubView({
  gender = 'male',
  logs = {},
  routines = [],
  onOpenAdhkar,
}: StatsHubViewProps) {
  const [challengeSettings, setChallengeSettings] = useState(() => loadChallengeSettings());
  const [refreshTick, setRefreshTick] = useState(0);

  // Keep stats synced live when user taps floating Tasbeeh widget on this screen
  useEffect(() => {
    const id = window.setInterval(() => {
      setRefreshTick((t) => t + 1);
    }, 2000);
    return () => window.clearInterval(id);
  }, []);

  const adhkarStats = useMemo(
    () => computeAdhkarStats(challengeSettings),
    [challengeSettings, refreshTick]
  );

  const handleChangeDailyTarget = (target: number) => {
    const next = { ...challengeSettings, dailyTarget: target };
    setChallengeSettings(next);
    saveChallengeSettings(next);
  };

  // Compute live routine & water metrics when logs/routines are provided
  const routineMetrics = useMemo(() => {
    const today = new Date();
    const enabledRoutines = routines.filter((r) => r.enabled);
    const weekPoints: number[] = [];
    const weekLabels: string[] = [];
    const dayLetters = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
    let waterSum = 0;
    let waterDays = 0;
    let totalDone = 0;
    let totalScheduled = 0;

    for (let i = -6; i <= 0; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const key = toDateKey(d);
      const dow = d.getDay();
      weekLabels.push(dayLetters[dow]);

      const scheduled = enabledRoutines.filter((r) => r.daysOfWeek.includes(dow));
      const log = logs[key];
      const doneCount = log
        ? scheduled.filter((r) => log.completedRoutineIds.includes(r.id)).length
        : 0;

      if (scheduled.length > 0) {
        weekPoints.push(doneCount / scheduled.length);
        totalDone += doneCount;
        totalScheduled += scheduled.length;
      } else {
        weekPoints.push(0);
      }

      if (log && log.waterGlasses > 0) {
        waterSum += log.waterGlasses;
        waterDays += 1;
      }
    }

    const commitmentPct =
      totalScheduled > 0 ? Math.round((totalDone / totalScheduled) * 100) : 85;
    const avgWater = waterDays > 0 ? (waterSum / waterDays).toFixed(1) : '6.2';

    return {
      weeklyProgress:
        totalScheduled > 0 ? weekPoints : [0.6, 0.8, 0.4, 1.0, 0.7, 0.9, 0.5],
      weekLabels:
        totalScheduled > 0 ? weekLabels : ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'],
      commitmentPct,
      avgWater,
    };
  }, [logs, routines]);

  const categoryBreakdown = [
    {
      name: 'ديني وأذكار',
      value: Math.min(1, Math.max(0.15, adhkarStats.todayTotal / Math.max(1, adhkarStats.dailyTarget))),
      color: '#9F7AEA',
    },
    {
      name: gender === 'male' ? 'العناية الشخصية' : 'العناية بالبشرة',
      value: 0.7,
      color: gender === 'male' ? '#26A69A' : '#F06292',
    },
    { name: 'الرياضة والحركة', value: 0.55, color: '#42A5F5' },
    { name: 'التغذية والماء', value: 0.9, color: '#66BB6A' },
    { name: 'العمل والتركيز', value: 0.75, color: '#FB8C00' },
  ];

  const sevenDayChallenge = adhkarStats.challenges.find((c) => c.id === 'streak_7');
  const todayTargetPct = Math.min(
    100,
    Math.round((adhkarStats.todayTotal / Math.max(1, adhkarStats.dailyTarget)) * 100)
  );

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-16">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
          الإحصائيات والأوسمة 📊
        </h1>
        <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
          متابعة دقيقة لسلسلة أيامك المتتالية، تحديات الأذكار والتسبيح، والأوسمة المنجزة.
        </p>
      </div>

      {/* Streak & Score Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-[#EF5350]/10 border border-[#EF5350]/20 p-5 space-y-2">
          <Flame className="h-6 w-6 text-[#EF5350]" />
          <p className="font-mono text-2xl font-bold text-[#EF5350] tabular-nums">
            {adhkarStats.currentStreak}
          </p>
          <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">سلسلة أيام الذكر</p>
        </div>

        <div className="rounded-3xl bg-[#66BB6A]/10 border border-[#66BB6A]/20 p-5 space-y-2">
          <TrendingUp className="h-6 w-6 text-[#66BB6A]" />
          <p className="font-mono text-2xl font-bold text-[#66BB6A] tabular-nums">
            {routineMetrics.commitmentPct}%
          </p>
          <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">معدل الالتزام</p>
        </div>

        <div className="rounded-3xl bg-[#03A9F4]/10 border border-[#03A9F4]/20 p-5 space-y-2">
          <Zap className="h-6 w-6 text-[#03A9F4]" />
          <p className="font-mono text-2xl font-bold text-[#03A9F4] tabular-nums">
            {routineMetrics.avgWater}
          </p>
          <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">متوسط الماء/يوم</p>
        </div>

        <div className="rounded-3xl bg-[#9F7AEA]/10 border border-[#9F7AEA]/20 p-5 space-y-2">
          <Award className="h-6 w-6 text-[#9F7AEA]" />
          <p className="font-mono text-2xl font-bold text-[#9F7AEA] tabular-nums">
            {adhkarStats.unlockedCount} / {adhkarStats.challenges.length}
          </p>
          <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">أوسمة التحديات</p>
        </div>
      </div>

      {/* 7-Day Adhkar & Tasbeeh Challenge Spotlight */}
      <section
        aria-label="تحدي الـ 7 أيام للأذكار والتسبيح"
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
                  تحدي الـ 7 أيام للأذكار والتسبيح
                </h2>
                {sevenDayChallenge?.unlocked && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-300 border border-amber-500/30">
                    <Trophy className="w-3 h-3" />
                    <span>مكتمل — وسام حافظ الذكر</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] mt-0.5">
                أنجز هدفك اليومي من التسبيح والأذكار لمدة 7 أيام لنيل وسام الإنجاز الأسبوعي.
              </p>
            </div>
          </div>

          {onOpenAdhkar && (
            <button
              type="button"
              onClick={onOpenAdhkar}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
            >
              ابدأ التسبيح الآن
            </button>
          )}
        </div>

        {/* Daily Goal Selector & Today's Live Progress */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#181D24] dark:text-[#F1F4F8]">
              <Target className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>هدف اليوم:</span>
              <span className="font-mono text-teal-600 dark:text-teal-400 tabular-nums">
                {adhkarStats.todayTotal} / {adhkarStats.dailyTarget}
              </span>
              <span className="text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2]">
                ({todayTargetPct}%)
              </span>
            </div>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
              الإجمالي التراكمي المحفوظ: <strong className="font-mono">{adhkarStats.allTimeTotal}</strong> تسبيحة
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2] ml-1">
              الهدف اليومي:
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
              تقدم تحدي الـ 7 أيام
            </span>
            <span className="font-mono font-bold text-teal-600 dark:text-teal-400 tabular-nums">
              {adhkarStats.sevenDayCompletedCount} / 7 أيام مكتملة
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
        aria-label="الأوسمة وتحديات الأذكار"
        className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h2 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              أوسمة وتحديات الأذكار ({adhkarStats.unlockedCount} / {adhkarStats.challenges.length})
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
                      <span>مكتمل</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-black/5 dark:bg-white/10 px-2 py-1 text-[10px] font-semibold text-[#5B6472] dark:text-[#9BA4B2] shrink-0">
                      <Lock className="w-3 h-3" />
                      <span>قيد التقدم</span>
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
                      تم نيل الوسام بتاريخ <span className="font-mono">{challenge.unlockedDate}</span>
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Progress Bar Chart */}
      <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
          التقدم الأسبوعي للروتين
        </h2>
        <div className="grid grid-cols-7 gap-2 pt-4 items-end h-40">
          {routineMetrics.weeklyProgress.map((val, idx) => (
            <div key={idx} className="flex flex-col items-center justify-end h-full gap-2">
              <span className="font-mono text-xs font-medium tabular-nums text-[#5B6472] dark:text-[#9BA4B2]">
                {Math.round(val * 100)}%
              </span>
              <div className="w-full max-w-[32px] bg-[#EEF0F3] dark:bg-[#232931] rounded-t-xl overflow-hidden h-28 flex items-end">
                <div
                  className="w-full bg-[#6B46C1] rounded-t-xl transition-all duration-300"
                  style={{ height: `${Math.max(12, val * 100)}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-[#5B6472] dark:text-[#9BA4B2]">
                {routineMetrics.weekLabels[idx]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
          حسب الفئة
        </h2>
        <div className="space-y-4">
          {categoryBreakdown.map((item) => (
            <div key={item.name} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#181D24] dark:text-[#E8EDF4]">
                  {item.name}
                </span>
                <span className="font-mono text-[#5B6472] dark:text-[#9BA4B2] tabular-nums" dir="ltr">
                  {Math.round(item.value * 100)}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EEF0F3] dark:bg-[#232931]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${item.value * 100}%`, backgroundColor: item.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
