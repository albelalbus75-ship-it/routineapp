import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  ChevronRight,
  ChevronLeft,
  BarChart2,
  Settings,
  Droplets,
  Check,
  Edit3,
  X,
  Heart,
  Sparkles,
  Flame,
} from 'lucide-react';
import { CycleSettings } from '../types/routine';

export type CyclePhaseType = 'MENSTRUAL' | 'FOLLICULAR' | 'OVULATION' | 'LUTEAL';

export interface PhaseInfo {
  phase: CyclePhaseType;
  title: string;
  subtitle: string;
  color: string;
  workout: string;
  nutrition: string;
  skincare: string;
  selfCare: string;
  emoji: string;
}

const PHASE_RECS: Record<CyclePhaseType, PhaseInfo> = {
  MENSTRUAL: {
    phase: 'MENSTRUAL',
    title: 'طور الحيض',
    subtitle: 'استمعي لجسمك وخففي المجهود 🌸',
    color: '#E57373',
    workout: 'يوغا خفيفة أو مشي 15 دقيقة — تجنبي التمارين العنية',
    nutrition: 'أطعمة غنية بالحديد (سبانخ، عدس، لحم أحمر) + ماء أكثر',
    skincare: 'ترطيب مكثف — تجنبي المقشرات القوية قد تزيد الحساسية',
    selfCare: 'كمادة دافئة على البطن، نوم كافٍ، تأمل 10 دقائق',
    emoji: '🌹',
  },
  FOLLICULAR: {
    phase: 'FOLLICULAR',
    title: 'الطور الجريبي',
    subtitle: 'طاقتكِ في أعلى مستوياتها ✨',
    color: '#81C784',
    workout: 'تمارين مكثفة (HIIT، كارديو، أثقال) — استغلي الطاقة بحيوية',
    nutrition: 'بروتين كافٍ + خضار ملونة + حبوب كاملة',
    skincare: 'مثالي للتقشير والعلاجات القوية (ريتينول، أحماض)',
    selfCare: 'ابدئي مشروعاً جديداً، تواصلي اجتماعياً، تعلمي شيئاً ممتعاً',
    emoji: '🌱',
  },
  OVULATION: {
    phase: 'OVULATION',
    title: 'التبويض',
    subtitle: 'ذروة الطاقة والجاذبية 🌟',
    color: '#FFB74D',
    workout: 'أداء بدني عالٍ — منافسات، رفع أثقال، HIIT متطور',
    nutrition: 'أطعمة مضادة للأكسدة + بروتين + أوميغا 3',
    skincare: 'بشرتك في أفضل حالاتها — حافظي على روتينك المعتاد',
    selfCare: 'اجتماعات مهمة، تواصل، أنشطة جماعية ممتعة',
    emoji: '🌟',
  },
  LUTEAL: {
    phase: 'LUTEAL',
    title: 'الطور الأصفراوي',
    subtitle: 'خففي السرعة واستعدي للراحة 🍂',
    color: '#9575CD',
    workout: 'تمارين معتدلة (بيلاتس، مشي، أثقال خفيفة) — استمعي لجسدك',
    nutrition: 'مغنيسيوم (شوكولاتة داكنة، مكسرات) + تقليل الكافيين والسكر',
    skincare: 'بشرة أكثر دهنية — تنظيف لطيف وترطيب خفيف',
    selfCare: 'تأمل، تدوين مشاعر، نوم مبكر، أنشطة منزلية هادئة',
    emoji: '🍂',
  },
};

const COMMON_SYMPTOMS = [
  { key: 'cramps', label: 'تقلصات' },
  { key: 'headache', label: 'صداع' },
  { key: 'backpain', label: 'ألم الظهر' },
  { key: 'bloating', label: 'انتفاخ' },
  { key: 'fatigue', label: 'تعب' },
  { key: 'acne', label: 'حبوب' },
  { key: 'mood', label: 'تقلب مزاج' },
  { key: 'cravings', label: 'اشتهاء طعام' },
  { key: 'insomnia', label: 'أرق' },
];

interface CycleTrackerViewProps {
  cycle: CycleSettings;
  onUpdateCycle: (patch: Partial<CycleSettings>) => void;
}

