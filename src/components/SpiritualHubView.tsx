import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { SPIRITUAL_SECTIONS, getLocalizedSpiritualSection } from '../data/spiritualData';
import { GenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';
import { AppTab } from '../types/routine';
import { SpiritualSectionType } from '../types/spiritual';

interface SpiritualHubViewProps {
  genderTheme: GenderTheme;
  onNavigateTab: (tab: AppTab) => void;
  onSelectSubSection: (section: SpiritualSectionType) => void;
}

export function SpiritualHubView({
  genderTheme,
  onNavigateTab,
  onSelectSubSection,
}: SpiritualHubViewProps) {
  const { lang, isEn, tr } = useLanguage();
  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;

  const handleCardClick = (sectionId: SpiritualSectionType) => {
    if (sectionId === 'quran') {
      onNavigateTab('quran');
    } else if (sectionId === 'adhkar') {
      onNavigateTab('adhkar');
    } else if (sectionId === 'prayer') {
      onNavigateTab('prayer');
    } else {
      onSelectSubSection(sectionId);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto pb-20">
      {/* Compact Hero Banner */}
      <section
        className="rounded-2xl p-4 sm:p-5 text-white shadow-md relative overflow-hidden space-y-2.5"
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-display text-xl sm:text-2xl font-bold">
            {tr('الباب الإيماني 🕌', 'Spiritual Hub 🕌')}
          </h1>
          <Sparkles className="h-4 w-4 text-white/85" />
        </div>
        <div className="rounded-xl bg-white/15 backdrop-blur-md px-3.5 py-2.5 border border-white/20 space-y-0.5">
          <p className="font-arabic text-base sm:text-lg font-bold text-center" dir="rtl">
            ﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾
          </p>
          {isEn && (
            <p className="text-[11px] text-white/90 text-center italic">
              &ldquo;Verily, in the remembrance of Allah do hearts find rest.&rdquo;
            </p>
          )}
          <p className="text-[10px] text-white/80 text-center">
            {tr('الرعد • 28', 'Ar-Ra\'d • 28')}
          </p>
        </div>
      </section>

      {/* Compact Sections Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {SPIRITUAL_SECTIONS.map((rawSection, idx) => {
          const section = getLocalizedSpiritualSection(rawSection, lang);
          return (
            <motion.button
              key={section.id}
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleCardClick(section.id)}
              className={`flex flex-col justify-between rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-3.5 ${
                isEn ? 'text-left' : 'text-right'
              } shadow-xs hover:shadow-md transition-all group`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-xl"
                  style={{ backgroundColor: `${section.colorHex}20` }}
                >
                  {section.emoji}
                </div>
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: section.colorHex }}
                />
              </div>

              <div>
                <h3
                  className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]"
                  style={{ color: section.colorHex }}
                >
                  {section.title}
                </h3>
                <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] mt-0.5 line-clamp-1">
                  {section.subtitle}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
