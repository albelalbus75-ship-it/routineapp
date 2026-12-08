import { ChangeEvent, useMemo, useRef, useState } from 'react';
import { Bell, Download, Moon, RotateCcw, Search, Sun, Upload } from 'lucide-react';
import {
  getMoodLabel,
  getSkinTypeLabel,
  getUserGoalLabel,
  SKIN_TYPE_LABELS,
  toDateKey,
  USER_GOAL_LABELS,
} from '../data/defaults';
import { useLanguage } from '../i18n/LanguageContext';
import {
  DailyLog,
  MoodOption,
  RoutineItem,
  SkinType,
  UserGoal,
  UserPreferences,
  UserProfile,
} from '../types/routine';

interface JournalViewProps {
  user: UserProfile;
  logs: Record<string, DailyLog>;
  routines: RoutineItem[];
  preferences: UserPreferences;
  onUpdateUser: (patch: Partial<UserProfile>) => void;
  onUpdateTodayReflection: (reflection: string) => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onExportData: () => void;
  onImportData: (json: string) => { ok: boolean; error?: string };
  onResetDefaults: () => void;
}

const MOOD_FILTERS: ('الكل' | MoodOption)[] = [
  'الكل',
  'هادئة',
  'مركّزة',
  'نشيطة',
  'متأمّلة',
  'متعبة',
];

