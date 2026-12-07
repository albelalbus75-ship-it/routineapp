import { motion } from 'framer-motion';
import { Calendar } from 'lucide-react';
import { ISLAMIC_EVENTS } from '../data/spiritualData';
import { GenderTheme } from '../data/genderThemes';

interface IslamicEventsViewProps {
  genderTheme: GenderTheme;
}

export function IslamicEventsView({ genderTheme }: IslamicEventsViewProps) {
  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;

  return (
    <div className="space-y-4 max-w-3xl mx-auto pb-20">
      <h1 className="font-display text-lg font-bold">المناسبات الإسلامية 🌙</h1>

      {/* Compact Hero Banner */}
      <section
        className="rounded-2xl p-4 text-white shadow-md flex items-center gap-3"
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
        }}
      >
        <Calendar className="h-6 w-6 text-white/90 shrink-0" />
        <div>
          <h2 className="font-display text-base font-bold">الأيام والمناسبات المباركة</h2>
          <p className="text-[11px] text-white/90">أبرز محطات العام الهجري.</p>
        </div>
      </section>

      {/* Events Timeline */}
      <div className="space-y-4">
        {ISLAMIC_EVENTS.map((event, idx) => (
          <motion.div
            key={event.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 shadow-xs flex items-center gap-4"
          >
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-xs"
              style={{ backgroundColor: `${primary}15` }}
            >
              {event.emoji}
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                  {event.title}
                </h3>
                <span
                  className="text-xs font-mono font-bold px-3 py-1 rounded-xl"
                  style={{ backgroundColor: `${primary}15`, color: primary }}
                >
                  {event.hijriDate}
                </span>
              </div>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
                {event.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
