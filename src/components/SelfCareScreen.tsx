import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  History,
  Check,
  Save,
  CheckCircle,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { Gender, SelfCareActivityItem, SelfCareCategoryType, JournalEntryItem } from '../types/routine';

export type MoodType = 'GREAT' | 'GOOD' | 'OKAY' | 'SAD' | 'BAD';

export const MOOD_ITEMS: { id: MoodType; emoji: string; label: string; maleLabel: string; enLabel: string }[] = [
  { id: 'GREAT', emoji: '🤩', label: 'رائعة', maleLabel: 'ممتاز', enLabel: 'Great' },
  { id: 'GOOD', emoji: '😊', label: 'جيدة', maleLabel: 'جيد', enLabel: 'Good' },
  { id: 'OKAY', emoji: '😐', label: 'عادية', maleLabel: 'عادي', enLabel: 'Okay' },
  { id: 'SAD', emoji: '😔', label: 'حزينة', maleLabel: 'حزين', enLabel: 'Low' },
  { id: 'BAD', emoji: '😢', label: 'صعبة', maleLabel: 'متعب', enLabel: 'Tough' },
];

export const SELF_CARE_CATEGORIES: { id: SelfCareCategoryType; label: string; enLabel: string }[] = [
  { id: 'MIND', label: 'ذهني', enLabel: 'Mind' },
  { id: 'BODY', label: 'جسدي', enLabel: 'Body' },
  { id: 'SOUL', label: 'روحي', enLabel: 'Soul' },
  { id: 'SOCIAL', label: 'اجتماعي', enLabel: 'Social' },
  { id: 'HOBBY', label: 'هواية', enLabel: 'Hobby' },
];

