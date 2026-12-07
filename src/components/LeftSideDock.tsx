import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  Droplets,
  Heart,
  Moon,
  NotebookPen,
  Scroll,
  Settings,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
} from 'lucide-react';
import { GenderTheme } from '../data/genderThemes';
import { AppTab } from '../types/routine';
import { SpiritualSectionType } from '../types/spiritual';

interface LeftSideDockProps {
  activeTab: AppTab;
  activeSpiritualSection: 'hub' | SpiritualSectionType;
  onSelectTab: (tab: AppTab) => void;
  onSelectSpiritualSection: (section: SpiritualSectionType) => void;
  genderTheme: GenderTheme;
}

interface SideNavItem {
  id: string;
  label: string;
  icon: typeof BookOpen;
  isActive: boolean;
  onClick: () => void;
}

export function LeftSideDock({
  activeTab,
  activeSpiritualSection,
  onSelectTab,
  onSelectSpiritualSection,
  genderTheme,
}: LeftSideDockProps) {
  const [isOpen, setIsOpen] = useState(false);

  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;

  const items: SideNavItem[] = [
    {
      id: 'adhkar',
      label: 'الأذكار',
      icon: Scroll,
      isActive: activeTab === 'adhkar',
      onClick: () => onSelectTab('adhkar'),
    },
    {
      id: 'quran',
      label: 'القرآن',
      icon: BookOpen,
      isActive: activeTab === 'quran',
      onClick: () => onSelectTab('quran'),
    },
    {
      id: 'prayer',
      label: 'الصلاة',
      icon: Sparkles,
      isActive: activeTab === 'prayer',
      onClick: () => onSelectTab('prayer'),
    },
    {
      id: 'water',
      label: 'الماء',
      icon: Droplets,
      isActive: activeTab === 'water',
      onClick: () => onSelectTab('water'),
    },
    {
      id: 'calendar',
      label: 'التقويم',
      icon: Calendar,
      isActive: activeTab === 'spiritual' && activeSpiritualSection === 'calendar',
      onClick: () => onSelectSpiritualSection('calendar'),
    },
    {
      id: 'wird',
      label: 'الورد',
      icon: Target,
      isActive: activeTab === 'spiritual' && activeSpiritualSection === 'goals',
      onClick: () => onSelectSpiritualSection('goals'),
    },
    {
      id: 'goals',
      label: 'الأهداف',
      icon: Target,
      isActive: activeTab === 'spiritual' && activeSpiritualSection === 'goals',
      onClick: () => onSelectSpiritualSection('goals'),
    },
    {
      id: 'qibla',
      label: 'القبلة',
      icon: Compass,
      isActive: activeTab === 'qibla',
      onClick: () => onSelectTab('qibla'),
    },
    {
      id: 'selfcare',
      label: genderTheme.gender === 'male' ? 'التطوير' : 'العناية',
      icon: Heart,
      isActive: activeTab === 'selfcare',
      onClick: () => onSelectTab('selfcare'),
    },
    ...(genderTheme.showCycleTracking
      ? [
          {
            id: 'rhythm',
            label: 'الدورة',
            icon: Moon,
            isActive: activeTab === 'rhythm',
            onClick: () => onSelectTab('rhythm'),
          },
        ]
      : []),
    {
      id: 'stats',
      label: 'إحصاءات',
      icon: TrendingUp,
      isActive: activeTab === 'stats',
      onClick: () => onSelectTab('stats'),
    },
    {
      id: 'focus',
      label: 'التركيز',
      icon: Timer,
      isActive: activeTab === 'focus',
      onClick: () => onSelectTab('focus'),
    },
    {
      id: 'journal',
      label: 'اليوميات',
      icon: NotebookPen,
      isActive: activeTab === 'journal',
      onClick: () => onSelectTab('journal'),
    },
    {
      id: 'settings',
      label: 'الإعدادات',
      icon: Settings,
      isActive: activeTab === 'settings',
      onClick: () => onSelectTab('settings'),
    },
  ];

  const handleItemClick = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div className="fixed left-2 top-1/2 -translate-y-1/2 z-30 flex items-center pointer-events-none">
      {/* Transparent Container with Floating 3D Glass Buttons */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.aside
            aria-label="القائمة الجانبية اليسرى"
            initial={{ x: -80, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="pointer-events-auto max-h-[68vh] overflow-y-auto no-scrollbar py-1 px-1 bg-transparent flex flex-col gap-2"
          >
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item.onClick)}
                  title={item.label}
                  className={`flex flex-col items-center justify-center w-[56px] py-2 px-1 rounded-2xl backdrop-blur-xl border transition-all duration-200 active:translate-y-0.5 active:scale-95 ${
                    item.isActive
                      ? 'text-white border-white/65 shadow-[0_8px_20px_rgba(15,23,42,0.22),inset_0_1.5px_1px_rgba(255,255,255,0.75),inset_0_-2px_5px_rgba(0,0,0,0.2)]'
                      : 'bg-white/25 dark:bg-white/10 border-white/55 dark:border-white/20 text-[#1F2937] dark:text-white/90 shadow-[0_6px_14px_rgba(15,23,42,0.12),inset_0_1.5px_1px_rgba(255,255,255,0.85),inset_0_-2px_4px_rgba(0,0,0,0.08)] hover:bg-white/40 dark:hover:bg-white/20'
                  }`}
                  style={
                    item.isActive
                      ? { background: `linear-gradient(145deg, ${primary}D9, ${secondary}CC)` }
                      : undefined
                  }
                >
                  <Icon
                    className="h-[17px] w-[17px] mb-0.5 shrink-0"
                    strokeWidth={item.isActive ? 2.4 : 2}
                  />
                  <span className="text-[10px] font-bold leading-tight truncate max-w-full">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Small 3D Glass Toggle Arrow */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'إخفاء قائمة اليسار' : 'إظهار قائمة اليسار'}
        className="pointer-events-auto ml-1 flex h-10 w-6 items-center justify-center rounded-xl bg-white/25 dark:bg-white/10 backdrop-blur-xl border border-white/55 dark:border-white/20 shadow-[0_6px_14px_rgba(15,23,42,0.14),inset_0_1px_1px_rgba(255,255,255,0.85)] text-[#2D3644] dark:text-white/90 hover:bg-white/40 transition-all active:scale-95"
      >
        {isOpen ? (
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.6} />
        ) : (
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.6} />
        )}
      </button>
    </div>
  );
}
