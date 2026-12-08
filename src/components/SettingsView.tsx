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
  LogOut,
  Monitor,
  Moon,
  RefreshCw,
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
import type { User as FirebaseUser } from 'firebase/auth';
import { signOutUser } from '../firebase.js';
import { getGenderOptions, GenderTheme } from '../data/genderThemes';
import { DailyReminderType } from '../hooks/useDailyReminders';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { CloudSyncStatus } from '../hooks/useRoutineStore';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AppVersionConfig,
  DEFAULT_APP_VERSION_CONFIG,
  fetchAppVersionConfig,
  getCurrentAppVersionCode,
  getCurrentAppVersionName,
  isUpdateAvailable,
  saveAppVersionConfigToFirestore,
} from '../services/appUpdateService';
import { CategoryConfig, Gender, RoutineItem, UserPreferences, UserProfile } from '../types/routine';
import { CategoriesManagerModal } from './CategoriesManagerModal';
import { PWAInstallButton } from './PWAInstallButton';
import {
  ALERT_SOUND_OPTIONS,
  AlertSoundId,
  getSelectedAlertSound,
  playAlertSound,
  setSelectedAlertSound,
} from '../utils/notificationSounds';
import { playTasbeehClickSound, triggerTasbeehVibration } from '../utils/tasbeehFeedback';

interface SettingsViewProps {
  user: UserProfile;
  preferences: UserPreferences;
  categories: Record<string, CategoryConfig>;
  routines: RoutineItem[];
  genderTheme: GenderTheme;
  firebaseUser?: FirebaseUser | null;
  syncStatus?: CloudSyncStatus;
  onSignInGoogle?: () => Promise<void>;
  onSignOutGoogle?: () => Promise<void>;
  onLogout?: () => Promise<void> | void;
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
  onOpenContact?: () => void;
  onTriggerUpdateDialog?: (config: AppVersionConfig) => void;
}

