import { useMemo, useState } from 'react';
import {
  addDays,
  calculateCycleDay,
  CATEGORY_META,
  DAY_LABELS_SHORT,
  EDITORIAL_IMAGES,
  PHASE_GUIDANCE,
  toDateKey,
} from '../data/defaults';
import {
  CyclePhase,
  CycleSettings,
  DailyLog,
  Gender,
  RoutineCategory,
  RoutineItem,
} from '../types/routine';
import { EditorialImage } from './EditorialImage';
import { CycleTrackerView } from './CycleTrackerView';

interface RhythmViewProps {
  routines: RoutineItem[];
  logs: Record<string, DailyLog>;
  cycle: CycleSettings;
  cycleTrackingEnabled: boolean;
  gender?: Gender;
  onToggleCycleTracking: (enabled: boolean) => void;
  onUpdateCycle: (patch: Partial<CycleSettings>) => void;
}

const PHASES: { id: CyclePhase; label: string }[] = [
  { id: 'menstrual', label: 'الحيض' },
  { id: 'follicular', label: 'الجريبية' },
  { id: 'ovulatory', label: 'الإباضة' },
  { id: 'luteal', label: 'الأصفرية' },
];

export function RhythmView({
  routines,
  logs,
  cycle,
  cycleTrackingEnabled,
  gender = 'female',
  onToggleCycleTracking,
  onUpdateCycle,
}: RhythmViewProps) {
  const today = useMemo(() => new Date(), []);
  const cycleStatus = useMemo(
    () => calculateCycleDay(cycle.lastPeriodStart, cycle.cycleLengthDays, today),
    [cycle.lastPeriodStart, cycle.cycleLengthDays, today]
  );

  const [inspectedPhase, setInspectedPhase] = useState<CyclePhase>(cycleStatus.phase);
  const activeGuidance = PHASE_GUIDANCE[inspectedPhase];

  // Real 14-day consistency metrics derived strictly from persisted logs & enabled routines
  const last14Days = useMemo(() => {
    return Array.from({ length: 14 }, (_, idx) => {
      const date = addDays(today, idx - 13);
      const key = toDateKey(date);
      const dow = date.getDay();
      const scheduled = routines.filter(
        (r) => r.enabled && r.daysOfWeek.includes(dow)
      );
      const log = logs[key];
      const completed = log
        ? scheduled.filter((r) => log.completedRoutineIds.includes(r.id)).length
        : 0;
      const ratio = scheduled.length > 0 ? completed / scheduled.length : 0;
      return {
        date,
        key,
        label: date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' }),
        shortDay: DAY_LABELS_SHORT[dow],
        completed,
        total: scheduled.length,
        ratio,
      };
    });
  }, [today, routines, logs]);

  // Consecutive days with >= 1 completed routine
  const currentStreak = useMemo(() => {
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const key = toDateKey(addDays(today, -i));
      const completedCount = logs[key]?.completedRoutineIds.length ?? 0;
      if (completedCount > 0) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  }, [today, logs]);

  // 7-category breakdown over the last 14 days
  const categoryStats = useMemo(() => {
    const totals: Record<RoutineCategory, { done: number; scheduled: number }> = {
      RELIGIOUS: { done: 0, scheduled: 0 },
      SKINCARE: { done: 0, scheduled: 0 },
      NUTRITION: { done: 0, scheduled: 0 },
      FITNESS: { done: 0, scheduled: 0 },
      WORK: { done: 0, scheduled: 0 },
      SLEEP: { done: 0, scheduled: 0 },
      SELF_CARE: { done: 0, scheduled: 0 },
    };

    for (let i = 0; i < 14; i++) {
      const date = addDays(today, -i);
      const key = toDateKey(date);
      const dow = date.getDay();
      const completedIds = new Set(logs[key]?.completedRoutineIds ?? []);
      routines.forEach((r) => {
        if (r.enabled && r.daysOfWeek.includes(dow)) {
          totals[r.category].scheduled += 1;
          if (completedIds.has(r.id)) {
            totals[r.category].done += 1;
          }
        }
      });
    }

    return (
      Object.entries(totals) as [RoutineCategory, { done: number; scheduled: number }][]
    )
      .filter(([, v]) => v.scheduled > 0)
      .sort((a, b) => b[1].done / b[1].scheduled - a[1].done / a[1].scheduled);
  }, [today, routines, logs]);

  const totalCompleted14d = last14Days.reduce((s, d) => s + d.completed, 0);
  const totalScheduled14d = last14Days.reduce((s, d) => s + d.total, 0);
  const overall14dRate =
    totalScheduled14d > 0 ? Math.round((totalCompleted14d / totalScheduled14d) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
            الإيقاع والاستمرارية
          </h1>
          <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
            {gender === 'female'
              ? 'تابعي التزامك الحقيقي خلال آخر 14 يوماً ووائمي عاداتك مع طاقتك الشهرية.'
              : 'تابع التزامك الحقيقي خلال آخر 14 يوماً وحافظ على استمرارية عاداتك اليومية.'}
          </p>
        </div>

        {/* Cycle Tracking Toggle matching User.cycleTrackingEnabled */}
        <div className="inline-flex items-center gap-3 rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] px-4 py-2.5 self-start sm:self-auto">
          <span className="text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] whitespace-nowrap">
            تتبع الدورة الشهرية
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={cycleTrackingEnabled}
            onClick={() => onToggleCycleTracking(!cycleTrackingEnabled)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              cycleTrackingEnabled
                ? 'bg-[#6B2D5C] dark:bg-[#8E437C]'
                : 'bg-[#CBD2DC] dark:bg-[#38414E]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                cycleTrackingEnabled ? '-translate-x-1' : '-translate-x-6'
              }`}
            />
          </button>
        </div>
      </div>

      {/* 14-Day Real Consistency & 7-Category Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5 border-b border-[#EEF0F3] dark:border-[#242A33]">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                استمرارية آخر 14 يوماً
              </h2>
              <p className="mt-0.5 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                محسوبة بدقة من سجل إنجازك اليومي المحفوظ على جهازك.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
              <span>
                السلسلة الحالية:{' '}
                <strong className="font-mono text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
                  {currentStreak} أيام
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                المعدل:{' '}
                <strong className="font-mono text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
                  {overall14dRate}%
                </strong>
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-7 gap-2.5">
            {last14Days.map((day) => {
              const toneClass =
                day.ratio >= 0.85
                  ? 'bg-[#6B2D5C] text-white dark:bg-[#9D508A]'
                  : day.ratio >= 0.5
                    ? 'bg-[#C496B9] text-[#181D24] dark:bg-[#5B2E51] dark:text-[#F1F4F8]'
                    : day.ratio > 0
                      ? 'bg-[#EFE2EB] text-[#4A2040] dark:bg-[#2F1D2B] dark:text-[#DBA3CE]'
                      : 'bg-[#EFF2F5] text-[#646E7D] dark:bg-[#1E232A] dark:text-[#7E8796]';

              return (
                <div
                  key={day.key}
                  title={`${day.label}: ${day.completed}/${day.total} مهام`}
                  className={`flex flex-col items-center justify-center rounded-2xl py-3 px-1 ${toneClass}`}
                >
                  <span className="text-[11px] opacity-85">{day.shortDay}</span>
                  <span
                    className="mt-0.5 font-mono text-xs font-medium tabular-nums"
                    dir="ltr"
                  >
                    {day.completed}/{day.total}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6">
          <h2 className="font-display text-xl font-semibold text-[#181D24] dark:text-[#F1F4F8]">
            توزيع الإنجاز حسب التصنيف
          </h2>
          <p className="mt-0.5 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
            نسبة الالتزام في كل مجال خلال الأسبوعين الماضيين.
          </p>

          <div className="mt-5 space-y-4">
            {categoryStats.map(([category, stat]) => {
              const pct = Math.round((stat.done / Math.max(1, stat.scheduled)) * 100);
              const meta = CATEGORY_META[category];
              return (
                <div key={category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#181D24] dark:text-[#E8EDF4]">
                      {meta.label}
                    </span>
                    <span
                      className="font-mono text-[#5B6472] dark:text-[#9BA4B2] tabular-nums"
                      dir="ltr"
                    >
                      {stat.done}/{stat.scheduled} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFF2F5] dark:bg-[#232931]">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{ width: `${pct}%`, backgroundColor: meta.colorHex }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Conditional Cycle Tracker & Phase-Aligned Guide */}
      {cycleTrackingEnabled ? (
        <CycleTrackerView cycle={cycle} onUpdateCycle={onUpdateCycle} />
      ) : (
        <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              تتبع الدورة الشهرية متوقف حالياً
            </h2>
            <p className="mt-1 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
              يمكنك تفعيله في أي وقت لعرض إرشادات الطاقة والعناية المتوافقة مع مراحل دورتك.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleCycleTracking(true)}
            className="min-h-[44px] rounded-xl bg-[#6B2D5C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#552349] transition-colors whitespace-nowrap shrink-0 dark:bg-[#8E437C] dark:hover:bg-[#7A376A]"
          >
            تفعيل التتبع
          </button>
        </section>
      )}
    </div>
  );
}
