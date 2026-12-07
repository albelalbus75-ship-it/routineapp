import { useMemo } from 'react';
import { Minus, Plus, Waves } from 'lucide-react';
import { addDays, DAY_NAMES, toDateKey } from '../data/defaults';
import { DailyLog, Gender } from '../types/routine';

interface WaterViewProps {
  logs: Record<string, DailyLog>;
  dailyWaterGoal: number;
  gender?: Gender;
  onUpdateWater: (dateKey: string, delta: number) => void;
}

export function WaterView({
  logs,
  dailyWaterGoal,
  gender = 'male',
  onUpdateWater,
}: WaterViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);
  const todayLog = logs[todayKey] ?? {
    dateKey: todayKey,
    completedRoutineIds: [],
    skippedRoutineIds: [],
    postponedRoutineIds: [],
    completedTimestamps: {},
    completedStepIds: {},
    waterGlasses: 0,
    waterGoal: dailyWaterGoal,
    reflection: '',
  };

  const currentCups = todayLog.waterGlasses;
  const goal = dailyWaterGoal;
  const progress = goal > 0 ? Math.min(1, currentCups / goal) : 0;
  const done = currentCups >= goal;

  const weeklyData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(today, i - 6);
      const key = toDateKey(d);
      const log = logs[key];
      const cups = log?.waterGlasses ?? 0;
      const dow = d.getDay();
      return {
        key,
        cups,
        dayLabel: DAY_NAMES[dow],
        isToday: key === todayKey,
      };
    });
  }, [today, todayKey, logs]);

  const maxWeeklyCups = Math.max(...weeklyData.map((w) => w.cups), goal, 1);

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
          تتبع الماء 💧
        </h1>
        <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
          {gender === 'male'
            ? 'حافظ على ترطيب جسمك طوال اليوم للنشاط وصفاء الذهن.'
            : 'حافظي على ترطيب جسمك طوال اليوم لنضارة البشرة وصفاء الذهن.'}
        </p>
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-8 flex flex-col items-center justify-center text-center shadow-sm">
        <div className="relative flex items-center justify-center w-52 h-52 sm:w-60 sm:h-60">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              strokeWidth="9"
              className="stroke-[#03A9F4]/15"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 50}
              strokeDashoffset={2 * Math.PI * 50 * (1 - progress)}
              className="stroke-[#03A9F4] transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Waves className="h-8 w-8 text-[#03A9F4] mb-1" />
            <span className="font-mono text-4xl sm:text-5xl font-bold tabular-nums text-[#03A9F4]">
              {currentCups}
            </span>
            <span className="mt-1 text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2]">
              من {goal} أكواب
            </span>
          </div>
        </div>

        <div className="mt-8 flex items-center gap-4">
          <button
            type="button"
            onClick={() => onUpdateWater(todayKey, -1)}
            disabled={currentCups <= 0}
            aria-label="إنقاص كوب ماء"
            className="flex min-h-[52px] min-w-[52px] items-center justify-center rounded-2xl border border-[#DCE0E6] dark:border-[#2E3540] text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] disabled:opacity-40 transition-colors"
          >
            <Minus className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => onUpdateWater(todayKey, 1)}
            aria-label="إضافة كوب ماء"
            className={`inline-flex min-h-[52px] items-center gap-2 rounded-2xl px-8 py-3 text-sm font-bold text-white shadow-md transition-all active:scale-[0.98] ${
              done ? 'bg-[#66BB6A]' : 'bg-[#03A9F4] hover:bg-[#0288D1]'
            }`}
          >
            <Plus className="h-5 w-5" />
            <span>{done ? (gender === 'male' ? 'أحسنت! 🎉' : 'أحسنتِ! 🎉') : 'كوب ماء جديد'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
          آخر 7 أيام
        </h2>

        <div className="grid grid-cols-7 gap-2 pt-4 items-end h-36">
          {weeklyData.map((item) => {
            const heightPct = Math.round((item.cups / maxWeeklyCups) * 100);
            return (
              <div
                key={item.key}
                className="flex flex-col items-center justify-end h-full gap-2"
              >
                <span className="font-mono text-xs font-medium tabular-nums text-[#5B6472] dark:text-[#9BA4B2]">
                  {item.cups}
                </span>
                <div className="w-full max-w-[32px] bg-[#EEF0F3] dark:bg-[#232931] rounded-t-xl overflow-hidden h-24 flex items-end">
                  <div
                    className={`w-full transition-all duration-300 rounded-t-xl ${
                      item.isToday ? 'bg-[#03A9F4]' : 'bg-[#03A9F4]/55'
                    }`}
                    style={{ height: `${Math.max(10, heightPct)}%` }}
                  />
                </div>
                <span
                  className={`text-xs font-semibold ${
                    item.isToday
                      ? 'text-[#03A9F4]'
                      : 'text-[#5B6472] dark:text-[#9BA4B2]'
                  }`}
                >
                  {item.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
