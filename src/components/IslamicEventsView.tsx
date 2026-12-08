import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Calendar, CheckCircle2, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { ISLAMIC_EVENTS, getLocalizedIslamicEvent } from '../data/spiritualData';
import { GenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';

interface IslamicEventsViewProps {
  genderTheme: GenderTheme;
}

export function IslamicEventsView({ genderTheme }: IslamicEventsViewProps) {
  const { lang, tr } = useLanguage();
  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;
  const [expandedTitle, setExpandedTitle] = useState<string | null>(
    ISLAMIC_EVENTS[0]?.title ?? null
  );

  return (
    <div className="space-y-4 max-w-3xl mx-auto pb-20">
      <h1 className="font-display text-lg font-bold">
        {tr('المناسبات الإسلامية 🌙', 'Islamic Events 🌙')}
      </h1>

      {/* Compact Hero Banner */}
      <section
        className="rounded-2xl p-4 text-white shadow-md flex items-center gap-3"
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
        }}
      >
        <Calendar className="h-6 w-6 text-white/90 shrink-0" />
        <div>
          <h2 className="font-display text-base font-bold">
            {tr('الأيام والمناسبات المباركة', 'Blessed Days & Occasions')}
          </h2>
          <p className="text-[11px] text-white/90">
            {tr(
              'تعريف مختصر ومعلومات مفصلة والأعمال المستحبة لأبرز محطات العام الهجري.',
              'Brief definitions, rich details, and recommended deeds for key Hijri milestones.'
            )}
          </p>
        </div>
      </section>

      {/* Events Timeline */}
      <div className="space-y-3.5">
        {ISLAMIC_EVENTS.map((rawEvent, idx) => {
          const event = getLocalizedIslamicEvent(rawEvent, lang);
          const isExpanded = expandedTitle === rawEvent.title;

          return (
            <motion.div
              key={rawEvent.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 sm:p-5 shadow-xs space-y-3"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-xs"
                  style={{ backgroundColor: `${primary}15` }}
                >
                  {event.emoji}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                      {event.title}
                    </h3>
                    <span
                      className="text-xs font-mono font-bold px-3 py-1 rounded-xl shrink-0"
                      style={{ backgroundColor: `${primary}15`, color: primary }}
                    >
                      {event.hijriDate}
                    </span>
                  </div>

                  {/* التعريف المختصر */}
                  {event.definition && (
                    <div
                      className="inline-flex items-start gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold leading-relaxed"
                      style={{
                        backgroundColor: `${primary}10`,
                        color: primary,
                      }}
                    >
                      <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>
                        <strong>{tr('تعريف مختصر:', 'Brief Definition:')}</strong>{' '}
                        {event.definition}
                      </span>
                    </div>
                  )}

                  <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
                    {event.description}
                  </p>
                </div>
              </div>

              {/* زر عرض/إخفاء المعلومات التفصيلية والأعمال المستحبة */}
              {(event.details || (event.recommendedDeeds && event.recommendedDeeds.length > 0)) && (
                <div className="pt-1 border-t border-[#EEF0F3] dark:border-[#242A33]">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedTitle((prev) => (prev === rawEvent.title ? null : rawEvent.title))
                    }
                    className="w-full flex items-center justify-between py-1.5 text-xs font-bold cursor-pointer"
                    style={{ color: primary }}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>
                        {isExpanded
                          ? tr('إخفاء المعلومات والأعمال المستحبة', 'Hide Details & Recommended Deeds')
                          : tr('عرض معلومات المناسبة والأعمال المستحبة', 'View Occasion Info & Recommended Deeds')}
                      </span>
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="mt-2.5 space-y-3 rounded-2xl bg-[#F7F8FA] dark:bg-[#12161B] border border-[#E6E8EC] dark:border-[#262C34] p-3.5">
                      {event.details && (
                        <div className="space-y-1">
                          <p className="text-[11px] font-bold text-[#181D24] dark:text-[#F1F4F8]">
                            {tr('معلومات وفضائل المناسبة:', 'About & Virtues of the Occasion:')}
                          </p>
                          <p className="text-xs leading-relaxed text-[#5B6472] dark:text-[#9BA4B2]">
                            {event.details}
                          </p>
                        </div>
                      )}

                      {event.recommendedDeeds && event.recommendedDeeds.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-bold text-[#181D24] dark:text-[#F1F4F8]">
                            {tr('الأعمال والسنن المستحبة:', 'Recommended Sunnahs & Deeds:')}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {event.recommendedDeeds.map((deed) => (
                              <span
                                key={deed}
                                className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] px-2.5 py-1 text-[11px] font-medium text-[#181D24] dark:text-[#F1F4F8]"
                              >
                                <CheckCircle2
                                  className="h-3 w-3 shrink-0"
                                  style={{ color: primary }}
                                />
                                <span>{deed}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
