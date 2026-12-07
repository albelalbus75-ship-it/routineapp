import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  History,
  Plus,
  Check,
  X,
  Save,
  CheckCircle,
  Calendar,
  Flame,
  Heart,
  Smile,
  Meh,
  Frown,
  Meh as NeutralIcon,
} from 'lucide-react';
import { Gender, SelfCareActivityItem, SelfCareCategoryType, JournalEntryItem } from '../types/routine';

export type MoodType = 'GREAT' | 'GOOD' | 'OKAY' | 'SAD' | 'BAD';

export const MOOD_ITEMS: { id: MoodType; emoji: string; label: string; maleLabel: string }[] = [
  { id: 'GREAT', emoji: '🤩', label: 'رائعة', maleLabel: 'ممتاز' },
  { id: 'GOOD', emoji: '😊', label: 'جيدة', maleLabel: 'جيد' },
  { id: 'OKAY', emoji: '😐', label: 'عادية', maleLabel: 'عادي' },
  { id: 'SAD', emoji: '😔', label: 'حزينة', maleLabel: 'حزين' },
  { id: 'BAD', emoji: '😢', label: 'صعبة', maleLabel: 'متعب' },
];

export const SELF_CARE_CATEGORIES: { id: SelfCareCategoryType; label: string }[] = [
  { id: 'MIND', label: 'ذهني' },
  { id: 'BODY', label: 'جسدي' },
  { id: 'SOUL', label: 'روحي' },
  { id: 'SOCIAL', label: 'اجتماعي' },
  { id: 'HOBBY', label: 'هواية' },
];

interface SelfCareScreenProps {
  currentDateKey: string;
  gender?: Gender;
  activities: SelfCareActivityItem[];
  journalEntry?: JournalEntryItem;
  journalHistory: JournalEntryItem[];
  gratitudeStreak: number;
  onSaveJournal: (date: string, mood: string, gratitude: string[], reflection: string) => void;
  onToggleActivity: (id: string | number) => void;
  onAddActivity: (date: string, title: string, emoji: string, category: SelfCareCategoryType) => void;
  onDeleteActivity: (id: string | number) => void;
}