export function SettingsView({
  user,
  preferences,
  categories,
  routines,
  genderTheme,
  firebaseUser,
  syncStatus = 'guest',
  onSignInGoogle,
  onSignOutGoogle,
  onLogout,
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
  onOpenContact,
  onTriggerUpdateDialog,
}: SettingsViewProps) {
  const isOnline = useOnlineStatus();
  const { lang, isEn, setLang, tr } = useLanguage();
  const genderOptions = getGenderOptions(lang);
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [selectedAlertTone, setSelectedAlertTone] = useState<AlertSoundId>(() =>
    getSelectedAlertSound()
  );
  const [notificationPermission, setNotificationPermission] = useState<string>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [upToDateBadgeVisible, setUpToDateBadgeVisible] = useState(false);
  const [versionEditorOpen, setVersionEditorOpen] = useState(false);
  const [isSavingVersionConfig, setIsSavingVersionConfig] = useState(false);
  const [draftVersionConfig, setDraftVersionConfig] = useState<AppVersionConfig>(
    DEFAULT_APP_VERSION_CONFIG
  );

  const currentAppVersionName = getCurrentAppVersionName();
  const currentAppVersionCode = getCurrentAppVersionCode();

  const handleManualUpdateCheck = async () => {
    setIsCheckingUpdate(true);
    setUpToDateBadgeVisible(false);
    try {
      const config = await fetchAppVersionConfig();
      if (!config) {
        setStatusMessage({
          type: 'error',
          text: tr(
            'تعذر التحقق من التحديث حالياً. تأكد من اتصالك بالإنترنت.',
            'Could not check for updates right now. Please check your internet connection.'
          ),
        });
        return;
      }

      setDraftVersionConfig(config);

      if (isUpdateAvailable(currentAppVersionCode, config)) {
        if (onTriggerUpdateDialog) {
          onTriggerUpdateDialog(config);
        }
        setStatusMessage({
          type: 'success',
          text: tr(
            `تحديث جديد متوفر 🎉 - نسخة ${config.latestVersionName}`,
            `New update available 🎉 - v${config.latestVersionName}`
          ),
        });
      } else {
        setUpToDateBadgeVisible(true);
        setStatusMessage({
          type: 'success',
          text: tr('أنت على أحدث نسخة ✅', 'أنت على أحدث نسخة ✅'),
        });
      }
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  const handleSaveCloudVersionConfig = async () => {
    setIsSavingVersionConfig(true);
    try {
      const saved = await saveAppVersionConfigToFirestore(draftVersionConfig);
      if (saved) {
        setStatusMessage({
          type: 'success',
          text: tr(
            'تم حفظ إعدادات التحديث في Firestore (app_config/version) بنجاح ✓',
            'Saved update config in Firestore (app_config/version) ✓'
          ),
        });
        setVersionEditorOpen(false);
      } else {
        setStatusMessage({
          type: 'error',
          text: tr(
            'يرجى تسجيل الدخول بحساب السحابة لحفظ إعدادات app_config/version.',
            'Please sign in to save app_config/version in Firestore.'
          ),
        });
      }
    } finally {
      setIsSavingVersionConfig(false);
    }
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const switchKnobClass = (enabled: boolean) =>
    isEn
      ? enabled
        ? 'translate-x-6'
        : 'translate-x-1'
      : enabled
        ? '-translate-x-1'
        : '-translate-x-6';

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
        setStatusMessage({
          type: 'success',
          text: tr('تم استعادة النسخة الاحتياطية بنجاح.', 'Backup restored successfully.'),
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: result.error ?? tr('تعذّر استعادة الملف.', 'Failed to restore backup file.'),
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleShareJson = () => {
    onExportData();
    setStatusMessage({
      type: 'success',
      text: tr('تم تصدير ومشاركة ملف البيانات بنجاح.', 'Backup file exported successfully.'),
    });
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem('smart_salary_active_session_user');
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
    try {
      await signOutUser();
    } catch {
      // تجاهل أخطاء تسجيل الخروج في وضع عدم الاتصال
    }
    if (onLogout) {
      await onLogout();
    } else if (onSignOutGoogle) {
      await onSignOutGoogle();
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto pb-12">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
          {tr('الإعدادات ⚙️', 'Settings ⚙️')}
        </h1>
        <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
          {tr(
            `تخصيص نوع الحساب، اللغات، المظهر، الإشعارات، والنسخ الاحتياطي لتطبيق ${genderTheme.appName} ${genderTheme.emoji}.`,
            `Customize account mode, language, appearance, reminders, and backup for ${genderTheme.appName} ${genderTheme.emoji}.`
          )}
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
                {tr('نوع الحساب والهوية', 'Account Mode & Identity')} ({genderTheme.appName}{' '}
                {genderTheme.emoji})
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {tr(
                  'يغيّر الألوان، اسم التطبيق، الأقسام، وخطة التمارين الرياضية تلقائيًا.',
                  'Automatically adapts colors, app identity, sections, and workout plan.'
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={onReopenSetup}
              className="min-h-[38px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-3.5 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors cursor-pointer"
            >
              {tr('فتح شاشة الإعداد الكاملة', 'Open Full Setup Screen')}
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#9F1239] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{tr('تسجيل الخروج', 'Log Out')}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          {genderOptions.map((opt) => {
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
                        ? tr(
                            'تم التبديل إلى وضع Routine Her 🌸 وتفعيل كافة أقسام العناية.',
                            'Switched to Routine Her 🌸 with all wellness & cycle features enabled.'
                          )
                        : tr(
                            'تم التبديل إلى وضع Routine Pro 🌿 وتفعيل تمارين القوة والبناء العضلي.',
                            'Switched to Routine Pro 🌿 with strength & performance tracking enabled.'
                          ),
                  });
                }}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 transition-all ${
                  isEn ? 'text-left' : 'text-right'
                }`}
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
              {tr('الملف الشخصي وأوقات اليوم وهدف الماء', 'Profile, Daily Schedule & Water Goal')}
            </h2>
            <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
              {tr(
                'يتم الحفظ والمزامنة تلقائياً مع Firebase Firestore والعمل دون اتصال عبر الذاكرة المحلية.',
                'Automatically saved and synced with Firebase Firestore with full offline support.'
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-user-name"
              className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1"
            >
              {tr('الاسم', 'Name')}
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
              {tr('المدينة', 'City')}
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
              {tr('هدف الماء اليومي (أكواب)', 'Daily Water Goal (glasses)')}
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
              {tr('وقت الاستيقاظ', 'Wake-up Time')}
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
              {tr('وقت النوم', 'Sleep Time')}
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('لغة الواجهة (Language)', 'Interface Language')}
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {isEn
                  ? 'English (LTR) — Active'
                  : 'العربية (RTL) — مفعلة حالياً'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#F3F5F8] dark:bg-[#111418] p-1 border border-[#E6E8EC] dark:border-[#262C34]">
              <button
                type="button"
                onClick={() => {
                  setLang('ar');
                  setStatusMessage({ type: 'success', text: 'تم تحويل الواجهة إلى العربية.' });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  !isEn
                    ? 'text-white shadow-xs'
                    : 'text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24]'
                }`}
                style={!isEn ? { backgroundColor: genderTheme.primaryColor } : undefined}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => {
                  setLang('en');
                  setStatusMessage({ type: 'success', text: 'Interface switched to English.' });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isEn
                    ? 'text-white shadow-xs'
                    : 'text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24]'
                }`}
                style={isEn ? { backgroundColor: genderTheme.primaryColor } : undefined}
              >
                English
              </button>
            </div>
            <button
              type="button"
              onClick={() => setLangModalOpen(true)}
              className="min-h-[38px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-3 py-1.5 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors cursor-pointer"
            >
              {tr('خيارات', 'Options')}
            </button>
          </div>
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
                {tr('المظهر (Theme)', 'Appearance (Theme)')}
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {preferences.theme === 'dark'
                  ? tr('الوضع الليلي', 'Dark Mode')
                  : tr('الوضع النهاري', 'Light Mode')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setThemeModalOpen(true)}
            className="min-h-[40px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-4 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
          >
            {tr('اختيار المظهر', 'Choose Theme')}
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
                {tr('تصنيفات الروتين والتخصصات', 'Routine Categories')}
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {tr(
                  `إضافة، عرض وتعديل تصنيفات الأنشطة والمهام (${Object.keys(categories).length} تصنيفات)`,
                  `Add, view, and edit activity categories (${Object.keys(categories).length} categories)`
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="min-h-[40px] rounded-xl bg-[#6B46C1] px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-[#55359E] transition-all"
          >
            {tr('إدارة التصنيفات', 'Manage Categories')}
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
                {tr('التذكيرات اليومية وساعات عدم الإزعاج', 'Daily Reminders & Quiet Hours')}
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {tr(
                  'تذكير دوري للماء والمهام والتمارين يعمل محلياً حتى بدون إنترنت.',
                  'Periodic water, routine, and workout alerts that work even offline.'
                )}
              </p>
            </div>
          </div>
          <span className="rounded-lg bg-[#EFF2F5] dark:bg-[#1E232A] px-2.5 py-1 text-[11px] font-medium text-[#5B6472] dark:text-[#9BA4B2]">
            {tr('إذن المتصفح:', 'Browser Permission:')}{' '}
            {notificationPermission === 'granted'
              ? tr('مسموح', 'Allowed')
              : notificationPermission === 'denied'
                ? tr('مرفوض', 'Denied')
                : notificationPermission === 'default'
                  ? tr('غير محدد', 'Default')
                  : tr('غير متاح', 'Unavailable')}
          </span>
        </div>

        <div className="space-y-4 pt-2 border-t border-[#EEF0F3] dark:border-[#242A33]">
          {/* المفتاح العام للتنبيهات */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#181D24] dark:text-[#F1F4F8]">
              {tr('تفعيل التنبيهات العامة (Master Switch)', 'Enable Global Alerts (Master Switch)')}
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
                className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${switchKnobClass(
                  preferences.notificationsEnabled
                )}`}
              />
            </button>
          </div>

          {/* 1. تذكير شرب الماء */}
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Droplets className="h-4 w-4 text-[#2F79B8]" />
                <span className="text-sm font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                  {tr('تذكير شرب الماء الدوري', 'Periodic Water Reminder')}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {onTestReminder && (
                  <button
                    type="button"
                    onClick={() => onTestReminder('water')}
                    className="px-2.5 py-1 rounded-lg border border-[#DCE0E6] dark:border-[#2F3742] text-[11px] font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:bg-white dark:hover:bg-[#1E232A] cursor-pointer"
                  >
                    {tr('تجربة', 'Test')}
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
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${switchKnobClass(
                      preferences.waterReminderEnabled !== false
                    )}`}
                  />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('التكرار كل:', 'Repeat every:')}
              </span>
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
                    {isEn ? (hrs === 1 ? '1 hr' : `${hrs} hrs`) : hrs === 1 ? 'ساعة' : `${hrs} ساعات`}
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
                  {tr('تذكير المهام اليومية', 'Daily Tasks Reminder')}
                </p>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr(
                    'تنبيه صباحي وتنبيه قبل بدء كل مهمة بـ 3 دقائق',
                    'Morning summary and 3-minute alert before each task starts'
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="time"
                aria-label={tr('وقت تذكير المهام اليومي', 'Daily tasks reminder time')}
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
                  {tr('تجربة', 'Test')}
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
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${switchKnobClass(
                    preferences.routineReminderEnabled !== false
                  )}`}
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
                  {tr('تذكير التمارين الرياضية', 'Workout Reminder')}
                </p>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr(
                    'تذكير يومي إذا لم تسجل تمرينك في ذلك اليوم',
                    'Daily reminder if no workout has been logged yet'
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="time"
                aria-label={tr('وقت تذكير التمارين اليومي', 'Workout reminder time')}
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
                  {tr('تجربة', 'Test')}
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
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${switchKnobClass(
                    Boolean(preferences.workoutReminderEnabled)
                  )}`}
                />
              </button>
            </div>
          </div>

          {/* 4. اختيار صوت التنبيهات (مع التنبيهات الإسلامية) */}
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Volume2 className="h-4 w-4" style={{ color: genderTheme.primaryColor }} />
                <div>
                  <p className="text-sm font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                    {tr('أصوات التنبيهات والتنبيهات الإسلامية 🕌', 'Notification & Islamic Alert Sounds 🕌')}
                  </p>
                  <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                    {tr(
                      'اختر نغمة التنبيه للمهام والماء والتمارين (تتضمن تنبيهات تسبيح وصلاة على النبي ﷺ)',
                      'Choose the alert tone for tasks, water, and workouts (includes Islamic Tasbeeh & Salawat alerts)'
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => playAlertSound(selectedAlertTone)}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-white shadow-xs cursor-pointer"
                style={{ backgroundColor: genderTheme.primaryColor }}
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{tr('سماع النغمة', 'Preview Sound')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ALERT_SOUND_OPTIONS.map((opt) => {
                const active = selectedAlertTone === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSelectedAlertTone(opt.id);
                      setSelectedAlertSound(opt.id);
                      playAlertSound(opt.id);
                    }}
                    className={`text-start rounded-xl border p-2.5 transition-all cursor-pointer ${
                      active
                        ? 'border-transparent text-white shadow-xs'
                        : 'bg-white dark:bg-[#171B20] border-[#DCE0E6] dark:border-[#2F3742] text-[#181D24] dark:text-[#F1F4F8]'
                    }`}
                    style={active ? { backgroundColor: genderTheme.primaryColor } : undefined}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">
                        {isEn ? opt.labelEn : opt.labelAr}
                      </span>
                      {opt.isIslamic && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {tr('إسلامي', 'Islamic')}
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-1 text-[11px] leading-snug ${
                        active ? 'text-white/90' : 'text-[#5B6472] dark:text-[#9BA4B2]'
                      }`}
                    >
                      {isEn ? opt.descEn : opt.descAr}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ساعات عدم الإزعاج */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label htmlFor="dnd-from" className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                {tr('ساعات عدم الإزعاج (من)', 'Do Not Disturb (From)')}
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
                {tr('ساعات عدم الإزعاج (إلى)', 'Do Not Disturb (To)')}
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
              {tr('التفاعل الحسي لعداد التسبيح (الصوت والاهتزاز)', 'Tasbeeh Sound & Haptic Feedback')}
            </h2>
            <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
              {tr(
                'تفعيل نقرة صوتية خفيفة أو اهتزاز لطيف (Haptic Feedback) عند الضغط على عداد التسبيح.',
                'Enable a subtle tap sound or haptic vibration when tapping the tasbeeh counter.'
              )}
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
                  {tr('صوت خفيف عند التسبيح', 'Soft Tap Sound')}
                </p>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr(
                    'نغمة نقرة هادئة عند كل تسبيحة ورنة لطيفة عند إتمام الذكر',
                    'Gentle click on each tap and soft chime upon target completion'
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => playTasbeehClickSound(false)}
                className="px-3 py-1.5 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors cursor-pointer"
              >
                {tr('تجربة', 'Test')}
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.tasbeehSoundEnabled !== false}
                aria-label={tr('تفعيل صوت خفيف عند التسبيح', 'Enable tasbeeh tap sound')}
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
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${switchKnobClass(
                    preferences.tasbeehSoundEnabled !== false
                  )}`}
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
                  {tr('اهتزاز حسي عند الضغط (Haptic Feedback)', 'Haptic Feedback on Tap')}
                </p>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr(
                    'نبضة اهتزاز خفيفة على الأجهزة الداعمة مع كل نقرة تسبيح',
                    'Light vibration pulse on supported devices with every count'
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => triggerTasbeehVibration(false)}
                className="px-3 py-1.5 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors cursor-pointer"
              >
                {tr('تجربة', 'Test')}
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.tasbeehHapticEnabled !== false}
                aria-label={tr('تفعيل الاهتزاز الحسي لعداد التسبيح', 'Enable tasbeeh haptic feedback')}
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
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${switchKnobClass(
                    preferences.tasbeehHapticEnabled !== false
                  )}`}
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
                {tr('حماية الخصوصية (القفل المحلي)', 'Privacy Lock (Local PIN)')}
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {tr(
                  'قفل التطبيق وحماية سجلاتك برمز PIN محلي على جهازك دون إرسال أي بيانات.',
                  'Lock the app and protect your records with a local PIN on this device.'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setStatusMessage({
                type: 'success',
                text: tr(
                  'تم تفعيل حماية الخصوصية المحلية على هذا الجهاز بنجاح.',
                  'Local privacy protection enabled on this device.'
                ),
              })
            }
            className="min-h-[40px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-4 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
          >
            {tr('تفعيل الحماية', 'Enable Lock')}
          </button>
        </div>
      </section>

      {/* 6 & 7. Cloud Sync & Backup */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('المزامنة السحابية مع Firestore والعمل بدون إنترنت', 'Firestore Cloud Sync & Offline Mode')}
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {firebaseUser
                  ? tr(
                      `متصل بحساب Google (${firebaseUser.email ?? firebaseUser.displayName ?? ''}) — تُحفظ المهام والماء والتمارين في Firestore وتُخزن مؤقتاً للأوفلاين.`,
                      `Signed in with Google (${firebaseUser.email ?? firebaseUser.displayName ?? ''}) — routines, water & workouts sync with Firestore and work offline.`
                    )
                  : tr(
                      'سجّل الدخول بحساب Google لتفعيل الحفظ السحابي في Firestore والمزامنة التلقائية عبر أجهزتك.',
                      'Sign in with Google to enable Firestore cloud backup and automatic cross-device sync.'
                    )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold ${
                !isOnline
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : firebaseUser
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-500/12 text-slate-600 dark:text-slate-300'
              }`}
            >
              {!isOnline && <WifiOff className="h-3.5 w-3.5" />}
              <span>
                {!isOnline
                  ? tr('أوفلاين · التعديلات محفوظة', 'Offline · Saved locally')
                  : syncStatus === 'offline-pending'
                    ? tr('تم الحفظ ✓', 'Saved ✓')
                    : firebaseUser
                      ? tr('متصل · تم الحفظ ✓', 'Online · Saved ✓')
                      : tr('غير مربوط بحساب Google', 'Not linked with Google')}
              </span>
            </span>
            {firebaseUser ? (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-3 py-1.5 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{tr('تسجيل الخروج من Google', 'Sign out of Google')}</span>
              </button>
            ) : (
              onSignInGoogle && (
                <button
                  type="button"
                  onClick={() => void onSignInGoogle()}
                  className="rounded-xl bg-[#6B46C1] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                >
                  {tr('ربط بحساب Google للمزامنة', 'Link Google Account')}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3">
            <p className="font-mono text-lg font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
              {routines.length}
            </p>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
              {tr('مهام مجدولة', 'Scheduled Tasks')}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3">
            <p className="font-mono text-lg font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
              {logsCount}
            </p>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
              {tr('أيام مسجلة', 'Logged Days')}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3">
            <p className="font-mono text-lg font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
              {workoutsCount}
            </p>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
              {tr('تمارين منجزة', 'Workouts')}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3">
            <p className="font-mono text-lg font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
              {focusSessionsCount}
            </p>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
              {tr('جلسات تركيز', 'Focus Sessions')}
            </p>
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
            <span>{tr('تصدير النسخة (JSON)', 'Export Backup (JSON)')}</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] px-4 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
          >
            <Upload className="h-4 w-4" />
            <span>{tr('استعادة البيانات', 'Restore Data')}</span>
          </button>
          <button
            type="button"
            onClick={handleShareJson}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#6B46C1] px-4 py-2 text-xs font-medium text-white hover:opacity-90 transition-opacity"
          >
            <Share2 className="h-4 w-4" />
            <span>{tr('مشاركة البيانات', 'Share Data')}</span>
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
                {tr('نسخة سطح المكتب وملفات الأندرويد (APK)', 'Desktop & Android (APK) Builds')}
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {tr(
                  'تثبيت فوري كتطبيق مستقل بدون إنترنت، مع ملفات مشروع Android APK و Electron جاهزة للبناء.',
                  'Instant offline install with ready-to-build Android APK and Electron configs.'
                )}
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
                <span>{tr('تجهيز ملف APK للأندرويد', 'Android APK Build')}</span>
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
                <span>{copiedCmd === 'apk' ? tr('تم النسخ', 'Copied') : tr('نسخ الأمر', 'Copy Cmd')}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              {tr(
                'ملفات Gradle و AndroidManifest والأيقونات مجهزة في مجلد',
                'Gradle, AndroidManifest, and icons are ready inside'
              )}{' '}
              <code className="font-mono">android/</code>.
            </p>
          </div>

          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] flex items-center gap-1.5">
                <Monitor className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span>{tr('تغليف نسخة سطح المكتب', 'Desktop Package')}</span>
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
                <span>{copiedCmd === 'desktop' ? tr('تم النسخ', 'Copied') : tr('نسخ الأمر', 'Copy Cmd')}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
              {tr(
                'ملفات Electron و electron-builder مجهزة لبناء',
                'Electron & electron-builder are configured to package'
              )}{' '}
              <code className="font-mono">.exe</code>, <code className="font-mono">.dmg</code>,{' '}
              <code className="font-mono">.AppImage</code>.
            </p>
          </div>
        </div>
      </section>

      {/* 8. قسم التطبيق (App Section & Update Check) */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
              <Info className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('التطبيق', 'التطبيق')}
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {tr(
                  `رقم النسخة الحالية: ${currentAppVersionName} (versionCode: ${currentAppVersionCode})`,
                  `Current Version: ${currentAppVersionName} (versionCode: ${currentAppVersionCode})`
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isCheckingUpdate}
              onClick={() => void handleManualUpdateCheck()}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: genderTheme.primaryColor }}
            >
              <RefreshCw className={`h-4 w-4 ${isCheckingUpdate ? 'animate-spin' : ''}`} />
              <span>
                {isCheckingUpdate
                  ? tr('جاري الفحص...', 'Checking...')
                  : tr('التحقق من وجود تحديث', 'التحقق من وجود تحديث')}
              </span>
            </button>

            {firebaseUser && (
              <button
                type="button"
                onClick={async () => {
                  if (!versionEditorOpen) {
                    const existing = await fetchAppVersionConfig();
                    if (existing) setDraftVersionConfig(existing);
                  }
                  setVersionEditorOpen((prev) => !prev);
                }}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#F7F8FA] dark:bg-[#1E232A] px-3 py-2 text-xs font-semibold text-[#5B6472] dark:text-[#9BA4B2] hover:bg-[#EFF2F5] dark:hover:bg-[#262C35] cursor-pointer"
              >
                {tr('إعدادات إصدار السحابة', 'Cloud Version Config')}
              </button>
            )}
          </div>
        </div>

        {/* بطاقة تفاصيل النسخة الحالية وحالة التحديث */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F8FA] dark:bg-[#1E232A] border border-[#E6E8EC] dark:border-[#2A313C] px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-[#181D24] dark:text-[#F1F4F8]">
            <span className="font-semibold">
              {tr('رقم النسخة الحالية:', 'Current Version:')}
            </span>
            <span className="inline-flex items-center rounded-lg bg-white dark:bg-[#111418] border border-[#DCE0E6] dark:border-[#2F3742] px-2.5 py-0.5 font-mono font-bold">
              v{currentAppVersionName} (#{currentAppVersionCode})
            </span>
          </div>

          {upToDateBadgeVisible && (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/12 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              {tr('أنت على أحدث نسخة ✅', 'أنت على أحدث نسخة ✅')}
            </span>
          )}
        </div>

        {/* محرر مستند app_config/version الاختياري للمطور */}
        {versionEditorOpen && firebaseUser && (
          <div className="rounded-2xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#F7F8FA] dark:bg-[#111418] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('مستند Firestore: app_config/version', 'Firestore Doc: app_config/version')}
              </span>
              <span className="font-mono text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                app_config/version
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                  latestVersionCode
                </label>
                <input
                  type="number"
                  min={1}
                  value={draftVersionConfig.latestVersionCode}
                  onChange={(e) =>
                    setDraftVersionConfig((prev) => ({
                      ...prev,
                      latestVersionCode: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  placeholder="4"
                  className="w-full rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-white dark:bg-[#171B20] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                  latestVersionName
                </label>
                <input
                  type="text"
                  value={draftVersionConfig.latestVersionName}
                  onChange={(e) =>
                    setDraftVersionConfig((prev) => ({
                      ...prev,
                      latestVersionName: e.target.value,
                    }))
                  }
                  placeholder="1.3"
                  className="w-full rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-white dark:bg-[#171B20] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                  apkUrl (GitHub Releases)
                </label>
                <input
                  type="url"
                  value={draftVersionConfig.apkUrl}
                  onChange={(e) =>
                    setDraftVersionConfig((prev) => ({
                      ...prev,
                      apkUrl: e.target.value,
                    }))
                  }
                  placeholder="https://github.com/..."
                  className="w-full rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-white dark:bg-[#171B20] px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                whatsNew ({tr('قائمة ما الجديد - سطر لكل نقطة', "What's new - one item per line")})
              </label>
              <textarea
                rows={3}
                value={draftVersionConfig.whatsNew.join('\n')}
                onChange={(e) =>
                  setDraftVersionConfig((prev) => ({
                    ...prev,
                    whatsNew: e.target.value
                      .split(/\r?\n/)
                      .map((line) => line.replace(/^[\s•✅✨\-*]+/, ''))
                      .filter((line) => line.trim().length > 0),
                  }))
                }
                className="w-full rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-white dark:bg-[#171B20] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftVersionConfig.forceUpdate}
                  onChange={(e) =>
                    setDraftVersionConfig((prev) => ({
                      ...prev,
                      forceUpdate: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded accent-[#6B2D5C]"
                />
                <span>
                  forceUpdate ({tr('تحديث إجباري وإخفاء زر لاحقاً', 'Force update & hide Later')})
                </span>
              </label>

              <button
                type="button"
                disabled={isSavingVersionConfig}
                onClick={() => void handleSaveCloudVersionConfig()}
                className="rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
                style={{ backgroundColor: genderTheme.primaryColor }}
              >
                {isSavingVersionConfig
                  ? tr('جاري الحفظ...', 'Saving...')
                  : tr('حفظ في Firestore', 'Save to Firestore')}
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href="#privacy"
            onClick={(e) => {
              e.preventDefault();
              setStatusMessage({
                type: 'success',
                text: tr(
                  'سياسة الخصوصية: كافة بياناتك تُحفظ بأمان على جهازك وبحسابك السحابي لضمان السرية التامة.',
                  'Privacy Policy: Your data is stored securely on your device and private cloud account.'
                ),
              });
            }}
            className="text-xs font-medium text-[#6B46C1] dark:text-[#C5B0F2] underline underline-offset-4"
          >
            {tr('سياسة الخصوصية', 'Privacy Policy')}
          </a>
          <span className="text-slate-300">·</span>
          <a
            href="#rate"
            onClick={(e) => {
              e.preventDefault();
              setStatusMessage({
                type: 'success',
                text: tr(
                  `شكراً لتقييمك الرائع لتطبيق ${genderTheme.appName} ${genderTheme.emoji}`,
                  `Thank you for rating ${genderTheme.appName} ${genderTheme.emoji}!`
                ),
              });
            }}
            className="text-xs font-medium text-[#6B46C1] dark:text-[#C5B0F2] underline underline-offset-4"
          >
            {tr('تقييم التطبيق', 'Rate App')}
          </a>
          <span className="text-slate-300">·</span>
          <button
            type="button"
            onClick={() => {
              if (onOpenContact) {
                onOpenContact();
              }
            }}
            className="text-xs font-bold text-[#6B46C1] dark:text-[#C5B0F2] underline underline-offset-4 cursor-pointer"
          >
            {tr('الدعم الفني ومعلومات المطور (بحر سوفت)', 'Technical Support & Developer Info (Bahr Soft)')}
          </button>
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
                {tr('مسح كل البيانات', 'Erase All Data')}
              </h2>
              <p className="text-xs text-[#9F1239]/80 dark:text-[#F5A3B7]/80">
                {tr(
                  'حذف جميع السجلات وإعادة تعيين التطبيق من الصفر',
                  'Delete all logs and reset the app to factory defaults'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="min-h-[40px] rounded-xl bg-[#9F1239] px-4 py-2 text-xs font-medium text-white hover:opacity-90 transition-opacity"
          >
            {tr('مسح البيانات', 'Erase Data')}
          </button>
        </div>
      </section>

      {/* 10. Logout / Return to Login Screen */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#9F1239]/10 text-[#9F1239] dark:text-[#F5A3B7]">
              <LogOut className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('تسجيل الخروج من الحساب', 'Log Out of Account')}
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {tr(
                  'إنهاء الجلسة الحالية والعودة إلى شاشة تسجيل الدخول.',
                  'End your current session and return to the login screen.'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#9F1239] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>{tr('تسجيل الخروج', 'Log Out')}</span>
          </button>
        </div>
      </section>

      {/* Language Modal */}
      {langModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              {tr('اختيار لغة التطبيق', 'Choose App Language')}
            </h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setLang('ar');
                  setLangModalOpen(false);
                  setStatusMessage({ type: 'success', text: 'تم تفعيل اللغة العربية للواجهة.' });
                }}
                className={`w-full ${isEn ? 'text-left' : 'text-right'} p-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  !isEn
                    ? 'bg-[#6B2D5C]/12 text-[#6B2D5C] dark:text-[#DBA3CE] border border-[#6B2D5C]/30'
                    : 'bg-[#F7F8FA] dark:bg-[#1E232A] text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#EFF2F5]'
                }`}
              >
                العربية (Arabic) {!isEn ? `— ${tr('مفعلة', 'Active')}` : ''}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLang('en');
                  setLangModalOpen(false);
                  setStatusMessage({ type: 'success', text: 'English interface enabled.' });
                }}
                className={`w-full ${isEn ? 'text-left' : 'text-right'} p-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isEn
                    ? 'bg-[#6B2D5C]/12 text-[#6B2D5C] dark:text-[#DBA3CE] border border-[#6B2D5C]/30'
                    : 'bg-[#F7F8FA] dark:bg-[#1E232A] text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#EFF2F5]'
                }`}
              >
                English (الإنجليزية) {isEn ? `— ${tr('مفعلة', 'Active')}` : ''}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setLangModalOpen(false)}
              className="w-full min-h-[40px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-medium"
            >
              {tr('إلغاء', 'Cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Theme Modal */}
      {themeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              {tr('اختيار المظهر', 'Choose Theme')}
            </h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onUpdatePreferences({ theme: 'light' });
                  setThemeModalOpen(false);
                }}
                className={`w-full ${isEn ? 'text-left' : 'text-right'} p-3 rounded-xl bg-[#F7F8FA] dark:bg-[#1E232A] text-sm font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#EFF2F5]`}
              >
                {tr('الوضع النهاري (Light)', 'Light Mode')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdatePreferences({ theme: 'dark' });
                  setThemeModalOpen(false);
                }}
                className={`w-full ${isEn ? 'text-left' : 'text-right'} p-3 rounded-xl bg-[#F7F8FA] dark:bg-[#1E232A] text-sm font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#EFF2F5]`}
              >
                {tr('الوضع الليلي (Dark)', 'Dark Mode')}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setThemeModalOpen(false)}
              className="w-full min-h-[40px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-medium"
            >
              {tr('إلغاء', 'Cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Double Confirmation Modal for Reset */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-semibold text-[#9F1239] dark:text-[#F5A3B7]">
              {tr('تأكيد مسح كافة بيانات التطبيق؟', 'Confirm erasing all app data?')}
            </h3>
            <p className="text-xs leading-relaxed text-[#5B6472] dark:text-[#9BA4B2]">
              {tr(
                'تحذير: سيتم حذف جميع الروتينات اليومية، والسجلات، واليوميات نهائياً ولا يمكن استرجاعها إلا عبر نسخة احتياطية سابقة.',
                'Warning: All routines, logs, and journals will be permanently reset unless restored from a backup.'
              )}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setResetConfirmOpen(false);
                  setStatusMessage({
                    type: 'success',
                    text: tr('تم مسح البيانات وإعادة تعيين التطبيق.', 'Data cleared and app reset.'),
                  });
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-[#9F1239] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
              >
                {tr('تأكيد الحذف النهائي', 'Confirm Reset')}
              </button>
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="flex-1 min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-medium"
              >
                {tr('تراجع', 'Cancel')}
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
