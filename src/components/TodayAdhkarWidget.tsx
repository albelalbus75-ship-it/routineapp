import { useState, useMemo } from 'react';
import { Check, Heart, Plus } from 'lucide-react';
import { HISN_AL_MUSLIM_CATEGORIES } from '../data/hisnData';
import { GenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';
import { triggerTasbeehSensoryFeedback } from '../utils/tasbeehFeedback';

interface TodayAdhkarWidgetProps {
  selectedDateKey: string;
  genderTheme?: GenderTheme;
  onOpenHisn?: () => void;
}

const COUNTS_STORAGE_KEY = 'routineher_hisn_counts_v1';
const FAVORITES_STORAGE_KEY = 'routineher_hisn_favorites_v1';

export function TodayAdhkarWidget({
  selectedDateKey,
  genderTheme,
  onOpenHisn,
}: TodayAdhkarWidgetProps) {
  const { isEn, tr } = useLanguage();
  const primary = genderTheme?.primaryColor ?? '#0D9488';

  const morningEveningCat = useMemo(
    () => HISN_AL_MUSLIM_CATEGORIES.find((c) => c.id === 'morning_evening')!,
    []
  );

  const [counts, setCounts] = useState<Record<string, number>>(() => {
    try {
      const raw = window.localStorage.getItem(COUNTS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const countKey = (itemId: string) => `${selectedDateKey}_${itemId}`;

  const handleIncrement = (itemId: string, defaultCount: number) => {
    const k = countKey(itemId);
    const current = counts[k] || 0;
    const target = defaultCount > 0 ? defaultCount : 1;
    const nextVal = current >= target ? 0 : current + 1;
    const updated = { ...counts, [k]: nextVal };
    setCounts(updated);
    if (nextVal > 0) {
      triggerTasbeehSensoryFeedback({ completed: nextVal >= target });
    }
    try {
      window.localStorage.setItem(COUNTS_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const toggleFavorite = (itemId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [itemId, ...prev];
      try {
        window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const completedCount = morningEveningCat.items.filter((item) => {
    const current = counts[countKey(item.id)] || 0;
    const target = item.count > 0 ? item.count : 1;
    return current >= target;
  }).length;

  const totalItems = morningEveningCat.items.length;

  return (
    <section
      aria-label={tr('أذكار الصباح والمساء السريعة في شاشة اليوم', 'Quick Morning & Evening Adhkar')}
      className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 sm:p-6 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EEF0F3] dark:border-[#242A33]">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-2xl text-xl shadow-xs"
            style={{ backgroundColor: `${primary}18`, color: primary }}
          >
            🌅
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8] flex flex-wrap items-center gap-2">
              <span>{tr('أذكار الصباح والمساء', 'Morning & Evening Adhkar')}</span>
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-300 tabular-nums">
                {completedCount}/{totalItems} {tr('مقروءة', 'read')}
              </span>
            </h2>
            <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
              {tr(
                'حصّن يومك بالأذكار النبوية الشريفة وتعليمها كمقروءة مباشرة.',
                'Protect your day with Prophetic adhkar and mark them read directly.'
              )}
            </p>
          </div>
        </div>

        {onOpenHisn && (
          <button
            type="button"
            onClick={onOpenHisn}
            className="px-3.5 py-2 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            {tr('الموسوعة الكاملة 🛡️', 'Full Fortress 🛡️')}
          </button>
        )}
      </div>

      {/* List of Morning/Evening Adhkar items */}
      <div className="space-y-3">
        {morningEveningCat.items.map((item) => {
          const current = counts[countKey(item.id)] || 0;
          const target = item.count > 0 ? item.count : 1;
          const isDone = current >= target;
          const isFavorite = favorites.includes(item.id);

          return (
            <article
              key={item.id}
              className={`rounded-2xl border transition-all duration-150 p-4 space-y-3 ${
                isDone
                  ? 'bg-teal-500/8 border-teal-500/35 dark:bg-teal-500/12'
                  : 'bg-[#F8F9FB] dark:bg-[#12161B] border-[#E6E8EC] dark:border-[#262C34]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <p
                  dir="rtl"
                  onClick={() => handleIncrement(item.id, item.count)}
                  className="flex-1 text-base sm:text-lg leading-[2.1] text-[#181D24] dark:text-[#F1F4F8] font-medium text-right font-['Amiri_Quran',_'Amiri',_serif] select-text cursor-pointer"
                >
                  {item.text}
                </p>

                <div className="flex items-center gap-1.5 shrink-0 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.id)}
                    aria-label={tr('إضافة للمفضلة', 'Add to favorites')}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                      isFavorite
                        ? 'border-rose-500/40 bg-rose-500/15 text-rose-500'
                        : 'border-[#E6E8EC] dark:border-[#262C34] bg-white dark:bg-[#171B20] text-[#7A8494] hover:text-rose-500'
                    }`}
                  >
                    <Heart className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleIncrement(item.id, item.count)}
                    aria-label={tr('تسبيح / تعليم كمقروء', 'Count / mark as read')}
                    className={`flex h-10 px-3.5 items-center justify-center gap-1.5 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer ${
                      isDone
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] text-[#181D24] dark:text-[#F1F4F8] hover:border-teal-500'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{isEn ? 'Done' : 'مكتمل'}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 text-teal-600" />
                        <span>{current} / {target}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {(item.virtue || item.source) && (
                <div className="pt-2 border-t border-black/5 dark:border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {item.virtue && (
                    <p className="text-teal-700 dark:text-teal-400 font-medium line-clamp-1 flex-1">
                      ✨ {item.virtue}
                    </p>
                  )}
                  {item.source && (
                    <span className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                      ({item.source})
                    </span>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default TodayAdhkarWidget;
