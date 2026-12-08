import { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import {
  addDays,
  formatDurationArabic,
  getCategoryLabel,
  getDayLabelsShort,
  getLocalizedRoutineNotes,
  getLocalizedRoutineTitle,
  getLocalizedTemplates,
  resolveCategoryMeta,
  toDateKey,
} from '../data/defaults';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CategoryConfig,
  DailyLog,
  Gender,
  RoutineItem,
  RoutineTemplate,
  TimeBlock,
} from '../types/routine';

interface RoutinesViewProps {
  routines: RoutineItem[];
  gender?: Gender;
  categories?: Record<string, CategoryConfig>;
  completedTodayIds?: string[];
  logs?: Record<string, DailyLog>;
  onToggleCompleteToday?: (routineId: string) => void;
  onToggleDay: (routineId: string, dayIndex: number) => void;
  onToggleEnabled: (routineId: string) => void;
  onEditRoutine: (routine: RoutineItem) => void;
  onDeleteRoutine: (routineId: string) => void;
  onOpenNewRoutine: () => void;
  onAddTemplate: (template: RoutineTemplate) => void;
}

const BLOCK_ORDER: { id: TimeBlock; heading: string; description: string }[] = [
  {
    id: 'morning',
    heading: 'روتين الصباح',
    description: 'الفجر، الأذكار، ورد القرآن، الحركة، العناية بالبشرة الصباحية، والفطور.',
  },
  {
    id: 'midday',
    heading: 'منتصف اليوم',
    description: 'جلسات التركيز، الاستراحات الخفيفة، والنشاط بعد الظهيرة.',
  },
  {
    id: 'evening',
    heading: 'روتين المساء والنوم',
    description: 'العناية المسائية، أذكار المساء، والتهيئة لنوم هادئ ومريح.',
  },
];

const BLOCK_LABELS: Record<'all' | TimeBlock, string> = {
  all: 'الكل',
  morning: 'الصباح',
  midday: 'الظهيرة',
  evening: 'المساء',
};

type StatusFilter = 'all' | 'enabled' | 'paused' | 'done_today';

