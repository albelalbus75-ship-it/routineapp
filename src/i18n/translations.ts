export type AppLanguage = 'ar' | 'en';

export const UI_LANGUAGE_STORAGE_KEY = 'routineapp_ui_lang';

export function getStoredLanguage(): AppLanguage {
  try {
    if (typeof window === 'undefined') return 'ar';
    return window.localStorage.getItem(UI_LANGUAGE_STORAGE_KEY) === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

export function applyDocumentLanguage(lang: AppLanguage) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(UI_LANGUAGE_STORAGE_KEY, lang);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    }
  } catch {
    // ignore storage / DOM errors
  }
}

export const TRANSLATIONS = {
  ar: {
    // Navigation & Shell
    nav_today: 'اليوم',
    nav_spiritual: 'الإيماني',
    nav_spiritual_full: 'الباب الإيماني 🕌',
    nav_quran: 'القرآن الكريم',
    nav_quran_short: 'القرآن',
    nav_calendar: 'التقويم الهجري',
    nav_calendar_short: 'التقويم',
    nav_goals: 'الأهداف الإيمانية',
    nav_goals_short: 'الأهداف',
    nav_wird: 'الورد',
    nav_prayer: 'الصلاة',
    nav_water: 'الماء',
    nav_adhkar: 'الأذكار',
    nav_hisn: 'حصن المسلم',
    nav_routines: 'الروتين',
    nav_routines_lib: 'مكتبة الروتين',
    nav_fitness: 'الرياضة',
    nav_rhythm: 'تتبع الدورة والإيقاع',
    nav_rhythm_short: 'الدورة',
    nav_qibla: 'بوصلة القبلة',
    nav_qibla_short: 'القبلة',
    nav_stats: 'الإحصائيات والأوسمة',
    nav_stats_short: 'إحصاءات',
    nav_focus: 'مؤقت التركيز (بومودورو)',
    nav_focus_short: 'التركيز',
    nav_journal: 'ملفي ويومياتي',
    nav_journal_short: 'اليوميات',
    nav_settings: 'الإعدادات',
    nav_setup: 'شاشة إعداد الحساب',
    nav_dark_mode: 'الوضع الليلي',
    nav_main_section: 'الرئيسية',
    nav_tools_section: 'الروتينات والأدوات',
    nav_system_section: 'النظام والتفضيلات',
    nav_back: 'رجوع خطوة',
    nav_open_menu: 'فتح القائمة الجانبية',
    nav_close_menu: 'إغلاق القائمة',
    nav_new_routine: 'مهمة جديدة',
    nav_streak_days: 'أيام متتالية',
    nav_today_tasks: 'مهام اليوم',
    nav_privacy: 'سياسة الخصوصية',
    nav_contact: 'الدعم الفني | معلومات المطور',
    nav_lock_app: 'قفل التطبيق (شاشة الدخول)',
    nav_version: 'الإصدار 1.0.0',

    // Common actions
    common_save: 'حفظ',
    common_cancel: 'إلغاء',
    common_close: 'إغلاق',
    common_delete: 'حذف',
    common_edit: 'تعديل',
    common_add: 'إضافة',
    common_test: 'تجربة',
    common_copy: 'نسخ',
    common_copied: 'تم النسخ',
    common_back: 'رجوع',
    common_search: 'بحث...',
    common_today: 'اليوم',
    common_default_user: 'المستخدم',
    common_loading: 'جاري التحميل...',
    common_active: 'مفعلة',
    common_minutes_short: 'د',
    common_hours_short: 'س',
    common_cups: 'أكواب',

    // Cloud & Sync
    cloud_banner_title: 'تنبيه المزامنة السحابية:',
    cloud_banner_desc:
      'اربط حسابك بـ Google لحفظ المهام والماء والتمارين في Firestore ومزامنتها تلقائياً.',
    cloud_signin_google: 'تسجيل الدخول بحساب Google',
    offline_banner: 'وضع عدم الاتصال — التعديلات محفوظة وستتزامن تلقائياً مع Firestore',
    syncing_banner: 'جاري مزامنة التعديلات المحفوظة مع Firestore...',

    // Reminder Banner
    reminder_add_water: '+1 كوب ماء الآن',
    reminder_view_tasks: 'عرض المهام',
    reminder_open_fitness: 'فتح التمارين',
    reminder_close: 'إغلاق التنبيه',

    // Time Blocks
    block_morning: 'الصباح',
    block_midday: 'منتصف اليوم',
    block_evening: 'المساء',
  },
  en: {
    // Navigation & Shell
    nav_today: 'Today',
    nav_spiritual: 'Spiritual',
    nav_spiritual_full: 'Spiritual Hub 🕌',
    nav_quran: 'Holy Quran',
    nav_quran_short: 'Quran',
    nav_calendar: 'Hijri Calendar',
    nav_calendar_short: 'Calendar',
    nav_goals: 'Spiritual Goals',
    nav_goals_short: 'Goals',
    nav_wird: 'Wird',
    nav_prayer: 'Prayer',
    nav_water: 'Water',
    nav_adhkar: 'Adhkar',
    nav_hisn: 'Hisn Al-Muslim',
    nav_routines: 'Routines',
    nav_routines_lib: 'Routine Library',
    nav_fitness: 'Fitness',
    nav_rhythm: 'Cycle & Rhythm',
    nav_rhythm_short: 'Cycle',
    nav_qibla: 'Qibla Compass',
    nav_qibla_short: 'Qibla',
    nav_stats: 'Stats & Badges',
    nav_stats_short: 'Stats',
    nav_focus: 'Focus Timer (Pomodoro)',
    nav_focus_short: 'Focus',
    nav_journal: 'Profile & Journal',
    nav_journal_short: 'Journal',
    nav_settings: 'Settings',
    nav_setup: 'Account Setup Screen',
    nav_dark_mode: 'Dark Mode',
    nav_main_section: 'Main',
    nav_tools_section: 'Routines & Tools',
    nav_system_section: 'System & Preferences',
    nav_back: 'Go back',
    nav_open_menu: 'Open menu',
    nav_close_menu: 'Close menu',
    nav_new_routine: 'New Routine',
    nav_streak_days: 'Day Streak',
    nav_today_tasks: "Today's Tasks",
    nav_privacy: 'Privacy Policy',
    nav_contact: 'Support | Developer Info',
    nav_lock_app: 'Lock App (Login Screen)',
    nav_version: 'Version 1.0.0',

    // Common actions
    common_save: 'Save',
    common_cancel: 'Cancel',
    common_close: 'Close',
    common_delete: 'Delete',
    common_edit: 'Edit',
    common_add: 'Add',
    common_test: 'Test',
    common_copy: 'Copy',
    common_copied: 'Copied',
    common_back: 'Back',
    common_search: 'Search...',
    common_today: 'Today',
    common_default_user: 'User',
    common_loading: 'Loading...',
    common_active: 'Active',
    common_minutes_short: 'm',
    common_hours_short: 'h',
    common_cups: 'cups',

    // Cloud & Sync
    cloud_banner_title: 'Cloud Sync Notice:',
    cloud_banner_desc:
      'Connect your Google account to back up routines, water, and workouts to Firestore automatically.',
    cloud_signin_google: 'Sign in with Google',
    offline_banner: 'Offline mode — changes are saved locally and will sync with Firestore',
    syncing_banner: 'Syncing saved changes with Firestore...',

    // Reminder Banner
    reminder_add_water: '+1 Glass of Water',
    reminder_view_tasks: 'View Tasks',
    reminder_open_fitness: 'Open Workouts',
    reminder_close: 'Dismiss alert',

    // Time Blocks
    block_morning: 'Morning',
    block_midday: 'Midday',
    block_evening: 'Evening',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.ar;