const DEFAULT_ACTIVITY_TITLE_EN: Record<string, string> = {
  'قراءة 10 صفحات': 'Read 10 pages',
  'تنفس عميق 5 دقائق': '5-min deep breathing',
  'مشي في الهواء الطلق': 'Outdoor walk',
  'وقت بدون شاشة (30 د)': 'Screen-free time (30m)',
  'هواية مفضلة': 'Favorite hobby',
  'تواصل مع الأصدقاء والأهل': 'Connect with friends & family',
  'تواصل مع صديقة/أهل': 'Connect with friends & family',
};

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
  const { isEn, tr } = useLanguage();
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
            {isEn
              ? gender === 'male'
                ? 'Self-Growth & Gratitude 🌿'
                : 'Self-Care & Gratitude 🌸'
              : gender === 'male'
                ? 'التطوير الذاتي والامتنان 🌿'
                : 'العناية الذاتية والامتنان 🌸'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2]">
            {isEn
              ? 'Dedicate calm, balanced time to nurture your soul, mind, and body'
              : gender === 'male'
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
          <span>{tr('السجل السابق', 'Past Entries')}</span>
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
            {new Date().toLocaleDateString(isEn ? 'en-US' : 'ar-SA', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </h2>
          <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] mt-0.5">
            {isEn
              ? 'Take a moment for yourself today and appreciate every blessing 💚'
              : gender === 'male'
                ? 'خذ وقتك لنفسك اليوم واستشعر نعم الله 💚'
                : 'خذي وقتكِ لنفسك اليوم واستشعري نعم الله 💚'}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/80 dark:bg-[#171B20]/80 backdrop-blur-md px-4 py-2 rounded-2xl shadow-sm border border-[#26A69A]/20">
          <span className="text-xl">🔥</span>
          <div className="text-center">
            <span className="block font-mono text-base font-bold text-[#26A69A]">{gratitudeStreak}</span>
            <span className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2]">
              {tr('أيام متتالية', 'Day Streak')}
            </span>
          </div>
        </div>
      </motion.div>

      {/* 2. Mood Picker */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4 shadow-sm">
        <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
          {isEn ? 'How are you feeling today?' : gender === 'male' ? 'كيف حالك اليوم؟' : 'كيف حالكِ اليوم؟'}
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
                  {isEn ? item.enLabel : gender === 'male' ? item.maleLabel : item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Gratitude 3 items */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4 shadow-sm">
        <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
          {tr('🙏 ثلاثة أشياء أشكر الله عليها اليوم', '🙏 Three things I am grateful for today')}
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
                    ? tr('نعمة كبيرة اليوم…', 'A big blessing today…')
                    : index === 1
                    ? tr('شيء صغير أسعدني…', 'A small moment of joy…')
                    : tr('شخص أشكره وأقدره…', 'Someone I appreciate…')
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
          {tr('📝 خاطرة اليوم والمفكرة الحرة', "📝 Today's Reflection & Free Notes")}
        </h3>
        <textarea
          value={reflection}
          onChange={(e) => {
            setReflection(e.target.value);
            setIsSaved(false);
          }}
          rows={4}
          placeholder={
            isEn
              ? 'Write freely… feelings, prayers, thoughts, or anything on your mind'
              : gender === 'male'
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
        <span>
          {isSaved
            ? tr('تم حفظ الامتنان واليومية ✓', 'Gratitude & Journal Saved ✓')
            : tr('حفظ مدخلات اليوم', "Save Today's Entry")}
        </span>
      </button>

      {/* 6. Self-Care Activities Checklist */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
              {tr('🌿 أنشطة العناية الذاتية', '🌿 Self-Care Activities')}
            </h3>
            <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
              {tr(
                `${completedCount} من ${totalCount} مهام مكتملة`,
                `${completedCount} of ${totalCount} activities completed`
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddActivity(true)}
            className="flex items-center gap-1.5 rounded-xl bg-[#26A69A] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#208B80] transition-all"
          >
            <span>{tr('+ نشاط جديد', '+ New Activity')}</span>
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
            const catItem = SELF_CARE_CATEGORIES.find((c) => c.id === activity.category);
            const catLabel = catItem ? (isEn ? catItem.enLabel : catItem.label) : activity.category;
            const rawTitle =
              gender === 'male' && activity.title === 'تواصل مع صديقة/أهل'
                ? 'تواصل مع صديق/أهل'
                : activity.title;
            const displayTitle = isEn
              ? DEFAULT_ACTIVITY_TITLE_EN[activity.title] ?? rawTitle
              : rawTitle;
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
                      {displayTitle}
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
                    title={tr('حذف النشاط', 'Delete Activity')}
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
                {tr('إضافة نشاط عناية ذاتية جديد', 'Add Self-Care Activity')}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddActivity(false)}
                className="text-[#5B6472] hover:underline text-sm"
              >
                {tr('إلغاء', 'Cancel')}
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                  {tr('عنوان النشاط', 'Activity Title')}
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={tr('مثال: جلسة قراءة هادئة', 'e.g. Quiet reading session')}
                  className="w-full rounded-xl border border-[#CBD2DC] dark:border-[#38414E] bg-[#F7F8FA] dark:bg-[#12161A] px-3.5 py-2.5 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#26A69A] focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-2">
                  {tr('رمز تعبيري (إيموجي)', 'Icon (Emoji)')}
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
                  {tr('الفئة', 'Category')}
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
                      {tr(cat.label, cat.enLabel)}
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
                {tr('تراجع', 'Cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#26A69A] text-white text-xs font-semibold shadow-md hover:bg-[#208B80]"
              >
                {tr('إضافة النشاط', 'Add Activity')}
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
                {tr('📚 سجل الأيام والامتنان السابق', '📚 Past Gratitude & Journal History')}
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
                  {isEn
                    ? 'No past entries recorded yet — start writing your gratitude today 🌿'
                    : gender === 'male'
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
                        <span
                          className="text-xl"
                          title={isEn ? moodObj.enLabel : gender === 'male' ? moodObj.maleLabel : moodObj.label}
                        >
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

            <div className={`px-6 py-3 border-t border-[#EEF0F3] dark:border-[#242A33] bg-[#F7F8FA] dark:bg-[#12161A] ${isEn ? 'text-left' : 'text-right'}`}>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="px-4 py-2 rounded-xl bg-[#E6E8EC] dark:bg-[#262C34] text-xs font-medium text-[#181D24] dark:text-[#F1F4F8]"
              >
                {tr('إغلاق', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
