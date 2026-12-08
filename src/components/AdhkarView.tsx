import { useState } from 'react';
import { BookOpen, CheckCircle, RefreshCw, Sparkles } from 'lucide-react';
import { AdhkarData, AdhkarType } from '../data/adhkarData';
import { toDateKey } from '../data/defaults';
import { GenderTheme } from '../data/genderThemes';
import { DailyLog } from '../types/routine';
import { HisnAlMuslimView } from './HisnAlMuslimView';
import { triggerTasbeehSensoryFeedback } from '../utils/tasbeehFeedback';
import { useLanguage } from '../i18n/LanguageContext';

interface AdhkarViewProps {
  logs: Record<string, DailyLog>;
  onUpdateAdhkarCount: (dateKey: string, type: AdhkarType, index: number, count: number) => void;
  genderTheme?: GenderTheme;
}

export function AdhkarView({ genderTheme }: AdhkarViewProps) {
  const { isEn, tr } = useLanguage();
  const [mainTab, setMainTab] = useState<'daily' | 'hisn'>('daily');
  const [activeType, setActiveType] = useState<AdhkarType>('MORNING');

  const todayKey = toDateKey(new Date());
  const isFemale = genderTheme?.gender === 'female';

  const adhkarKey = (type: string, index: number) => `${todayKey}_${type}_${index}`;
  const entries = AdhkarData.forType(activeType);

  const [counts, setCounts] = useState<Record<string, number>>(() => {
    try {
      const raw = window.localStorage.getItem('routineher_adhkar_counts_v1');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const handleIncrement = (keyPrefix: string, index: number, maxCount: number) => {
    const k = `${todayKey}_${keyPrefix}_${index}`;
    const current = counts[k] || 0;
    const next = Math.min(maxCount, current + 1);
    const updated = { ...counts, [k]: next };
    setCounts(updated);
    if (next > current) {
      triggerTasbeehSensoryFeedback({ completed: next >= maxCount });
    }
    try {
      window.localStorage.setItem('routineher_adhkar_counts_v1', JSON.stringify(updated));
    } catch {}
  };

  const handleReset = (keyPrefix: string, index: number) => {
    const k = `${todayKey}_${keyPrefix}_${index}`;
    const updated = { ...counts, [k]: 0 };
    setCounts(updated);
    try {
      window.localStorage.setItem('routineher_adhkar_counts_v1', JSON.stringify(updated));
    } catch {}
  };

  const totalCompleted = entries.filter(
    (e, i) => (counts[adhkarKey(activeType, i)] || 0) >= e.count
  ).length;
  const totalCount = entries.length;
  const progress = totalCount > 0 ? totalCompleted / totalCount : 0;

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
          {tr('الأذكار وحصن المسلم 📿', 'Adhkar & Hisn Al-Muslim 📿')}
        </h1>
        <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
          {isEn
            ? 'Fortify your day with morning & evening adhkar and the categorized Hisn Al-Muslim collection with fast search.'
            : isFemale
              ? 'حصّني يومك بأذكار الصباح والمساء وموسوعة حصن المسلم المنظمة مع البحث والوصول السريع.'
              : 'حصّن يومك بأذكار الصباح والمساء وموسوعة حصن المسلم المنظمة مع البحث والوصول السريع.'}
        </p>
      </div>

      {/* Main Mode Switcher: Daily Adhkar vs Hisn Al Muslim */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#E6E8EC] dark:bg-[#1C2128] p-1.5">
        <button
          type="button"
          onClick={() => setMainTab('daily')}
          className={`min-h-[46px] rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            mainTab === 'daily'
              ? 'bg-white text-[#181D24] shadow-md dark:bg-[#2A323D] dark:text-white'
              : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#9F7AEA]" />
          <span>{tr('الأذكار اليومية', 'Daily Adhkar')}</span>
        </button>

        <button
          type="button"
          onClick={() => setMainTab('hisn')}
          className={`min-h-[46px] rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            mainTab === 'hisn'
              ? 'bg-white text-[#181D24] shadow-md dark:bg-[#2A323D] dark:text-white'
              : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2]'
          }`}
        >
          <BookOpen className="w-4 h-4 text-teal-600" />
          <span>{tr('حصن المسلم 🛡️', 'Hisn Al-Muslim 🛡️')}</span>
        </button>
      </div>

      {/* Mode 1: Daily Adhkar */}
      {mainTab === 'daily' && (
        <div className="space-y-6">
          {/* Sub Tabs Morning / Evening */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#EFF2F5] dark:bg-[#171B20] p-1.5">
            <button
              type="button"
              onClick={() => setActiveType('MORNING')}
              className={`min-h-[44px] rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                activeType === 'MORNING'
                  ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                  : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2]'
              }`}
            >
              {tr('أذكار الصباح', 'Morning Adhkar')}
            </button>
            <button
              type="button"
              onClick={() => setActiveType('EVENING')}
              className={`min-h-[44px] rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                activeType === 'EVENING'
                  ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                  : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2]'
              }`}
            >
              {tr('أذكار المساء', 'Evening Adhkar')}
            </button>
          </div>

          {/* Summary Progress Card */}
          <div className="rounded-3xl bg-[#9F7AEA]/10 dark:bg-[#9F7AEA]/15 border border-[#9F7AEA]/30 p-6 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <span className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                {isEn
                  ? `Completed ${totalCompleted} of ${totalCount}`
                  : `${isFemale ? 'أنجزتِ' : 'أنجزتَ'} ${totalCompleted} من ${totalCount}`}
              </span>
              <span className="font-mono text-lg font-bold text-[#9F7AEA] tabular-nums">
                {Math.round(progress * 100)}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#9F7AEA]/20">
              <div
                className="h-full rounded-full bg-[#9F7AEA] transition-all duration-300"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </div>

          {/* Adhkar Cards List */}
          <div className="space-y-4">
            {entries.map((entry, index) => {
              const k = adhkarKey(activeType, index);
              const current = counts[k] || 0;
              const isDone = current >= entry.count;
              const itemProgress = entry.count > 0 ? (current / entry.count) * 100 : 0;

              return (
                <div
                  key={index}
                  onClick={() => handleIncrement(activeType, index, entry.count)}
                  className={`rounded-3xl border p-6 cursor-pointer transition-all duration-150 ${
                    isDone
                      ? 'bg-[#9F7AEA]/10 border-[#9F7AEA]/40 dark:bg-[#9F7AEA]/15'
                      : 'bg-white dark:bg-[#171B20] border-[#E6E8EC] dark:border-[#262C34] hover:border-[#9F7AEA]/60'
                  }`}
                >
                  <p
                    dir="rtl"
                    className="text-base sm:text-lg leading-relaxed text-[#181D24] dark:text-[#F1F4F8] font-medium text-right font-['Amiri',_serif]"
                  >
                    {entry.text}
                  </p>

                  {entry.virtue && (
                    <p dir="rtl" className="mt-2.5 text-xs text-[#5B6472] dark:text-[#9BA4B2] text-right">
                      ✨ {entry.virtue}
                    </p>
                  )}

                  <div className="mt-5 pt-4 border-t border-[#EEF0F3] dark:border-[#242A33] flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      {isDone && <CheckCircle className="h-5 w-5 text-[#9F7AEA]" />}
                      <span
                        className={`font-mono text-base font-bold tabular-nums ${
                          isDone ? 'text-[#9F7AEA]' : 'text-[#181D24] dark:text-[#F1F4F8]'
                        }`}
                      >
                        {current} / {entry.count}
                      </span>
                    </div>

                    {current > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReset(activeType, index);
                        }}
                        aria-label={tr('إعادة العد', 'Reset count')}
                        className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#5B6472] hover:bg-[#F2F4F7] dark:text-[#9BA4B2] dark:hover:bg-[#232931] transition-colors cursor-pointer"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {!isDone && current > 0 && (
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF0F3] dark:bg-[#232931]">
                      <div
                        className="h-full rounded-full bg-[#9F7AEA] transition-all duration-200"
                        style={{ width: `${itemProgress}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode 2: Dedicated HisnAlMuslimView Component */}
      {mainTab === 'hisn' && (
        <HisnAlMuslimView genderTheme={genderTheme} embedded />
      )}
    </div>
  );
}

export default AdhkarView;
