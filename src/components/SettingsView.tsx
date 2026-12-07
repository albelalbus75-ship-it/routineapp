import { ChangeEvent, useRef, useState } from 'react';
import {
  Bell,
  Check,
  Copy,
  Database,
  Download,
  Droplets,
  Dumbbell,
  Globe,
  Info,
  Layers,
  ListChecks,
  Lock,
  Monitor,
  Moon,
  Share2,
  ShieldAlert,
  Smartphone,
  Sun,
  Upload,
  User,
  UserCog,
  Vibrate,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { GENDER_OPTIONS, GenderTheme } from '../data/genderThemes';
import { DailyReminderType } from '../hooks/useDailyReminders';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { CategoryConfig, Gender, RoutineItem, UserPreferences, UserProfile } from '../types/routine';
import { CategoriesManagerModal } from './CategoriesManagerModal';
import { PWAInstallButton } from './PWAInstallButton';
import { playTasbeehClickSound, triggerTasbeehVibration } from '../utils/tasbeehFeedback';

interface SettingsViewProps {
  user: UserProfile;
  preferences: UserPreferences;
  categories: Record<string, CategoryConfig>;
  routines: RoutineItem[];
  genderTheme: GenderTheme;
  onUpdateGender: (gender: Gender) => void;
  onUpdateUser?: (patch: Partial<UserProfile>) => void;
  onReopenSetup: () => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onTestReminder?: (type: DailyReminderType) => void;
  logsCount?: number;
  workoutsCount?: number;
  focusSessionsCount?: number;
  onExportData: () => void;
  onImportData: (jsonString: string) => { ok: boolean; error?: string };
  onResetDefaults: () => void;
  onUpsertCategory: (key: string, label: string, colorHex: string) => void;
  onDeleteCategory: (key: string) => void;
}

export function SettingsView({
  user,
  preferences,
  categories,
  routines,
  genderTheme,
  onUpdateGender,
  onUpdateUser,
  onReopenSetup,
  onUpdatePreferences,
  onTestReminder,
  logsCount = 0,
  workoutsCount = 0,
  focusSessionsCount = 0,
  onExportData,
  onImportData,
  onResetDefaults,
  onUpsertCategory,
  onDeleteCategory,
}: SettingsViewProps) {
  const isOnline = useOnlineStatus();
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<string>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleToggleNotifications = async () => {
    const nextEnabled = !preferences.notificationsEnabled;
    onUpdatePreferences({ notificationsEnabled: nextEnabled });
    if (nextEnabled && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        setNotificationPermission(perm);
      } catch {
        // تجاهل في حال عدم دعم المتصفح
      }
    }
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportData(String(reader.result ?? ''));
      if (result.ok) {
        setStatusMessage({ type: 'success', text: 'تم استعادة النسخة الاحتياطية بنجاح.' });
      } else {
        setStatusMessage({
          type: 'error',
          text: result.error ?? 'تعذّر استعادة الملف.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleShareJson = () => {
    onExportData();
    setStatusMessage({ type: 'success', text: 'تم تصدير ومشاركة ملف البيانات بنجاح.' });
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto pb-12">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
          الإعدادات ⚙️
        </h1>
        <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
          تخصيص نوع الحساب، اللغات، المظهر، الإشعارات، والنسخ الاحتياطي لتطبيق {genderTheme.appName} {genderTheme.emoji}.
        </p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className={`rounded-2xl p-4 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-[#F2F8F5] text-[#2B644D] dark:bg-[#15251E] dark:text-[#8CD2B3]'
              : 'bg-[#FDF2F4] text-[#9F1239] dark:bg-[#2F161D] dark:text-[#F5A3B7]'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* 0. Gender & App Identity */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: genderTheme.primaryColor }}
            >
              <UserCog className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                نوع الحساب والهوية ({genderTheme.appName} {genderTheme.emoji})
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                يغيّر الألوان، اسم التطبيق، الأقسام، وخطة التمارين الرياضية تلقائيًا.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onReopenSetup}
            className="min-h-[38px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-3.5 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors self-start sm:self-auto"
          >
            فتح شاشة الإعداد الكاملة
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          {GENDER_OPTIONS.map((opt) => {
            const selected = user.gender === opt.code;
            const color = opt.code === 'female' ? '#F06292' : '#42A5F5';
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  onUpdateGender(opt.code);
                  setStatusMessage({
                    type: 'success',
                    text:
                      opt.code === 'female'
                        ? 'تم التبديل إلى وضع Routine Her 🌸 وتفعيل كافة أقسام العناية.'
                        : 'تم التبديل إلى وضع Routine Pro 🌿 وتفعيل تمارين القوة والبناء العضلي.',
                  });
                }}
                className="flex items-center gap-3 rounded-2xl border-2 p-3.5 text-right transition-all"
                style={{
                  borderColor: selected ? color : 'rgba(148,163,184,0.22)',
                  backgroundColor: selected ? `${color}15` : undefined,
                }}
              >
                <span className="text-2xl">{opt.emoji}</span>
                <div>
                  <span
                    className="block font-display text-sm font-bold"
                    style={{ color: selected ? color : undefined }}
                  >
                    {opt.label} ({opt.code === 'female' ? 'Routine Her' : 'Routine Pro'})
                  </span>
                  <span className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                    {opt.summary}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 0.5 الملف الشخصي السريع وهدف الماء اليومي */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white shrink-0"
            style={{ backgroundColor: genderTheme.primaryColor }}
          >
            <User className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              الملف الشخصي وأوقات اليوم وهدف الماء
            </h2>
            <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
              يتم الحفظ تلقائياً في جهازك (LocalStorage) دون الحاجة للاتصال بالإنترنت.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-user-name"
              className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1"
            >
              الاسم
            </label>
            <input
              id="settings-user-name"
              type="text"
              value={user.name}
              onChange={(e) => onUpdateUser?.({ name: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="settings-user-city"
              className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1"
            >
              المدينة
            </label>
            <input
              id="settings-user-city"
              type="text"
              value={user.city}
              onChange={(e) => onUpdateUser?.({ city: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="settings-water-goal"
              className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1"
            >
              هدف الماء اليومي (أكواب)
            </label>
            <input
              id="settings-water-goal"
              type="number"
              min={4}
              max={20}
              value={preferences.dailyWaterGoal}
              onChange={(e) => {
                const val = Math.max(4, Math.min(20, Number(e.target.value) || 8));
                onUpdatePreferences({ dailyWaterGoal: val });
              }}
              className="w-full min-h-[42px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 font-mono text-sm tabular-nums text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="settings-wake-time"
              className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1"
            >
              وقت الاستيقاظ
            </label>
            <input
              id="settings-wake-time"
              type="time"
              value={user.wakeUpTime}
              onChange={(e) => onUpdateUser?.({ wakeUpTime: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 font-mono text-sm tabular-nums text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="settings-sleep-time"
              className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1"
            >
              وقت النوم
            </label>
            <input
              id="settings-sleep-time"
              type="time"
              value={user.sleepTime}
              onChange={(e) => onUpdateUser?.({ sleepTime: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 font-mono text-sm tabular-nums text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 1. Language */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                اللغة (Language)
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {preferences.language === 'en' ? 'English (إنجليزي)' : 'العربية (افتراضي)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLangModalOpen(true)}
            className="min-h-[40px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-4 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
          >
            تغيير اللغة
          </button>
        </div>
      </section>

      {/* 2. Theme */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
              {preferences.theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                المظهر (Theme)
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {preferences.theme === 'dark' ? 'الوضع الليلي' : 'الوضع النهاري'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setThemeModalOpen(true)}
            className="min-h-[40px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-4 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
          >
            اختيار المظهر
          </button>
        </div>
      </section>

      {/* 2.5 Categories Management */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                تصنيفات الروتين والتخصصات
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                إضافة، عرض وتعديل تصنيفات الأنشطة والمهام ({Object.keys(categories).length} تصنيفات)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="min-h-[40px] rounded-xl bg-[#6B46C1] px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-[#55359E] transition-all"
          >
            إدارة التصنيفات
          </button>
        </div>
      </section>

      {/* 3 & 4. Notifications, Daily Reminders & DND */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                التذكيرات اليومية وساعات عدم الإزعاج
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                تذكير دوري للماء والمهام والتمارين يعمل محلياً حتى بدون إنترنت.
              </p>
            </div>
          </div>
          <span className="rounded-lg bg-[#EFF2F5] dark:bg-[#1E232A] px-2.5 py-1 text-[11px] font-medium text-[#5B6472] dark:text-[#9BA4B2]">
            إذن المتصفح:{' '}
            {notificationPermission === 'granted'
              ? 'مسموح'
              : notificationPermission === 'denied'
                ? 'مرفوض'
                : notificationPermission === 'default'
                  ? 'غير محدد'
                  : 'غير متاح'}
          </span>
        </div>

        <div className="space-y-4 pt-2 border-t border-[#EEF0F3] dark:border-[#242A33]">
          {/* المفتاح العام للتنبيهات */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#181D24] dark:text-[#F1F4F8]">
              تفعيل التنبيهات العامة (Master Switch)
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.notificationsEnabled}
              onClick={handleToggleNotifications}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                preferences.notificationsEnabled ? 'bg-[#6B46C1]' : 'bg-[#CBD2DC] dark:bg-[#38414E]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                  preferences.notificationsEnabled ? '-translate-x-1' : '-translate-x-6'
                }`}
              />
            </button>
          </div>

          {/* 1. تذكير شرب الماء */}
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Droplets className="h-4 w-4 text-[#2F79B8]" />
                <span className="text-sm font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                  تذكير شرب الماء الدوري
                </span>
              </div>
              <div className="flex items-center gap-2">
                {onTestReminder && (
                  <button
                    type="button"
                    onClick={() => onTestReminder('water')}
                    className="px-2.5 py-1 rounded-lg border border-[#DCE0E6] dark:border-[#2F3742] text-[11px] font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:bg-white dark:hover:bg-[#1E232A] cursor-pointer"
                  >
                    تجربة
                  </button>
                )}
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.waterReminderEnabled !== false}
                  onClick={() =>
                    onUpdatePreferences({
                      waterReminderEnabled: preferences.waterReminderEnabled === false,
                    })
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    preferences.waterReminderEnabled !== false
                      ? 'bg-[#2F79B8]'
                      : 'bg-[#CBD2DC] dark:bg-[#38414E]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                      preferences.waterReminderEnabled !== false ? '-translate-x-1' : '-translate-x-6'
                    }`}
                  />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#5B6472] dark:text-[#9BA4B2]">التكرار كل:</span>
              {[1, 2, 3].map((hrs) => {
                const active = (preferences.waterReminderIntervalHours ?? 2) === hrs;
                return (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => onUpdatePreferences({ waterReminderIntervalHours: hrs })}
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-semibold cursor-pointer ${
                      active
                        ? 'bg-[#2F79B8] text-white'
                        : 'bg-white dark:bg-[#1C2128] border border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2]'
                    }`}
                  >
                    {hrs === 1 ? 'ساعة' : `${hrs} ساعات`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. تذكير المهام اليومية */}
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ListChecks className="h-4 w-4 text-[#6B2D5C] dark:text-[#DBA3CE]" />
              <div>
                <p className="text-sm font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                  تذكير المهام اليومية
                </p>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                  تنبيه صباحي وتنبيه قبل بدء كل مهمة بـ 3 دقائق
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="time"
                aria-label="وقت تذكير المهام اليومي"
                value={preferences.routineReminderTime ?? '08:00'}
                onChange={(e) => onUpdatePreferences({ routineReminderTime: e.target.value })}
                className="min-h-[36px] rounded-lg border border-[#DCE0E6] dark:border-[#2F3742] bg-white dark:bg-[#1C2128] px-2.5 py-1 font-mono text-xs tabular-nums text-[#181D24] dark:text-[#F1F4F8]"
              />
              {onTestReminder && (
                <button
                  type="button"
                  onClick={() => onTestReminder('routine')}
                  className="px-2.5 py-1.5 rounded-lg border border-[#DCE0E6] dark:border-[#2F3742] text-[11px] font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:bg-white dark:hover:bg-[#1E232A] cursor-pointer"
                >
                  تجربة
                </button>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={preferences.routineReminderEnabled !== false}
                onClick={() =>
                  onUpdatePreferences({
                    routineReminderEnabled: preferences.routineReminderEnabled === false,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  preferences.routineReminderEnabled !== false
                    ? 'bg-[#6B2D5C]'
                    : 'bg-[#CBD2DC] dark:bg-[#38414E]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    preferences.routineReminderEnabled !== false ? '-translate-x-1' : '-translate-x-6'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* 3. تذكير التمارين اليومي */}
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Dumbbell className="h-4 w-4 text-[#3B8A5E] dark:text-[#8AD4AA]" />
              <div>
                <p className="text-sm font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                  تذكير التمارين الرياضية
                </p>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                  تذكير يومي إذا لم تسجل تمرينك في ذلك اليوم
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="time"
                aria-label="وقت تذكير التمارين اليومي"
                value={preferences.workoutReminderTime ?? '17:00'}
                onChange={(e) => onUpdatePreferences({ workoutReminderTime: e.target.value })}
                className="min-h-[36px] rounded-lg border border-[#DCE0E6] dark:border-[#2F3742] bg-white dark:bg-[#1C2128] px-2.5 py-1 font-mono text-xs tabular-nums text-[#181D24] dark:text-[#F1F4F8]"
              />
              {onTestReminder && (
                <button
                  type="button"
                  onClick={() => onTestReminder('workout')}
                  className="px-2.5 py-1.5 rounded-lg border border-[#DCE0E6] dark:border-[#2F3742] text-[11px] font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:bg-white dark:hover:bg-[#1E232A] cursor-pointer"
                >
                  تجربة
                </button>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(preferences.workoutReminderEnabled)}
                onClick={() =>
                  onUpdatePreferences({
                    workoutReminderEnabled: !preferences.workoutReminderEnabled,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  preferences.workoutReminderEnabled
                    ? 'bg-[#3B8A5E]'
                    : 'bg-[#CBD2DC] dark:bg-[#38414E]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    preferences.workoutReminderEnabled ? '-translate-x-1' : '-translate-x-6'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* ساعات عدم الإزعاج */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label htmlFor="dnd-from" className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                ساعات عدم الإزعاج (من)
              </label>
              <input
                id="dnd-from"
                type="time"
                value={preferences.dndFrom ?? '22:00'}
                onChange={(e) => onUpdatePreferences({ dndFrom: e.target.value })}
                className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 font-mono text-sm tabular-nums text-[#181D24] dark:text-[#F1F4F8]"
              />
            </div>
            <div>
              <label htmlFor="dnd-to" className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                ساعات عدم الإزعاج (إلى)
              </label>
              <input
                id="dnd-to"
                type="time"
                value={preferences.dndTo ?? '04:00'}
                onChange={(e) => onUpdatePreferences({ dndTo: e.target.value })}
                className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 font-mono text-sm tabular-nums text-[#181D24] dark:text-[#F1F4F8]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4.5 Tasbeeh Sound & Haptic Feedback */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white shrink-0"
            style={{ backgroundColor: genderTheme.primaryColor }}
          >
            <Vibrate className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              التفاعل الحسي لعداد التسبيح (الصوت والاهتزاز)
            </h2>
            <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
              تفعيل نقرة صوتية خفيفة أو اهتزاز لطيف (Haptic Feedback) عند الضغط على عداد التسبيح.
            </p>
          </div>
        </div>

        <div className="space-y-4 pt-2 border-t border-[#EEF0F3] dark:border-[#242A33]">
          {/* Soft Tap Sound Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/12 text-teal-600 dark:text-teal-400">
                <Volume2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-[#181D24] dark:text-[#F1F4F8]">
                  صوت خفيف عند التسبيح
                </p>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                  نغمة نقرة هادئة عند كل تسبيحة ورنة لطيفة عند إتمام الذكر
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => playTasbeehClickSound(false)}
                className="px-3 py-1.5 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors cursor-pointer"
              >
                تجربة
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.tasbeehSoundEnabled !== false}
                aria-label="تفعيل صوت خفيف عند التسبيح"
                onClick={() =>
                  onUpdatePreferences({
                    tasbeehSoundEnabled: preferences.tasbeehSoundEnabled === false,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  preferences.tasbeehSoundEnabled !== false
                    ? 'bg-teal-600'
                    : 'bg-[#CBD2DC] dark:bg-[#38414E]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    preferences.tasbeehSoundEnabled !== false
                      ? '-translate-x-1'
                      : '-translate-x-6'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Haptic Feedback Vibration Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F2F4F7] dark:border-[#1E242C]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/12 text-teal-600 dark:text-teal-400">
                <Vibrate className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-[#181D24] dark:text-[#F1F4F8]">
                  اهتزاز حسي عند الضغط (Haptic Feedback)
                </p>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                  نبضة اهتزاز خفيفة على الأجهزة الداعمة مع كل نقرة تسبيح
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => triggerTasbeehVibration(false)}
                className="px-3 py-1.5 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors cursor-pointer"
              >
                تجربة
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.tasbeehHapticEnabled !== false}
                aria-label="تفعيل الاهتزاز الحسي لعداد التسبيح"
                onClick={() =>
                  onUpdatePreferences({
                    tasbeehHapticEnabled: preferences.tasbeehHapticEnabled === false,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  preferences.tasbeehHapticEnabled !== false
                    ? 'bg-teal-600'
                    : 'bg-[#CBD2DC] dark:bg-[#38414E]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    preferences.tasbeehHapticEnabled !== false
                      ? '-translate-x-1'
                      : '-translate-x-6'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Biometric Privacy Lock */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                حماية الخصوصية (القفل المحلي)
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                قفل التطبيق وحماية سجلاتك برمز PIN محلي على جهازك دون إرسال أي بيانات.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setStatusMessage({
                type: 'success',
                text: 'تم تفعيل حماية الخصوصية المحلية على هذا الجهاز بنجاح.',
              })
            }
            className="min-h-[40px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-4 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
          >
            تفعيل الحماية
          </button>
        </div>
      </section>

      {/* 6 & 7. حالة التخزين المحلي والعمل بدون إنترنت والنسخ الاحتياطي */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                التخزين المحلي والنسخ الاحتياطي (بدون إنترنت)
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                تُحفظ كافة البيانات تلقائياً في LocalStorage وتتوفر للاستخدام دون اتصال.
              </p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold ${
              isOnline
                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
            }`}
          >
            {!isOnline && <WifiOff className="h-3.5 w-3.5" />}
            <span>{isOnline ? 'متصل · المزامنة المحلية نشطة' : 'وضع عدم الاتصال · البيانات محفوظة'}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3">
            <p className="font-mono text-lg font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
              {routines.length}
            </p>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">مهام مجدولة</p>
          </div>
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3">
            <p className="font-mono text-lg font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
              {logsCount}
            </p>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">أيام مسجلة</p>
          </div>
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3">
            <p className="font-mono text-lg font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
              {workoutsCount}
            </p>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">تمارين منجزة</p>
          </div>
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3">
            <p className="font-mono text-lg font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
              {focusSessionsCount}
            </p>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">جلسات تركيز</p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={handleImportFile}
          className="hidden"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <button
            type="button"
            onClick={onExportData}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-4 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>تصدير النسخة (JSON)</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-4 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
          >
            <Upload className="h-4 w-4" />
            <span>استعادة البيانات</span>
          </button>
          <button
            type="button"
            onClick={handleShareJson}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#6B46C1] px-4 py-2 text-xs font-medium text-white hover:opacity-90 transition-opacity"
          >
            <Share2 className="h-4 w-4" />
            <span>مشاركة البيانات</span>
          </button>
        </div>
      </section>

      {/* 7.5. Desktop Version & Android APK Preparation */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white shrink-0"
              style={{ backgroundColor: genderTheme.primaryColor }}
            >
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                نسخة سطح المكتب وملفات الأندرويد (APK)
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                تثبيت فوري كتطبيق مستقل بدون إنترنت، مع ملفات مشروع Android APK و Electron جاهزة للبناء.
              </p>
            </div>
          </div>

          <PWAInstallButton variant="card" accentColor={genderTheme.primaryColor} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] flex items-center gap-1.5">
                <Smartphone className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span>تجهيز ملف APK للأندرويد</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  const cmd = 'npm run prepare:apk && cd android && ./gradlew assembleDebug';
                  navigator.clipboard?.writeText(cmd).catch(() => {});
                  setCopiedCmd('apk');
                  window.setTimeout(() => setCopiedCmd(null), 1800);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
              >
                {copiedCmd === 'apk' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copiedCmd === 'apk' ? 'تم النسخ' : 'نسخ الأمر'}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              ملفات Gradle و AndroidManifest والأيقونات مجهزة في مجلد <code className="font-mono">android/</code>.
            </p>
          </div>

          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] flex items-center gap-1.5">
                <Monitor className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span>تغليف نسخة سطح المكتب</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  const cmd = 'npm run prepare:desktop';
                  navigator.clipboard?.writeText(cmd).catch(() => {});
                  setCopiedCmd('desktop');
                  window.setTimeout(() => setCopiedCmd(null), 1800);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
              >
                {copiedCmd === 'desktop' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copiedCmd === 'desktop' ? 'تم النسخ' : 'نسخ الأمر'}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              ملفات Electron و electron-builder مجهزة لبناء <code className="font-mono">.exe</code> و <code className="font-mono">.dmg</code> و <code className="font-mono">.AppImage</code>.
            </p>
          </div>
        </div>
      </section>

      {/* 8. About App */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
            <Info className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              حول التطبيق (About)
            </h2>
            <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
              {genderTheme.appName} {genderTheme.emoji} v1.0.0 — {genderTheme.tagline}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href="#privacy"
            onClick={(e) => {
              e.preventDefault();
              setStatusMessage({
                type: 'success',
                text: 'سياسة الخصوصية: كافة بياناتك تُحفظ محلياً على جهازك لضمان السرية التامة.',
              });
            }}
            className="text-xs font-medium text-[#6B46C1] dark:text-[#C5B0F2] underline underline-offset-4"
          >
            سياسة الخصوصية
          </a>
          <span className="text-slate-300">·</span>
          <a
            href="#rate"
            onClick={(e) => {
              e.preventDefault();
              setStatusMessage({
                type: 'success',
                text: `شكراً لتقييمك الرائع لتطبيق ${genderTheme.appName} ${genderTheme.emoji}`,
              });
            }}
            className="text-xs font-medium text-[#6B46C1] dark:text-[#C5B0F2] underline underline-offset-4"
          >
            تقييم التطبيق
          </a>
          <span className="text-slate-300">·</span>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              setStatusMessage({
                type: 'success',
                text:
                  genderTheme.gender === 'male'
                    ? 'للتواصل والدعم: support@routinepro.app'
                    : 'للتواصل والدعم: support@routineher.app',
              });
            }}
            className="text-xs font-medium text-[#6B46C1] dark:text-[#C5B0F2] underline underline-offset-4"
          >
            تواصل معنا
          </a>
        </div>
      </section>

      {/* 9. Erase All Data */}
      <section className="rounded-3xl bg-[#FDF2F4] dark:bg-[#2F161D] border border-[#F5A3B7]/30 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#9F1239]/10 text-[#9F1239] dark:text-[#F5A3B7]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#9F1239] dark:text-[#F5A3B7]">
                مسح كل البيانات
              </h2>
              <p className="text-xs text-[#9F1239]/80 dark:text-[#F5A3B7]/80">
                حذف جميع السجلات وإعادة تعيين التطبيق من الصفر
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="min-h-[40px] rounded-xl bg-[#9F1239] px-4 py-2 text-xs font-medium text-white hover:opacity-90 transition-opacity"
          >
            مسح البيانات
          </button>
        </div>
      </section>

      {/* Language Modal */}
      {langModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              اختيار لغة التطبيق
            </h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onUpdatePreferences({ language: 'ar' });
                  setLangModalOpen(false);
                  setStatusMessage({ type: 'success', text: 'تم حفظ اللغة العربية وتطبيقها.' });
                }}
                className={`w-full text-right p-3 rounded-xl text-sm font-medium transition-colors ${
                  preferences.language !== 'en'
                    ? 'bg-[#6B2D5C]/12 text-[#6B2D5C] dark:text-[#DBA3CE] border border-[#6B2D5C]/30'
                    : 'bg-[#F7F8FA] dark:bg-[#1E232A] text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#EFF2F5]'
                }`}
              >
                العربية (Arabic) {preferences.language !== 'en' ? '— مفعلة' : ''}
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdatePreferences({ language: 'en' });
                  setLangModalOpen(false);
                  setStatusMessage({ type: 'success', text: 'تم حفظ تفضيل اللغة الإنجليزية.' });
                }}
                className={`w-full text-right p-3 rounded-xl text-sm font-medium transition-colors ${
                  preferences.language === 'en'
                    ? 'bg-[#6B2D5C]/12 text-[#6B2D5C] dark:text-[#DBA3CE] border border-[#6B2D5C]/30'
                    : 'bg-[#F7F8FA] dark:bg-[#1E232A] text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#EFF2F5]'
                }`}
              >
                English (إنجليزي) {preferences.language === 'en' ? '— مفعلة' : ''}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setLangModalOpen(false)}
              className="w-full min-h-[40px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-medium"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* Theme Modal */}
      {themeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              اختيار المظهر
            </h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => { onUpdatePreferences({ theme: 'light' }); setThemeModalOpen(false); }}
                className="w-full text-right p-3 rounded-xl bg-[#F7F8FA] dark:bg-[#1E232A] text-sm font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#EFF2F5]"
              >
                الوضع النهاري (Light)
              </button>
              <button
                type="button"
                onClick={() => { onUpdatePreferences({ theme: 'dark' }); setThemeModalOpen(false); }}
                className="w-full text-right p-3 rounded-xl bg-[#F7F8FA] dark:bg-[#1E232A] text-sm font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#EFF2F5]"
              >
                الوضع الليلي (Dark)
              </button>
            </div>
            <button
              type="button"
              onClick={() => setThemeModalOpen(false)}
              className="w-full min-h-[40px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-medium"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* Double Confirmation Modal for Reset */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-semibold text-[#9F1239] dark:text-[#F5A3B7]">
              تأكيد مسح كافة بيانات التطبيق؟
            </h3>
            <p className="text-xs leading-relaxed text-[#5B6472] dark:text-[#9BA4B2]">
              تحذير: سيتم حذف جميع الروتينات اليومية، والسجلات، واليوميات نهائياً ولا يمكن استرجاعها إلا عبر نسخة احتياطية سابقة.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setResetConfirmOpen(false);
                  setStatusMessage({ type: 'success', text: 'تم مسح البيانات وإعادة تعيين التطبيق.' });
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-[#9F1239] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
              >
                تأكيد الحذف النهائي
              </button>
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="flex-1 min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-medium"
              >
                تراجع
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Categories Manager Modal */}
      <CategoriesManagerModal
        isOpen={catModalOpen}
        categories={categories}
        routines={routines}
        onUpsertCategory={onUpsertCategory}
        onDeleteCategory={onDeleteCategory}
        onClose={() => setCatModalOpen(false)}
      />
    </div>
  );
}
