import { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  CATEGORY_META,
  DAY_LABELS_SHORT,
  formatDurationArabic,
  getCategoryLabel,
  ROUTINE_TEMPLATES,
} from '../data/defaults';
import { Gender, RoutineItem, RoutineTemplate, TimeBlock } from '../types/routine';

interface RoutinesViewProps {
  routines: RoutineItem[];
  gender?: Gender;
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

export function RoutinesView({
  routines,
  gender = 'male',
  onToggleDay,
  onToggleEnabled,
  onEditRoutine,
  onDeleteRoutine,
  onOpenNewRoutine,
  onAddTemplate,
}: RoutinesViewProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | TimeBlock>('all');
  const [addedTemplateIds, setAddedTemplateIds] = useState<string[]>([]);

  const existingTitles = useMemo(
    () => new Set(routines.map((r) => r.title.trim())),
    [routines]
  );

  const visibleBlocks =
    activeFilter === 'all'
      ? BLOCK_ORDER
      : BLOCK_ORDER.filter((b) => b.id === activeFilter);

  const handleAddTemplate = (tpl: RoutineTemplate) => {
    onAddTemplate(tpl);
    setAddedTemplateIds((prev) => [...prev, tpl.id]);
  };

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
            مكتبة الروتين
          </h1>
          <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
            {gender === 'male'
              ? 'فعّل المهام أو أوقفها مؤقتاً، وحدّد أيام التكرار لكل عادة في جدولك.'
              : 'فعّلي المهام أو أوقفيها مؤقتاً، وحدّدي أيام التكرار لكل عادة في جدولك.'}
          </p>
        </div>

        {/* Interactive Segmented Block Filter */}
        <div
          role="tablist"
          aria-label="تصفية الفترات"
          className="inline-flex items-center gap-1 rounded-xl bg-[#EFF2F5] dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-1 self-start sm:self-auto"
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
                {BLOCK_LABELS[tab]}
              </button>
            );
          })}
        </div>
      </section>

      {/* Grouped Routine Lists */}
      <div className="space-y-6">
        {visibleBlocks.map((blockMeta) => {
          const items = routines
            .filter((r) => r.block === blockMeta.id)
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
                    {gender === 'male' && blockMeta.id === 'morning'
                      ? 'الفجر، الأذكار، ورد القرآن، الحركة، العناية الشخصية الصباحية، والفطور.'
                      : blockMeta.description}
                  </p>
                </div>
                <span className="font-mono text-xs text-[#5B6472] dark:text-[#9BA4B2] tabular-nums shrink-0 pt-1">
                  {items.length} مهام
                </span>
              </div>

              {items.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-[#5B6472] dark:text-[#9BA4B2]">
                    لا توجد مهام في هذه الفترة حالياً.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenNewRoutine}
                    className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DCE0E6] dark:border-[#2E3540] px-4 py-2 text-sm font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>إضافة مهمة</span>
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#EEF0F3] dark:divide-[#242A33]">
                  {items.map((routine) => {
                    const catMeta = CATEGORY_META[routine.category];
                    return (
                      <li
                        key={routine.id}
                        className={`py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-opacity ${
                          routine.enabled ? '' : 'opacity-60'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5">
                            <h3 className="text-[15px] font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                              {routine.title}
                            </h3>
                            {!routine.enabled && (
                              <span className="text-xs text-[#7A8494] dark:text-[#8E97A6]">
                                (متوقفة)
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                            <span className="font-mono tabular-nums" dir="ltr">
                              {routine.scheduledTime}
                            </span>{' '}
                            <span aria-hidden="true">·</span>{' '}
                            <span className="font-mono tabular-nums">
                              {formatDurationArabic(routine.durationMinutes)}
                            </span>{' '}
                            <span aria-hidden="true">·</span>{' '}
                            <span className={`font-medium ${catMeta.textClass}`}>
                              {getCategoryLabel(routine.category, gender)}
                            </span>{' '}
                            <span aria-hidden="true">·</span>{' '}
                            <span className="font-mono tabular-nums">{routine.steps.length}</span>{' '}
                            خطوات
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
                          {/* Inline 7-Day Selector Buttons */}
                          <div
                            className="flex items-center gap-1"
                            aria-label={`أيام التكرار لمهمة ${routine.title}`}
                          >
                            {DAY_LABELS_SHORT.map((letter, idx) => {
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
                                  ? `إيقاف ${routine.title}`
                                  : `تفعيل ${routine.title}`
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
                                  routine.enabled ? '-translate-x-1' : '-translate-x-6'
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditRoutine(routine)}
                              aria-label={`تعديل ${routine.title}`}
                              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5B6472] hover:bg-[#F2F4F7] hover:text-[#181D24] dark:text-[#9BA4B2] dark:hover:bg-[#232931] dark:hover:text-[#F1F4F8] transition-colors"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRoutine(routine.id)}
                              aria-label={`حذف ${routine.title}`}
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

      {/* Curated Arabic Ritual Templates */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#181D24] dark:text-[#F1F4F8]">
            قوالب مقترحة لإثراء يومك
          </h2>
          <p className="mt-1 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
            {gender === 'male'
              ? 'أضف عادات جاهزة ومرتّبة بضغطة واحدة إلى جدولك الأسبوعي.'
              : 'أضيفي عادات جاهزة ومرتّبة بضغطة واحدة إلى جدولك الأسبوعي.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ROUTINE_TEMPLATES.map((tpl) => {
            const alreadyAdded =
              addedTemplateIds.includes(tpl.id) || existingTitles.has(tpl.title.trim());
            const catMeta = CATEGORY_META[tpl.category];

            return (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6"
              >
                <div>
                  <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                    <span className={`font-medium ${catMeta.textClass}`}>
                      {getCategoryLabel(tpl.category, gender)}
                    </span>{' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="font-mono tabular-nums">
                      {formatDurationArabic(tpl.durationMinutes)}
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
                    {tpl.steps.length} خطوات <span aria-hidden="true">·</span>{' '}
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
                        <span>مضافة لجدولك</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>إضافة للجدول</span>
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
