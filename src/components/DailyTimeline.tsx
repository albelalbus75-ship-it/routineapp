import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  Check,
  ChevronDown,
  ChevronUp,
  Pencil,
  Play,
  Plus,
} from 'lucide-react';
import {
  formatDurationArabic,
  getCategoryLabel,
  getLocalizedRoutineNotes,
  getLocalizedRoutineStepLabel,
  getLocalizedRoutineTitle,
  resolveCategoryMeta,
} from '../data/defaults';
import { useLanguage } from '../i18n/LanguageContext';
import { CategoryConfig, Gender, RoutineItem } from '../types/routine';

interface DailyTimelineProps {
  routines: RoutineItem[];
  completedRoutineIds: string[];
  completedStepIds: Record<string, string[]>;
  isViewingToday: boolean;
  gender?: Gender;
  categories?: Record<string, CategoryConfig>;
  onToggleRoutine: (routineId: string) => void;
  onToggleStep: (routineId: string, stepId: string) => void;
  onStartTimer: (routine: RoutineItem) => void;
  onEditRoutine: (routine: RoutineItem) => void;
  onOpenNewRoutine: () => void;
}

function timeToMinutes(timeStr: string): number {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function formatClock24(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function calculateRoutineUrgency(
  routine: RoutineItem,
  nowMinutes: number,
  isViewingToday: boolean,
  isEn: boolean
) {
  if (!isViewingToday) {
    return { level: 'normal', intensity: 0, tintStyle: {}, badgeText: undefined };
  }

  const startMin = timeToMinutes(routine.scheduledTime);
  const duration = routine.durationMinutes > 0 ? routine.durationMinutes : 30;
  const dueMin = startMin + duration;

  if (nowMinutes > dueMin) {
    const overdueMins = nowMinutes - dueMin;
    const intensity = Math.min(1.0, 0.4 + overdueMins / 45);
    return {
      level: 'overdue',
      intensity,
      tintStyle: {
        backgroundColor: `rgba(239, 68, 68, ${0.06 + intensity * 0.14})`,
        borderColor: `rgba(239, 68, 68, ${0.3 + intensity * 0.35})`,
      },
      badgeText: isEn ? `Overdue (${overdueMins}m)` : `متأخر (${overdueMins}د)`,
    };
  }

  if (nowMinutes >= startMin && nowMinutes <= dueMin) {
    const progressInWindow = (nowMinutes - startMin) / duration;
    const intensity = 0.3 + progressInWindow * 0.5;
    return {
      level: 'active',
      intensity,
      tintStyle: {
        backgroundColor: `rgba(245, 158, 11, ${0.06 + intensity * 0.14})`,
        borderColor: `rgba(245, 158, 11, ${0.25 + intensity * 0.3})`,
      },
      badgeText: isEn ? 'Active now' : 'جاري وقته الآن',
    };
  }

  const minsUntilStart = startMin - nowMinutes;
  if (minsUntilStart <= 60 && minsUntilStart >= 0) {
    const proximityRatio = 1 - minsUntilStart / 60;
    const intensity = 0.08 + proximityRatio * 0.55;
    return {
      level: 'approaching',
      intensity,
      tintStyle: {
        backgroundColor: `rgba(13, 148, 136, ${0.03 + intensity * 0.12})`,
        borderColor: `rgba(13, 148, 136, ${0.18 + intensity * 0.28})`,
      },
      badgeText:
        minsUntilStart === 0
          ? isEn
            ? 'Starting now'
            : 'يبدأ الآن'
          : isEn
            ? `In ${minsUntilStart}m`
            : `يبدأ خلال ${minsUntilStart}د`,
    };
  }

  return { level: 'normal', intensity: 0, tintStyle: {}, badgeText: undefined };
}

export function DailyTimeline({
  routines,
  completedRoutineIds,
  completedStepIds,
  isViewingToday,
  gender = 'male',
  categories,
  onToggleRoutine,
  onToggleStep,
  onStartTimer,
  onEditRoutine,
  onOpenNewRoutine,
}: DailyTimelineProps) {
  const { lang, isEn, tr } = useLanguage();
  const [now, setNow] = useState<Date>(() => new Date());
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nowText = formatClock24(now);

  const timelineItems = useMemo(() => {
    const sorted = [...routines].sort(
      (a, b) => timeToMinutes(a.scheduledTime) - timeToMinutes(b.scheduledTime)
    );
    const doneSet = new Set(completedRoutineIds);

    const currentId = isViewingToday
      ? sorted.find(
          (item) => !doneSet.has(item.id) && timeToMinutes(item.scheduledTime) <= nowMinutes
        )?.id
      : undefined;

    return sorted.map((item) => {
      const itemMin = timeToMinutes(item.scheduledTime);
      const isCompleted = doneSet.has(item.id);
      const urgency = calculateRoutineUrgency(item, nowMinutes, isViewingToday, isEn);
      return {
        item,
        isCompleted,
        isCurrent: item.id === currentId,
        isPast: isViewingToday && itemMin < nowMinutes && !isCompleted,
        urgency,
      };
    });
  }, [routines, completedRoutineIds, isViewingToday, nowMinutes, isEn]);

  const urgentEntries = useMemo(() => {
    if (!isViewingToday) return [];
    return timelineItems.filter(
      (entry) =>
        !entry.isCompleted &&
        (entry.urgency.level === 'approaching' ||
          entry.urgency.level === 'active' ||
          entry.urgency.level === 'overdue')
    );
  }, [timelineItems, isViewingToday]);

  const insertNowIndex = useMemo(() => {
    if (!isViewingToday) return -1;
    const idx = timelineItems.findIndex(
      (entry) => timeToMinutes(entry.item.scheduledTime) > nowMinutes
    );
    return idx === -1 ? timelineItems.length : idx;
  }, [timelineItems, isViewingToday, nowMinutes]);

  if (timelineItems.length === 0) {
    return (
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
    );
  }

  const renderNowIndicator = () => (
    <div
      className="flex items-center gap-3 py-2.5 my-1"
      aria-label={isEn ? `Current time ${nowText}` : `الوقت الحالي ${nowText}`}
    >
      <div className={`w-14 shrink-0 ${isEn ? 'text-right' : 'text-left'}`}>
        <span
          dir="ltr"
          className="inline-block rounded-md bg-[#DC2626] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-white"
        >
          {nowText}
        </span>
      </div>
      <div className="flex w-7 shrink-0 items-center justify-center">
        <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626] ring-4 ring-[#DC2626]/15" />
      </div>
      <div className="flex flex-1 items-center gap-2">
        <div className="h-[2px] flex-1 rounded-full bg-[#DC2626]/55" />
        <span className="text-[11px] font-semibold text-[#DC2626] dark:text-[#F87171] whitespace-nowrap">
          {tr('الآن', 'Now')}
        </span>
      </div>
    </div>
  );

  return (
    <div className="pt-2 space-y-4">
      {/* In-App Notification Center / Urgent Routines Banner */}
      {isViewingToday && urgentEntries.length > 0 && (
        <aside
          aria-label={tr('تنبيهات الروتين الفورية', 'Live routine alerts')}
          className="rounded-2xl border border-amber-500/35 bg-amber-500/10 dark:bg-amber-500/12 p-3.5 sm:p-4 shadow-xs space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 animate-pulse">
                <BellRing className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-display text-xs sm:text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                  {isEn
                    ? `Live Routine Alerts (${urgentEntries.length})`
                    : `تنبيهات الروتين الفورية (${urgentEntries.length})`}
                </h2>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr(
                    'مهام غير مكتملة تقترب من وقت انتهائها أو تجاوزت الموعد المحدد.',
                    'Incomplete routines nearing their end time or overdue.'
                  )}
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {urgentEntries.map(({ item, urgency }) => (
              <span
                key={item.id}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold tabular-nums ${
                  urgency.level === 'overdue'
                    ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                    : 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30'
                }`}
              >
                <span>{getLocalizedRoutineTitle(item, lang)}</span>
                <span className="font-mono text-[10px] opacity-85">({urgency.badgeText})</span>
              </span>
            ))}
          </div>
        </aside>
      )}

      <div>
        {timelineItems.map((entry, index) => {
          const { item, isCompleted, isCurrent, isPast, urgency } = entry;
          const isFirst = index === 0;
          const isLast = index === timelineItems.length - 1;
          const isExpanded = expandedId === item.id;
          const doneSteps = completedStepIds[item.id] ?? [];
          const catMeta = resolveCategoryMeta(item.category, categories);
          const itemTitle = getLocalizedRoutineTitle(item, lang);
          const itemNotes = getLocalizedRoutineNotes(item, lang);

          return (
            <Fragment key={item.id}>
              {index === insertNowIndex && renderNowIndicator()}

              <div className="flex items-stretch gap-3">
                {/* Time Column */}
                <div className={`w-14 shrink-0 pt-3 ${isEn ? 'text-right' : 'text-left'}`}>
                  <p
                    dir="ltr"
                    className={`font-mono text-xs font-semibold tabular-nums leading-tight ${
                      isPast
                        ? 'text-[#7A8494] dark:text-[#7E8796]'
                        : isCurrent
                          ? 'text-[#6B2D5C] dark:text-[#DBA3CE]'
                          : 'text-[#181D24] dark:text-[#F1F4F8]'
                    }`}
                  >
                    {item.scheduledTime}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#7A8494] dark:text-[#7E8796]">
                    {formatDurationArabic(item.durationMinutes, lang)}
                  </p>
                </div>

                {/* Timeline Axis Node */}
                <div className="flex w-7 shrink-0 flex-col items-center">
                  <div
                    className="w-[2px] h-3.5 transition-colors"
                    style={{
                      backgroundColor: isFirst ? 'transparent' : `${catMeta.colorHex}45`,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => onToggleRoutine(item.id)}
                    aria-label={
                      isCompleted
                        ? isEn
                          ? `Mark ${itemTitle} incomplete`
                          : `إلغاء إكمال ${itemTitle}`
                        : isEn
                          ? `Mark ${itemTitle} complete`
                          : `تحديد ${itemTitle} كمكتملة`
                    }
                    aria-pressed={isCompleted}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#6B2D5C]"
                  >
                    <span
                      style={{
                        borderColor: catMeta.colorHex,
                        backgroundColor: isCompleted
                          ? catMeta.colorHex
                          : isCurrent
                            ? `${catMeta.colorHex}26`
                            : undefined,
                      }}
                      className={`flex items-center justify-center rounded-full border-2 transition-all duration-150 ${
                        isCurrent ? 'h-[18px] w-[18px]' : 'h-3.5 w-3.5'
                      } ${
                        isCompleted
                          ? 'text-white'
                          : 'bg-white dark:bg-[#171B20]'
                      }`}
                    >
                      {isCompleted && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                    </span>
                  </button>
                  <div
                    className="w-[2px] flex-1 min-h-[28px] transition-colors"
                    style={{
                      backgroundColor: isLast ? 'transparent' : `${catMeta.colorHex}45`,
                    }}
                  />
                </div>

                {/* Routine Card Surface with In-App Notification Tint */}
                <div className="flex-1 min-w-0 pb-3">
                  <div
                    className={`rounded-2xl border transition-all duration-200 ${
                      isCompleted
                        ? `${catMeta.softBgClass} border-transparent`
                        : urgency.level !== 'normal'
                          ? 'shadow-xs'
                          : isCurrent
                            ? 'bg-[#F8F2F6] dark:bg-[#241822] border-[#DFC4D7] dark:border-[#4F2A47]'
                            : 'bg-[#FAFBFC] dark:bg-[#1C2128] border-[#EEF0F3] dark:border-[#262C34] hover:border-[#D7DCE3] dark:hover:border-[#363F4B]'
                    }`}
                    style={!isCompleted && urgency.level !== 'normal' ? urgency.tintStyle : undefined}
                  >
                    <div className="flex items-center gap-2 px-3.5 py-2.5 min-h-[60px]">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        aria-expanded={isExpanded}
                        className={`flex-1 min-w-0 py-1 ${isEn ? 'text-left' : 'text-right'} focus-visible:outline-2 focus-visible:outline-[#6B2D5C] rounded-lg`}
                      >
                        <p
                          className={`text-[15px] leading-snug transition-colors ${
                            isCurrent ? 'font-semibold' : 'font-medium'
                          } ${
                            isCompleted
                              ? 'text-[#6B7483] line-through dark:text-[#8E97A6]'
                              : 'text-[#181D24] dark:text-[#F1F4F8]'
                          }`}
                        >
                          {itemTitle}
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                          <span className={`font-medium ${catMeta.textClass}`}>
                            {getCategoryLabel(item.category, gender, categories, lang)}
                          </span>
                          {urgency.badgeText && !isCompleted && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`font-semibold tabular-nums ${
                                  urgency.level === 'overdue'
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : urgency.level === 'active'
                                      ? 'text-amber-600 dark:text-amber-400'
                                      : 'text-teal-700 dark:text-teal-400'
                                }`}
                              >
                                {urgency.badgeText}
                              </span>
                            </>
                          )}
                          {isCurrent && !urgency.badgeText && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#6B2D5C] dark:text-[#DBA3CE]">
                                {tr('جارية الآن', 'In Progress')}
                              </span>
                            </>
                          )}
                          {item.steps.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {doneSteps.length}/{item.steps.length} {tr('خطوات', 'steps')}
                              </span>
                            </>
                          )}
                        </p>
                      </button>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onStartTimer(item)}
                          aria-label={isEn ? `Start timer for ${itemTitle}` : `بدء مؤقت ${itemTitle}`}
                          title={tr('بدء مؤقت المهمة', 'Start task timer')}
                          className="flex min-h-[42px] min-w-[38px] items-center justify-center rounded-xl text-[#7A8494] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                        >
                          <Play className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onEditRoutine(item)}
                          aria-label={isEn ? `Edit ${itemTitle}` : `تعديل ${itemTitle}`}
                          title={tr('تعديل المهمة', 'Edit Routine')}
                          className="hidden sm:flex min-h-[42px] min-w-[38px] items-center justify-center rounded-xl text-[#7A8494] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          aria-label={isExpanded ? tr('إخفاء الخطوات', 'Hide steps') : tr('عرض الخطوات', 'Show steps')}
                          className="flex min-h-[42px] min-w-[38px] items-center justify-center rounded-xl text-[#7A8494] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleRoutine(item.id)}
                          aria-label={
                            isCompleted
                              ? isEn
                                ? `Undo ${itemTitle}`
                                : `إلغاء إنجاز ${itemTitle}`
                              : isEn
                                ? `Complete ${itemTitle}`
                                : `إنجاز ${itemTitle}`
                          }
                          aria-pressed={isCompleted}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-[#6B2D5C]"
                        >
                          <span
                            style={
                              isCompleted ? { backgroundColor: catMeta.colorHex } : undefined
                            }
                            className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                              isCompleted
                                ? 'text-white'
                                : 'bg-[#E8ECF1] text-[#94A0B0] hover:bg-[#DCE2EA] dark:bg-[#2A313C] dark:text-[#697383]'
                            }`}
                          >
                            <Check className="h-4 w-4" strokeWidth={2.5} />
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Expanded Sub-steps & Notes */}
                    {isExpanded && (
                      <div className="border-t border-black/5 dark:border-white/5 px-4 py-3 space-y-3">
                        {item.steps.length > 0 && (
                          <ul className="space-y-1">
                            {item.steps.map((step) => {
                              const checked = doneSteps.includes(step.id);
                              const stepLabel = getLocalizedRoutineStepLabel(
                                item.id,
                                step.id,
                                step.label,
                                lang
                              );
                              return (
                                <li key={step.id}>
                                  <button
                                    type="button"
                                    onClick={() => onToggleStep(item.id, step.id)}
                                    className={`flex w-full min-h-[40px] items-center gap-2.5 rounded-lg px-2 py-1 ${isEn ? 'text-left' : 'text-right'} hover:bg-black/5 dark:hover:bg-white/5 transition-colors`}
                                  >
                                    <span
                                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                        checked
                                          ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white'
                                          : 'border-[#C5CCD6] dark:border-[#434D5B]'
                                      }`}
                                    >
                                      {checked && (
                                        <Check className="h-3 w-3" strokeWidth={2.75} />
                                      )}
                                    </span>
                                    <span
                                      className={`text-sm ${
                                        checked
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
                        {itemNotes && (
                          <p className="text-xs leading-relaxed text-[#5B6472] dark:text-[#9BA4B2]">
                            {itemNotes}
                          </p>
                        )}
                        <div className="pt-1 sm:hidden">
                          <button
                            type="button"
                            onClick={() => onEditRoutine(item)}
                            className="min-h-[38px] text-xs font-medium text-[#6B2D5C] dark:text-[#DBA3CE] underline underline-offset-4"
                          >
                            {tr('تعديل المهمة', 'Edit Routine')}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Fragment>
          );
        })}
      </div>

      {isViewingToday && insertNowIndex >= timelineItems.length && renderNowIndicator()}
    </div>
  );
}