export function RoutinesView({
  routines,
  gender = 'male',
  categories,
  completedTodayIds = [],
  logs = {},
  onToggleCompleteToday,
  onToggleDay,
  onToggleEnabled,
  onEditRoutine,
  onDeleteRoutine,
  onOpenNewRoutine,
  onAddTemplate,
}: RoutinesViewProps) {
  const { lang, isEn, tr } = useLanguage();
  const dayLabelsShort = getDayLabelsShort(lang);
  const localizedTemplates = useMemo(() => getLocalizedTemplates(lang), [lang]);
  const [activeFilter, setActiveFilter] = useState<'all' | TimeBlock>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [addedTemplateIds, setAddedTemplateIds] = useState<string[]>([]);

  const blockOrder: { id: TimeBlock; heading: string; description: string }[] = [
    {
      id: 'morning',
      heading: tr('روتين الصباح', 'Morning Routine'),
      description: isEn
        ? 'Fajr, adhkar, daily Quran, movement, morning care, and breakfast.'
        : gender === 'male'
          ? 'الفجر، الأذكار، ورد القرآن، الحركة، العناية الشخصية الصباحية، والفطور.'
          : 'الفجر، الأذكار، ورد القرآن، الحركة، العناية بالبشرة الصباحية، والفطور.',
    },
    {
      id: 'midday',
      heading: tr('منتصف اليوم', 'Midday'),
      description: tr(
        'جلسات التركيز، الاستراحات الخفيفة، والنشاط بعد الظهيرة.',
        'Deep focus blocks, short breaks, and afternoon movement.'
      ),
    },
    {
      id: 'evening',
      heading: tr('روتين المساء والنوم', 'Evening & Bedtime'),
      description: tr(
        'العناية المسائية، أذكار المساء، والتهيئة لنوم هادئ ومريح.',
        'Evening care, evening adhkar, and winding down for restful sleep.'
      ),
    },
  ];

  const blockLabels: Record<'all' | TimeBlock, string> = {
    all: tr('الكل', 'All'),
    morning: tr('الصباح', 'Morning'),
    midday: tr('الظهيرة', 'Midday'),
    evening: tr('المساء', 'Evening'),
  };

  const existingTitles = useMemo(
    () => new Set(routines.map((r) => r.title.trim())),
    [routines]
  );

  // استخراج التصنيفات المتاحة للتصفية من المهام والتصنيفات المخصصة
  const filterCategories = useMemo(() => {
    const keys = new Set<string>();
    if (categories) {
      Object.keys(categories).forEach((k) => keys.add(k));
    }
    routines.forEach((r) => keys.add(r.category));
    return Array.from(keys);
  }, [categories, routines]);

  // حساب معدل التزام كل مهمة خلال آخر 7 أيام
  const weeklyAdherenceByRoutine = useMemo(() => {
    const today = new Date();
    const map: Record<string, { done: number; scheduled: number }> = {};
    for (const r of routines) {
      let done = 0;
      let scheduled = 0;
      for (let i = 0; i < 7; i++) {
        const d = addDays(today, -i);
        const dow = d.getDay();
        if (r.daysOfWeek.includes(dow)) {
          scheduled += 1;
          const dayLog = logs[toDateKey(d)];
          if (dayLog?.completedRoutineIds.includes(r.id)) {
            done += 1;
          }
        }
      }
      map[r.id] = { done, scheduled };
    }
    return map;
  }, [routines, logs]);

  const completedSet = useMemo(() => new Set(completedTodayIds), [completedTodayIds]);

  const visibleBlocks =
    activeFilter === 'all'
      ? blockOrder
      : blockOrder.filter((b) => b.id === activeFilter);

  const handleAddTemplate = (tpl: RoutineTemplate) => {
    onAddTemplate(tpl);
    setAddedTemplateIds((prev) => [...prev, tpl.id]);
  };

  const todayDow = new Date().getDay();
  const enabledCount = routines.filter((r) => r.enabled).length;
  const doneTodayCount = routines.filter(
    (r) => r.enabled && r.daysOfWeek.includes(todayDow) && completedSet.has(r.id)
  ).length;
  const scheduledTodayCount = routines.filter(
    (r) => r.enabled && r.daysOfWeek.includes(todayDow)
  ).length;

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
              {tr('المهام ومكتبة الروتين', 'Routines & Habit Library')}
            </h1>
            <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
              {isEn
                ? 'Enable or pause routines, track today’s completion, and customize repeat days.'
                : gender === 'male'
                  ? 'فعّل المهام أو أوقفها مؤقتاً، وتابع إنجاز اليوم وأيام التكرار لكل عادة.'
                  : 'فعّلي المهام أو أوقفيها مؤقتاً، وتابعي إنجاز اليوم وأيام التكرار لكل عادة.'}{' '}
              <span className="font-mono text-xs text-[#6B2D5C] dark:text-[#DBA3CE] tabular-nums">
                ({enabledCount} {tr('مفعّلة', 'active')} · {doneTodayCount}/{scheduledTodayCount} {tr('لليوم', 'today')})
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={onOpenNewRoutine}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6B2D5C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#552349] transition-colors dark:bg-[#8E437C] dark:hover:bg-[#7A376A] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{tr('مهمة جديدة', 'New Routine')}</span>
            </button>

            {/* Interactive Segmented Block Filter */}
            <div
              role="tablist"
              aria-label={tr('تصفية الفترات', 'Filter time blocks')}
              className="inline-flex items-center gap-1 rounded-xl bg-[#EFF2F5] dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-1"
            >
              {(['all', 'morning', 'midday', 'evening'] as const).map((tab) => {
                const active = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFilter(tab)}
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                        : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2] dark:hover:text-[#F1F4F8]'
                    }`}
                  >
                    {blockLabels[tab]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* شريط البحث والتصفية حسب الحالة والتصنيف */}
        <div className="rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-3.5 flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className={`pointer-events-none absolute ${isEn ? 'left-3.5' : 'right-3.5'} top-1/2 -translate-y-1/2 h-4 w-4 text-[#7A8494]`} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr('ابحث عن مهمة بالاسم أو الملاحظات...', 'Search routines by name or notes...')}
              aria-label={tr('بحث في المهام', 'Search routines')}
              className={`w-full min-h-[40px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] ${isEn ? 'pl-10 pr-3' : 'pr-10 pl-3'} py-1.5 text-sm text-[#181D24] dark:text-[#F1F4F8] placeholder:text-[#8E97A6] focus:border-[#6B2D5C] focus:outline-none`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: tr('الكل', 'All') },
                { id: 'enabled', label: tr('المفعّلة', 'Active') },
                { id: 'paused', label: tr('المتوقفة', 'Paused') },
                { id: 'done_today', label: tr('منجزة اليوم', 'Done Today') },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`min-h-[36px] rounded-xl px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === s.id
                    ? 'bg-[#181D24] text-white dark:bg-[#F1F4F8] dark:text-[#14181D]'
                    : 'bg-[#EFF2F5] text-[#5B6472] hover:text-[#181D24] dark:bg-[#1E232A] dark:text-[#9BA4B2] dark:hover:text-[#F1F4F8]'
                }`}
              >
                {s.label}
              </button>
            ))}

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label={tr('تصفية حسب التصنيف', 'Filter by category')}
              className="min-h-[36px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3 py-1 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
            >
              <option value="ALL">{tr('كل التصنيفات', 'All Categories')}</option>
              {filterCategories.map((c) => (
                <option key={c} value={c}>
                  {getCategoryLabel(c, gender, categories, lang)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Grouped Routine Lists */}
      <div className="space-y-6">
        {visibleBlocks.map((blockMeta) => {
          const normalizedQuery = searchQuery.trim().toLowerCase();
          const items = routines
            .filter((r) => {
              if (r.block !== blockMeta.id) return false;
              if (categoryFilter !== 'ALL' && r.category !== categoryFilter) return false;
              if (statusFilter === 'enabled' && !r.enabled) return false;
              if (statusFilter === 'paused' && r.enabled) return false;
              if (statusFilter === 'done_today' && !completedSet.has(r.id)) return false;
              if (normalizedQuery) {
                const localizedTitle = getLocalizedRoutineTitle(r, lang).toLowerCase();
                const localizedNotes = getLocalizedRoutineNotes(r, lang).toLowerCase();
                if (
                  !r.title.toLowerCase().includes(normalizedQuery) &&
                  !r.notes.toLowerCase().includes(normalizedQuery) &&
                  !localizedTitle.includes(normalizedQuery) &&
                  !localizedNotes.includes(normalizedQuery)
                ) {
                  return false;
                }
              }
              return true;
            })
            .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));

          return (
            <section
              key={blockMeta.id}
              className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EEF0F3] dark:border-[#242A33]">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                    {blockMeta.heading}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                    {blockMeta.description}
                  </p>
                </div>
                <span className="font-mono text-xs text-[#5B6472] dark:text-[#9BA4B2] tabular-nums shrink-0 pt-1">
                  {items.length} {tr('مهام', 'tasks')}
                </span>
              </div>

              {items.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-[#5B6472] dark:text-[#9BA4B2]">
                    {tr('لا توجد مهام في هذه الفترة حالياً.', 'No routines in this time block yet.')}
                  </p>
                  <button
                    type="button"
                    onClick={onOpenNewRoutine}
                    className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DCE0E6] dark:border-[#2E3540] px-4 py-2 text-sm font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{tr('إضافة مهمة', 'Add Routine')}</span>
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#EEF0F3] dark:divide-[#242A33]">
                  {items.map((routine) => {
                    const catMeta = resolveCategoryMeta(routine.category, categories);
                    const isDoneToday = completedSet.has(routine.id);
                    const adherence = weeklyAdherenceByRoutine[routine.id] ?? {
                      done: 0,
                      scheduled: 0,
                    };
                    const routineTitle = getLocalizedRoutineTitle(routine, lang);
                    return (
                      <li
                        key={routine.id}
                        className={`py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-opacity ${
                          routine.enabled ? '' : 'opacity-60'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          {onToggleCompleteToday && (
                            <button
                              type="button"
                              onClick={() => onToggleCompleteToday(routine.id)}
                              aria-label={
                                isDoneToday
                                  ? isEn
                                    ? `Undo ${routineTitle} for today`
                                    : `إلغاء إنجاز ${routineTitle} لليوم`
                                  : isEn
                                    ? `Complete ${routineTitle} for today`
                                    : `إنجاز ${routineTitle} لليوم`
                              }
                              aria-pressed={isDoneToday}
                              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] hover:border-[#6B2D5C] transition-colors cursor-pointer"
                              style={
                                isDoneToday
                                  ? {
                                      backgroundColor: catMeta.colorHex,
                                      borderColor: catMeta.colorHex,
                                    }
                                  : undefined
                              }
                            >
                              <Check
                                className={`h-4 w-4 ${
                                  isDoneToday ? 'text-white' : 'text-[#94A0B0]'
                                }`}
                                strokeWidth={2.5}
                              />
                            </button>
                          )}

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3
                                className={`text-[15px] font-semibold ${
                                  isDoneToday
                                    ? 'text-[#6B7483] line-through dark:text-[#8E97A6]'
                                    : 'text-[#181D24] dark:text-[#F1F4F8]'
                                }`}
                              >
                                {routineTitle}
                              </h3>
                              {!routine.enabled && (
                                <span className="text-xs text-[#7A8494] dark:text-[#8E97A6]">
                                  ({tr('متوقفة', 'Paused')})
                                </span>
                              )}
                              {adherence.scheduled > 0 && (
                                <span className="font-mono text-[11px] text-[#5B6472] dark:text-[#9BA4B2] bg-[#F3F5F8] dark:bg-[#1E232A] rounded-lg px-2 py-0.5 tabular-nums">
                                  {tr('الأسبوع:', 'Week:')} {adherence.done}/{adherence.scheduled}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                              <span className="font-mono tabular-nums" dir="ltr">
                                {routine.scheduledTime}
                              </span>{' '}
                              <span aria-hidden="true">·</span>{' '}
                              <span className="font-mono tabular-nums">
                                {formatDurationArabic(routine.durationMinutes, lang)}
                              </span>{' '}
                              <span aria-hidden="true">·</span>{' '}
                              <span className={`font-medium ${catMeta.textClass}`}>
                                {getCategoryLabel(routine.category, gender, categories, lang)}
                              </span>{' '}
                              <span aria-hidden="true">·</span>{' '}
                              <span className="font-mono tabular-nums">{routine.steps.length}</span>{' '}
                              {tr('خطوات', 'steps')}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
                          {/* Inline 7-Day Selector Buttons */}
                          <div
                            className="flex items-center gap-1"
                            aria-label={isEn ? `Repeat days for ${routineTitle}` : `أيام التكرار لمهمة ${routineTitle}`}
                          >
                            {dayLabelsShort.map((letter, idx) => {
                              const active = routine.daysOfWeek.includes(idx);
                              return (
                                <button
                                  key={`${routine.id}-${idx}`}
                                  type="button"
                                  onClick={() => onToggleDay(routine.id, idx)}
                                  aria-pressed={active}
                                  className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl text-xs font-semibold transition-colors ${
                                    active
                                      ? 'bg-[#6B2D5C] text-white dark:bg-[#8E437C]'
                                      : 'bg-[#EFF2F5] text-[#646E7D] hover:bg-[#E4E8EE] dark:bg-[#1E232A] dark:text-[#8E97A6]'
                                  }`}
                                >
                                  {letter}
                                </button>
                              );
                            })}
                          </div>

                          {/* Enabled Switch + Edit / Delete */}
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={routine.enabled}
                              aria-label={
                                routine.enabled
                                  ? isEn
                                    ? `Pause ${routineTitle}`
                                    : `إيقاف ${routineTitle}`
                                  : isEn
                                    ? `Enable ${routineTitle}`
                                    : `تفعيل ${routineTitle}`
                              }
                              onClick={() => onToggleEnabled(routine.id)}
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors mx-1 ${
                                routine.enabled
                                  ? 'bg-[#6B2D5C] dark:bg-[#8E437C]'
                                  : 'bg-[#CBD2DC] dark:bg-[#38414E]'
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                                  routine.enabled
                                    ? isEn
                                      ? 'translate-x-6'
                                      : '-translate-x-1'
                                    : isEn
                                      ? 'translate-x-1'
                                      : '-translate-x-6'
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditRoutine(routine)}
                              aria-label={isEn ? `Edit ${routineTitle}` : `تعديل ${routineTitle}`}
                              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5B6472] hover:bg-[#F2F4F7] hover:text-[#181D24] dark:text-[#9BA4B2] dark:hover:bg-[#232931] dark:hover:text-[#F1F4F8] transition-colors"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRoutine(routine.id)}
                              aria-label={isEn ? `Delete ${routineTitle}` : `حذف ${routineTitle}`}
                              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5B6472] hover:bg-[#FDF2F4] hover:text-[#9F1239] dark:text-[#9BA4B2] dark:hover:bg-[#2F161D] dark:hover:text-[#F5A3B7] transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {/* Curated Ritual Templates */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#181D24] dark:text-[#F1F4F8]">
            {tr('قوالب مقترحة لإثراء يومك', 'Suggested Habit Templates')}
          </h2>
          <p className="mt-1 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
            {isEn
              ? 'Add curated habits to your weekly schedule with a single tap.'
              : gender === 'male'
                ? 'أضف عادات جاهزة ومرتّبة بضغطة واحدة إلى جدولك الأسبوعي.'
                : 'أضيفي عادات جاهزة ومرتّبة بضغطة واحدة إلى جدولك الأسبوعي.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {localizedTemplates.map((tpl) => {
            const alreadyAdded =
              addedTemplateIds.includes(tpl.id) || existingTitles.has(tpl.title.trim());
            const catMeta = resolveCategoryMeta(tpl.category, categories);

            return (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6"
              >
                <div>
                  <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                    <span className={`font-medium ${catMeta.textClass}`}>
                      {getCategoryLabel(tpl.category, gender, categories, lang)}
                    </span>{' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="font-mono tabular-nums">
                      {formatDurationArabic(tpl.durationMinutes, lang)}
                    </span>
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                    {tpl.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5B6472] dark:text-[#9BA4B2]">
                    {tpl.summary}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EEF0F3] dark:border-[#242A33] flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
                    {tpl.steps.length} {tr('خطوات', 'steps')} <span aria-hidden="true">·</span>{' '}
                    <span dir="ltr">{tpl.scheduledTime}</span>
                  </span>

                  <button
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => handleAddTemplate(tpl)}
                    className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      alreadyAdded
                        ? 'bg-[#EFF2F5] text-[#2D6A4F] dark:bg-[#1E232A] dark:text-[#8CD2B3] cursor-default'
                        : 'bg-[#181D24] text-white hover:bg-[#2C3440] dark:bg-[#F1F4F8] dark:text-[#14181D] dark:hover:bg-[#DCE2EA]'
                    }`}
                  >
                    {alreadyAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>{tr('مضافة لجدولك', 'Added')}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>{tr('إضافة للجدول', 'Add to Schedule')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