export function SelfCareScreen({
  currentDateKey,
  gender = 'male',
  activities,
  journalEntry,
  journalHistory,
  gratitudeStreak,
  onSaveJournal,
  onToggleActivity,
  onAddActivity,
  onDeleteActivity,
}: SelfCareScreenProps) {
  const [mood, setMood] = useState<MoodType>(
    (journalEntry?.mood as MoodType) || 'GOOD'
  );
  const [gratitude, setGratitude] = useState<string[]>([
    journalEntry?.gratitude1 || '',
    journalEntry?.gratitude2 || '',
    journalEntry?.gratitude3 || '',
  ]);
  const [reflection, setReflection] = useState(journalEntry?.reflection || '');
  const [isSaved, setIsSaved] = useState(Boolean(journalEntry?.gratitude1));

  const [showAddActivity, setShowAddActivity] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // New activity form state
  const [newTitle, setNewTitle] = useState('');
  const [newEmoji, setNewEmoji] = useState('🌿');
  const [newCategory, setNewCategory] = useState<SelfCareCategoryType>('MIND');

  const accentColor = '#26A69A';

  const completedCount = activities.filter((a) => a.completed).length;
  const totalCount = activities.length;
  const progress = totalCount === 0 ? 0 : completedCount / totalCount;

  const handleSave = () => {
    onSaveJournal(currentDateKey, mood, gratitude, reflection);
    setIsSaved(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddActivity(currentDateKey, newTitle.trim(), newEmoji, newCategory);
    setNewTitle('');
    setShowAddActivity(false);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-28 pt-2">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#181D24] dark:text-[#F1F4F8]">
            {gender === 'male' ? 'التطوير الذاتي والامتنان 🌿' : 'العناية الذاتية والامتنان 🌸'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2]">
            {gender === 'male'
              ? 'خصّص وقتاً لروحك، عقلك، وجسدك بتوازن وهدوء'
              : 'خصّصي وقتاً لروحكِ، عقلكِ، وجسدكِ بتناغم وهدوء'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowHistory(true)}
          className="flex items-center gap-2 rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] px-4 py-2 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] shadow-sm hover:bg-black/5 transition-all"
        >
          <History className="h-4 w-4 text-[#26A69A]" />
          <span>السجل السابق</span>
        </button>
      </div>

      {/* 1. Date & Streak Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-6 bg-gradient-to-r from-[#26A69A]/15 to-[#26A69A]/5 border border-[#26A69A]/30 flex items-center justify-between shadow-sm"
      >
        <div>
          <h2 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
            {new Date().toLocaleDateString('ar-SA', { weekday: 'long', day: 'numeric', month: 'long' })}
          </h2>
          <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] mt-0.5">
            {gender === 'male'
              ? 'خذ وقتك لنفسك اليوم واستشعر نعم الله 💚'
              : 'خذي وقتكِ لنفسك اليوم واستشعري نعم الله 💚'}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/80 dark:bg-[#171B20]/80 backdrop-blur-md px-4 py-2 rounded-2xl shadow-sm border border-[#26A69A]/20">
          <span className="text-xl">🔥</span>
          <div className="text-center">
            <span className="block font-mono text-base font-bold text-[#26A69A]">{gratitudeStreak}</span>
            <span className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2]">أيام متتالية</span>
          </div>
        </div>
      </motion.div>

      {/* 2. Mood Picker */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4 shadow-sm">
        <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
          {gender === 'male' ? 'كيف حالك اليوم؟' : 'كيف حالكِ اليوم؟'}
        </h3>
        <div className="grid grid-cols-5 gap-2 sm:gap-4">
          {MOOD_ITEMS.map((item) => {
            const isSelected = mood === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMood(item.id);
                  setIsSaved(false);
                }}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all ${
                  isSelected
                    ? 'border-[#26A69A] bg-[#26A69A]/10 shadow-md scale-105'
                    : 'border-[#E6E8EC] dark:border-[#262C34] bg-[#F7F8FA] dark:bg-[#12161A] hover:border-[#26A69A]/40'
                }`}
              >
                <span className="text-2xl sm:text-3xl">{item.emoji}</span>
                <span className={`text-[11px] sm:text-xs font-semibold ${isSelected ? 'text-[#26A69A]' : 'text-[#5B6472] dark:text-[#9BA4B2]'}`}>
                  {gender === 'male' ? item.maleLabel : item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Gratitude 3 items */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4 shadow-sm">
        <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
          🙏 ثلاثة أشياء أشكر الله عليها اليوم
        </h3>
        <div className="space-y-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#26A69A]/15 text-[#26A69A] font-mono text-xs font-bold">
                {index + 1}
              </div>
              <input
                type="text"
                value={gratitude[index]}
                onChange={(e) => {
                  const copy = [...gratitude];
                  copy[index] = e.target.value;
                  setGratitude(copy);
                  setIsSaved(false);
                }}
                placeholder={
                  index === 0
                    ? 'نعمة كبيرة اليوم…'
                    : index === 1
                    ? 'شيء صغير أسعدني…'
                    : 'شخص أشكره وأقدره…'
                }
                className="w-full rounded-xl border border-[#CBD2DC] dark:border-[#38414E] bg-[#F7F8FA] dark:bg-[#12161A] px-4 py-2.5 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#26A69A] focus:outline-none transition-colors"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 4. Reflection Journal Note */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4 shadow-sm">
        <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
          📝 خاطرة اليوم والمفكرة الحرة
        </h3>
        <textarea
          value={reflection}
          onChange={(e) => {
            setReflection(e.target.value);
            setIsSaved(false);
          }}
          rows={4}
          placeholder={
            gender === 'male'
              ? 'اكتب بحرية… مشاعر، دعاء، فكرة، أو أي شيء يشغل بالك ويسكن روحك'
              : 'اكتبي بحرية… مشاعر، دعاء، فكرة، أو أي شيء يشغل بالكِ ويسكن روحكِ'
          }
          className="w-full rounded-2xl border border-[#CBD2DC] dark:border-[#38414E] bg-[#F7F8FA] dark:bg-[#12161A] p-4 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#26A69A] focus:outline-none transition-colors resize-none"
        />
      </section>

      {/* 5. Save Button */}
      <button
        type="button"
        onClick={handleSave}
        className={`w-full flex items-center justify-center gap-2 min-h-[50px] rounded-2xl text-white font-display text-sm font-bold shadow-lg transition-all ${
          isSaved
            ? 'bg-[#2E7D32] hover:bg-[#1B5E20]'
            : 'bg-[#26A69A] hover:bg-[#208B80] active:scale-[0.99]'
        }`}
      >
        {isSaved ? <CheckCircle className="h-5 w-5" /> : <Save className="h-5 w-5" />}
        <span>{isSaved ? 'تم حفظ الامتنان واليومية ✓' : 'حفظ مدخلات اليوم'}</span>
      </button>

      {/* 6. Self-Care Activities Checklist */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
              🌿 أنشطة العناية الذاتية
            </h3>
            <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
              {completedCount} من {totalCount} مهام مكتملة
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddActivity(true)}
            className="flex items-center gap-1.5 rounded-xl bg-[#26A69A] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#208B80] transition-all"
          >
            <span>+ نشاط جديد</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 bg-[#E6E8EC] dark:bg-[#262C34] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#26A69A] transition-all duration-300 rounded-full"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        {/* List of Activities */}
        <div className="space-y-3">
          {activities.map((activity) => {
            const catLabel = SELF_CARE_CATEGORIES.find((c) => c.id === activity.category)?.label || activity.category;
            return (
              <div
                key={activity.id}
                onClick={() => onToggleActivity(activity.id)}
                className={`group flex items-center justify-between rounded-2xl border p-4 cursor-pointer transition-all ${
                  activity.completed
                    ? 'bg-[#26A69A]/5 border-[#26A69A]/30 opacity-75'
                    : 'bg-[#F7F8FA] dark:bg-[#12161A] border-[#E6E8EC] dark:border-[#262C34] hover:border-[#26A69A]/50'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-2xl">
                    {gender === 'male' && activity.emoji === '🧘‍♀️'
                      ? '🧘‍♂️'
                      : gender === 'male' && activity.emoji === '🚶‍♀️'
                        ? '🚶‍♂️'
                        : activity.emoji}
                  </span>
                  <div>
                    <h4 className={`font-display text-sm font-semibold ${activity.completed ? 'line-through text-[#5B6472] dark:text-[#9BA4B2]' : 'text-[#181D24] dark:text-[#F1F4F8]'}`}>
                      {gender === 'male' && activity.title === 'تواصل مع صديقة/أهل'
                        ? 'تواصل مع صديق/أهل'
                        : activity.title}
                    </h4>
                    <span className="text-[10px] font-medium text-[#26A69A]">
                      {catLabel}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                      activity.completed
                        ? 'bg-[#26A69A] border-[#26A69A] text-white'
                        : 'border-[#CBD2DC] dark:border-[#38414E]'
                    }`}
                  >
                    {activity.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteActivity(activity.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 flex h-7 w-7 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500/10 transition-all"
                    title="حذف النشاط"
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Add Activity Modal */}
      {showAddActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form
            onSubmit={handleAddSubmit}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-5 shadow-2xl border border-[#E6E8EC] dark:border-[#262C34]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
                إضافة نشاط عناية ذاتية جديد
              </h3>
              <button
                type="button"
                onClick={() => setShowAddActivity(false)}
                className="text-[#5B6472] hover:underline text-sm"
              >
                إلغاء
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                  عنوان النشاط
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثال: جلسة قراءة هادئة"
                  className="w-full rounded-xl border border-[#CBD2DC] dark:border-[#38414E] bg-[#F7F8FA] dark:bg-[#12161A] px-3.5 py-2.5 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#26A69A] focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-2">
                  رمز تعبيري (إيموجي)
                </label>
                <div className="flex flex-wrap gap-2">
                  {(gender === 'male'
                    ? ['🌿', '📖', '🧘‍♂️', '🎨', '💬', '🚶‍♂️', '🎵', '☕', '⚡', '🤲']
                    : ['🌿', '📖', '🧘‍♀️', '🎨', '💬', '🚶‍♀️', '🎵', '☕', '🌸', '🤲']
                  ).map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setNewEmoji(emoji)}
                      className={`h-9 w-9 rounded-xl flex items-center justify-center text-lg transition-transform ${
                        newEmoji === emoji ? 'bg-[#26A69A]/20 border-2 border-[#26A69A] scale-110' : 'bg-[#F7F8FA] dark:bg-[#12161A] hover:scale-105'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-2">
                  الفئة
                </label>
                <div className="flex flex-wrap gap-2">
                  {SELF_CARE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setNewCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                        newCategory === cat.id
                          ? 'bg-[#26A69A] text-white shadow-sm'
                          : 'bg-[#F7F8FA] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2] border border-[#CBD2DC] dark:border-[#38414E]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddActivity(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[#5B6472]"
              >
                تراجع
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#26A69A] text-white text-xs font-semibold shadow-md hover:bg-[#208B80]"
              >
                إضافة النشاط
              </button>
            </div>
          </form>
        </div>
      )}

      {/* History Dialog */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg max-h-[85vh] flex flex-col rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EEF0F3] dark:border-[#242A33] bg-[#F7F8FA] dark:bg-[#12161A]">
              <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                📚 سجل الأيام والامتنان السابق
              </h3>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-black/5 text-[#5B6472]"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {journalHistory.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#5B6472] dark:text-[#9BA4B2]">
                  {gender === 'male'
                    ? 'لا توجد مدخلات سابقة مسجلة بعد — ابدأ تدوين امتنانك اليوم 🌿'
                    : 'لا توجد مدخلات سابقة مسجلة بعد — ابدئي تدوين امتنانك اليوم 🌸'}
                </div>
              ) : (
                journalHistory.map((entry) => {
                  const moodObj = MOOD_ITEMS.find((m) => m.id === entry.mood) || MOOD_ITEMS[1];
                  return (
                    <div
                      key={entry.date}
                      className="rounded-2xl border border-[#E6E8EC] dark:border-[#262C34] p-4 bg-[#F7F8FA]/60 dark:bg-[#12161A]/60 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#26A69A]">
                          {entry.date}
                        </span>
                        <span className="text-xl" title={gender === 'male' ? moodObj.maleLabel : moodObj.label}>
                          {moodObj.emoji}
                        </span>
                      </div>
                      {entry.gratitude1 && (
                        <p className="text-xs text-[#181D24] dark:text-[#F1F4F8]">
                          • {entry.gratitude1}
                        </p>
                      )}
                      {entry.reflection && (
                        <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] italic line-clamp-2">
                          "{entry.reflection}"
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="px-6 py-3 border-t border-[#EEF0F3] dark:border-[#242A33] bg-[#F7F8FA] dark:bg-[#12161A] text-right">
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="px-4 py-2 rounded-xl bg-[#E6E8EC] dark:bg-[#262C34] text-xs font-medium text-[#181D24] dark:text-[#F1F4F8]"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
