import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CalendarCheck2,
  Compass,
  Droplets,
  Dumbbell,
  Flame,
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
  hideGenderSwitch = false,
}: NavigationDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [drawerNotice, setDrawerNotice] = useState<string | null>(null);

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
      {/* Top Bar with Menu Trigger Button */}
      <header className="sticky top-0 z-30 border-b border-[#E6E8EC] bg-[#F7F8FA]/90 backdrop-blur-md dark:border-[#242A33] dark:bg-[#0F1215]/90">
        <div className="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onStepBack}
              disabled={!canGoBack}
              aria-label="رجوع خطوة"
              title="رجوع خطوة"
              className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-2xl backdrop-blur-xl border transition-all ${
                canGoBack
                  ? 'bg-white/30 dark:bg-white/10 border-white/60 dark:border-white/20 text-[#181D24] dark:text-[#F1F4F8] shadow-[0_6px_14px_rgba(15,23,42,0.1),inset_0_1px_1px_rgba(255,255,255,0.85)] hover:bg-white/50 active:scale-95'
                  : 'bg-transparent border-transparent text-[#9BA4B2] dark:text-[#4B5563] opacity-35 cursor-default'
              }`}
            >
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="فتح القائمة الجانبية"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-2xl bg-white/25 dark:bg-white/10 backdrop-blur-xl border border-white/55 dark:border-white/20 text-[#181D24] dark:text-[#F1F4F8] shadow-[0_6px_14px_rgba(15,23,42,0.1),inset_0_1px_1px_rgba(255,255,255,0.85)] hover:bg-white/45 transition-all active:scale-95"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => handleNav('today')}
              className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <span>{genderTheme.appName}</span>
              <span>{genderTheme.emoji}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <PWAInstallButton variant="header" accentColor={primary} />

            {/* Quick Gender Switch Pill */}
            {!hideGenderSwitch && (
              <button
                type="button"
                onClick={() =>
                  onSwitchGender(genderTheme.gender === 'female' ? 'male' : 'female')
                }
                title="التبديل السريع بين Routine Her و Routine Pro"
                className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-white/55 dark:border-white/20 bg-white/25 dark:bg-white/10 backdrop-blur-xl px-3 py-1.5 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] shadow-[0_6px_14px_rgba(15,23,42,0.1),inset_0_1px_1px_rgba(255,255,255,0.8)] hover:bg-white/45 transition-all"
              >
                <span>{genderTheme.gender === 'female' ? '🌸 أنثى' : '🌿 ذكر'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenNewRoutine}
              aria-label="مهمة جديدة"
              title="مهمة جديدة"
              className="flex h-[40px] w-[40px] items-center justify-center rounded-2xl text-white backdrop-blur-xl border border-white/60 transition-all duration-150 hover:opacity-95 active:scale-95 shrink-0 shadow-[0_8px_18px_rgba(15,23,42,0.2),inset_0_1.5px_1px_rgba(255,255,255,0.75)]"
              style={{
                background: `linear-gradient(145deg, ${primary}D9, ${secondary}CC)`,
              }}
            >
              <Plus className="h-5 w-5 shrink-0" strokeWidth={2.4} />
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
        aria-label="القائمة الجانبية"
        className={`fixed top-0 bottom-0 right-0 z-50 w-80 max-w-[85vw] bg-white dark:bg-[#171B20] border-l border-[#E6E8EC] dark:border-[#262C34] shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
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
            aria-label="إغلاق القائمة"
            className="absolute top-4 left-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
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
              <span className="text-[10px] text-white/85">أيام متتالية</span>
            </div>
            <div className="h-6 w-[1px] bg-white/25" />
            <div className="flex items-center gap-1.5 text-center">
              <Award className="h-4 w-4 text-[#8CD2B3]" />
              <span className="font-mono text-sm font-bold tabular-nums">
                {completedToday}/{totalToday}
              </span>
              <span className="text-[10px] text-white/85">مهام اليوم</span>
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
              الرئيسية
            </p>
            <DrawerNavItem
              label="اليوم"
              icon={CalendarCheck2}
              active={activeTab === 'today'}
              accentColor={primary}
              onClick={() => handleNav('today')}
            />
            <DrawerNavItem
              label="الباب الإيماني 🕌"
              icon={Landmark}
              active={activeTab === 'spiritual' && activeSpiritualSection === 'hub'}
              accentColor={primary}
              onClick={() => handleNav('spiritual')}
            />
            <DrawerNavItem
              label="القرآن الكريم"
              icon={BookOpen}
              active={activeTab === 'quran'}
              accentColor={primary}
              onClick={() => handleNav('quran')}
            />
            <DrawerNavItem
              label="التقويم الهجري"
              icon={Calendar}
              active={activeTab === 'spiritual' && activeSpiritualSection === 'calendar'}
              accentColor={primary}
              onClick={() => handleSpiritualNav('calendar')}
            />
            <DrawerNavItem
              label="الأهداف الإيمانية"
              icon={Target}
              active={activeTab === 'spiritual' && activeSpiritualSection === 'goals'}
              accentColor={primary}
              onClick={() => handleSpiritualNav('goals')}
            />
            <DrawerNavItem
              label="الصلاة"
              icon={Sparkles}
              active={activeTab === 'prayer'}
              accentColor={primary}
              onClick={() => handleNav('prayer')}
            />
            <DrawerNavItem
              label="الماء"
              icon={Droplets}
              active={activeTab === 'water'}
              accentColor={primary}
              onClick={() => handleNav('water')}
            />
            <DrawerNavItem
              label="الأذكار"
              icon={Scroll}
              active={activeTab === 'adhkar'}
              accentColor={primary}
              onClick={() => handleNav('adhkar')}
            />
            <DrawerNavItem
              label="حصن المسلم"
              icon={BookOpen}
              active={activeTab === 'spiritual' && activeSpiritualSection === 'hisn'}
              accentColor={primary}
              onClick={() => handleSpiritualNav('hisn')}
            />
          </div>

          <hr className="border-[#EEF0F3] dark:border-[#242A33]" />

          {/* Dynamic Gender-Aware Routines (routinesFor(genderTheme)) */}
          <div className="space-y-1">
            <p className="px-3 pb-2 text-xs font-bold" style={{ color: primary }}>
              الروتينات والأدوات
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
                label="تتبع الدورة والإيقاع"
                icon={Moon}
                active={activeTab === 'rhythm'}
                accentColor={primary}
                onClick={() => handleNav('rhythm')}
              />
            )}
            <DrawerNavItem
              label="مكتبة الروتين"
              icon={Layers}
              active={activeTab === 'routines'}
              accentColor={primary}
              onClick={() => handleNav('routines')}
            />
            <DrawerNavItem
              label="بوصلة القبلة"
              icon={Compass}
              active={activeTab === 'qibla'}
              accentColor={primary}
              onClick={() => handleNav('qibla')}
            />
            <DrawerNavItem
              label="الإحصائيات والأوسمة"
              icon={TrendingUp}
              active={activeTab === 'stats'}
              accentColor={primary}
              onClick={() => handleNav('stats')}
            />
            <DrawerNavItem
              label="مؤقت التركيز (بومودورو)"
              icon={Timer}
              active={activeTab === 'focus'}
              accentColor={primary}
              onClick={() => handleNav('focus')}
            />
            <DrawerNavItem
              label="ملفي ويومياتي"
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
              النظام والتفضيلات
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
                  🌸 أنثى (Her)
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
                  🌿 ذكر (Pro)
                </button>
              </div>
            )}

            <DrawerNavItem
              label="الإعدادات"
              icon={Settings}
              active={activeTab === 'settings'}
              accentColor={primary}
              onClick={() => handleNav('settings')}
            />

            <DrawerNavItem
              label="شاشة إعداد الحساب"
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
                  الوضع الليلي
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
                    isDarkTheme ? '-translate-x-1' : '-translate-x-6'
                  }`}
                />
              </button>
            </div>

            <DrawerNavItem
              label={genderTheme.gender === 'female' ? 'قيّمي التطبيق' : 'قيّم التطبيق'}
              icon={Star}
              active={false}
              accentColor={primary}
              onClick={() =>
                showNotice(
                  `شكرًا لتقييمك الرائع لتطبيق ${genderTheme.appName} ${genderTheme.emoji}`
                )
              }
            />
            <DrawerNavItem
              label={genderTheme.gender === 'female' ? 'شاركي التطبيق' : 'شارك التطبيق'}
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
                  showNotice(`تم نسخ رابط ${genderTheme.appName} للمشاركة.`);
                }
              }}
            />
            <DrawerNavItem
              label="سياسة الخصوصية"
              icon={Lock}
              active={false}
              accentColor={primary}
              onClick={() =>
                showNotice('كافة بياناتك تُحفظ محليًا على جهازك لضمان السرية التامة.')
              }
            />
            <PWAInstallButton variant="drawer" accentColor={primary} />
            {onOpenContact && (
              <DrawerNavItem
                label="الدعم الفني | معلومات المطور"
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
                label="قفل التطبيق (شاشة الدخول)"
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
            {genderTheme.tagline} • الإصدار 1.0.0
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
