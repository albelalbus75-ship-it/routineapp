import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronRight,
  ChevronLeft,
  BarChart2,
  Settings,
  Droplets,
  Check,
  Edit3,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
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

const PHASE_RECS_EN: Record<CyclePhaseType, PhaseInfo> = {
  MENSTRUAL: {
    ...PHASE_RECS.MENSTRUAL,
    title: 'Menstrual Phase',
    subtitle: 'Listen to your body and go gentle 🌸',
    workout: 'Light yoga or a 15-min walk — avoid intense workouts',
    nutrition: 'Iron-rich foods (spinach, lentils, lean meat) + extra water',
    skincare: 'Deep hydration — skip harsh exfoliants if skin feels sensitive',
    selfCare: 'Warm compress, quality sleep, 10 minutes of mindfulness',
  },
  FOLLICULAR: {
    ...PHASE_RECS.FOLLICULAR,
    title: 'Follicular Phase',
    subtitle: 'Your energy is rising steadily ✨',
    workout: 'Higher-intensity workouts (HIIT, cardio, weights) — harness your energy',
    nutrition: 'Adequate protein + colorful veggies + whole grains',
    skincare: 'Great window for gentle exfoliation and active treatments',
    selfCare: 'Start a new project, connect socially, learn something inspiring',
  },
  OVULATION: {
    ...PHASE_RECS.OVULATION,
    title: 'Ovulatory Phase',
    subtitle: 'Peak vitality and confidence 🌟',
    workout: 'Peak physical performance — strength training, HIIT, challenges',
    nutrition: 'Antioxidants + lean protein + omega-3 rich foods',
    skincare: 'Skin is glowing — stick to your steady daily routine',
    selfCare: 'Key meetings, communication, uplifting group activities',
  },
  LUTEAL: {
    ...PHASE_RECS.LUTEAL,
    title: 'Luteal Phase',
    subtitle: 'Slow down and prepare for rest 🍂',
    workout: 'Moderate movement (pilates, walking, light weights)',
    nutrition: 'Magnesium sources (dark chocolate, nuts) + ease up on caffeine',
    skincare: 'Slightly oilier skin — gentle cleansing and light moisturizer',
    selfCare: 'Reflection, journaling, early bedtime, cozy home activities',
  },
};

const COMMON_SYMPTOMS = [
  { key: 'cramps', labelAr: 'تقلصات', labelEn: 'Cramps' },
  { key: 'headache', labelAr: 'صداع', labelEn: 'Headache' },
  { key: 'backpain', labelAr: 'ألم الظهر', labelEn: 'Back Pain' },
  { key: 'bloating', labelAr: 'انتفاخ', labelEn: 'Bloating' },
  { key: 'fatigue', labelAr: 'تعب', labelEn: 'Fatigue' },
  { key: 'acne', labelAr: 'حبوب', labelEn: 'Breakouts' },
  { key: 'mood', labelAr: 'تقلب مزاج', labelEn: 'Mood Swings' },
  { key: 'cravings', labelAr: 'اشتهاء طعام', labelEn: 'Cravings' },
  { key: 'insomnia', labelAr: 'أرق', labelEn: 'Insomnia' },
];

interface CycleTrackerViewProps {
  cycle: CycleSettings;
  onUpdateCycle: (patch: Partial<CycleSettings>) => void;
}

