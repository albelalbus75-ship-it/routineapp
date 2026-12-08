import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, X } from 'lucide-react';
import { KNOWLEDGE_ARTICLES, getLocalizedKnowledgeArticle } from '../data/spiritualData';
import { GenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';
import { KnowledgeArticle } from '../types/spiritual';

interface KnowledgeViewProps {
  genderTheme: GenderTheme;
}

export function KnowledgeView({ genderTheme }: KnowledgeViewProps) {
  const { lang, tr } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);

  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;

  const localizedArticles = useMemo(
    () => KNOWLEDGE_ARTICLES.map((a) => getLocalizedKnowledgeArticle(a, lang)),
    [lang]
  );

  const filteredArticles = useMemo(() => {
    if (!selectedCategory) return localizedArticles;
    return localizedArticles.filter((a) => a.category === selectedCategory);
  }, [selectedCategory, localizedArticles]);

  const selectedArticle: KnowledgeArticle | null = useMemo(
    () => localizedArticles.find((a) => a.id === selectedArticleId) ?? null,
    [localizedArticles, selectedArticleId]
  );

  const categories = [
    { id: 'FIQH', label: tr('الفقه', 'Fiqh'), emoji: '⚖️' },
    { id: 'SEERAH', label: tr('السيرة', 'Seerah'), emoji: '🕌' },
    { id: 'AQEEDAH', label: tr('العقيدة', 'Creed'), emoji: '🕋' },
    { id: 'TAZKIYAH', label: tr('التزكية', 'Purification'), emoji: '🌿' },
  ];

  return (
    <div className="space-y-4 max-w-3xl mx-auto pb-20">
      <h1 className="font-display text-lg font-bold">
        {tr('العلم الشرعي 📚', 'Islamic Knowledge 📚')}
      </h1>

      {/* Compact Hero Banner */}
      <section
        className="rounded-2xl p-4 text-white shadow-md flex items-center gap-3"
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
        }}
      >
        <GraduationCap className="h-6 w-6 text-white/90 shrink-0" />
        <div>
          <h2 className="font-display text-base font-bold">
            {tr('موسوعة الفقه والسيرة', 'Fiqh & Seerah Compendium')}
          </h2>
          <p className="text-[11px] text-white/90">
            {tr('مقالات مختصرة وميسرة.', 'Concise and accessible articles.')}
          </p>
        </div>
      </section>

      {/* Categories Bar */}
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
          {tr('الكل', 'All')} ({KNOWLEDGE_ARTICLES.length})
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

      {/* Articles List */}
      <div className="space-y-4">
        {filteredArticles.map((article) => (
          <motion.div
            key={article.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setSelectedArticleId(article.id)}
            className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 shadow-xs hover:shadow-md cursor-pointer transition-all flex items-center gap-4"
          >
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-xs"
              style={{ backgroundColor: `${primary}15` }}
            >
              {article.emoji}
            </div>
            <div className="flex-1">
              <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {article.title}
              </h3>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] mt-1 line-clamp-2">
                {article.summary}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF0F3] dark:border-[#242A33]">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{selectedArticle.emoji}</span>
                <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                  {selectedArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticleId(null)}
                aria-label={tr('إغلاق', 'Close')}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 dark:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="text-xs sm:text-sm leading-relaxed text-[#181D24] dark:text-[#F1F4F8] whitespace-pre-line bg-[#F7F8FA] dark:bg-[#12161A] p-5 rounded-2xl">
              {selectedArticle.content}
            </div>

            <button
              type="button"
              onClick={() => setSelectedArticleId(null)}
              className="w-full min-h-[46px] rounded-2xl text-white font-bold text-xs shadow-sm"
              style={{ backgroundColor: primary }}
            >
              {tr('إغلاق المقال', 'Close Article')}
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
