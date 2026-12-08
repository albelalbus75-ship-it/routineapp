import { useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Copy,
  Heart,
  Minus,
  Moon,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  HISN_AL_MUSLIM_CATEGORIES,
  HisnCategory,
  getLocalizedHisnCategory,
  normalizeArabicText,
} from '../data/hisnData';
import { toDateKey } from '../data/defaults';
import { GenderTheme } from '../data/genderThemes';
import {
  formatTimeArabic12h,
  useAdhkarReminders,
} from '../hooks/useAdhkarReminders';
import { useLanguage } from '../i18n/LanguageContext';
import { triggerTasbeehSensoryFeedback } from '../utils/tasbeehFeedback';

export interface HisnAlMuslimViewProps {
  genderTheme?: GenderTheme;
  /** When true, hides the standalone page hero banner (e.g. when embedded inside AdhkarView) */
  embedded?: boolean;
}

const COUNTS_STORAGE_KEY = 'routineher_hisn_counts_v1';
const TOTALS_STORAGE_KEY = 'routineher_hisn_totals_v1';
const TARGETS_STORAGE_KEY = 'routineher_hisn_targets_v1';
const FAVORITES_STORAGE_KEY = 'routineher_hisn_favorites_v1';
const LEGACY_BOOKMARKS_STORAGE_KEY = 'routineher_hisn_bookmarks_v1';