export function CycleTrackerView({ cycle, onUpdateCycle }: CycleTrackerViewProps) {
  const { isEn, tr } = useLanguage();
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

  const monthNames = isEn
    ? [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
      ]
    : [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
      ];

  const weekHeaders = isEn
    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    : ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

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

  const activePhaseInfo = (isEn ? PHASE_RECS_EN : PHASE_RECS)[prediction.phase];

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

  const PrevIcon = isEn ? ChevronLeft : ChevronRight;
  const NextIcon = isEn ? ChevronRight : ChevronLeft;
  const dateLocale = isEn ? 'en-US' : 'ar-SA';

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8]">
            {tr('تتبع الدورة والصحة الشهرية 🌙', 'Cycle & Monthly Wellness 🌙')}
          </h1>
          <p className="mt-1 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
            {tr(
              'تابعي طور دورتكِ الحالية، الإحصائيات، وتوصيات العناية المتناغمة مع جسمك.',
              'Track your current cycle phase, insights, and wellness tips tailored to your body.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setShowInsights(true)}
            className="flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] px-4 py-2.5 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] shadow-sm hover:bg-black/5 transition-all"
          >
            <BarChart2 className="h-4 w-4 text-[#6B2D5C]" />
            <span>{tr('الإحصائيات', 'Insights')}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] px-4 py-2.5 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] shadow-sm hover:bg-black/5 transition-all"
          >
            <Settings className="h-4 w-4 text-[#6B2D5C]" />
            <span>{tr('الإعدادات', 'Settings')}</span>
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
                {tr('المرحلة الحالية', 'Current Phase')}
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
              <span className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('يوم الدورة', 'Cycle Day')}
              </span>
            </div>
            <div className="h-8 w-[1px] bg-black/10 dark:bg-white/10" />
            <div className="text-center">
              <span className="block font-mono text-2xl font-bold" style={{ color: activePhaseInfo.color }}>
                {prediction.daysUntilNext}
              </span>
              <span className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('يوم للدورة القادمة', 'Days to Next')}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 2. Phase Recommendations */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 sm:p-8 space-y-6 shadow-sm">
        <h3 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
          {tr('توصيات هذا الطور المخصصة 💡', 'Personalized Phase Recommendations 💡')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="rounded-2xl p-4 bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] space-y-1.5">
            <span className="text-xs font-bold text-[#6B2D5C] dark:text-[#DBA3CE]">
              {tr('🏋️‍♀️ الرياضة والطاقة', '🏋️‍♀️ Movement & Energy')}
            </span>
            <p className="text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              {activePhaseInfo.workout}
            </p>
          </div>
          <div className="rounded-2xl p-4 bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] space-y-1.5">
            <span className="text-xs font-bold text-[#2B644D] dark:text-[#8CD2B3]">
              {tr('🥗 التغذية والدعم', '🥗 Nutrition & Support')}
            </span>
            <p className="text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              {activePhaseInfo.nutrition}
            </p>
          </div>
          <div className="rounded-2xl p-4 bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] space-y-1.5">
            <span className="text-xs font-bold text-[#B3396A] dark:text-[#F29CBE]">
              {tr('💆‍♀️ العناية بالبشرة', '💆‍♀️ Skincare')}
            </span>
            <p className="text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              {activePhaseInfo.skincare}
            </p>
          </div>
          <div className="rounded-2xl p-4 bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] space-y-1.5">
            <span className="text-xs font-bold text-[#3B82F6] dark:text-[#93C5FD]">
              {tr('🌸 العناية الذاتية', '🌸 Self-Care')}
            </span>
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
              aria-label={tr('الشهر السابق', 'Previous month')}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] hover:bg-black/5 text-[#181D24] dark:text-[#F1F4F8]"
            >
              <PrevIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label={tr('الشهر التالي', 'Next month')}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] hover:bg-black/5 text-[#181D24] dark:text-[#F1F4F8]"
            >
              <NextIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 text-center text-xs font-bold text-[#5B6472] dark:text-[#9BA4B2] pb-2">
          {weekHeaders.map((day) => (
            <span key={day}>{day}</span>
          ))}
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
            <span>{tr('أيام الحيض', 'Period Days')}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#81C784]" />
            <span>{tr('فترة الخصوبة', 'Fertile Window')}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#FFB74D]" />
            <span>{tr('يوم التبويض', 'Ovulation Day')}</span>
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
            <span>{tr('إنهاء الحيض اليوم', 'End Period Today')}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStartPeriod}
            className="w-full flex items-center justify-center gap-2 min-h-[52px] rounded-2xl bg-[#E57373] text-white font-display text-sm font-bold shadow-lg hover:opacity-90 transition-all"
          >
            <Droplets className="h-5 w-5" />
            <span>{tr('🌹 بدء الحيض اليوم', '🌹 Log Period Start Today')}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowLogSymptoms(true)}
          className="w-full flex items-center justify-center gap-2 min-h-[52px] rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] text-[#181D24] dark:text-[#F1F4F8] font-display text-sm font-bold shadow-sm hover:bg-black/5 transition-all"
        >
          <Edit3 className="h-5 w-5 text-[#6B2D5C]" />
          <span>
            {tr('تسجيل أعراض اليوم', 'Log Symptoms')} ({selectedDate.toLocaleDateString(dateLocale)})
          </span>
        </button>
      </div>

      {/* Log Symptoms Dialog */}
      {showLogSymptoms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-5 shadow-2xl border border-[#E6E8EC] dark:border-[#262C34]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('تسجيل أعراض', 'Log Symptoms for')} {selectedDate.toLocaleDateString(dateLocale)}
              </h3>
              <button
                type="button"
                onClick={() => setShowLogSymptoms(false)}
                className="text-[#5B6472] hover:underline"
              >
                {tr('إلغاء', 'Cancel')}
              </button>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('اختر الأعراض الملاحظة', 'Select Observed Symptoms')}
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
                      className={`p-2.5 rounded-xl text-xs font-semibold border ${
                        isEn ? 'text-left' : 'text-right'
                      } transition-all ${
                        isChecked
                          ? 'bg-[#6B2D5C] text-white border-[#6B2D5C]'
                          : 'bg-[#F7F8FA] dark:bg-[#12161A] text-[#181D24] dark:text-[#F1F4F8] border-[#CBD2DC] dark:border-[#38414E]'
                      }`}
                    >
                      {tr(sym.labelAr, sym.labelEn)}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1 mt-3">
                  {tr('ملاحظات إضافية', 'Additional Notes')}
                </label>
                <textarea
                  value={tempNotes}
                  onChange={(e) => setTempNotes(e.target.value)}
                  rows={2}
                  placeholder={tr(
                    'أي ملاحظات أخرى عن حالتك الصحية اليوم...',
                    'Any notes about how you feel today...'
                  )}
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
                {tr('تراجع', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={handleSaveSymptoms}
                className="px-5 py-2.5 rounded-xl bg-[#6B2D5C] text-white text-xs font-semibold shadow-md hover:bg-[#552349]"
              >
                {tr('حفظ الأعراض', 'Save Symptoms')}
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
              {tr('📊 إحصائيات دورتك الشهرية', '📊 Cycle Insights')}
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-[#EEF0F3] dark:border-[#242A33]">
                <span className="text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr('متوسط طول الدورة', 'Average Cycle Length')}
                </span>
                <span className="font-mono font-bold text-[#181D24] dark:text-[#F1F4F8]">
                  {cycle.cycleLengthDays} {tr('يوم', 'days')}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#EEF0F3] dark:border-[#242A33]">
                <span className="text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr('متوسط طول الحيض', 'Average Period Length')}
                </span>
                <span className="font-mono font-bold text-[#181D24] dark:text-[#F1F4F8]">
                  {cycle.periodLengthDays} {tr('يوم', 'days')}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#EEF0F3] dark:border-[#242A33]">
                <span className="text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr('الانتظام', 'Regularity')}
                </span>
                <span className="font-bold text-[#2B644D]">
                  {tr('✅ منتظمة', '✅ Regular')}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowInsights(false)}
              className="w-full min-h-[40px] rounded-xl bg-[#E6E8EC] dark:bg-[#262C34] text-xs font-medium text-[#181D24] dark:text-[#F1F4F8]"
            >
              {tr('إغلاق', 'Close')}
            </button>
          </div>
        </div>
      )}

      {/* Settings Dialog */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-5 shadow-2xl border border-[#E6E8EC] dark:border-[#262C34]">
            <h3 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
              {tr('⚙️ إعدادات الدورة الشهرية', '⚙️ Cycle Settings')}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                  {tr('طول الدورة (أيام)', 'Cycle Length (days)')}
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
                  {tr('طول الحيض (أيام)', 'Period Length (days)')}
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
              {tr('حفظ الإعدادات', 'Save Settings')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
