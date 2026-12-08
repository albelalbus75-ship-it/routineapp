import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { getCategoryLabel, getDayLabelsShort, inferTimeBlock } from '../data/defaults';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CategoryConfig,
  Gender,
  RoutineCategory,
  RoutineItem,
  RoutineStep,
  TimeBlock,
} from '../types/routine';

interface RoutineEditorSheetProps {
  isOpen: boolean;
  editingRoutine: RoutineItem | null;
  gender?: Gender;
  categories?: Record<string, CategoryConfig>;
  onSave: (
    data: Omit<RoutineItem, 'id' | 'createdAt' | 'order' | 'enabled' | 'iconName'> & {
      id?: string;
      enabled?: boolean;
    }
  ) => void;
  onDelete?: (routineId: string) => void;
  onClose: () => void;
}

const BLOCKS: { id: TimeBlock; label: string }[] = [
  { id: 'morning', label: 'الصباح' },
  { id: 'midday', label: 'الظهيرة' },
  { id: 'evening', label: 'المساء' },
];

const CATEGORIES: RoutineCategory[] = [
  'RELIGIOUS',
  'SKINCARE',
  'NUTRITION',
  'FITNESS',
  'WORK',
  'SLEEP',
  'SELF_CARE',
];

export function RoutineEditorSheet({
  isOpen,
  editingRoutine,
  gender = 'male',
  categories,
  onSave,
  onDelete,
  onClose,
}: RoutineEditorSheetProps) {
  const { lang, isEn, dir, tr } = useLanguage();
  const dayLabelsShort = getDayLabelsShort(lang);
  const blocks: { id: TimeBlock; label: string }[] = [
    { id: 'morning', label: tr('الصباح', 'Morning') },
    { id: 'midday', label: tr('الظهيرة', 'Midday') },
    { id: 'evening', label: tr('المساء', 'Evening') },
  ];
  // دمج التصنيفات الافتراضية مع أي تصنيفات مخصصة أنشأها المستخدم
  const availableCategories = useMemo(() => {
    const merged = new Set<string>(CATEGORIES);
    if (categories) {
      Object.keys(categories).forEach((key) => merged.add(key));
    }
    return Array.from(merged) as RoutineCategory[];
  }, [categories]);
  const [title, setTitle] = useState('');
  const [block, setBlock] = useState<TimeBlock>('morning');
  const [category, setCategory] = useState<RoutineCategory>('SELF_CARE');
  const [scheduledTime, setScheduledTime] = useState('07:00');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [enabled, setEnabled] = useState(true);
  const [steps, setSteps] = useState<RoutineStep[]>([]);
  const [newStepText, setNewStepText] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setNewStepText('');
    if (editingRoutine) {
      setTitle(editingRoutine.title);
      setBlock(editingRoutine.block);
      setCategory(editingRoutine.category);
      setScheduledTime(editingRoutine.scheduledTime);
      setDurationMinutes(editingRoutine.durationMinutes);
      setDaysOfWeek(editingRoutine.daysOfWeek);
      setEnabled(editingRoutine.enabled);
      setSteps(editingRoutine.steps);
      setNotes(editingRoutine.notes);
    } else {
      setTitle('');
      setBlock('morning');
      setCategory('SELF_CARE');
      setScheduledTime('07:00');
      setDurationMinutes(15);
      setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
      setEnabled(true);
      setSteps([]);
      setNotes('');
    }
  }, [isOpen, editingRoutine]);

  if (!isOpen) return null;

  const toggleDay = (idx: number) => {
    setDaysOfWeek((prev) => {
      if (prev.includes(idx)) {
        return prev.length > 1 ? prev.filter((d) => d !== idx) : prev;
      }
      return [...prev, idx].sort((a, b) => a - b);
    });
  };

  const addStep = () => {
    const trimmed = newStepText.trim();
    if (!trimmed) return;
    setSteps((prev) => [
      ...prev,
      { id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, label: trimmed },
    ]);
    setNewStepText('');
  };

  const removeStep = (id: string) => {
    setSteps((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg(tr('يرجى إدخال اسم المهمة.', 'Please enter a routine title.'));
      return;
    }
    const finalSteps = newStepText.trim()
      ? [...steps, { id: `step-${Date.now()}`, label: newStepText.trim() }]
      : steps;

    onSave({
      id: editingRoutine?.id,
      title: title.trim(),
      block,
      category,
      scheduledTime,
      durationMinutes: Math.max(1, Math.min(360, Number(durationMinutes) || 10)),
      daysOfWeek,
      enabled,
      steps: finalSteps,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-t-3xl md:rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] shadow-xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="pt-3 pb-1 md:hidden">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-[#D7DCE2] dark:bg-[#323944]" />
        </div>

        <div className="flex items-center justify-between px-6 pt-4 pb-3 border-b border-[#EEF0F3] dark:border-[#242A33]">
          <h2
            id="editor-sheet-title"
            className="font-display text-xl font-semibold text-[#181D24] dark:text-[#F1F4F8]"
          >
            {editingRoutine
              ? tr('تعديل المهمة', 'Edit Routine')
              : tr('إضافة مهمة جديدة', 'Add New Routine')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('إغلاق', 'Close')}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5B6472] hover:bg-[#F2F4F7] dark:text-[#9BA4B2] dark:hover:bg-[#232931] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="overflow-y-auto px-6 py-5 space-y-5">
            {errorMsg && (
              <p className="rounded-xl bg-[#FDF2F4] dark:bg-[#2F161D] px-4 py-3 text-sm text-[#9F1239] dark:text-[#F5A3B7]">
                {errorMsg}
              </p>
            )}

            {/* Title */}
            <div>
              <label
                htmlFor="routine-title"
                className="block text-sm font-medium text-[#181D24] dark:text-[#E8EDF4] mb-1.5"
              >
                {tr('اسم المهمة', 'Routine Name')}
              </label>
              <input
                id="routine-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isEn
                    ? 'e.g., Morning workout or Quran reading'
                    : gender === 'male'
                      ? 'مثال: تمرين صباحي أو ورد القرآن'
                      : 'مثال: روتين بشرة صباحي أو ورد القرآن'
                }
                className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2.5 text-sm text-[#181D24] dark:text-[#F1F4F8] placeholder:text-[#8E97A6] focus:border-[#6B2D5C] focus:outline-none"
              />
            </div>

            {/* Time Block Segmented Control */}
            <div>
              <span className="block text-sm font-medium text-[#181D24] dark:text-[#E8EDF4] mb-1.5">
                {tr('الفترة اليومية', 'Time Block')}
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#EFF2F5] dark:bg-[#111418] p-1">
                {blocks.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBlock(item.id)}
                    className={`min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      block === item.id
                        ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                        : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2] dark:hover:text-[#F1F4F8]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Category, Time, Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="routine-category"
                  className="block text-sm font-medium text-[#181D24] dark:text-[#E8EDF4] mb-1.5"
                >
                  {tr('التصنيف', 'Category')}
                </label>
                <select
                  id="routine-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as RoutineCategory)}
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3 py-2 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
                >
                  {availableCategories.map((c) => (
                    <option key={c} value={c}>
                      {getCategoryLabel(c, gender, categories, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="routine-time"
                  className="block text-sm font-medium text-[#181D24] dark:text-[#E8EDF4] mb-1.5"
                >
                  {tr('الوقت', 'Time')}
                </label>
                <input
                  id="routine-time"
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => {
                    setScheduledTime(e.target.value);
                    setBlock(inferTimeBlock(e.target.value));
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3 py-2 font-mono text-sm tabular-nums text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="routine-duration"
                  className="block text-sm font-medium text-[#181D24] dark:text-[#E8EDF4] mb-1.5"
                >
                  {tr('المدة (دقيقة)', 'Duration (min)')}
                </label>
                <input
                  id="routine-duration"
                  type="number"
                  min={1}
                  max={360}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3 py-2 font-mono text-sm tabular-nums text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
                />
              </div>
            </div>

            {/* Schedule Days */}
            <div>
              <span className="block text-sm font-medium text-[#181D24] dark:text-[#E8EDF4] mb-2">
                {tr('أيام التكرار', 'Repeat Days')}
              </span>
              <div className="grid grid-cols-7 gap-1.5">
                {dayLabelsShort.map((letter, idx) => {
                  const active = daysOfWeek.includes(idx);
                  return (
                    <button
                      key={`${letter}-${idx}`}
                      type="button"
                      onClick={() => toggleDay(idx)}
                      aria-pressed={active}
                      className={`min-h-[44px] rounded-xl text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#6B2D5C] text-white dark:bg-[#8E437C]'
                          : 'bg-[#EFF2F5] text-[#5B6472] hover:bg-[#E4E8EE] dark:bg-[#1E232A] dark:text-[#9BA4B2]'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Steps */}
            <div>
              <span className="block text-sm font-medium text-[#181D24] dark:text-[#E8EDF4] mb-2">
                {tr('الخطوات الفرعية', 'Sub-steps')}
              </span>
              {steps.length > 0 && (
                <ul className="mb-2.5 space-y-2">
                  {steps.map((step, i) => (
                    <li
                      key={step.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F8FA] dark:bg-[#1E232A] px-3.5 py-2 text-sm text-[#181D24] dark:text-[#E8EDF4]"
                    >
                      <span className="truncate">
                        <span className={`font-mono text-xs text-[#6B7280] ${isEn ? 'mr-2' : 'ml-2'} tabular-nums`}>
                          {i + 1}.
                        </span>
                        {step.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeStep(step.id)}
                        aria-label={isEn ? `Delete step ${step.label}` : `حذف الخطوة ${step.label}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#E7EAEF] hover:text-[#9F1239] dark:hover:bg-[#2A313B]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex items-center gap-1.5 max-w-sm">
                <input
                  type="text"
                  value={newStepText}
                  onChange={(e) => setNewStepText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addStep();
                    }
                  }}
                  placeholder={
                    isEn
                      ? 'Add a sub-step...'
                      : gender === 'male'
                        ? 'أضف خطوة فرعية...'
                        : 'أضيفي خطوة فرعية...'
                  }
                  className="flex-1 min-w-0 h-9 rounded-lg border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-2.5 py-1.5 text-xs text-[#181D24] dark:text-[#F1F4F8] placeholder:text-[#8E97A6] focus:border-[#6B2D5C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addStep}
                  aria-label={tr('إضافة خطوة فرعية', 'Add sub-step')}
                  title={tr('إضافة', 'Add')}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE0E6] dark:border-[#2F3742] text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F2F4F7] dark:hover:bg-[#232931] transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label
                htmlFor="routine-notes"
                className="block text-sm font-medium text-[#181D24] dark:text-[#E8EDF4] mb-1.5"
              >
                {tr('ملاحظات', 'Notes')}
              </label>
              <textarea
                id="routine-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isEn
                    ? 'Optional notes about steps or reminders...'
                    : gender === 'male'
                      ? 'ملاحظات اختيارية حول الخطوات أو التذكير...'
                      : 'ملاحظات اختيارية حول ترتيب المنتجات أو التذكير...'
                }
                className="w-full rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2.5 text-sm text-[#181D24] dark:text-[#F1F4F8] placeholder:text-[#8E97A6] focus:border-[#6B2D5C] focus:outline-none"
              />
            </div>

            {/* Enabled toggle */}
            <div className="flex items-center justify-between rounded-xl bg-[#F7F8FA] dark:bg-[#1E232A] px-4 py-3">
              <div>
                <p className="text-sm font-medium text-[#181D24] dark:text-[#F1F4F8]">
                  {tr('تفعيل المهمة في الجدول اليومي', 'Enable in Daily Schedule')}
                </p>
                <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr('يمكنك إيقافها مؤقتاً دون حذفها.', 'You can pause it anytime without deleting.')}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => setEnabled((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  enabled
                    ? 'bg-[#6B2D5C] dark:bg-[#8E437C]'
                    : 'bg-[#CBD2DC] dark:bg-[#38414E]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                    enabled
                      ? isEn
                        ? 'translate-x-6'
                        : '-translate-x-1'
                      : isEn
                        ? 'translate-x-1'
                        : '-translate-x-6'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="flex items-center justify-between gap-3 border-t border-[#EEF0F3] dark:border-[#242A33] px-6 py-4 bg-white dark:bg-[#171B20] pb-safe">
            {editingRoutine && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(editingRoutine.id);
                  onClose();
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-[#9F1239] hover:bg-[#FDF2F4] dark:text-[#F5A3B7] dark:hover:bg-[#2F161D] transition-colors whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" />
                <span>{tr('حذف', 'Delete')}</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-[#5B6472] hover:bg-[#F2F4F7] dark:text-[#9BA4B2] dark:hover:bg-[#232931] transition-colors whitespace-nowrap"
              >
                {tr('إلغاء', 'Cancel')}
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#6B2D5C] px-5 py-2 text-sm font-medium text-white hover:bg-[#552349] active:scale-[0.98] transition-all whitespace-nowrap dark:bg-[#8E437C] dark:hover:bg-[#7A376A]"
              >
                {tr('حفظ المهمة', 'Save Routine')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
