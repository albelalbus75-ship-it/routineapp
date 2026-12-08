import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarCheck2,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Landmark,
  Layers,
} from 'lucide-react';
import { GenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';
import { AppTab } from '../types/routine';

interface FloatingBottomBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  genderTheme: GenderTheme;
}

export function FloatingBottomBar({
  activeTab,
  onSelectTab,
  genderTheme,
}: FloatingBottomBarProps) {
  const [isVisible, setIsVisible] = useState(true);
  const { t, tr } = useLanguage();

  const navItems: { tab: AppTab; label: string; icon: typeof CalendarCheck2 }[] = [
    { tab: 'today', label: t('nav_today'), icon: CalendarCheck2 },
    { tab: 'spiritual', label: t('nav_spiritual'), icon: Landmark },
    { tab: 'routines', label: t('nav_routines'), icon: Layers },
    { tab: 'fitness', label: t('nav_fitness'), icon: Dumbbell },
  ];

  return (
    <div className="fixed bottom-3 left-0 right-0 z-40 flex flex-col items-center px-3 pointer-events-none pb-safe">
      {/* Small 3D Glass Toggle Arrow */}
      <button
        type="button"
        onClick={() => setIsVisible((v) => !v)}
        aria-label={isVisible ? tr('إخفاء الأزرار', 'Hide navigation bar') : tr('إظهار الأزرار', 'Show navigation bar')}
        className="pointer-events-auto mb-1.5 flex h-6 w-10 items-center justify-center rounded-full bg-white/25 dark:bg-white/10 backdrop-blur-xl border border-white/55 dark:border-white/20 shadow-[0_4px_12px_rgba(15,23,42,0.14),inset_0_1px_1px_rgba(255,255,255,0.8)] text-[#2D3644] dark:text-white/90 hover:bg-white/40 transition-all active:scale-95"
      >
        {isVisible ? (
          <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.5} />
        ) : (
          <ChevronUp className="h-3.5 w-3.5" strokeWidth={2.5} />
        )}
      </button>

      {/* Borderless Transparent Container with 3D Glass Buttons */}
      <AnimatePresence>
        {isVisible && (
          <motion.nav
            aria-label={tr('التنقل الرئيسي السفلي', 'Bottom main navigation')}
            initial={{ y: 36, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 36, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="pointer-events-auto grid grid-cols-4 items-center gap-2 w-full max-w-md bg-transparent"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.tab;
              const Icon = item.icon;

              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onSelectTab(item.tab)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-2 py-2.5 rounded-2xl text-[11px] sm:text-xs font-bold backdrop-blur-xl border transition-all duration-200 active:translate-y-0.5 active:scale-95 ${
                    isActive
                      ? 'text-white border-white/65 shadow-[0_10px_24px_rgba(15,23,42,0.22),inset_0_1.5px_1px_rgba(255,255,255,0.75),inset_0_-3px_6px_rgba(0,0,0,0.2)]'
                      : 'bg-white/25 dark:bg-white/10 border-white/55 dark:border-white/20 text-[#1F2937] dark:text-white/90 shadow-[0_8px_18px_rgba(15,23,42,0.12),inset_0_1.5px_1px_rgba(255,255,255,0.85),inset_0_-2px_4px_rgba(0,0,0,0.08)] hover:bg-white/40 dark:hover:bg-white/20'
                  }`}
                  style={
                    isActive
                      ? {
                          background: `linear-gradient(145deg, ${genderTheme.primaryColor}D9, ${genderTheme.secondaryColor}CC)`,
                        }
                      : undefined
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={isActive ? 2.4 : 2} />
                  <span className="font-display tracking-tight whitespace-nowrap truncate max-w-full">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
