import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CalendarCheck2,
  Compass,
  Droplets,
  Dumbbell,
  Flame,
  Globe,
  Headphones,
  Heart,
  KeyRound,
  Layers,
  Lock,
  Menu,
  Moon,
  Landmark,
  PersonStanding,
  Plus,
  Scroll,
  Settings,
  Share2,
  Sparkles,
  Star,
  Sun,
  Target,
  Timer,
  TrendingUp,
  UserCog,
  X,
} from 'lucide-react';
import { GenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';
import { AppTab, Gender } from '../types/routine';
import { SpiritualSectionType } from '../types/spiritual';
import { PWAInstallButton } from './PWAInstallButton';

interface NavigationDrawerProps {
  activeTab: AppTab;
  activeSpiritualSection?: 'hub' | SpiritualSectionType;
  onSelectTab: (tab: AppTab) => void;
  onSelectSpiritualSection?: (section: SpiritualSectionType) => void;
  canGoBack: boolean;
  onStepBack: () => void;
  onOpenNewRoutine: () => void;
  userName: string;
  streakDays: number;
  completedToday: number;
  totalToday: number;
  isDarkTheme: boolean;
  onThemeToggle: (dark: boolean) => void;
  genderTheme: GenderTheme;
  onSwitchGender: (gender: Gender) => void;
  onReopenSetup: () => void;
  onOpenContact?: () => void;
  onLockApp?: () => void;
  onReturnToRoutinePro?: () => void;
  hideGenderSwitch?: boolean;
}

export function NavigationDrawer({
  activeTab,
  activeSpiritualSection,
  onSelectTab,
  onSelectSpiritualSection,
  canGoBack,
  onStepBack,
  onOpenNewRoutine,
  userName,
  streakDays,
  completedToday,
  totalToday,
  isDarkTheme,
  onThemeToggle,
  genderTheme,
  onSwitchGender,
  onReopenSetup,
  onOpenContact,
  onLockApp,
  onReturnToRoutinePro,
  hideGenderSwitch = false,
}: NavigationDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [drawerNotice, setDrawerNotice] = useState<string | null>(null);
  const { isEn, setLang, t, tr } = useLanguage();

  const handleNav = (tab: AppTab) => {
    onSelectTab(tab);
    setIsOpen(false);
  };

  const handleSpiritualNav = (section: SpiritualSectionType) => {
    onSelectSpiritualSection?.(section);
    setIsOpen(false);
  };

  const showNotice = (msg: string) => {
    setDrawerNotice(msg);
    window.setTimeout(() => setDrawerNotice(null), 3000);
  };

  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;

  return (
    <>
      {/* Top Bar with Menu Trigger Button & Harmonized Controls */}
      <header className="sticky top-0 z-30 border-b border-[#E6E8EC] bg-[#F7F8FA]/95 backdrop-blur-md dark:border-[#242A33] dark:bg-[#0F1215]/95">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={onStepBack}
              disabled={!canGoBack}
              aria-label={t('nav_back')}
              title={t('nav_back')}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all ${
                canGoBack
                  ? 'bg-white dark:bg-[#1A1F26] border-[#DCE0E6] dark:border-[#2E3642] text-[#181D24] dark:text-[#F1F4F8] hover:border-[#D4AF37]/60 cursor-pointer'
                  : 'bg-transparent border-transparent text-[#9BA4B2] dark:text-[#4B5563] opacity-35 cursor-default'
              }`}
            >
              {isEn ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label={t('nav_open_menu')}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-[#1A1F26] border border-[#DCE0E6] dark:border-[#2E3642] text-[#181D24] dark:text-[#F1F4F8] hover:border-[#D4AF37]/60 transition-all cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleNav('today')}
              className="font-display text-base sm:text-lg font-bold tracking-tight text-[#181D24] dark:text-[#F1F4F8] whitespace-nowrap shrink-0 flex items-center gap-1.5 px-1 cursor-pointer"
            >
              <span>{genderTheme.appName}</span>
              <span>{genderTheme.emoji}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onReturnToRoutinePro && (
              <button
                type="button"
                onClick={onReturnToRoutinePro}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#D4AF37] px-3 text-xs font-extrabold text-[#0F0F10] hover:brightness-110 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{tr('Routine Pro ←', '→ Routine Pro')}</span>
              </button>
            )}

            <PWAInstallButton variant="header" accentColor={primary} />

            {/* Quick Gender Switch Pill */}
            {!hideGenderSwitch && (
              <button
                type="button"
                onClick={() =>
                  onSwitchGender(genderTheme.gender === 'female' ? 'male' : 'female')
                }
                title={tr('التبديل السريع بين Routine Her و Routine Pro', 'Switch between Routine Her & Routine Pro')}
                className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#DCE0E6] dark:border-[#2E3642] bg-white dark:bg-[#1A1F26] px-3 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:border-[#D4AF37]/60 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {genderTheme.gender === 'female'
                    ? tr('🌸 أنثى', '🌸 Female')
                    : tr('🌿 ذكر', '🌿 Male')}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenNewRoutine}
              aria-label={t('nav_new_routine')}
              title={t('nav_new_routine')}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white border border-white/25 transition-all duration-150 hover:opacity-95 active:scale-95 shrink-0 cursor-pointer"
              style={{
                background: `linear-gradient(145deg, ${primary}, ${secondary})`,
              }}
            >
              <Plus className="h-4 w-4 shrink-0" strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </header>

      {/* Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer Sidebar Content */}
      <aside
        aria-label={t('nav_open_menu')}
        className={`fixed top-0 bottom-0 z-50 w-80 max-w-[85vw] bg-white dark:bg-[#171B20] shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isEn
            ? `left-0 border-r border-[#E6E8EC] dark:border-[#262C34] ${isOpen ? 'translate-x-0' : '-translate-x-full'}`
            : `right-0 border-l border-[#E6E8EC] dark:border-[#262C34] ${isOpen ? 'translate-x-0' : 'translate-x-full'}`
        }`}
      >
        {/* Drawer Header with Dynamic Gender Gradient */}
        <div
          className="p-6 text-white relative"
          style={{
            background: `linear-gradient(155deg, ${primary}, ${secondary})`,
          }}
        >
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label={t('nav_close_menu')}
            className={`absolute top-4 ${isEn ? 'right-4' : 'left-4'} flex h-8 w-8 items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors`}
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/25 text-white shadow-inner">
              <PersonStanding className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold">{userName}</h2>
              <p className="text-xs text-white/85">{genderTheme.greetingText}</p>
            </div>
          </div>

          {/* Quick Stats Chip Bar */}
          <div className="mt-5 flex items-center justify-around rounded-xl bg-white/15 px-3 py-2.5 backdrop-blur-sm">
            <div className="flex items-center gap-1.5 text-center">
              <Flame className="h-4 w-4 text-[#FFD54F]" />
              <span className="font-mono text-sm font-bold tabular-nums">{streakDays}</span>
              <span className="text-[10px] text-white/85">{t('nav_streak_days')}</span>
            </div>
            <div className="h-6 w-[1px] bg-white/25" />
            <div className="flex items-center gap-1.5 text-center">
              <Award className="h-4 w-4 text-[#8CD2B3]" />
              <span className="font-mono text-sm font-bold tabular-nums">
                {completedToday}/{totalToday}
              </span>
              <span className="text-[10px] text-white/85">{t('nav_today_tasks')}</span>
            </div>
          </div>
        </div>

        {/* Inline Notice */}
        {drawerNotice && (
          <div className="mx-4 mt-3 rounded-xl bg-[#F3F5F8] dark:bg-[#232931] px-3 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8]">
            {drawerNotice}
          </div>
        )}

        {/* Drawer Navigation Links */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          {/* Main Sections */}
          <div className="space-y-1">
            <p className="px-3 pb-2 text-xs font-bold" style={{ color: primary }}>
              {t('nav_main_section')}
            </p>
            <DrawerNavItem
              label={t('nav_today')}
              icon={CalendarCheck2}
              active={activeTab === 'today'}
              accentColor={primary}
              onClick={() => handleNav('today')}
            />
            <DrawerNavItem
              label={t('nav_spiritual_full')}
              icon={Landmark}
              active={activeTab === 'spiritual' && activeSpiritualSection === 'hub'}
              accentColor={primary}
              onClick={() => handleNav('spiritual')}
            />
            <DrawerNavItem
              label={t('nav_quran')}
              icon={BookOpen}
              active={activeTab === 'quran'}
              accentColor={primary}
              onClick={() => handleNav('quran')}
            />
            <DrawerNavItem
              label={t('nav_calendar')}
              icon={Calendar}
              active={activeTab === 'spiritual' && activeSpiritualSection === 'calendar'}
              accentColor={primary}
              onClick={() => handleSpiritualNav('calendar')}
            />
            <DrawerNavItem
              label={t('nav_goals')}
              icon={Target}
              active={activeTab === 'spiritual' && activeSpiritualSection === 'goals'}
              accentColor={primary}
              onClick={() => handleSpiritualNav('goals')}
            />
            <DrawerNavItem
              label={t('nav_prayer')}
              icon={Sparkles}
              active={activeTab === 'prayer'}
              accentColor={primary}
              onClick={() => handleNav('prayer')}
            />
            <DrawerNavItem
              label={t('nav_water')}
              icon={Droplets}
              active={activeTab === 'water'}
              accentColor={primary}
              onClick={() => handleNav('water')}
            />
            <DrawerNavItem
              label={t('nav_adhkar')}
              icon={Scroll}
              active={activeTab === 'adhkar'}
              accentColor={primary}
              onClick={() => handleNav('adhkar')}
            />
            <DrawerNavItem
              label={t('nav_hisn')}
              icon={BookOpen}
              active={activeTab === 'spiritual' && activeSpiritualSection === 'hisn'}
              accentColor={primary}
              onClick={() => handleSpiritualNav('hisn')}
            />
          </div>

          <hr className="border-[#EEF0F3] dark:border-[#242A33]" />

          {/* Dynamic Gender-Aware Routines */}
          <div className="space-y-1">
            <p className="px-3 pb-2 text-xs font-bold" style={{ color: primary }}>
              {t('nav_tools_section')}
            </p>
            <DrawerNavItem
              label={genderTheme.fitnessTitle}
              icon={Dumbbell}
              active={activeTab === 'fitness'}
              accentColor={primary}
              onClick={() => handleNav('fitness')}
            />
            <DrawerNavItem
              label={genderTheme.selfCareTitle}
              icon={Heart}
              active={activeTab === 'selfcare'}
              accentColor={primary}
              onClick={() => handleNav('selfcare')}
            />
            {genderTheme.showCycleTracking && (
              <DrawerNavItem
                label={t('nav_rhythm')}
                icon={Moon}
                active={activeTab === 'rhythm'}
                accentColor={primary}
                onClick={() => handleNav('rhythm')}
              />
            )}
            <DrawerNavItem
              label={t('nav_routines_lib')}
              icon={Layers}
              active={activeTab === 'routines'}
              accentColor={primary}
              onClick={() => handleNav('routines')}
            />
            <DrawerNavItem
              label={t('nav_qibla')}
              icon={Compass}
              active={activeTab === 'qibla'}
              accentColor={primary}
              onClick={() => handleNav('qibla')}
            />
            <DrawerNavItem
              label={t('nav_stats')}
              icon={TrendingUp}
              active={activeTab === 'stats'}
              accentColor={primary}
              onClick={() => handleNav('stats')}
            />
            <DrawerNavItem
              label={t('nav_focus')}
              icon={Timer}
              active={activeTab === 'focus'}
              accentColor={primary}
              onClick={() => handleNav('focus')}
            />
            <DrawerNavItem
              label={t('nav_journal')}
              icon={BookOpen}
              active={activeTab === 'journal'}
              accentColor={primary}
              onClick={() => handleNav('journal')}
            />
          </div>

          <hr className="border-[#EEF0F3] dark:border-[#242A33]" />

          {/* Settings & App Info */}
          <div className="space-y-1">
            <p className="px-3 pb-2 text-xs font-bold" style={{ color: primary }}>
              {t('nav_system_section')}
            </p>

            {/* Quick Gender Switcher Row */}
            {!hideGenderSwitch && (
              <div className="rounded-xl bg-[#F7F8FA] dark:bg-[#12161A] p-2 grid grid-cols-2 gap-1.5 mb-2">
                <button
                  type="button"
                  onClick={() => onSwitchGender('female')}
                  className={`min-h-[38px] rounded-lg text-xs font-bold transition-all ${
                    genderTheme.gender === 'female'
                      ? 'bg-[#F06292] text-white shadow-xs'
                      : 'text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5'
                  }`}
                >
                  {tr('🌸 أنثى (Her)', '🌸 Female (Her)')}
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchGender('male')}
                  className={`min-h-[38px] rounded-lg text-xs font-bold transition-all ${
                    genderTheme.gender === 'male'
                      ? 'bg-[#42A5F5] text-white shadow-xs'
                      : 'text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5'
                  }`}
                >
                  {tr('🌿 ذكر (Pro)', '🌿 Male (Pro)')}
                </button>
              </div>
            )}

            <DrawerNavItem
              label={t('nav_settings')}
              icon={Settings}
              active={activeTab === 'settings'}
              accentColor={primary}
              onClick={() => handleNav('settings')}
            />

            {/* زر تبديل اللغة ضمن قسم الإعدادات في القائمة الجانبية */}
            <div className="flex items-center justify-between rounded-xl px-3 py-2.5 bg-[#F7F8FA] dark:bg-[#12161A] border border-[#EEF0F3] dark:border-[#242A33]">
              <div className="flex items-center gap-2.5">
                <Globe className="h-4 w-4 shrink-0" style={{ color: primary }} />
                <span className="text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                  {tr('لغة الواجهة', 'Language')}
                </span>
              </div>
              <div className="inline-flex rounded-lg bg-white dark:bg-[#171B20] p-0.5 border border-[#E6E8EC] dark:border-[#262C34]">
                <button
                  type="button"
                  onClick={() => setLang('ar')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    !isEn
                      ? 'text-white shadow-xs'
                      : 'text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24]'
                  }`}
                  style={!isEn ? { backgroundColor: primary } : undefined}
                >
                  العربية
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    isEn
                      ? 'text-white shadow-xs'
                      : 'text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24]'
                  }`}
                  style={isEn ? { backgroundColor: primary } : undefined}
                >
                  English
                </button>
              </div>
            </div>

            <DrawerNavItem
              label={t('nav_setup')}
              icon={UserCog}
              active={false}
              accentColor={primary}
              onClick={() => {
                setIsOpen(false);
                onReopenSetup();
              }}
            />

            {/* Dark Mode Switch Row */}
            <div className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-[#F2F4F7] dark:hover:bg-[#232931] transition-colors">
              <div className="flex items-center gap-3">
                {isDarkTheme ? (
                  <Moon className="h-5 w-5" style={{ color: primary }} />
                ) : (
                  <Sun className="h-5 w-5" style={{ color: primary }} />
                )}
                <span className="text-sm font-medium text-[#181D24] dark:text-[#F1F4F8]">
                  {t('nav_dark_mode')}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isDarkTheme}
                onClick={() => onThemeToggle(!isDarkTheme)}
                className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors"
                style={{ backgroundColor: isDarkTheme ? primary : '#CBD2DC' }}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    isEn
                      ? isDarkTheme
                        ? 'translate-x-6'
                        : 'translate-x-1'
                      : isDarkTheme
                        ? '-translate-x-1'
                        : '-translate-x-6'
                  }`}
                />
              </button>
            </div>

            <DrawerNavItem
              label={tr(
                genderTheme.gender === 'female' ? 'قيّمي التطبيق' : 'قيّم التطبيق',
                'Rate the App'
              )}
              icon={Star}
              active={false}
              accentColor={primary}
              onClick={() =>
                showNotice(
                  tr(
                    `شكرًا لتقييمك الرائع لتطبيق ${genderTheme.appName} ${genderTheme.emoji}`,
                    `Thank you for rating ${genderTheme.appName} ${genderTheme.emoji}!`
                  )
                )
              }
            />
            <DrawerNavItem
              label={tr(
                genderTheme.gender === 'female' ? 'شاركي التطبيق' : 'شارك التطبيق',
                'Share App'
              )}
              icon={Share2}
              active={false}
              accentColor={primary}
              onClick={() => {
                if (navigator.share) {
                  navigator
                    .share({
                      title: genderTheme.appName,
                      text: `${genderTheme.appName} — ${genderTheme.tagline} ${genderTheme.emoji}`,
                    })
                    .catch(() => {});
                } else {
                  showNotice(
                    tr(
                      `تم نسخ رابط ${genderTheme.appName} للمشاركة.`,
                      `${genderTheme.appName} share link copied.`
                    )
                  );
                }
              }}
            />
            <DrawerNavItem
              label={t('nav_privacy')}
              icon={Lock}
              active={false}
              accentColor={primary}
              onClick={() =>
                showNotice(
                  tr(
                    'كافة بياناتك تُحفظ بأمان على جهازك وبحسابك السحابي لضمان السرية التامة.',
                    'All your data stays private on your device and cloud account.'
                  )
                )
              }
            />
            <PWAInstallButton variant="drawer" accentColor={primary} />
            {onOpenContact && (
              <DrawerNavItem
                label={t('nav_contact')}
                icon={Headphones}
                active={false}
                accentColor="#f59e0b"
                onClick={() => {
                  setIsOpen(false);
                  onOpenContact();
                }}
              />
            )}
            {onLockApp && (
              <DrawerNavItem
                label={t('nav_lock_app')}
                icon={KeyRound}
                active={false}
                accentColor="#3b82f6"
                onClick={() => {
                  setIsOpen(false);
                  onLockApp();
                }}
              />
            )}
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-[#EEF0F3] dark:border-[#242A33] text-center bg-[#F7F8FA] dark:bg-[#111418]">
          <p className="font-display text-xs font-bold" style={{ color: primary }}>
            {genderTheme.emoji} {genderTheme.appName}
          </p>
          <p className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2] mt-0.5">
            {genderTheme.tagline} • {t('nav_version')}
          </p>
        </div>
      </aside>
    </>
  );
}

interface DrawerNavItemProps {
  label: string;
  icon: typeof CalendarCheck2;
  active: boolean;
  accentColor: string;
  onClick: () => void;
}

function DrawerNavItem({
  label,
  icon: Icon,
  active,
  accentColor,
  onClick,
}: DrawerNavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full min-h-[46px] items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
        active
          ? 'font-bold'
          : 'text-[#374151] hover:bg-[#F2F4F7] dark:text-[#CBD5E1] dark:hover:bg-[#232931]'
      }`}
      style={
        active
          ? {
              backgroundColor: `${accentColor}1F`,
              color: accentColor,
            }
          : undefined
      }
    >
      <Icon className="h-5 w-5 shrink-0" strokeWidth={active ? 2.2 : 1.75} />
      <span>{label}</span>
    </button>
  );
}
