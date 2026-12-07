import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Scroll, Sparkles } from 'lucide-react';
import { HADITH_DATA } from '../data/spiritualData';
import { GenderTheme } from '../data/genderThemes';
import { Hadith } from '../types/spiritual';

interface HadithViewProps {
  genderTheme: GenderTheme;
}

export function HadithView({ genderTheme }: HadithViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedHadith, setSelectedHadith] = useState<Hadith | null>(null);

  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;

  const filteredHadiths = useMemo(() => {
    if (!selectedCategory) return HADITH_DATA;
    return HADITH_DATA.filter((h) => h.category === selectedCategory);
  }, [selectedCategory]);

  const dailyHadith = HADITH_DATA[0];

  const categories = [
    { id: 'FAITH', label: 'الإيمان', emoji: '🕌' },
    { id: 'MANNERS', label: 'الأخلاق', emoji: '✨' },
    { id: 'WORSHIP', label: 'العبادة', emoji: '🤲' },
    { id: 'SOCIAL', label: 'المعاملات', emoji: '🤝' },
    { id: 'HEART', label: 'الرقائق', emoji: '💎' },
  ];

  return (
    <div className="space-y-4 max-w-3xl mx-auto pb-20">
      <h1 className="font-display text-lg font-bold">الحديث النبوي الشريف 📜</h1>

      {/* Compact Hadith of the Day Card */}
      <section
        className="rounded-2xl p-4 text-white shadow-md relative overflow-hidden space-y-2"
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
        }}
      >
        <div className="flex items-center gap-1.5 text-[11px] font-bold">
          <Sparkles className="h-3.5 w-3.5" />
          <span>حديث اليوم</span>
        </div>
        <p className="font-arabic text-base sm:text-lg font-bold leading-relaxed text-right">
          «{dailyHadith.text}»
        </p>
        <div className="flex items-center justify-between text-[11px] text-white/90 pt-1.5 border-t border-white/20">
          <span>{dailyHadith.narrator}</span>
          <span className="font-mono font-bold">{dailyHadith.source}</span>
        </div>
      </section>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          className={`min-h-[40px] px-4 rounded-xl text-xs font-bold shrink-0 transition-all ${
            selectedCategory === null
              ? 'text-white shadow-sm'
              : 'bg-white dark:bg-[#171B20] border border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2]'
          }`}
          style={selectedCategory === null ? { backgroundColor: primary } : undefined}
        >
          الكل ({HADITH_DATA.length})
        </button>
        {categories.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(active ? null : cat.id)}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
                active
                  ? 'text-white shadow-sm'
                  : 'bg-white dark:bg-[#171B20] border border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2]'
              }`}
              style={active ? { backgroundColor: primary } : undefined}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Hadith Cards List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredHadiths.map((hadith) => (
          <motion.div
            key={hadith.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setSelectedHadith(hadith)}
            className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 shadow-xs hover:shadow-md cursor-pointer transition-all flex flex-col justify-between space-y-4"
          >
            <p className="font-arabic text-right text-base sm:text-lg font-medium leading-relaxed text-[#181D24] dark:text-[#F1F4F8] line-clamp-4">
              «{hadith.text}»
            </p>
            <div className="flex items-center justify-between text-xs text-[#5B6472] dark:text-[#9BA4B2] pt-3 border-t border-[#EEF0F3] dark:border-[#242A33]">
              <span className="font-semibold">{hadith.narrator}</span>
              <span className="font-mono">{hadith.source}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Hadith Detail Modal */}
      {selectedHadith && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF0F3] dark:border-[#242A33]">
              <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                تفاصيل الحديث الشريف
              </h3>
              <button
                type="button"
                onClick={() => setSelectedHadith(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 dark:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="font-arabic text-lg sm:text-xl font-bold leading-relaxed text-right text-[#181D24] dark:text-[#F1F4F8]">
              «{selectedHadith.text}»
            </p>

            <div className="space-y-2 text-xs text-[#5B6472] dark:text-[#9BA4B2] bg-[#F7F8FA] dark:bg-[#12161A] p-4 rounded-2xl">
              <p>
                <strong className="text-[#181D24] dark:text-white">الراوي:</strong> {selectedHadith.narrator}
              </p>
              <p>
                <strong className="text-[#181D24] dark:text-white">المصدر:</strong> {selectedHadith.source}
              </p>
              {selectedHadith.explanation && (
                <p className="pt-2 border-t border-[#E6E8EC] dark:border-[#242A33]">
                  <strong className="text-[#181D24] dark:text-white">الشرح والفوائد:</strong> {selectedHadith.explanation}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedHadith(null)}
              className="w-full min-h-[46px] rounded-2xl text-white font-bold text-xs shadow-sm"
              style={{ backgroundColor: primary }}
            >
              إغلاق
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// Missing X import fix for Modal close button
import { X } from 'lucide-react';
