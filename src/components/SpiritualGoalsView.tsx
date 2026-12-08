import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { GenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';
import { SpiritualGoal } from '../types/spiritual';
import { emitSaveToast } from '../utils/saveToast';

interface SpiritualGoalsViewProps {
  genderTheme: GenderTheme;
}

const GOALS_STORAGE_KEY = 'routineher_spiritual_goals';

const GOAL_TYPE_META: Record<
  SpiritualGoal['type'],
  { label: string; enLabel: string; emoji: string; defaultUnit: string; enDefaultUnit: string }
> = {
  PRAYER: { label: 'الصلاة والعبادات', enLabel: 'Prayer & Worship', emoji: '🕌', defaultUnit: 'يوم', enDefaultUnit: 'days' },
  QURAN_READING: { label: 'قراءة القرآن', enLabel: 'Quran Reading', emoji: '📖', defaultUnit: 'صفحة', enDefaultUnit: 'pages' },
  DHIKR: { label: 'الأذكار والاستغفار', enLabel: 'Dhikr & Istighfar', emoji: '📿', defaultUnit: 'مرة', enDefaultUnit: 'times' },
  FASTING: { label: 'الصيام', enLabel: 'Fasting', emoji: '🌙', defaultUnit: 'يوم', enDefaultUnit: 'days' },
};

const DEFAULT_GOAL_EN: Record<string, { title: string; unit: string }> = {
  'goal-1': { title: 'Fajr Prayer on Time (30 Days)', unit: 'days' },
  'goal-2': { title: 'Complete Reading the Quran in 30 Days', unit: 'pages' },
  'goal-3': { title: '100 Daily Istighfar', unit: 'times' },
  'goal-4': { title: 'Fasting White Days, Mondays & Thursdays', unit: 'days' },
};

const DEFAULT_GOALS: SpiritualGoal[] = [
  {
    id: 'goal-1',
    title: 'صلاة الفجر في وقتها (30 يوم)',
    type: 'PRAYER',
    targetValue: 30,
    currentValue: 12,
    unit: 'يوم',
    isCompleted: false,
  },
  {
    id: 'goal-2',
    title: 'ختم القرآن الكريم في 30 يوماً',
    type: 'QURAN_READING',
    targetValue: 604,
    currentValue: 180,
    unit: 'صفحة',
    isCompleted: false,
  },
  {
    id: 'goal-3',
    title: '100 استغفار يومياً',
    type: 'DHIKR',
    targetValue: 100,
    currentValue: 75,
    unit: 'مرة',
    isCompleted: false,
  },
  {
    id: 'goal-4',
    title: 'صيام الأيام البيض والإثنين والخميس',
    type: 'FASTING',
    targetValue: 10,
    currentValue: 3,
    unit: 'يوم',
    isCompleted: false,
  },
];

export function SpiritualGoalsView({ genderTheme }: SpiritualGoalsViewProps) {
  const { isEn, tr } = useLanguage();
  const [goals, setGoals] = useState<SpiritualGoal[]>(() => {
    try {
      const saved = localStorage.getItem(GOALS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_GOALS;
  });

  const [filterType, setFilterType] = useState<'ALL' | SpiritualGoal['type']>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<SpiritualGoal['type']>('DHIKR');
  const [targetValue, setTargetValue] = useState(30);
  const [unit, setUnit] = useState(() => (isEn ? 'times' : 'مرة'));

  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;

  const saveGoals = (updated: SpiritualGoal[]) => {
    setGoals(updated);
    try {
      localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
    emitSaveToast('goal');
  };

  const handleAdjustProgress = (id: string, delta: number) => {
    const updated = goals.map((g) => {
      if (g.id !== id) return g;
      const nextVal = Math.max(0, Math.min(g.targetValue, g.currentValue + delta));
      return {
        ...g,
        currentValue: nextVal,
        isCompleted: nextVal >= g.targetValue,
      };
    });
    saveGoals(updated);
  };

  const handleResetGoal = (id: string) => {
    const updated = goals.map((g) =>
      g.id === id ? { ...g, currentValue: 0, isCompleted: false } : g
    );
    saveGoals(updated);
  };

  const handleDelete = (id: string) => {
    saveGoals(goals.filter((g) => g.id !== id));
  };

  const handleTypeChange = (nextType: SpiritualGoal['type']) => {
    setType(nextType);
    setUnit(isEn ? GOAL_TYPE_META[nextType].enDefaultUnit : GOAL_TYPE_META[nextType].defaultUnit);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const fallbackUnit = isEn ? GOAL_TYPE_META[type].enDefaultUnit : GOAL_TYPE_META[type].defaultUnit;
    const newGoal: SpiritualGoal = {
      id: `goal-${Date.now()}`,
      title: title.trim(),
      type,
      targetValue: Math.max(1, Number(targetValue) || 10),
      currentValue: 0,
      unit: unit.trim() || fallbackUnit,
      isCompleted: false,
    };

    saveGoals([newGoal, ...goals]);
    setTitle('');
    setTargetValue(30);
    setModalOpen(false);
  };

  const filteredGoals = useMemo(() => {
    if (filterType === 'ALL') return goals;
    return goals.filter((g) => g.type === filterType);
  }, [goals, filterType]);

  const stats = useMemo(() => {
    const total = goals.length;
    const completed = goals.filter((g) => g.isCompleted).length;
    const avgProgress =
      total === 0
        ? 0
        : Math.round(
            (goals.reduce(
              (acc, g) => acc + Math.min(1, g.currentValue / Math.max(1, g.targetValue)),
              0
            ) /
              total) *
              100
          );
    return { total, completed, avgProgress };
  }, [goals]);

  return (
    <div className="space-y-4 max-w-3xl mx-auto pb-20">
      {/* Compact Page Title & Add Button */}
      <div className="flex items-center justify-between">
        <h1 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
          {tr('الأهداف الإيمانية 🎯', 'Spiritual Goals 🎯')}
        </h1>

        <button
          type="button"
          onClick={() => {
            setUnit(isEn ? GOAL_TYPE_META[type].enDefaultUnit : GOAL_TYPE_META[type].defaultUnit);
            setModalOpen(true);
          }}
          aria-label={tr('هدف جديد', 'New goal')}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm hover:opacity-95 transition-opacity"
          style={{ backgroundColor: primary }}
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>

      {/* Compact Stats Strip */}
      <section
        className="rounded-2xl p-3.5 text-white shadow-md"
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
        }}
      >
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-white/15 backdrop-blur-md py-2 px-1.5 text-center border border-white/20">
            <span className="block font-mono text-lg font-extrabold leading-tight">{stats.total}</span>
            <span className="text-[10px] text-white/90">{tr('الأهداف', 'Goals')}</span>
          </div>
          <div className="rounded-xl bg-white/15 backdrop-blur-md py-2 px-1.5 text-center border border-white/20">
            <span className="block font-mono text-lg font-extrabold leading-tight">{stats.completed}</span>
            <span className="text-[10px] text-white/90">{tr('مكتملة', 'Completed')}</span>
          </div>
          <div className="rounded-xl bg-white/15 backdrop-blur-md py-2 px-1.5 text-center border border-white/20">
            <span className="block font-mono text-lg font-extrabold leading-tight">{stats.avgProgress}%</span>
            <span className="text-[10px] text-white/90">{tr('الإنجاز', 'Progress')}</span>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setFilterType('ALL')}
          className={`min-h-[38px] px-4 rounded-xl text-xs font-bold shrink-0 transition-all ${
            filterType === 'ALL'
              ? 'text-white shadow-xs'
              : 'bg-white dark:bg-[#171B20] border border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2]'
          }`}
          style={filterType === 'ALL' ? { backgroundColor: primary } : undefined}
        >
          {tr('الكل', 'All')} ({goals.length})
        </button>
        {(Object.keys(GOAL_TYPE_META) as SpiritualGoal['type'][]).map((key) => {
          const meta = GOAL_TYPE_META[key];
          const active = filterType === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilterType(key)}
              className={`min-h-[38px] px-4 rounded-xl text-xs font-bold shrink-0 transition-all ${
                active
                  ? 'text-white shadow-xs'
                  : 'bg-white dark:bg-[#171B20] border border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2]'
              }`}
              style={active ? { backgroundColor: primary } : undefined}
            >
              {meta.emoji} {isEn ? meta.enLabel : meta.label}
            </button>
          );
        })}
      </div>

      {/* Goals List */}
      <div className="space-y-4">
        {filteredGoals.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-12 text-center space-y-3">
            <Target className="h-10 w-10 mx-auto text-[#7E8796]" />
            <p className="text-sm font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              {tr('لا توجد أهداف في هذا التصنيف حالياً', 'No goals in this category yet')}
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="text-xs font-bold underline"
              style={{ color: primary }}
            >
              {isEn
                ? 'Add your first goal now'
                : genderTheme.gender === 'female'
                ? 'أضيفي هدفكِ الأول الآن'
                : 'أضف هدفك الأول الآن'}
            </button>
          </div>
        ) : (
          filteredGoals.map((goal) => {
            const progress = Math.min(1, goal.currentValue / Math.max(1, goal.targetValue));
            const meta = GOAL_TYPE_META[goal.type];
            const stepBig = goal.targetValue >= 100 ? 10 : 5;
            const enPreset = DEFAULT_GOAL_EN[goal.id];
            const displayTitle = isEn && enPreset ? enPreset.title : goal.title;
            const displayUnit = isEn && enPreset ? enPreset.unit : goal.unit;

            return (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <span
                      className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                      style={{ backgroundColor: `${primary}1A`, color: primary }}
                    >
                      <span>{meta.emoji}</span>
                      <span>{isEn ? meta.enLabel : meta.label}</span>
                    </span>
                    <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                      {displayTitle}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {goal.isCompleted && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-500/15 px-3 py-1 rounded-xl">
                        <CheckCircle2 className="h-4 w-4" />
                        {tr('مكتمل', 'Completed')}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleResetGoal(goal.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6472] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                      title={tr('تصفير التقدم', 'Reset progress')}
                      aria-label={tr('تصفير التقدم', 'Reset progress')}
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(goal.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors"
                      title={tr('حذف الهدف', 'Delete goal')}
                      aria-label={tr('حذف الهدف', 'Delete goal')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar & Values */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#5B6472] dark:text-[#9BA4B2]">
                      {tr('التقدم:', 'Progress:')}{' '}
                      <strong className="text-[#181D24] dark:text-white">
                        {goal.currentValue}
                      </strong>{' '}
                      / {goal.targetValue} {displayUnit}
                    </span>
                    <span className="font-bold" style={{ color: primary }}>
                      {Math.round(progress * 100)}%
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#E6E8EC] dark:bg-[#262C34] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${progress * 100}%`,
                        backgroundColor: goal.isCompleted ? '#10B981' : primary,
                      }}
                    />
                  </div>
                </div>

                {/* Controls */}
                <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={goal.currentValue <= 0}
                    onClick={() => handleAdjustProgress(goal.id, -1)}
                    className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-semibold text-[#5B6472] dark:text-[#9BA4B2] disabled:opacity-40 hover:bg-black/5 transition-colors"
                  >
                    <Minus className="h-3.5 w-3.5" />
                    <span>{tr('تراجع', 'Undo')}</span>
                  </button>

                  {!goal.isCompleted && (
                    <div className="flex items-center gap-2">
                      {goal.targetValue >= 20 && (
                        <button
                          type="button"
                          onClick={() => handleAdjustProgress(goal.id, stepBig)}
                          className="inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-xl border text-xs font-bold transition-transform active:scale-95"
                          style={{
                            borderColor: `${primary}50`,
                            color: primary,
                            backgroundColor: `${primary}10`,
                          }}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>+{stepBig}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleAdjustProgress(goal.id, 1)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl text-white text-xs font-bold shadow-xs active:scale-95 transition-transform"
                        style={{ backgroundColor: primary }}
                      >
                        <Plus className="h-4 w-4" />
                        <span>{tr('تسجيل إنجاز (+1)', 'Log Progress (+1)')}</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Add Goal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF0F3] dark:border-[#242A33]">
              <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('إضافة هدف إيماني جديد', 'Add New Spiritual Goal')}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={tr('إغلاق', 'Close')}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 dark:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                  {tr('عنوان الهدف *', 'Goal Title *')}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={tr('مثال: قراءة جزء من القرآن يومياً', 'e.g., Read 1 Juz of Quran daily')}
                  className="w-full min-h-[46px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                  {tr('نوع الهدف', 'Goal Type')}
                </label>
                <select
                  value={type}
                  onChange={(e) => handleTypeChange(e.target.value as SpiritualGoal['type'])}
                  className="w-full min-h-[46px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 text-sm focus:outline-none"
                >
                  {(Object.keys(GOAL_TYPE_META) as SpiritualGoal['type'][]).map((key) => (
                    <option key={key} value={key}>
                      {GOAL_TYPE_META[key].emoji} {isEn ? GOAL_TYPE_META[key].enLabel : GOAL_TYPE_META[key].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                    {tr('الهدف المستهدف', 'Target Value')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={targetValue}
                    onChange={(e) => setTargetValue(Number(e.target.value))}
                    className="w-full min-h-[46px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                    {tr('وحدة القياس', 'Unit')}
                  </label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder={tr('يوم، صفحة، مرة', 'days, pages, times')}
                    className="w-full min-h-[46px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] rounded-xl text-white font-bold text-xs shadow-sm"
                  style={{ backgroundColor: primary }}
                >
                  {tr('حفظ الهدف', 'Save Goal')}
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 min-h-[48px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-medium"
                >
                  {tr('إلغاء', 'Cancel')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
