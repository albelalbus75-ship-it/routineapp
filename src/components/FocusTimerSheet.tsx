import { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw, X } from 'lucide-react';
import {
  formatDurationArabic,
  getCategoryLabel,
  getLocalizedRoutineNotes,
  getLocalizedRoutineStepLabel,
  getLocalizedRoutineTitle,
} from '../data/defaults';
import { useLanguage } from '../i18n/LanguageContext';
import { Gender, RoutineItem } from '../types/routine';
import { ProgressRing } from './ProgressRing';

interface FocusTimerSheetProps {
  routine: RoutineItem | null;
  completedStepIds: string[];
  gender?: Gender;
  onToggleStep: (routineId: string, stepId: string) => void;
  onCompleteRoutine: (routineId: string) => void;
  onClose: () => void;
}

type TimerPreset = 'pomodoro_focus' | 'pomodoro_break' | 'full_session';

export function FocusTimerSheet({
  routine,
  completedStepIds,
  gender = 'male',
  onToggleStep,
  onCompleteRoutine,
  onClose,
}: FocusTimerSheetProps) {
  const { lang, isEn, dir, tr } = useLanguage();

  const isPomodoroCandidate = Boolean(
    routine && (routine.category === 'WORK' || routine.durationMinutes >= 45)
  );

  const [preset, setPreset] = useState<TimerPreset>('full_session');
  const [remainingSeconds, setRemainingSeconds] = useState(300);
  const [isRunning, setIsRunning] = useState(false);

  const getPresetSeconds = (r: RoutineItem, p: TimerPreset): number => {
    if (p === 'pomodoro_focus') return 25 * 60;
    if (p === 'pomodoro_break') return 5 * 60;
    return Math.max(60, r.durationMinutes * 60);
  };

  useEffect(() => {
    if (!routine) return;
    const initialPreset: TimerPreset =
      routine.category === 'WORK' || routine.durationMinutes >= 45
        ? 'pomodoro_focus'
        : 'full_session';
    setPreset(initialPreset);
    setRemainingSeconds(getPresetSeconds(routine, initialPreset));
    setIsRunning(false);
  }, [routine]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  if (!routine) return null;

  const totalSeconds = getPresetSeconds(routine, preset);
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const elapsedProgress = ((totalSeconds - remainingSeconds) / totalSeconds) * 100;
  const categoryLabel = getCategoryLabel(routine.category, gender, undefined, lang);
  const localizedTitle = getLocalizedRoutineTitle(routine, lang);
  const localizedNotes = getLocalizedRoutineNotes(routine, lang);

  const handleSelectPreset = (nextPreset: TimerPreset) => {
    setPreset(nextPreset);
    setIsRunning(false);
    setRemainingSeconds(getPresetSeconds(routine, nextPreset));
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="focus-timer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-t-3xl md:rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] shadow-xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="pt-3 pb-1 md:hidden">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-[#D7DCE2] dark:bg-[#323944]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-4 pb-3 border-b border-[#EEF0F3] dark:border-[#242A33]">
          <div className="min-w-0">
            <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
              {categoryLabel} <span aria-hidden="true">·</span>{' '}
              {formatDurationArabic(routine.durationMinutes, lang)}
            </p>
            <h2
              id="focus-timer-title"
              className="mt-1 font-display text-xl font-semibold text-[#181D24] dark:text-[#F1F4F8]"
            >
              {localizedTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('إغلاق المؤقّت', 'Close timer')}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5B6472] hover:bg-[#F2F4F7] hover:text-[#181D24] dark:text-[#9BA4B2] dark:hover:bg-[#232931] dark:hover:text-[#F1F4F8] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-6 space-y-6">
          {/* Pomodoro / Session Mode Switcher for Work or long sessions */}
          {isPomodoroCandidate && (
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#EFF2F5] dark:bg-[#111418] p-1">
              <button
                type="button"
                onClick={() => handleSelectPreset('pomodoro_focus')}
                className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  preset === 'pomodoro_focus'
                    ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                    : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2]'
                }`}
              >
                {tr('بومودورو 25 د', 'Pomodoro 25m')}
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset('pomodoro_break')}
                className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  preset === 'pomodoro_break'
                    ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                    : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2]'
                }`}
              >
                {tr('راحة 5 د', 'Break 5m')}
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset('full_session')}
                className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  preset === 'full_session'
                    ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                    : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2]'
                }`}
              >
                {tr('المدة الكاملة', 'Full Duration')}
              </button>
            </div>
          )}

          {/* Timer Display */}
          <div className="flex flex-col items-center justify-center py-2">
            <ProgressRing
              progress={elapsedProgress}
              size={152}
              strokeWidth={7}
              label={formattedTime}
              subLabel={
                preset === 'pomodoro_break'
                  ? tr('وقت الاستراحة', 'Break Time')
                  : preset === 'pomodoro_focus'
                    ? tr('جلسة بومودورو', 'Pomodoro Session')
                    : tr('الوقت المتبقي', 'Time Remaining')
              }
            />
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#6B2D5C] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#552349] active:scale-[0.98] transition-all whitespace-nowrap dark:bg-[#8E437C] dark:hover:bg-[#7A376A]"
              >
                {isRunning ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>{tr('إيقاف مؤقت', 'Pause')}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>
                      {remainingSeconds === totalSeconds
                        ? isEn
                          ? 'Start Timer'
                          : gender === 'male'
                            ? 'ابدأ المؤقّت'
                            : 'ابدئي المؤقّت'
                        : tr('استئناف', 'Resume')}
                    </span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  setRemainingSeconds(totalSeconds);
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCE0E6] dark:border-[#2E3540] px-4 py-2.5 text-sm font-medium text-[#374151] dark:text-[#CBD5E1] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{tr('إعادة', 'Reset')}</span>
              </button>
            </div>
          </div>

          {/* Steps Checklist */}
          {routine.steps.length > 0 && (
            <div className="border-t border-[#EEF0F3] dark:border-[#242A33] pt-5">
              <h3 className="text-sm font-semibold text-[#181D24] dark:text-[#F1F4F8] mb-3">
                {tr('خطوات المهمة', 'Task Steps')}
              </h3>
              <ul className="divide-y divide-[#EEF0F3] dark:divide-[#242A33]">
                {routine.steps.map((step) => {
                  const checked = completedStepIds.includes(step.id);
                  return (
                    <li key={step.id}>
                      <button
                        type="button"
                        onClick={() => onToggleStep(routine.id, step.id)}
                        className={`flex w-full min-h-[48px] items-center gap-3 py-2.5 ${
                          isEn ? 'text-left' : 'text-right'
                        } transition-colors hover:bg-[#F7F8FA] dark:hover:bg-[#1E232A] rounded-lg px-2 -mx-2`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            checked
                              ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white'
                              : 'border-[#C5CCD6] dark:border-[#414B59]'
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                        </span>
                        <span
                          className={`text-sm leading-relaxed ${
                            checked
                              ? 'text-[#7A8494] line-through dark:text-[#6C7584]'
                              : 'text-[#181D24] dark:text-[#E8EDF4]'
                          }`}
                        >
                          {getLocalizedRoutineStepLabel(routine.id, step.id, step.label, lang)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {localizedNotes && (
            <p className="text-xs leading-relaxed text-[#5B6472] dark:text-[#9BA4B2] bg-[#F7F8FA] dark:bg-[#1E232A] rounded-xl p-4">
              {localizedNotes}
            </p>
          )}
        </div>

        {/* Footer CTA */}
        <div className="border-t border-[#EEF0F3] dark:border-[#242A33] p-4 bg-white dark:bg-[#171B20] pb-safe">
          <button
            type="button"
            onClick={() => {
              onCompleteRoutine(routine.id);
              onClose();
            }}
            className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#181D24] dark:bg-[#F1F4F8] px-5 py-3 text-sm font-medium text-white dark:text-[#14181D] hover:opacity-90 active:scale-[0.98] transition-all"
          >
            <Check className="h-4 w-4" strokeWidth={2.2} />
            <span>{tr('تحديد المهمة كمكتملة', 'Mark Task Completed')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
