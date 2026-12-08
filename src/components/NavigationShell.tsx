import {
  BookOpen,
  CalendarCheck2,
  Compass,
  Droplets,
  Layers,
  Plus,
  Scroll,
  Settings,
  Sparkles,
  Timer,
  TrendingUp,
} from 'lucide-react';
import { GenderTheme, getGenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';
import { AppTab } from '../types/routine';

interface NavigationShellProps {
  activeTab: AppTab;
  genderTheme?: GenderTheme;
  onSelectTab: (tab: AppTab) => void;
  onOpenNewRoutine: () => void;
}

const NAV_ITEMS: { id: AppTab; labelAr: string; labelEn: string; icon: typeof CalendarCheck2 }[] = [
  { id: 'today', labelAr: 'يومي', labelEn: 'Today', icon: CalendarCheck2 },
  { id: 'prayer', labelAr: 'الصلاة', labelEn: 'Prayer', icon: Sparkles },
  { id: 'water', labelAr: 'الماء', labelEn: 'Water', icon: Droplets },
  { id: 'adhkar', labelAr: 'الأذكار', labelEn: 'Adhkar', icon: Scroll },
  { id: 'routines', labelAr: 'الروتين', labelEn: 'Routines', icon: Layers },
  { id: 'qibla', labelAr: 'القبلة', labelEn: 'Qibla', icon: Compass },
  { id: 'stats', labelAr: 'الإحصائيات', labelEn: 'Stats', icon: TrendingUp },
  { id: 'focus', labelAr: 'التركيز', labelEn: 'Focus', icon: Timer },
  { id: 'journal', labelAr: 'ملفي', labelEn: 'Profile', icon: BookOpen },
  { id: 'settings', labelAr: 'الإعدادات', labelEn: 'Settings', icon: Settings },
];

export function NavigationShell({
  activeTab,
  genderTheme,
  onSelectTab,
  onOpenNewRoutine,
}: NavigationShellProps) {
  const { lang, tr } = useLanguage();
  const localizedTheme = genderTheme ? getGenderTheme(genderTheme.gender, lang) : undefined;

  return (
    <>
      {/* Desktop & Mobile Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E6E8EC] bg-[#F7F8FA]/90 backdrop-blur-md dark:border-[#242A33] dark:bg-[#0F1215]/90">
        <div className="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onSelectTab('today')}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B46C1]"
          >
            {localizedTheme
              ? `${localizedTheme.appName} ${localizedTheme.emoji}`
              : tr('الروتين اليومي 🌿', 'Daily Routine 🌿')}
          </button>

          {/* Desktop Nav Items */}
          <nav
            aria-label={tr('التنقل الرئيسي', 'Main navigation')}
            className="hidden lg:flex items-center gap-4 overflow-x-auto no-scrollbar py-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 px-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#6B46C1] dark:text-[#C5B0F2]'
                      : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2] dark:hover:text-[#F1F4F8]'
                  }`}
                >
                  {tr(item.labelAr, item.labelEn)}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#6B46C1] dark:bg-[#C5B0F2]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenNewRoutine}
              className="inline-flex min-h-[40px] md:min-h-[42px] items-center gap-2 rounded-xl bg-[#6B46C1] px-4 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-[#55359E] active:scale-[0.98] whitespace-nowrap shrink-0 dark:bg-[#7E57C2] dark:hover:bg-[#6B46C1]"
            >
              <Plus className="h-4 w-4 shrink-0" strokeWidth={2.2} />
              <span>{tr('مهمة جديدة', 'New Task')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Primary 5 destinations) */}
      <nav
        aria-label={tr('التنقل السفلي', 'Bottom navigation')}
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E6E8EC] bg-white/95 backdrop-blur-md lg:hidden pb-safe dark:border-[#242A33] dark:bg-[#14181D]/95"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#6B46C1] dark:text-[#C5B0F2]'
                    : 'text-[#646E7D] dark:text-[#8E97A6]'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.2 : 1.75} />
                <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {tr(item.labelAr, item.labelEn)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