export function CycleTrackerView({ cycle, onUpdateCycle }: CycleTrackerViewProps) {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [isOngoing, setIsOngoing] = useState(false);
  const [showLogSymptoms, setShowLogSymptoms] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Symptom logging state per date key
  const [symptomMap, setSymptomMap] = useState<Record<string, { symptoms: string[]; notes: string }>>({});
  const [tempSymptoms, setTempSymptoms] = useState<string[]>([]);
  const [tempNotes, setTempNotes] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  // Calculations based on last period start and cycle length
  const prediction = useMemo(() => {
    const start = new Date(`${cycle.lastPeriodStart}T00:00:00`);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const cycleLen = cycle.cycleLengthDays || 28;
    const dayOfCycle = (diffDays % cycleLen) + 1;

    let phase: CyclePhaseType = 'FOLLICULAR';
    if (dayOfCycle <= (cycle.periodLengthDays || 5)) phase = 'MENSTRUAL';
    else if (dayOfCycle >= cycleLen - 16 && dayOfCycle <= cycleLen - 12) phase = 'OVULATION';
    else if (dayOfCycle < cycleLen - 16) phase = 'FOLLICULAR';
    else phase = 'LUTEAL';

    const nextPeriod = new Date(start);
    nextPeriod.setDate(start.getDate() + cycleLen);
    const daysUntilNext = Math.ceil((nextPeriod.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    return {
      dayOfCycle,
      phase,
      nextPeriodDate: nextPeriod.toISOString().split('T')[0],
      daysUntilNext: Math.max(0, daysUntilNext),
    };
  }, [cycle]);

  const activePhaseInfo = PHASE_RECS[prediction.phase];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleStartPeriod = () => {
    setIsOngoing(true);
    const todayStr = new Date().toISOString().split('T')[0];
    onUpdateCycle({ lastPeriodStart: todayStr });
  };

  const handleEndPeriod = () => {
    setIsOngoing(false);
  };

  const handleSaveSymptoms = () => {
    const dateKey = selectedDate.toISOString().split('T')[0];
    setSymptomMap((prev) => ({
      ...prev,
      [dateKey]: { symptoms: tempSymptoms, notes: tempNotes },
    }));
    setShowLogSymptoms(false);
  };

  // Calendar grid days
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    // Offset for week starting Sunday/Saturday
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  }, [year, month]);

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8]">
            تتبع الدورة والصحة الشهرية 🌙
          </h1>
          <p className="mt-1 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
            تابعي طور دورتكِ الحالية، الإحصائيات، وتوصيات العناية المتناغمة مع جسمك.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setShowInsights(true)}
            className="flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] px-4 py-2.5 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] shadow-sm hover:bg-black/5 transition-all"
          >
            <BarChart2 className="h-4 w-4 text-[#6B2D5C]" />
            <span>الإحصائيات</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] px-4 py-2.5 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] shadow-sm hover:bg-black/5 transition-all"
          >
            <Settings className="h-4 w-4 text-[#6B2D5C]" />
            <span>الإعدادات</span>
          </button>
        </div>
      </div>

      {/* 1. Current Phase Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-6 sm:p-8 border shadow-sm relative overflow-hidden"
        style={{
          backgroundColor: `${activePhaseInfo.color}15`,
          borderColor: `${activePhaseInfo.color}40`,
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl shadow-inner"
              style={{ backgroundColor: `${activePhaseInfo.color}30` }}
            >
              {activePhaseInfo.emoji}
            </div>
            <div>
              <span className="text-xs font-bold" style={{ color: activePhaseInfo.color }}>
                المرحلة الحالية
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {activePhaseInfo.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2]">
                {activePhaseInfo.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-around sm:justify-end gap-6 bg-white/70 dark:bg-[#171B20]/70 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/40 dark:border-white/10 shadow-sm">
            <div className="text-center">
              <span className="block font-mono text-2xl font-bold" style={{ color: activePhaseInfo.color }}>
                {prediction.dayOfCycle}
              </span>
              <span className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2]">يوم الدورة</span>
            </div>
            <div className="h-8 w-[1px] bg-black/10 dark:bg-white/10" />
            <div className="text-center">
              <span className="block font-mono text-2xl font-bold" style={{ color: activePhaseInfo.color }}>
                {prediction.daysUntilNext}
              </span>
              <span className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2]">يوم للدورة القادمة</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 2. Phase Recommendations */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 sm:p-8 space-y-6 shadow-sm">
        <h3 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
          توصيات هذا الطور المخصصة 💡
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="rounded-2xl p-4 bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] space-y-1.5">
            <span className="text-xs font-bold text-[#6B2D5C] dark:text-[#DBA3CE]">🏋️‍♀️ الرياضة والطاقة</span>
            <p className="text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              {activePhaseInfo.workout}
            </p>
          </div>
          <div className="rounded-2xl p-4 bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] space-y-1.5">
            <span className="text-xs font-bold text-[#2B644D] dark:text-[#8CD2B3]">🥗 التغذية والدعم</span>
            <p className="text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              {activePhaseInfo.nutrition}
            </p>
          </div>
          <div className="rounded-2xl p-4 bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] space-y-1.5">
            <span className="text-xs font-bold text-[#B3396A] dark:text-[#F29CBE]">💆‍♀️ العناية بالبشرة</span>
            <p className="text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              {activePhaseInfo.skincare}
            </p>
          </div>
          <div className="rounded-2xl p-4 bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] space-y-1.5">
            <span className="text-xs font-bold text-[#3B82F6] dark:text-[#93C5FD]">🌸 العناية الذاتية</span>
            <p className="text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              {activePhaseInfo.selfCare}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Interactive Calendar Grid */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
            {monthNames[month]} {year}
          </h3>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] hover:bg-black/5 text-[#181D24] dark:text-[#F1F4F8]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] hover:bg-black/5 text-[#181D24] dark:text-[#F1F4F8]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 text-center text-xs font-bold text-[#5B6472] dark:text-[#9BA4B2] pb-2">
          <span>أحد</span>
          <span>إثنين</span>
          <span>ثلاثاء</span>
          <span>أربعاء</span>
          <span>خميس</span>
          <span>جمعة</span>
          <span>سبت</span>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((dateObj, idx) => {
            if (!dateObj) return <div key={`empty-${idx}`} />;
            const dateKey = dateObj.toISOString().split('T')[0];
            const isToday = dateKey === new Date().toISOString().split('T')[0];
            const isSelected = dateKey === selectedDate.toISOString().split('T')[0];
            const hasSymptoms = Boolean(symptomMap[dateKey]);

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => {
                  setSelectedDate(dateObj);
                  setShowLogSymptoms(true);
                }}
                className={`aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all ${
                  isSelected
                    ? 'bg-[#6B2D5C] text-white font-bold shadow-md scale-105'
                    : isToday
                    ? 'border-2 border-[#6B2D5C] text-[#181D24] dark:text-[#F1F4F8]'
                    : 'bg-[#F7F8FA] dark:bg-[#12161A] text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#6B2D5C]/10'
                }`}
              >
                <span className="text-xs sm:text-sm font-mono">{dateObj.getDate()}</span>
                {hasSymptoms && (
                  <span className="absolute bottom-1.5 h-1.5 w-1.5 rounded-full bg-[#E57373]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#E57373]" />
            <span>أيام الحيض</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#81C784]" />
            <span>فترة الخصوبة</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#FFB74D]" />
            <span>يوم التبويض</span>
          </div>
        </div>
      </section>

      {/* 4. Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        {isOngoing ? (
          <button
            type="button"
            onClick={handleEndPeriod}
            className="w-full flex items-center justify-center gap-2 min-h-[52px] rounded-2xl bg-[#E57373] text-white font-display text-sm font-bold shadow-lg hover:opacity-90 transition-all"
          >
            <Check className="h-5 w-5" />
            <span>إنهاء الحيض اليوم</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStartPeriod}
            className="w-full flex items-center justify-center gap-2 min-h-[52px] rounded-2xl bg-[#E57373] text-white font-display text-sm font-bold shadow-lg hover:opacity-90 transition-all"
          >
            <Droplets className="h-5 w-5" />
            <span>🌹 بدء الحيض اليوم</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowLogSymptoms(true)}
          className="w-full flex items-center justify-center gap-2 min-h-[52px] rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] text-[#181D24] dark:text-[#F1F4F8] font-display text-sm font-bold shadow-sm hover:bg-black/5 transition-all"
        >
          <Edit3 className="h-5 w-5 text-[#6B2D5C]" />
          <span>تسجيل أعراض اليوم ({selectedDate.toLocaleDateString('ar-SA')})</span>
        </button>
      </div>

      {/* Log Symptoms Dialog */}
      {showLogSymptoms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-5 shadow-2xl border border-[#E6E8EC] dark:border-[#262C34]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
                تسجيل أعراض {selectedDate.toLocaleDateString('ar-SA')}
              </h3>
              <button
                type="button"
                onClick={() => setShowLogSymptoms(false)}
                className="text-[#5B6472] hover:underline"
              >
                إلغاء
              </button>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2]">
                اختر الأعراض الملاحظة
              </label>
              <div className="grid grid-cols-2 gap-2">
                {COMMON_SYMPTOMS.map((sym) => {
                  const isChecked = tempSymptoms.includes(sym.key);
                  return (
                    <button
                      key={sym.key}
                      type="button"
                      onClick={() => {
                        setTempSymptoms(
                          isChecked
                            ? tempSymptoms.filter((k) => k !== sym.key)
                            : [...tempSymptoms, sym.key]
                        );
                      }}
                      className={`p-2.5 rounded-xl text-xs font-semibold border text-right transition-all ${
                        isChecked
                          ? 'bg-[#6B2D5C] text-white border-[#6B2D5C]'
                          : 'bg-[#F7F8FA] dark:bg-[#12161A] text-[#181D24] dark:text-[#F1F4F8] border-[#CBD2DC] dark:border-[#38414E]'
                      }`}
                    >
                      {sym.label}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1 mt-3">
                  ملاحظات إضافية
                </label>
                <textarea
                  value={tempNotes}
                  onChange={(e) => setTempNotes(e.target.value)}
                  rows={2}
                  placeholder="أي ملاحظات أخرى عن حالتك الصحية اليوم..."
                  className="w-full rounded-xl border border-[#CBD2DC] dark:border-[#38414E] bg-[#F7F8FA] dark:bg-[#12161A] p-3 text-xs text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowLogSymptoms(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[#5B6472]"
              >
                تراجع
              </button>
              <button
                type="button"
                onClick={handleSaveSymptoms}
                className="px-5 py-2.5 rounded-xl bg-[#6B2D5C] text-white text-xs font-semibold shadow-md hover:bg-[#552349]"
              >
                حفظ الأعراض
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Insights Dialog */}
      {showInsights && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-5 shadow-2xl border border-[#E6E8EC] dark:border-[#262C34]">
            <h3 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
              📊 إحصائيات دورتك الشهرية
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-[#EEF0F3] dark:border-[#242A33]">
                <span className="text-[#5B6472] dark:text-[#9BA4B2]">متوسط طول الدورة</span>
                <span className="font-mono font-bold text-[#181D24] dark:text-[#F1F4F8]">{cycle.cycleLengthDays} يوم</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#EEF0F3] dark:border-[#242A33]">
                <span className="text-[#5B6472] dark:text-[#9BA4B2]">متوسط طول الحيض</span>
                <span className="font-mono font-bold text-[#181D24] dark:text-[#F1F4F8]">{cycle.periodLengthDays} يوم</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#EEF0F3] dark:border-[#242A33]">
                <span className="text-[#5B6472] dark:text-[#9BA4B2]">الانتظام</span>
                <span className="font-bold text-[#2B644D]">✅ منتظمة</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowInsights(false)}
              className="w-full min-h-[40px] rounded-xl bg-[#E6E8EC] dark:bg-[#262C34] text-xs font-medium text-[#181D24] dark:text-[#F1F4F8]"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}

      {/* Settings Dialog */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-5 shadow-2xl border border-[#E6E8EC] dark:border-[#262C34]">
            <h3 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
              ⚙️ إعدادات الدورة الشهرية
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                  طول الدورة (أيام)
                </label>
                <input
                  type="number"
                  min={21}
                  max={40}
                  value={cycle.cycleLengthDays}
                  onChange={(e) => onUpdateCycle({ cycleLengthDays: Number(e.target.value) || 28 })}
                  className="w-full rounded-xl border border-[#CBD2DC] dark:border-[#38414E] bg-[#F7F8FA] dark:bg-[#12161A] p-3 text-sm font-mono text-[#181D24] dark:text-[#F1F4F8]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                  طول الحيض (أيام)
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={cycle.periodLengthDays}
                  onChange={(e) => onUpdateCycle({ periodLengthDays: Number(e.target.value) || 5 })}
                  className="w-full rounded-xl border border-[#CBD2DC] dark:border-[#38414E] bg-[#F7F8FA] dark:bg-[#12161A] p-3 text-sm font-mono text-[#181D24] dark:text-[#F1F4F8]"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#6B2D5C] text-white text-xs font-bold hover:bg-[#552349]"
            >
              حفظ الإعدادات
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
