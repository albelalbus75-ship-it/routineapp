import { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { ASMA_ALLAH_DATA, getLocalizedAsmaMeaning } from '../data/spiritualData';
import { GenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';
import { AllahName } from '../types/spiritual';

interface AsmaAllahViewProps {
  genderTheme: GenderTheme;
}

export function AsmaAllahView({ genderTheme }: AsmaAllahViewProps) {
  const { lang, isEn, tr } = useLanguage();
  const [selectedName, setSelectedName] = useState<AllahName | null>(null);

  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;

  return (
    <div className="space-y-4 max-w-4xl mx-auto pb-20">
      <h1 className="font-display text-lg font-bold">
        {tr('أسماء الله الحسنى ✨', '99 Names of Allah ✨')}
      </h1>

      {/* Compact Hero Banner */}
      <section
        className="rounded-2xl p-4 text-white shadow-md text-center relative overflow-hidden space-y-1"
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
        }}
      >
        <h2 className="font-arabic text-lg sm:text-xl font-bold" dir="rtl">
          ﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا﴾
        </h2>
        {isEn && (
          <p className="text-[11px] text-white/95 italic">
            &ldquo;And to Allah belong the best names, so invoke Him by them.&rdquo;
          </p>
        )}
        <p className="text-[11px] text-white/90">
          {tr('الأعراف • 180', 'Al-A\'raf • 180')}
        </p>
      </section>

      {/* Asma Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {ASMA_ALLAH_DATA.map((item) => (
          <motion.button
            key={item.number}
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedName(item)}
            className="flex flex-col items-center justify-center rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 text-center shadow-xs hover:shadow-md transition-all group"
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-xl font-mono text-[11px] font-bold mb-2"
              style={{ backgroundColor: `${primary}20`, color: primary }}
            >
              {item.number}
            </span>
            <span className="font-arabic text-xl sm:text-2xl font-bold text-[#181D24] dark:text-[#F1F4F8] group-hover:scale-105 transition-transform" dir="rtl">
              {item.arabic}
            </span>
            <span className="mt-1 text-[10px] text-[#5B6472] dark:text-[#9BA4B2] font-mono">
              {item.transliteration}
            </span>
          </motion.button>
        ))}
      </div>

      {/* Detail Modal */}
      {selectedName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5 shadow-2xl text-center"
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedName(null)}
                aria-label={tr('إغلاق', 'Close')}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 dark:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <span
              className="inline-block px-3 py-1 rounded-xl text-xs font-mono font-bold"
              style={{ backgroundColor: `${primary}20`, color: primary }}
            >
              {isEn
                ? `Name ${selectedName.number} of 99`
                : `الاسم رقم ${selectedName.number} من 99`}
            </span>

            <h3 className="font-arabic text-4xl font-bold text-[#181D24] dark:text-[#F1F4F8]" dir="rtl">
              {selectedName.arabic}
            </h3>

            <p className="text-xs font-mono text-[#5B6472] dark:text-[#9BA4B2]">
              {selectedName.transliteration}
            </p>

            <p className="text-sm leading-relaxed text-[#181D24] dark:text-[#F1F4F8] bg-[#F7F8FA] dark:bg-[#12161A] p-4 rounded-2xl">
              {getLocalizedAsmaMeaning(selectedName, lang)}
            </p>

            <button
              type="button"
              onClick={() => setSelectedName(null)}
              className="w-full min-h-[44px] rounded-2xl text-white font-bold text-xs shadow-sm"
              style={{ backgroundColor: primary }}
            >
              {tr('إغلاق', 'Close')}
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