export function HisnAlMuslimView({
  genderTheme,
  embedded = false,
}: HisnAlMuslimViewProps) {
  const { lang, isEn, dir, tr } = useLanguage();
  const todayKey = toDateKey(new Date());
  const primary = genderTheme?.primaryColor ?? '#0D9488';
  const secondary = genderTheme?.secondaryColor ?? '#14B8A6';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showQuickIndex, setShowQuickIndex] = useState(true);
  const [showRemindersPanel, setShowRemindersPanel] = useState(false);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [pulsingItemId, setPulsingItemId] = useState<string | null>(null);
  const [favoritedPulseId, setFavoritedPulseId] = useState<string | null>(null);

  const reminders = useAdhkarReminders();

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});

  // Daily repetition counts (keyed by `${todayKey}_${itemId}`)
  const [counts, setCounts] = useState<Record<string, number>>(() => {
    try {
      const raw = window.localStorage.getItem(COUNTS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // All-time saved repetition totals per Dhikr (keyed by itemId)
  const [lifetimeTotals, setLifetimeTotals] = useState<Record<string, number>>(() => {
    try {
      const raw = window.localStorage.getItem(TOTALS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Optional custom target per Dhikr (0 means open / unlimited tasbeeh)
  const [customTargets, setCustomTargets] = useState<Record<string, number>>(() => {
    try {
      const raw = window.localStorage.getItem(TARGETS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw =
        window.localStorage.getItem(FAVORITES_STORAGE_KEY) ??
        window.localStorage.getItem(LEGACY_BOOKMARKS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const countKey = (itemId: string) => `${todayKey}_${itemId}`;

  const getEffectiveTarget = (itemId: string, defaultCount: number) => {
    return customTargets[itemId] !== undefined ? customTargets[itemId] : defaultCount;
  };

  const persistCounts = (next: Record<string, number>) => {
    setCounts(next);
    try {
      window.localStorage.setItem(COUNTS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const persistTotals = (next: Record<string, number>) => {
    setLifetimeTotals(next);
    try {
      window.localStorage.setItem(TOTALS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const persistTargets = (next: Record<string, number>) => {
    setCustomTargets(next);
    try {
      window.localStorage.setItem(TARGETS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const triggerTasbeehFeedback = (itemId: string, reachedTarget: boolean) => {
    setPulsingItemId(itemId);
    window.setTimeout(() => {
      setPulsingItemId((prev) => (prev === itemId ? null : prev));
    }, 180);
    triggerTasbeehSensoryFeedback({ completed: reachedTarget });
  };

  const handleIncrement = (itemId: string, defaultCount: number, allowExceed = false) => {
    const k = countKey(itemId);
    const current = counts[k] || 0;
    const target = getEffectiveTarget(itemId, defaultCount);

    // If capped mode (card quick-tap) and target > 0 and already completed, don't exceed
    if (!allowExceed && target > 0 && current >= target) {
      return;
    }

    const nextVal = target > 0 && !allowExceed ? Math.min(target, current + 1) : current + 1;
    persistCounts({ ...counts, [k]: nextVal });
    persistTotals({ ...lifetimeTotals, [itemId]: (lifetimeTotals[itemId] || 0) + 1 });
    triggerTasbeehFeedback(itemId, target > 0 && nextVal === target);
  };

  const handleDecrement = (itemId: string) => {
    const k = countKey(itemId);
    const current = counts[k] || 0;
    if (current <= 0) return;
    persistCounts({ ...counts, [k]: current - 1 });
    const prevTotal = lifetimeTotals[itemId] || 0;
    if (prevTotal > 0) {
      persistTotals({ ...lifetimeTotals, [itemId]: prevTotal - 1 });
    }
  };

  const handleResetItem = (itemId: string) => {
    const k = countKey(itemId);
    persistCounts({ ...counts, [k]: 0 });
  };

  const handleSetTarget = (itemId: string, target: number) => {
    persistTargets({ ...customTargets, [itemId]: target });
  };

  const handleResetTodayAll = () => {
    const cleaned: Record<string, number> = {};
    for (const [k, v] of Object.entries(counts)) {
      if (!k.startsWith(`${todayKey}_`)) {
        cleaned[k] = v;
      }
    }
    persistCounts(cleaned);
  };

  const toggleFavorite = (itemId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(itemId);
      const next = exists ? prev.filter((id) => id !== itemId) : [itemId, ...prev];
      if (!exists) {
        setFavoritedPulseId(itemId);
        window.setTimeout(() => {
          setFavoritedPulseId((currentId) => (currentId === itemId ? null : currentId));
        }, 280);
      }
      try {
        window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleJumpToFavorite = (itemId: string) => {
    setSearchQuery('');
    setSelectedCategoryId('favorites');
    setExpandedItemId(itemId);
    window.setTimeout(() => {
      const el = itemRefs.current[itemId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  const handleCopy = (itemId: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(itemId);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === itemId ? null : prev));
    }, 1800);
  };

  const handleQuickJump = (catId: string) => {
    if (catId === 'all' || catId === 'favorites') {
      setSelectedCategoryId(catId);
      return;
    }

    if (selectedCategoryId === 'all' && !searchQuery.trim()) {
      const el = sectionRefs.current[catId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    setSelectedCategoryId(catId);
  };

  const localizedCategories = useMemo(
    () => HISN_AL_MUSLIM_CATEGORIES.map((c) => getLocalizedHisnCategory(c, lang)),
    [lang]
  );

  // Resolve favorite items along with their parent category for quick-access display
  const favoriteEntries = useMemo(() => {
    const itemMap = new Map<
      string,
      { item: HisnCategory['items'][number]; category: HisnCategory }
    >();
    for (const cat of localizedCategories) {
      for (const item of cat.items) {
        itemMap.set(item.id, { item, category: cat });
      }
    }
    return favorites
      .map((id) => itemMap.get(id))
      .filter(
        (entry): entry is { item: HisnCategory['items'][number]; category: HisnCategory } =>
          Boolean(entry)
      );
  }, [favorites, localizedCategories]);

  // Compute completion stats across all Hisn categories
  const stats = useMemo(() => {
    let totalItems = 0;
    let completedItems = 0;
    let todayTotalTasbeeh = 0;
    const perCategory: Record<string, { total: number; done: number }> = {};

    for (const cat of HISN_AL_MUSLIM_CATEGORIES) {
      let done = 0;
      for (const item of cat.items) {
        totalItems += 1;
        const current = counts[`${todayKey}_${item.id}`] || 0;
        const target =
          customTargets[item.id] !== undefined ? customTargets[item.id] : item.count;
        todayTotalTasbeeh += current;
        if ((target > 0 && current >= target) || (target === 0 && current > 0)) {
          completedItems += 1;
          done += 1;
        }
      }
      perCategory[cat.id] = { total: cat.items.length, done };
    }

    return { totalItems, completedItems, todayTotalTasbeeh, perCategory };
  }, [counts, customTargets, todayKey]);

  const filteredCategories = useMemo(() => {
    const normalizedQuery = normalizeArabicText(searchQuery);

    return localizedCategories
      .map((cat) => {
        if (
          selectedCategoryId !== 'all' &&
          selectedCategoryId !== 'favorites' &&
          cat.id !== selectedCategoryId
        ) {
          return null;
        }

        const rawCat = HISN_AL_MUSLIM_CATEGORIES.find((c) => c.id === cat.id);
        const categoryTitleMatches =
          normalizedQuery.length > 0 &&
          (normalizeArabicText(cat.title).includes(normalizedQuery) ||
            (rawCat ? normalizeArabicText(rawCat.title).includes(normalizedQuery) : false));

        const matchedItems = cat.items.filter((item) => {
          if (selectedCategoryId === 'favorites' && !favorites.includes(item.id)) {
            return false;
          }
          if (!normalizedQuery) return true;
          if (categoryTitleMatches) return true;
          return (
            normalizeArabicText(item.text).includes(normalizedQuery) ||
            (item.virtue ? normalizeArabicText(item.virtue).includes(normalizedQuery) : false) ||
            (item.source ? normalizeArabicText(item.source).includes(normalizedQuery) : false)
          );
        });

        if (matchedItems.length === 0) return null;
        return {
          ...cat,
          items: matchedItems,
        };
      })
      .filter(Boolean) as HisnCategory[];
  }, [searchQuery, selectedCategoryId, favorites, localizedCategories]);

  const totalMatchesCount = useMemo(
    () => filteredCategories.reduce((acc, c) => acc + c.items.length, 0),
    [filteredCategories]
  );

  return (
    <div dir={dir} className={embedded ? 'space-y-5' : 'space-y-5 max-w-4xl mx-auto pb-20'}>
      {/* Standalone Hero Banner (shown when opened as a sub-section under Spiritual tab) */}
      {!embedded && (
        <section
          className="rounded-3xl p-5 sm:p-6 text-white shadow-md relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${primary}, ${secondary})`,
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90">
                <BookOpen className="h-4 w-4" />
                <span>{tr('من أذكار الكتاب والسنة', 'From the Quran & Sunnah')}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {tr('حصن المسلم 🛡️', 'Hisn Al-Muslim 🛡️')}
              </h1>
              <p className="text-xs sm:text-sm text-white/90">
                {tr(
                  'موسوعة شاملة لأذكار المسلم اليومية مع عداد تسبيح مدمج لكل ذكر وحفظ تلقائي للتقدم.',
                  'Comprehensive daily supplications with a built-in tasbeeh counter and automatic progress saving.'
                )}
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 px-3.5 py-2 text-center shrink-0">
              <p className="font-mono text-lg font-bold tabular-nums leading-tight">
                {stats.completedItems}/{stats.totalItems}
              </p>
              <p className="text-[10px] text-white/85">{tr('إنجاز اليوم', "Today's Done")}</p>
            </div>
          </div>
        </section>
      )}

      {/* Active In-App Reminder Banner */}
      {reminders.activeAlert && (
        <div
          role="alert"
          className="rounded-3xl border border-teal-500/40 bg-teal-50 dark:bg-teal-950/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-white">
              <BellRing className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-teal-900 dark:text-teal-100">
                {reminders.activeAlert.title}
              </p>
              <p className="text-xs text-teal-700 dark:text-teal-300 mt-0.5">
                {reminders.activeAlert.body}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategoryId('morning_evening');
                reminders.dismissAlert();
              }}
              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {tr('قراءة الأذكار الآن', 'Read Adhkar Now')}
            </button>
            <button
              type="button"
              onClick={reminders.dismissAlert}
              aria-label={tr('إغلاق التنبيه', 'Dismiss alert')}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-teal-700 dark:text-teal-300 hover:bg-teal-500/15 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Search Bar & Daily Progress Strip */}
      <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 space-y-3.5 shadow-xs">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr(
                'ابحث في أذكار حصن المسلم (مثال: الكرسي، النوم، السفر، الكرب)...',
                'Search Hisn Al-Muslim adhkar (e.g., Kursi, Sleep, Travel)...'
              )}
              className={`w-full h-11 ${
                isEn ? 'pl-10 pr-9' : 'pr-10 pl-9'
              } rounded-2xl bg-[#F7F8FA] dark:bg-[#111418] border border-[#E2E6EC] dark:border-[#2A313C] text-xs sm:text-sm font-medium text-[#181D24] dark:text-[#F1F4F8] placeholder:text-[#8A94A6] focus:outline-hidden focus:border-teal-500 transition-colors`}
            />
            <Search
              className={`w-4 h-4 text-[#7C8696] absolute top-3.5 ${
                isEn ? 'left-3.5' : 'right-3.5'
              } pointer-events-none`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={tr('مسح البحث', 'Clear search')}
                className={`absolute top-2.5 ${
                  isEn ? 'right-2.5' : 'left-2.5'
                } flex h-6 w-6 items-center justify-center rounded-lg text-[#7C8696] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setShowRemindersPanel((v) => !v)}
              aria-expanded={showRemindersPanel}
              className={`relative h-11 px-3.5 rounded-2xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                showRemindersPanel || reminders.activeRemindersCount > 0
                  ? 'border-teal-500/60 bg-teal-500/10 text-teal-700 dark:text-teal-300'
                  : 'border-[#E2E6EC] dark:border-[#2A313C] bg-[#F7F8FA] dark:bg-[#111418] text-[#181D24] dark:text-[#F1F4F8] hover:border-teal-500/60'
              }`}
            >
              {reminders.activeRemindersCount > 0 ? (
                <BellRing className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              ) : (
                <Bell className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              )}
              <span>{tr('التنبيهات', 'Reminders')}</span>
              {reminders.activeRemindersCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-teal-600 px-1.5 font-mono text-[10px] font-bold text-white">
                  {reminders.activeRemindersCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setSelectedCategoryId((prev) => (prev === 'favorites' ? 'all' : 'favorites'))
              }
              aria-pressed={selectedCategoryId === 'favorites'}
              className={`h-11 px-3.5 rounded-2xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                selectedCategoryId === 'favorites'
                  ? 'border-rose-500 bg-rose-500 text-white shadow-xs'
                  : favoriteEntries.length > 0
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/15'
                    : 'border-[#E2E6EC] dark:border-[#2A313C] bg-[#F7F8FA] dark:bg-[#111418] text-[#181D24] dark:text-[#F1F4F8] hover:border-rose-500/50'
              }`}
            >
              <Heart
                className="w-4 h-4"
                fill={
                  selectedCategoryId === 'favorites' || favoriteEntries.length > 0
                    ? 'currentColor'
                    : 'none'
                }
              />
              <span>{tr('المفضلة', 'Favorites')}</span>
              {favoriteEntries.length > 0 && (
                <span
                  className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-bold tabular-nums ${
                    selectedCategoryId === 'favorites'
                      ? 'bg-white/25 text-white'
                      : 'bg-rose-500 text-white'
                  }`}
                >
                  {favoriteEntries.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowQuickIndex((v) => !v)}
              className="h-11 px-3.5 rounded-2xl border border-[#E2E6EC] dark:border-[#2A313C] bg-[#F7F8FA] dark:bg-[#111418] text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] hover:border-teal-500/60 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>
                {showQuickIndex
                  ? tr('إخفاء الفهرس', 'Hide Index')
                  : tr('فهرس سريع', 'Quick Index')}
              </span>
            </button>

            {stats.todayTotalTasbeeh > 0 && (
              <button
                type="button"
                onClick={handleResetTodayAll}
                title={tr('تصفير عداد اليوم', "Reset today's counter")}
                className="h-11 px-3 rounded-2xl border border-[#E2E6EC] dark:border-[#2A313C] bg-[#F7F8FA] dark:bg-[#111418] text-xs font-bold text-[#5B6472] dark:text-[#9BA4B2] hover:text-rose-500 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tr('تصفير اليوم', 'Reset Today')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Compact Daily Completion Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#5B6472] dark:text-[#9BA4B2]">
            <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>
              {tr('المعروض:', 'Showing:')}{' '}
              <strong className="text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
                {totalMatchesCount}
              </strong>{' '}
              {tr('ذكر', 'adhkar')}
              {selectedCategoryId !== 'all' && tr(' (مصفّى)', ' (filtered)')}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {reminders.nextReminderInfo && (
              <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400 font-semibold">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {tr('القادم:', 'Next:')} {reminders.nextReminderInfo.label} (
                  {reminders.nextReminderInfo.formattedTime})
                </span>
              </span>
            )}
            <span className="text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
              {tr('تسبيحات اليوم:', "Today's Tasbeeh:")}{' '}
              <strong className="font-mono text-[#181D24] dark:text-[#F1F4F8]">
                {stats.todayTotalTasbeeh}
              </strong>
            </span>
            <span className="font-mono text-xs font-bold text-teal-600 dark:text-teal-400 tabular-nums">
              {isEn
                ? `${stats.completedItems} of ${stats.totalItems} done`
                : `أنجزت ${stats.completedItems} من ${stats.totalItems}`}
            </span>
          </div>
        </div>
      </div>

      {/* Daily Adhkar Notification Reminders Scheduler Panel */}
      {showRemindersPanel && (
        <section
          aria-label={tr(
            'جدولة التنبيهات اليومية لأذكار الصباح والمساء',
            'Schedule daily morning & evening adhkar reminders'
          )}
          className="rounded-3xl bg-white dark:bg-[#171B20] border border-teal-500/35 p-4 sm:p-5 space-y-4 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EEF0F3] dark:border-[#242A33]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400">
                <BellRing className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-display text-sm sm:text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                  {tr('جدولة تنبيهات أذكار الصباح والمساء', 'Morning & Evening Adhkar Reminders')}
                </h2>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr(
                    'حدد الأوقات المناسبة لتصلك رسالة تذكير يومية بقراءة أذكارك.',
                    'Set your preferred times to receive daily reminders for your adhkar.'
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                reminders.updateSettings({
                  soundEnabled: !reminders.settings.soundEnabled,
                })
              }
              className={`h-9 px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                reminders.settings.soundEnabled
                  ? 'border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300'
                  : 'border-[#E2E6EC] dark:border-[#2A313C] bg-[#F7F8FA] dark:bg-[#111418] text-[#5B6472] dark:text-[#9BA4B2]'
              }`}
            >
              {reminders.settings.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span>
                {reminders.settings.soundEnabled
                  ? tr('الصوت مفعّل', 'Sound On')
                  : tr('الصوت مكتوم', 'Sound Muted')}
              </span>
            </button>
          </div>

          {/* Browser Notification Permission Strip */}
          {reminders.permission !== 'granted' && (
            <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#111418] border border-[#E6E8EC] dark:border-[#262C34] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
                {reminders.permission === 'denied'
                  ? tr(
                      'إشعارات المتصفح محظورة في الإعدادات — ستستمر التنبيهات المرئية والصوتية داخل التطبيق بالعمل تلقائياً.',
                      'Browser notifications are blocked — visual & sound alerts inside the app will continue working automatically.'
                    )
                  : reminders.permission === 'unsupported'
                    ? tr(
                        'ستصلك التنبيهات المرئية والصوتية مباشرة داخل التطبيق في أوقاتها المحددة.',
                        'You will receive visual & sound alerts directly inside the app at your scheduled times.'
                      )
                    : tr(
                        'فعّل إشعارات المتصفح لتصلك التنبيهات حتى أثناء تصفحك لتبويب آخر.',
                        'Enable browser notifications to get alerts even while browsing another tab.'
                      )}
              </p>
              {reminders.permission === 'default' && (
                <button
                  type="button"
                  onClick={reminders.requestNotificationPermission}
                  className="shrink-0 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {tr('تفعيل إشعارات المتصفح', 'Enable Browser Notifications')}
                </button>
              )}
            </div>
          )}

          {/* Morning & Evening Schedule Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Morning Reminder Card */}
            <div
              className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                reminders.settings.morningEnabled
                  ? 'bg-amber-500/8 border-amber-500/40 dark:bg-amber-500/10'
                  : 'bg-[#F8F9FB] dark:bg-[#12161B] border-[#E6E8EC] dark:border-[#262C34]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <Sun className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                      {tr('أذكار الصباح', 'Morning Adhkar')}
                    </p>
                    <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                      {reminders.settings.morningEnabled
                        ? `${tr('مجدول يومياً', 'Scheduled daily')} • ${formatTimeArabic12h(
                            reminders.settings.morningTime,
                            lang
                          )}`
                        : tr('غير مفعّل', 'Disabled')}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={reminders.settings.morningEnabled}
                  aria-label={tr('تفعيل تنبيه أذكار الصباح', 'Toggle morning adhkar reminder')}
                  onClick={() => {
                    const nextEnabled = !reminders.settings.morningEnabled;
                    reminders.updateSettings({ morningEnabled: nextEnabled });
                    if (nextEnabled && reminders.permission === 'default') {
                      reminders.requestNotificationPermission();
                    }
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    reminders.settings.morningEnabled
                      ? 'bg-amber-500'
                      : 'bg-[#CBD2DC] dark:bg-[#333B46]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                      isEn
                        ? reminders.settings.morningEnabled
                          ? 'translate-x-6'
                          : 'translate-x-1'
                        : reminders.settings.morningEnabled
                          ? '-translate-x-1'
                          : '-translate-x-6'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="time"
                    value={reminders.settings.morningTime}
                    onChange={(e) =>
                      reminders.updateSettings({ morningTime: e.target.value })
                    }
                    aria-label={tr('وقت تنبيه أذكار الصباح', 'Morning adhkar reminder time')}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#171B20] border border-[#DCE0E6] dark:border-[#2F3742] font-mono text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] focus:outline-hidden focus:border-amber-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => reminders.triggerReminder('morning', true)}
                  className="h-10 px-3 rounded-xl bg-white dark:bg-[#171B20] border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] hover:border-amber-500 transition-colors cursor-pointer"
                >
                  {tr('تجربة', 'Test')}
                </button>
              </div>
            </div>

            {/* Evening Reminder Card */}
            <div
              className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                reminders.settings.eveningEnabled
                  ? 'bg-indigo-500/8 border-indigo-500/40 dark:bg-indigo-500/10'
                  : 'bg-[#F8F9FB] dark:bg-[#12161B] border-[#E6E8EC] dark:border-[#262C34]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                    <Moon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                      {tr('أذكار المساء', 'Evening Adhkar')}
                    </p>
                    <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                      {reminders.settings.eveningEnabled
                        ? `${tr('مجدول يومياً', 'Scheduled daily')} • ${formatTimeArabic12h(
                            reminders.settings.eveningTime,
                            lang
                          )}`
                        : tr('غير مفعّل', 'Disabled')}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={reminders.settings.eveningEnabled}
                  aria-label={tr('تفعيل تنبيه أذكار المساء', 'Toggle evening adhkar reminder')}
                  onClick={() => {
                    const nextEnabled = !reminders.settings.eveningEnabled;
                    reminders.updateSettings({ eveningEnabled: nextEnabled });
                    if (nextEnabled && reminders.permission === 'default') {
                      reminders.requestNotificationPermission();
                    }
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    reminders.settings.eveningEnabled
                      ? 'bg-indigo-500'
                      : 'bg-[#CBD2DC] dark:bg-[#333B46]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                      isEn
                        ? reminders.settings.eveningEnabled
                          ? 'translate-x-6'
                          : 'translate-x-1'
                        : reminders.settings.eveningEnabled
                          ? '-translate-x-1'
                          : '-translate-x-6'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="time"
                    value={reminders.settings.eveningTime}
                    onChange={(e) =>
                      reminders.updateSettings({ eveningTime: e.target.value })
                    }
                    aria-label={tr('وقت تنبيه أذكار المساء', 'Evening adhkar reminder time')}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#171B20] border border-[#DCE0E6] dark:border-[#2F3742] font-mono text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => reminders.triggerReminder('evening', true)}
                  className="h-10 px-3 rounded-xl bg-white dark:bg-[#171B20] border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] hover:border-indigo-500 transition-colors cursor-pointer"
                >
                  {tr('تجربة', 'Test')}
                </button>
              </div>
            </div>
          </div>

          {/* Next Upcoming Reminder Summary */}
          {reminders.nextReminderInfo && (
            <div className="rounded-2xl bg-teal-500/10 border border-teal-500/25 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-teal-800 dark:text-teal-200 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>
                  {isEn
                    ? `Next alert: ${reminders.nextReminderInfo.label} at ${reminders.nextReminderInfo.formattedTime}`
                    : `التنبيه القادم: ${reminders.nextReminderInfo.label} الساعة ${reminders.nextReminderInfo.formattedTime}`}
                </span>
              </span>
              <span className="font-mono font-bold text-teal-700 dark:text-teal-300">
                {reminders.nextReminderInfo.remainingText}
              </span>
            </div>
          )}
        </section>
      )}

      {/* Quick-Access Navigation List (Categorized Index) */}
      {showQuickIndex && (
        <nav
          aria-label={tr(
            'فهرس الوصول السريع لأبواب حصن المسلم',
            'Quick access index for Hisn Al-Muslim chapters'
          )}
          className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 space-y-3 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8] flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>{tr('الوصول السريع للأبواب', 'Quick Chapter Access')}</span>
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategoryId('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedCategoryId === 'all'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-[#F3F5F8] dark:bg-[#111418] text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
                }`}
              >
                {tr('الكل', 'All')} ({stats.totalItems})
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('favorites')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  selectedCategoryId === 'favorites'
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'bg-[#F3F5F8] dark:bg-[#111418] text-[#5B6472] dark:text-[#9BA4B2] hover:text-rose-500 dark:hover:text-rose-400'
                }`}
              >
                <Heart
                  className="w-3.5 h-3.5"
                  fill={
                    selectedCategoryId === 'favorites' || favoriteEntries.length > 0
                      ? 'currentColor'
                      : 'none'
                  }
                />
                <span>
                  {tr('المفضلة', 'Favorites')} ({favoriteEntries.length})
                </span>
              </button>
            </div>
          </div>

          {/* Grid of Quick-Access Category Items */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {localizedCategories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              const catStat = stats.perCategory[cat.id];
              const isAllDone = catStat && catStat.done === catStat.total && catStat.total > 0;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleQuickJump(cat.id)}
                  className={`flex flex-col items-start justify-between gap-1.5 rounded-2xl border p-2.5 ${
                    isEn ? 'text-left' : 'text-right'
                  } transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-teal-50 dark:bg-teal-950/40 border-teal-500 shadow-xs'
                      : 'bg-[#F8F9FB] dark:bg-[#12161B] border-[#E6E8EC] dark:border-[#262C34] hover:border-teal-500/50'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1">
                    <span className="text-lg leading-none">{cat.emoji}</span>
                    <span
                      className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums ${
                        isAllDone
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-black/5 dark:bg-white/10 text-[#5B6472] dark:text-[#9BA4B2]'
                      }`}
                    >
                      {catStat ? `${catStat.done}/${catStat.total}` : cat.items.length}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] leading-snug line-clamp-1">
                    {cat.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Dedicated Quick-Access Favorite Adhkar Strip */}
      {favoriteEntries.length > 0 && selectedCategoryId !== 'favorites' && !searchQuery.trim() && (
        <section
          aria-label={tr('قائمة الوصول السريع للأذكار المفضلة', 'Favorite adhkar quick access')}
          className="rounded-3xl bg-white dark:bg-[#171B20] border border-rose-500/30 p-4 space-y-3 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/12 text-rose-500">
                <Heart className="w-4 h-4 fill-current" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8] flex items-center gap-1.5">
                  <span>{tr('الأذكار المفضلة', 'Favorite Adhkar')}</span>
                  <span className="font-mono text-[11px] font-bold text-rose-500 tabular-nums">
                    ({favoriteEntries.length})
                  </span>
                </h2>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr('وصول سريع لأذكارك المحفوظة بالقلب', 'Quick access to your saved adhkar')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCategoryId('favorites')}
              className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition-colors cursor-pointer"
            >
              {tr('عرض القائمة كاملة', 'View All')}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {favoriteEntries.slice(0, 6).map(({ item, category }) => {
              const current = counts[countKey(item.id)] || 0;
              const target = getEffectiveTarget(item.id, item.count);
              const isDone = target > 0 ? current >= target : false;

              return (
                <div
                  key={item.id}
                  className="group flex items-center justify-between gap-2.5 rounded-2xl border border-[#ECEEF2] dark:border-[#262C34] bg-[#F8F9FB] dark:bg-[#12161B] hover:border-rose-500/40 px-3 py-2.5 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => handleJumpToFavorite(item.id)}
                    className={`flex-1 min-w-0 ${
                      isEn ? 'text-left' : 'text-right'
                    } flex items-start gap-2 cursor-pointer`}
                  >
                    <span className="text-base leading-none mt-0.5 shrink-0">
                      {category.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        dir="rtl"
                        className="text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] line-clamp-1 font-['Amiri_Quran',_'Amiri',_serif] text-right"
                      >
                        {item.text}
                      </p>
                      <p className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2] mt-0.5 flex items-center gap-1.5">
                        <span className="truncate">{category.shortTitle}</span>
                        <span>•</span>
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            isDone ? 'text-emerald-600 dark:text-emerald-400' : ''
                          }`}
                        >
                          {target > 0 ? `${current}/${target}` : `${current} ∞`}
                        </span>
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.id)}
                    aria-label={tr('إزالة من المفضلة', 'Remove from favorites')}
                    title={tr('إزالة من المفضلة', 'Remove from favorites')}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500/15 transition-colors cursor-pointer"
                  >
                    <Heart className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Active Filter Bar when viewing single category or favorites */}
      {selectedCategoryId !== 'all' && (
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-xs font-bold text-[#5B6472] dark:text-[#9BA4B2] flex items-center gap-1.5">
            {selectedCategoryId === 'favorites' && (
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" />
            )}
            <span>
              {selectedCategoryId === 'favorites'
                ? `${tr('قائمة الأذكار المفضلة', 'Favorite Adhkar')} (${favoriteEntries.length})`
                : `${tr('عرض باب:', 'Chapter:')} ${
                    localizedCategories.find((c) => c.id === selectedCategoryId)?.title ?? ''
                  }`}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategoryId('all')}
            className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
          >
            {tr('عرض جميع الأبواب', 'Show All Chapters')}
          </button>
        </div>
      )}

      {/* Categorized Adhkar List */}
      {filteredCategories.length === 0 ? (
        <div className="py-12 px-4 text-center rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] space-y-2.5">
          {selectedCategoryId === 'favorites' ? (
            <Heart className="w-10 h-10 mx-auto text-rose-400/70" />
          ) : (
            <BookOpen className="w-10 h-10 mx-auto text-[#9BA4B2]" />
          )}
          <p className="text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
            {selectedCategoryId === 'favorites'
              ? tr('قائمة الأذكار المفضلة فارغة حالياً', 'Your favorites list is currently empty')
              : tr('لم يتم العثور على أذكار مطابقة لبحثك', 'No matching adhkar found')}
          </p>
          <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
            {selectedCategoryId === 'favorites'
              ? tr(
                  'اضغط على أيقونة القلب بجانب أي ذكر لحفظه هنا والوصول السريع إليه.',
                  'Tap the heart icon next to any dhikr to save it here for quick access.'
                )
              : tr(
                  'جرّب البحث بكلمة أخرى أو تصفح أبواب حصن المسلم من الفهرس السريع.',
                  'Try searching another keyword or browse chapters from the quick index.'
                )}
          </p>
          {(searchQuery || selectedCategoryId !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategoryId('all');
              }}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold cursor-pointer"
            >
              {tr('عرض كل الأذكار', 'Show All Adhkar')}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {filteredCategories.map((cat) => {
            const catStat = stats.perCategory[cat.id];
            return (
              <section
                key={cat.id}
                ref={(el) => {
                  sectionRefs.current[cat.id] = el;
                }}
                className="space-y-3 scroll-mt-20"
              >
                {/* Category Header */}
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-lg shrink-0"
                      style={{ backgroundColor: `${cat.colorHex}20` }}
                    >
                      {cat.emoji}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                        {cat.title}
                      </h3>
                      <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
                        {cat.items.length} {tr('أذكار', 'adhkar')}
                      </p>
                    </div>
                  </div>
                  {catStat && (
                    <span
                      className="font-mono text-xs font-bold px-2.5 py-1 rounded-xl tabular-nums"
                      style={{
                        backgroundColor: `${cat.colorHex}1A`,
                        color: cat.colorHex,
                      }}
                    >
                      {catStat.done} / {catStat.total}
                    </span>
                  )}
                </div>

                {/* Items */}
                <div className="space-y-3">
                  {cat.items.map((item) => {
                    const current = counts[countKey(item.id)] || 0;
                    const target = getEffectiveTarget(item.id, item.count);
                    const totalSaved = lifetimeTotals[item.id] || 0;
                    const isDone = target > 0 ? current >= target : false;
                    const isExpanded = expandedItemId === item.id;
                    const isFavorite = favorites.includes(item.id);
                    const isCopied = copiedId === item.id;
                    const isPulsing = pulsingItemId === item.id;
                    const isHeartPulsing = favoritedPulseId === item.id;

                    const progressRatio =
                      target > 0 ? Math.min(1, current / target) : current > 0 ? 1 : 0;
                    const progressPercent = Math.round(progressRatio * 100);
                    const remaining = target > 0 ? Math.max(0, target - current) : 0;

                    // SVG circle metrics for the built-in Tasbeeh ring
                    const ringRadius = 54;
                    const ringCircumference = 2 * Math.PI * ringRadius;
                    const ringOffset = ringCircumference * (1 - progressRatio);

                    // Target options for this dhikr
                    const targetPresets = Array.from(
                      new Set([item.count, 3, 7, 33, 100, 0])
                    );

                    return (
                      <article
                        key={item.id}
                        ref={(el) => {
                          itemRefs.current[item.id] = el;
                        }}
                        className={`rounded-3xl border transition-all duration-150 overflow-hidden scroll-mt-24 ${
                          isDone
                            ? 'bg-teal-500/10 border-teal-500/40 dark:bg-teal-500/15'
                            : 'bg-white dark:bg-[#171B20] border-[#E6E8EC] dark:border-[#262C34] hover:border-teal-500/50'
                        }`}
                      >
                        {/* Main Card Body */}
                        <div className="p-5 sm:p-6">
                          <div className="flex items-start justify-between gap-3">
                            <p
                              dir="rtl"
                              onClick={() => handleIncrement(item.id, item.count, false)}
                              className="flex-1 text-base sm:text-lg leading-[2.1] text-[#181D24] dark:text-[#F1F4F8] font-medium text-right font-['Amiri_Quran',_'Amiri',_serif] select-text cursor-pointer"
                            >
                              {item.text}
                            </p>

                            {/* Favorite Heart Icon right beside the Dhikr */}
                            <button
                              type="button"
                              onClick={() => toggleFavorite(item.id)}
                              aria-pressed={isFavorite}
                              aria-label={
                                isFavorite
                                  ? tr('إزالة الذكر من المفضلة', 'Remove dhikr from favorites')
                                  : tr('حفظ الذكر في المفضلة', 'Save dhikr to favorites')
                              }
                              title={
                                isFavorite
                                  ? tr('إزالة من المفضلة', 'Remove from favorites')
                                  : tr('إضافة إلى المفضلة', 'Add to favorites')
                              }
                              className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition-all duration-150 active:scale-90 cursor-pointer ${
                                isHeartPulsing ? 'scale-115' : 'scale-100'
                              } ${
                                isFavorite
                                  ? 'bg-rose-500/12 border-rose-500/35 text-rose-500 shadow-xs'
                                  : 'bg-[#F7F8FA] dark:bg-[#111418] border-[#E6E8EC] dark:border-[#262C34] text-[#8A94A6] hover:text-rose-500 hover:border-rose-500/40 hover:bg-rose-500/10'
                              }`}
                            >
                              <Heart
                                className="h-5 w-5 transition-transform"
                                fill={isFavorite ? 'currentColor' : 'none'}
                              />
                            </button>
                          </div>

                          {/* Compact preview of virtue/source when collapsed */}
                          {!isExpanded && (item.virtue || item.source) && (
                            <div dir="rtl" className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                              {item.virtue && (
                                <p className="text-teal-700 dark:text-teal-400 font-medium line-clamp-1">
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

                          {/* Bottom Action Row */}
                          <div className="mt-4 pt-3 border-t border-[#EEF0F3] dark:border-[#242A33] flex flex-wrap items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2">
                              {/* Quick Count Button */}
                              <button
                                type="button"
                                onClick={() => handleIncrement(item.id, item.count, false)}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-mono text-xs sm:text-sm font-bold tabular-nums transition-all active:scale-95 cursor-pointer ${
                                  isDone
                                    ? 'bg-teal-600 text-white shadow-xs'
                                    : 'bg-[#F3F5F8] dark:bg-[#232931] text-[#181D24] dark:text-[#F1F4F8] hover:bg-teal-500/15'
                                }`}
                              >
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4" />
                                ) : (
                                  <Plus className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                                )}
                                <span>
                                  {target > 0 ? `${current} / ${target}` : `${current} ∞`}
                                </span>
                              </button>

                              {/* Toggle Details & Built-in Tasbeeh Counter */}
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedItemId((prev) =>
                                    prev === item.id ? null : item.id
                                  )
                                }
                                aria-expanded={isExpanded}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                  isExpanded
                                    ? 'bg-teal-600 text-white shadow-xs'
                                    : 'bg-teal-500/10 text-teal-700 dark:text-teal-300 hover:bg-teal-500/20'
                                }`}
                              >
                                <span>{tr('📿 عداد التسبيح', '📿 Tasbeeh Counter')}</span>
                                {isExpanded ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>

                            {/* Utility Actions: Copy & Quick Reset */}
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleCopy(item.id, item.text)}
                                aria-label={tr('نسخ الذكر', 'Copy dhikr')}
                                title={tr('نسخ الذكر', 'Copy dhikr')}
                                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6472] hover:bg-[#F2F4F7] dark:text-[#9BA4B2] dark:hover:bg-[#232931] transition-colors cursor-pointer"
                              >
                                {isCopied ? (
                                  <Check className="h-4 w-4 text-emerald-500" />
                                ) : (
                                  <Copy className="h-4 w-4" />
                                )}
                              </button>

                              {current > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleResetItem(item.id)}
                                  aria-label={tr('إعادة العد', 'Reset count')}
                                  title={tr('إعادة العد', 'Reset count')}
                                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6472] hover:bg-[#F2F4F7] dark:text-[#9BA4B2] dark:hover:bg-[#232931] transition-colors cursor-pointer"
                                >
                                  <RefreshCw className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Slim inline progress bar when collapsed */}
                          {!isExpanded && !isDone && current > 0 && target > 0 && (
                            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF0F3] dark:bg-[#232931]">
                              <div
                                className="h-full rounded-full bg-teal-600 transition-all duration-200"
                                style={{ width: `${progressPercent}%` }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Expanded Dhikr Details + Built-in Tasbeeh Counter Panel */}
                        {isExpanded && (
                          <div className="border-t border-[#E6E8EC] dark:border-[#262C34] bg-[#F8FAFC] dark:bg-[#11151A] px-5 py-5 sm:px-6 space-y-5">
                            {/* Dhikr Details Box (Virtue & Source) */}
                            {(item.virtue || item.source) && (
                              <div className="rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 space-y-1.5">
                                <p className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8]">
                                  {tr('تفاصيل الذكر وفضله', 'Virtue & Source')}
                                </p>
                                {item.virtue && (
                                  <p dir="rtl" className="text-xs sm:text-sm text-teal-700 dark:text-teal-400 leading-relaxed text-right">
                                    ✨ {item.virtue}
                                  </p>
                                )}
                                {item.source && (
                                  <p dir="rtl" className="text-xs text-[#5B6472] dark:text-[#9BA4B2] text-right">
                                    {tr('المصدر:', 'Source:')}{' '}
                                    <span className="font-semibold">{item.source}</span>
                                  </p>
                                )}
                              </div>
                            )}

                            {/* Built-in Interactive Tasbeeh Counter */}
                            <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 flex flex-col items-center space-y-4">
                              <div className="w-full flex items-center justify-between gap-2 text-xs">
                                <span className="font-display font-bold text-[#181D24] dark:text-[#F1F4F8]">
                                  {tr('عداد التسبيح التفاعلي 📿', 'Interactive Tasbeeh Counter 📿')}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                  <Check className="h-3.5 w-3.5" />
                                  <span>{tr('التقدم محفوظ تلقائياً', 'Auto-saved')}</span>
                                </span>
                              </div>

                              {/* Circular Tactile Tasbeeh Ring Button */}
                              <div className="flex items-center justify-center gap-4 sm:gap-6">
                                {/* Decrement (-1) */}
                                <button
                                  type="button"
                                  onClick={() => handleDecrement(item.id)}
                                  disabled={current === 0}
                                  aria-label={tr('إنقاص التسبيح بواحد', 'Decrease tasbeeh by 1')}
                                  title={tr('تراجع خطوة (-1)', 'Step back (-1)')}
                                  className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#F7F8FA] dark:bg-[#11151A] text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white disabled:opacity-35 transition-all active:scale-95 cursor-pointer"
                                >
                                  <Minus className="h-5 w-5" />
                                </button>

                                {/* Central Tap-to-Tasbeeh Button with Progress Ring */}
                                <button
                                  type="button"
                                  onClick={() => handleIncrement(item.id, item.count, true)}
                                  aria-label={tr('تسبيح +1', 'Tasbeeh +1')}
                                  className={`relative flex h-36 w-36 items-center justify-center rounded-full select-none transition-transform duration-150 active:scale-95 cursor-pointer focus:outline-none ${
                                    isPulsing ? 'scale-105' : 'scale-100'
                                  }`}
                                >
                                  <svg
                                    className="absolute inset-0 h-full w-full -rotate-90"
                                    viewBox="0 0 128 128"
                                  >
                                    <circle
                                      cx="64"
                                      cy="64"
                                      r={ringRadius}
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="8"
                                      className="text-[#EEF0F3] dark:text-[#232931]"
                                    />
                                    <circle
                                      cx="64"
                                      cy="64"
                                      r={ringRadius}
                                      fill="none"
                                      stroke={isDone ? '#10B981' : cat.colorHex}
                                      strokeWidth="8"
                                      strokeLinecap="round"
                                      strokeDasharray={ringCircumference}
                                      strokeDashoffset={ringOffset}
                                      className="transition-all duration-300"
                                    />
                                  </svg>

                                  <div
                                    className={`flex h-28 w-28 flex-col items-center justify-center rounded-full shadow-inner transition-colors ${
                                      isDone
                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-[#F7F8FA] dark:bg-[#12161B] text-[#181D24] dark:text-[#F1F4F8]'
                                    }`}
                                  >
                                    <span className="font-mono text-3xl font-black tabular-nums leading-none">
                                      {current}
                                    </span>
                                    <span className="mt-1 text-[11px] font-bold text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
                                      {target > 0
                                        ? tr(`من ${target}`, `of ${target}`)
                                        : tr('تسبيح مفتوح', 'Open Tasbeeh')}
                                    </span>
                                    <span className="mt-0.5 text-[10px] font-semibold text-teal-600 dark:text-teal-400">
                                      {isDone
                                        ? tr('مكتمل ✓ (+ للمزيد)', 'Done ✓ (+ more)')
                                        : target > 0
                                          ? tr(`المتبقي ${remaining}`, `${remaining} left`)
                                          : tr('اضغط للتسبيح', 'Tap to count')}
                                    </span>
                                  </div>
                                </button>

                                {/* Reset Today's Count */}
                                <button
                                  type="button"
                                  onClick={() => handleResetItem(item.id)}
                                  disabled={current === 0}
                                  aria-label={tr('تصفير عداد هذا الذكر', 'Reset dhikr counter')}
                                  title={tr('تصفير العداد', 'Reset counter')}
                                  className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#F7F8FA] dark:bg-[#11151A] text-[#5B6472] dark:text-[#9BA4B2] hover:text-rose-500 disabled:opacity-35 transition-all active:scale-95 cursor-pointer"
                                >
                                  <RotateCcw className="h-4 w-4" />
                                </button>
                              </div>

                              {/* Target Repetition Selector */}
                              <div className="w-full space-y-2 pt-2 border-t border-[#EEF0F3] dark:border-[#242A33]">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[11px] font-bold text-[#5B6472] dark:text-[#9BA4B2]">
                                    {tr('هدف التكرار:', 'Target Count:')}
                                  </span>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {targetPresets.map((preset) => {
                                      const activePreset = target === preset;
                                      return (
                                        <button
                                          key={preset}
                                          type="button"
                                          onClick={() => handleSetTarget(item.id, preset)}
                                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold tabular-nums transition-all cursor-pointer ${
                                            activePreset
                                              ? 'bg-teal-600 text-white shadow-xs'
                                              : 'bg-[#F3F5F8] dark:bg-[#232931] text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
                                          }`}
                                        >
                                          {preset === 0
                                            ? tr('مفتوح ∞', 'Open ∞')
                                            : preset === item.count
                                              ? `${tr('السنة', 'Sunnah')} (${preset})`
                                              : preset}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Saved Progress Metrics */}
                                <div className="grid grid-cols-2 gap-2 pt-1">
                                  <div className="rounded-xl bg-[#F7F8FA] dark:bg-[#12161B] px-3 py-2 flex items-center justify-between text-xs">
                                    <span className="text-[#5B6472] dark:text-[#9BA4B2]">
                                      {tr('تكرار اليوم', "Today's Count")}
                                    </span>
                                    <span className="font-mono font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
                                      {current}
                                    </span>
                                  </div>
                                  <div className="rounded-xl bg-[#F7F8FA] dark:bg-[#12161B] px-3 py-2 flex items-center justify-between text-xs">
                                    <span className="text-[#5B6472] dark:text-[#9BA4B2]">
                                      {tr('الإجمالي المحفوظ', 'Saved Total')}
                                    </span>
                                    <span className="font-mono font-bold text-teal-600 dark:text-teal-400 tabular-nums">
                                      {totalSaved}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default HisnAlMuslimView;