export function JournalView({
  user,
  logs,
  routines,
  preferences,
  onUpdateUser,
  onUpdateTodayReflection,
  onUpdatePreferences,
  onExportData,
  onImportData,
  onResetDefaults,
}: JournalViewProps) {
  const { lang, isEn, tr } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<'الكل' | MoodOption>('الكل');
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const todayKey = toDateKey(new Date());
  const todayLog = logs[todayKey];

  const entries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return Object.values(logs)
      .filter((entry) => {
        const hasContent =
          entry.reflection.trim().length > 0 ||
          Boolean(entry.mood) ||
          entry.completedRoutineIds.length > 0;
        if (!hasContent) return false;
        if (moodFilter !== 'الكل' && entry.mood !== moodFilter) return false;
        if (query) {
          const inNote = entry.reflection.toLowerCase().includes(query);
          const displayMood = entry.mood ? getMoodLabel(entry.mood, user.gender, lang) : '';
          const inMood =
            (entry.mood ?? '').toLowerCase().includes(query) ||
            displayMood.toLowerCase().includes(query);
          const inDate = entry.dateKey.includes(query);
          return inNote || inMood || inDate;
        }
        return true;
      })
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [logs, searchQuery, moodFilter, user.gender, lang]);

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportData(String(reader.result ?? ''));
      if (result.ok) {
        setStatusMessage({
          type: 'success',
          text: tr('تم استعادة النسخة الاحتياطية بنجاح.', 'Backup restored successfully.'),
        });
      } else {
        setStatusMessage({
          type: 'error',
          text:
            result.error ??
            tr('تعذّر استعادة النسخة الاحتياطية.', 'Could not restore backup file.'),
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleToggleNotifications = async () => {
    if (preferences.notificationsEnabled) {
      onUpdatePreferences({ notificationsEnabled: false });
      setStatusMessage({
        type: 'success',
        text: tr('تم إيقاف تذكيرات المتصفح.', 'Browser notifications disabled.'),
      });
      return;
    }
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          onUpdatePreferences({ notificationsEnabled: true });
          setStatusMessage({
            type: 'success',
            text: tr('تم تفعيل تذكيرات المواعيد بنجاح.', 'Routine reminders enabled.'),
          });
        } else {
          setStatusMessage({
            type: 'error',
            text: tr(
              'لم يتم منح إذن الإشعارات في المتصفح.',
              'Notification permission was not granted in the browser.'
            ),
          });
        }
      } catch {
        onUpdatePreferences({ notificationsEnabled: true });
        setStatusMessage({
          type: 'success',
          text: tr('تم حفظ تفضيل التذكيرات.', 'Reminder preference saved.'),
        });
      }
    } else {
      onUpdatePreferences({ notificationsEnabled: true });
      setStatusMessage({
        type: 'success',
        text: tr('تم حفظ تفضيل التذكيرات محلياً.', 'Reminder preference saved locally.'),
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
          {tr('ملفي الشخصي ويومياتي', 'Profile & Daily Journal')}
        </h1>
        <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
          {isEn
            ? 'Update your personal profile, browse daily reflections, and export or restore your backup.'
            : user.gender === 'male'
              ? 'حدّث بياناتك الشخصية، وتصفّح ملاحظاتك اليومية، واحفظ نسخة احتياطية من بياناتك.'
              : 'حدّثي بياناتك الشخصية، وتصفّحي ملاحظاتك اليومية، واحفظي نسخة احتياطية من بياناتك.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right/Primary 7 Columns: Journal Entries */}
        <section className="lg:col-span-7 space-y-6">
          {/* Today's Quick Reflection */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6">
            <label
              htmlFor="journal-today-note"
              className="block font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]"
            >
              {tr('تدوينة اليوم', "Today's Entry")}
            </label>
            <p className="mt-0.5 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
              {isEn
                ? 'Write down what lifted your mood or how your energy felt today ('
                : user.gender === 'male'
                  ? 'دوّن ما أسعدك أو ما لاحظته على طاقتك ويومك ('
                  : 'دوّني ما أسعدكِ أو ما لاحظتِه على طاقتكِ وبشرتكِ اليوم ('}
              <span className="font-mono tabular-nums" dir="ltr">
                {todayKey}
              </span>
              ).
            </p>
            <textarea
              id="journal-today-note"
              rows={3}
              value={todayLog?.reflection ?? ''}
              onChange={(e) => onUpdateTodayReflection(e.target.value)}
              placeholder={
                isEn
                  ? 'Write freely — everything is saved automatically...'
                  : user.gender === 'male'
                    ? 'اكتب بحرية — يُحفظ كل شيء تلقائياً على جهازك...'
                    : 'اكتبي بحرية — يُحفظ كل شيء تلقائياً على جهازك...'
              }
              className="mt-3 w-full rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-4 py-3 text-sm leading-relaxed text-[#181D24] dark:text-[#F1F4F8] placeholder:text-[#8E97A6] focus:border-[#6B2D5C] focus:outline-none"
            />
          </div>

          {/* Search & Mood Filter + Timeline */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5">
            <div className="relative">
              <Search
                className={`pointer-events-none absolute ${isEn ? 'left-3.5' : 'right-3.5'} top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8494]`}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search notes or dates...'
                    : user.gender === 'male'
                      ? 'ابحث في الملاحظات أو التواريخ...'
                      : 'ابحثي في الملاحظات أو التواريخ...'
                }
                aria-label={tr('البحث في اليوميات', 'Search journal')}
                className={`w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] ${
                  isEn ? 'pl-10 pr-4' : 'pr-10 pl-4'
                } py-2 text-sm text-[#181D24] dark:text-[#F1F4F8] placeholder:text-[#8E97A6] focus:border-[#6B2D5C] focus:outline-none`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[#EEF0F3] dark:border-[#242A33]">
              {MOOD_FILTERS.map((mood) => {
                const active = moodFilter === mood;
                return (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setMoodFilter(mood)}
                    aria-pressed={active}
                    className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#6B2D5C] text-white dark:bg-[#8E437C]'
                        : 'bg-[#EFF2F5] text-[#5B6472] hover:text-[#181D24] dark:bg-[#1E232A] dark:text-[#9BA4B2] dark:hover:text-[#F1F4F8]'
                    }`}
                  >
                    {mood === 'الكل' ? tr('الكل', 'All') : getMoodLabel(mood, user.gender, lang)}
                  </button>
                );
              })}
            </div>

            {entries.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('لا توجد تدوينات مطابقة للبحث الحالي.', 'No journal entries match your search.')}
              </p>
            ) : (
              <ul className="divide-y divide-[#EEF0F3] dark:divide-[#242A33]">
                {entries.map((entry) => {
                  const parsedDate = new Date(`${entry.dateKey}T12:00:00`);
                  const dateLabel = parsedDate.toLocaleDateString(isEn ? 'en-US' : 'ar-SA', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  });
                  const dow = parsedDate.getDay();
                  const scheduledCount = routines.filter(
                    (r) => r.enabled && r.daysOfWeek.includes(dow)
                  ).length;

                  return (
                    <li
                      key={entry.dateKey}
                      className="py-4 first:pt-1 last:pb-1 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                        <span className="font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                          {dateLabel}
                        </span>
                        {entry.mood && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{getMoodLabel(entry.mood, user.gender, lang)}</span>
                          </>
                        )}
                        {entry.energyLevel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {tr(`الطاقة ${entry.energyLevel}/5`, `Energy ${entry.energyLevel}/5`)}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {entry.completedRoutineIds.length}/{scheduledCount} {tr('مهام', 'tasks')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {entry.waterGlasses} {tr('أكواب ماء', 'cups')}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#374151] dark:text-[#D1D8E2]">
                        {entry.reflection.trim()
                          ? entry.reflection
                          : tr('لم تُكتب ملاحظة نصية لهذا اليوم.', 'No text note written for this day.')}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Secondary 5 Columns: User Profile Entity + Preferences + Local Backup */}
        <aside className="lg:col-span-5 space-y-6">
          {/* User Profile Card */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              {tr('الملف الشخصي', 'Personal Profile')}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="user-name"
                  className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5"
                >
                  {tr('الاسم', 'Name')}
                </label>
                <input
                  id="user-name"
                  type="text"
                  value={user.name}
                  onChange={(e) => onUpdateUser({ name: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="user-age"
                  className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5"
                >
                  {tr('العمر', 'Age')}
                </label>
                <input
                  id="user-age"
                  type="number"
                  min={14}
                  max={99}
                  value={user.age}
                  onChange={(e) =>
                    onUpdateUser({
                      age: Math.max(14, Math.min(99, Number(e.target.value) || 25)),
                    })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 font-mono text-sm tabular-nums text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="user-city"
                  className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5"
                >
                  {tr('المدينة', 'City')}
                </label>
                <input
                  id="user-city"
                  type="text"
                  value={user.city}
                  onChange={(e) => onUpdateUser({ city: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="user-skin-type"
                  className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5"
                >
                  {tr('نوع البشرة', 'Skin Type')}
                </label>
                <select
                  id="user-skin-type"
                  value={user.skinType}
                  onChange={(e) =>
                    onUpdateUser({ skinType: e.target.value as SkinType })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3 py-2 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
                >
                  {(Object.keys(SKIN_TYPE_LABELS) as SkinType[]).map((skin) => (
                    <option key={skin} value={skin}>
                      {getSkinTypeLabel(skin, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="user-goal"
                className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5"
              >
                {tr('الهدف الأساسي', 'Primary Goal')}
              </label>
              <select
                id="user-goal"
                value={user.goal}
                onChange={(e) => onUpdateUser({ goal: e.target.value as UserGoal })}
                className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3 py-2 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
              >
                {(Object.keys(USER_GOAL_LABELS) as UserGoal[]).map((goal) => (
                  <option key={goal} value={goal}>
                    {getUserGoalLabel(goal, user.gender, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="user-wake"
                  className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5"
                >
                  {tr('وقت الاستيقاظ', 'Wake-up Time')}
                </label>
                <input
                  id="user-wake"
                  type="time"
                  value={user.wakeUpTime}
                  onChange={(e) => onUpdateUser({ wakeUpTime: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3 py-2 font-mono text-sm tabular-nums text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="user-sleep"
                  className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5"
                >
                  {tr('وقت النوم', 'Bedtime')}
                </label>
                <input
                  id="user-sleep"
                  type="time"
                  value={user.sleepTime}
                  onChange={(e) => onUpdateUser({ sleepTime: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3 py-2 font-mono text-sm tabular-nums text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* App Preferences & Local Backup */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              {tr('الإعدادات والنسخ الاحتياطي', 'Preferences & Backup')}
            </h2>

            {/* Daily Water Goal */}
            <div>
              <label
                htmlFor="pref-water-goal"
                className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5"
              >
                {tr('هدف الماء اليومي (أكواب)', 'Daily Water Goal (cups)')}
              </label>
              <input
                id="pref-water-goal"
                type="number"
                min={4}
                max={16}
                value={preferences.dailyWaterGoal}
                onChange={(e) =>
                  onUpdatePreferences({
                    dailyWaterGoal: Math.max(
                      4,
                      Math.min(16, Number(e.target.value) || 8)
                    ),
                  })
                }
                className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 font-mono text-sm tabular-nums text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
              />
            </div>

            {/* Theme Selector */}
            <div>
              <span className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5">
                {tr('المظهر', 'Appearance')}
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#EFF2F5] dark:bg-[#111418] p-1">
                <button
                  type="button"
                  onClick={() => onUpdatePreferences({ theme: 'light' })}
                  aria-pressed={preferences.theme === 'light'}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    preferences.theme === 'light'
                      ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                      : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2] dark:hover:text-[#F1F4F8]'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  <span>{tr('نهاري', 'Light')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdatePreferences({ theme: 'dark' })}
                  aria-pressed={preferences.theme === 'dark'}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    preferences.theme === 'dark'
                      ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                      : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2] dark:hover:text-[#F1F4F8]'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  <span>{tr('ليلي', 'Dark')}</span>
                </button>
              </div>
            </div>

            {/* Prayer & Notifications Toggle */}
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F7F8FA] dark:bg-[#1E232A] px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Bell className="h-4 w-4 text-[#6B2D5C] dark:text-[#DBA3CE] shrink-0" />
                <span className="text-xs font-medium text-[#181D24] dark:text-[#F1F4F8]">
                  {tr('تنبيهات مواقيت الصلوات والروتين', 'Prayer & Routine Reminders')}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.notificationsEnabled}
                onClick={handleToggleNotifications}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  preferences.notificationsEnabled
                    ? 'bg-[#6B2D5C] dark:bg-[#8E437C]'
                    : 'bg-[#CBD2DC] dark:bg-[#38414E]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    preferences.notificationsEnabled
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

            {/* Local Device Backup & Restore */}
            <div className="pt-4 border-t border-[#EEF0F3] dark:border-[#242A33] space-y-2.5">
              {statusMessage && (
                <p
                  className={`rounded-xl px-3.5 py-2.5 text-xs ${
                    statusMessage.type === 'success'
                      ? 'bg-[#F2F8F5] text-[#2B644D] dark:bg-[#15251E] dark:text-[#8CD2B3]'
                      : 'bg-[#FDF2F4] text-[#9F1239] dark:bg-[#2F161D] dark:text-[#F5A3B7]'
                  }`}
                >
                  {statusMessage.text}
                </p>
              )}

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onExportData}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCE0E6] dark:border-[#2E3540] px-4 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>{tr('تصدير نسخة احتياطية (JSON)', 'Export Backup (JSON)')}</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCE0E6] dark:border-[#2E3540] px-4 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
                >
                  <Upload className="h-4 w-4" />
                  <span>{tr('استعادة نسخة احتياطية', 'Restore Backup')}</span>
                </button>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-medium text-[#9F1239] hover:bg-[#FDF2F4] dark:text-[#F5A3B7] dark:hover:bg-[#2F161D] transition-colors"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>{tr('إعادة ضبط الروتين الافتراضي', 'Reset Default Routines')}</span>
                  </button>
                ) : (
                  <div className="rounded-xl bg-[#FDF2F4] dark:bg-[#2F161D] p-3 space-y-2">
                    <p className="text-xs text-[#9F1239] dark:text-[#F5A3B7]">
                      {isEn
                        ? 'Restore the 10 default routine tasks?'
                        : user.gender === 'male'
                          ? 'هل تريد استعادة المهام الافتراضية العشر؟'
                          : 'هل تريدين استعادة المهام الافتراضية العشر؟'}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetDefaults();
                          setConfirmReset(false);
                          setStatusMessage({
                            type: 'success',
                            text: tr('تم استعادة الروتين الافتراضي.', 'Default routines restored.'),
                          });
                        }}
                        className="flex-1 min-h-[38px] rounded-lg bg-[#9F1239] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
                      >
                        {tr('تأكيد الإعادة', 'Confirm Reset')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="flex-1 min-h-[38px] rounded-lg bg-white dark:bg-[#171B20] px-3 py-1.5 text-xs font-medium text-[#374151] dark:text-[#CBD5E1]"
                      >
                        {tr('إلغاء', 'Cancel')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
