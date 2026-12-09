import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Download,
  Droplets,
  Edit3,
  Flame,
  LayoutGrid,
  Lock,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
  Users,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  CATEGORY_META,
  KhatmaPlanDays,
  ProTab,
  ProTask,
  ProTaskCategory,
  READY_TEMPLATES,
  calculateSleepHours,
  getLast7DateKeys,
  useRoutineProStore,
} from '../hooks/useRoutineProStore';
import { AppTab } from '../types/routine';

interface RoutineProSuiteProps {
  onOpenClassicScreen: (tab: AppTab) => void;
  onOpenSupport: () => void;
  onOpenAccountLock: () => void;
}

export function RoutineProSuite({
  onOpenClassicScreen,
  onOpenSupport,
  onOpenAccountLock,
}: RoutineProSuiteProps) {
  const store = useRoutineProStore();
  const { state, todayKey, todayPoints, totalPoints, userLevel, tasbeehStats, badges } = store;

  const [activeTab, setActiveTab] = useState<ProTab>('today');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [dailyShareModalOpen, setDailyShareModalOpen] = useState(false);

  // نماذج إضافة وتعديل المهام
  const [newTaskModalOpen, setNewTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<ProTaskCategory>('worship');
  const [newTaskTime, setNewTaskTime] = useState('08:00');

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingCategory, setEditingCategory] = useState<ProTaskCategory>('worship');
  const [editingTime, setEditingTime] = useState('08:00');

  // نموذج إضافة ذكر مخصص
  const [customDhikrText, setCustomDhikrText] = useState('');
  const [customDhikrGoal, setCustomDhikrGoal] = useState('100');
  const [tasbeehPulse, setTasbeehPulse] = useState(false);

  // بيانات النوم اليومي
  const todaySleepRecord = state.sleep.recordsByDate[todayKey] ?? {
    sleepTime: '23:00',
    wakeTime: '06:30',
    totalHours: 7.5,
    quality: 5 as const,
    pointsAwarded: true,
  };
  const [sleepTimeInput, setSleepTimeInput] = useState(todaySleepRecord.sleepTime);
  const [wakeTimeInput, setWakeTimeInput] = useState(todaySleepRecord.wakeTime);
  const [sleepQualityInput, setSleepQualityInput] = useState<1 | 2 | 3 | 4 | 5>(
    todaySleepRecord.quality
  );

  // بيانات التحديات
  const [challengeNicknameInput, setChallengeNicknameInput] = useState(state.nickname);
  const [joinCodeInput, setJoinCodeInput] = useState('');

  // التاريخ العربي المنسق
  const arabicDateFormatted = useMemo(() => {
    try {
      const now = new Date();
      const gregorian = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(now);
      const hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now);
      return { gregorian, hijri };
    } catch {
      return { gregorian: 'اليوم', hijri: '1448 هـ' };
    }
  }, []);

  // حساب إحصائيات مهام اليوم
  const todayTaskStats = useMemo(() => {
    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => Boolean(t.completedByDate[todayKey])).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
  }, [state.tasks, todayKey]);

  // حساب حسابات الختمة التلقائية
  const khatmaMetrics = useMemo(() => {
    const totalQuranPages = 604;
    const pagesPerDay = Math.ceil(totalQuranPages / state.khatma.planDays);
    const completedPages = Math.min(totalQuranPages, state.khatma.completedPages);
    const remainingPages = Math.max(0, totalQuranPages - completedPages);
    const completedJuz = Math.floor(completedPages / 20.13);
    const remainingJuz = Math.max(0, 30 - completedJuz);
    const totalCompletionPercent = Math.round((completedPages / totalQuranPages) * 100);
    const todayPagesRead = state.khatma.dailyPagesByDate[todayKey] ?? 0;
    const dailyProgressPercent = Math.min(100, Math.round((todayPagesRead / pagesPerDay) * 100));

    return {
      pagesPerDay,
      completedPages,
      remainingPages,
      completedJuz,
      remainingJuz,
      totalCompletionPercent,
      todayPagesRead,
      dailyProgressPercent,
    };
  }, [state.khatma, todayKey]);

  // حساب التقرير الأسبوعي الشامل
  const weeklyReportData = useMemo(() => {
    const last7 = getLast7DateKeys();
    const totalTasksCount = Math.max(1, state.tasks.length);

    const dayBreakdown = last7.map((d) => {
      const doneCount = state.tasks.filter((t) => Boolean(t.completedByDate[d.dateKey])).length;
      const completionPct = Math.round((doneCount / totalTasksCount) * 100);
      const pts = store.getPointsForDate(d.dateKey);
      const waterCups = state.water.cupsByDate[d.dateKey] ?? 0;
      const sleepHours = state.sleep.recordsByDate[d.dateKey]?.totalHours ?? 0;
      const dayTasbeehMap = state.tasbeeh.countsByDate[d.dateKey] ?? {};
      const dayTasbeeh = Object.values(dayTasbeehMap).reduce((a, b) => a + b, 0);

      return {
        ...d,
        doneCount,
        completionPct,
        pts,
        waterCups,
        sleepHours,
        dayTasbeeh,
      };
    });

    const avgCompletionPct = Math.round(
      dayBreakdown.reduce((sum, item) => sum + item.completionPct, 0) / dayBreakdown.length
    );

    const sortedByScore = [...dayBreakdown].sort(
      (a, b) => b.completionPct - a.completionPct || b.pts - a.pts
    );
    const bestDay = sortedByScore[0];
    const worstDay = sortedByScore[sortedByScore.length - 1];

    const weekPoints = dayBreakdown.reduce((s, d) => s + d.pts, 0);
    const weekWaterCups = dayBreakdown.reduce((s, d) => s + d.waterCups, 0);
    const weekSleepHours =
      Math.round(dayBreakdown.reduce((s, d) => s + d.sleepHours, 0) * 10) / 10;
    const weekTasbeeh = dayBreakdown.reduce((s, d) => s + d.dayTasbeeh, 0);

    let motivationalStatus: 'high' | 'mid' | 'low' = 'mid';
    let motivationalMessage =
      'أداء جيد ومستقر هذا الأسبوع! واصل التدرج خطوة بخطوة نحو القمة 💪';
    if (avgCompletionPct > 80) {
      motivationalStatus = 'high';
      motivationalMessage =
        'تهانينا يا بطل! تجاوزت نسبة إنجازك 80% هذا الأسبوع، همة عالية والتزام مبارك 🌟🏆';
    } else if (avgCompletionPct < 50) {
      motivationalStatus = 'low';
      motivationalMessage =
        'لا بأس، كل أسبوع هو بداية جديدة! ابدأ بمهمتين صغيرتين يومياً وستستعيد سلسلتك بقوة 🌱✨';
    }

    return {
      dayBreakdown,
      avgCompletionPct,
      bestDay,
      worstDay,
      weekPoints,
      weekWaterCups,
      weekSleepHours,
      weekTasbeeh,
      motivationalStatus,
      motivationalMessage,
    };
  }, [
    state.tasks,
    state.water.cupsByDate,
    state.sleep.recordsByDate,
    state.tasbeeh.countsByDate,
    store,
  ]);

  const unreadNotificationsCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  // فلترة نتائج البحث الفوري
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return state.tasks;
    return state.tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        CATEGORY_META[t.category].label.toLowerCase().includes(q)
    );
  }, [state.tasks, searchQuery]);

  // توليد وتحميل بطاقة الإنجاز اليومي كصورة PNG
  const handleDownloadDailyCardImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // الخلفية الداكنة الفاخرة
    const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1080);
    bgGrad.addColorStop(0, '#0F0F10');
    bgGrad.addColorStop(1, '#1A1A1C');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1080, 1080);

    // إطار ذهبي أنيق
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, 984, 984);

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';

    ctx.fillStyle = '#D4AF37';
    ctx.font = 'bold 54px Cairo, Tajawal, sans-serif';
    ctx.fillText('Routine Pro — بطاقة إنجازي اليومي', 540, 170);

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '34px Tajawal, Cairo, sans-serif';
    ctx.fillText(`${arabicDateFormatted.gregorian} • ${arabicDateFormatted.hijri}`, 540, 235);

    // دائرة نسبة الإنجاز
    ctx.beginPath();
    ctx.arc(540, 460, 150, 0, Math.PI * 2);
    ctx.fillStyle = '#141416';
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#22C55E';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 86px Cairo, sans-serif';
    ctx.fillText(`${todayTaskStats.percent}%`, 540, 480);

    ctx.fillStyle = '#22C55E';
    ctx.font = 'bold 32px Tajawal, sans-serif';
    ctx.fillText('نسبة إتمام مهام اليوم', 540, 540);

    // بطاقات النقاط والسلسلة
    ctx.fillStyle = '#232326';
    ctx.fillRect(120, 680, 390, 190);
    ctx.fillRect(570, 680, 390, 190);

    ctx.fillStyle = '#D4AF37';
    ctx.font = 'bold 62px Cairo, sans-serif';
    ctx.fillText(`${todayPoints} نقطة`, 315, 765);
    ctx.fillStyle = '#E4E4E7';
    ctx.font = '32px Tajawal, sans-serif';
    ctx.fillText('نقاط اليوم المكتسبة', 315, 825);

    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 62px Cairo, sans-serif';
    ctx.fillText(`🔥 ${state.streakDays} أيام`, 765, 765);
    ctx.fillStyle = '#E4E4E7';
    ctx.font = '32px Tajawal, sans-serif';
    ctx.fillText('سلسلة الالتزام المتتالية', 765, 825);

    ctx.fillStyle = '#D4AF37';
    ctx.font = 'bold 34px Cairo, sans-serif';
    ctx.fillText(`المستوى الحالي: ${userLevel.name} • الرصيد الكلي: ${totalPoints} نقطة`, 540, 960);

    const link = document.createElement('a');
    link.download = `routine-pro-daily-${todayKey}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    store.showToast('تم تحميل بطاقة إنجازك اليومي كصورة عالية الدقة 📸');
  };

  // توليد وتحميل التقرير الأسبوعي كصورة PNG
  const handleDownloadWeeklyReportImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0F0F10';
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 6;
    ctx.strokeRect(40, 40, 1000, 1270);

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';

    ctx.fillStyle = '#D4AF37';
    ctx.font = 'bold 54px Cairo, sans-serif';
    ctx.fillText('Routine Pro — التقرير الأسبوعي الشامل', 540, 140);

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '30px Tajawal, sans-serif';
    ctx.fillText('يصدر تلقائياً كل يوم جمعة الساعة 8:00 مساءً', 540, 195);

    // نسبة الإنجاز الكلية
    ctx.fillStyle = '#1A1A1C';
    ctx.fillRect(100, 240, 880, 180);
    ctx.fillStyle = '#22C55E';
    ctx.font = 'bold 68px Cairo, sans-serif';
    ctx.fillText(`${weeklyReportData.avgCompletionPct}%`, 540, 325);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '32px Tajawal, sans-serif';
    ctx.fillText('متوسط إنجاز المهام الأسبوعي', 540, 385);

    // الإحصائيات الستة
    const statsBoxes = [
      { label: 'أفضل يوم التزام', value: `${weeklyReportData.bestDay.dayLabel} (${weeklyReportData.bestDay.completionPct}%)`, color: '#22C55E' },
      { label: 'أقل يوم التزام', value: `${weeklyReportData.worstDay.dayLabel} (${weeklyReportData.worstDay.completionPct}%)`, color: '#F59E0B' },
      { label: 'مجموع نقاط الأسبوع', value: `${weeklyReportData.weekPoints} نقطة`, color: '#D4AF37' },
      { label: 'إجمالي التسبيح', value: `${weeklyReportData.weekTasbeeh} تسبيحة`, color: '#D4AF37' },
      { label: 'أكواب الماء', value: `${weeklyReportData.weekWaterCups} كوب`, color: '#3B82F6' },
      { label: 'ساعات النوم', value: `${weeklyReportData.weekSleepHours} ساعة`, color: '#3B82F6' },
    ];

    statsBoxes.forEach((box, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = col === 0 ? 560 : 100;
      const y = 460 + row * 180;
      ctx.fillStyle = '#1A1A1C';
      ctx.fillRect(x, y, 420, 150);
      ctx.fillStyle = box.color;
      ctx.font = 'bold 40px Cairo, sans-serif';
      ctx.fillText(box.value, x + 210, y + 70);
      ctx.fillStyle = '#D4D4D8';
      ctx.font = '28px Tajawal, sans-serif';
      ctx.fillText(box.label, x + 210, y + 120);
    });

    // الرسالة التحفيزية
    ctx.fillStyle = '#1A1A1C';
    ctx.fillRect(100, 1030, 880, 160);
    ctx.fillStyle = '#D4AF37';
    ctx.font = 'bold 30px Cairo, sans-serif';
    ctx.fillText(weeklyReportData.motivationalMessage, 540, 1120);

    ctx.fillStyle = '#71717A';
    ctx.font = '26px Tajawal, sans-serif';
    ctx.fillText(`Routine Pro • المستوى: ${userLevel.name} • السلسلة: ${state.streakDays} أيام 🔥`, 540, 1255);

    const link = document.createElement('a');
    link.download = `routine-pro-weekly-report-${todayKey}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    store.showToast('تم حفظ ومشاركة التقرير الأسبوعي كصورة PNG 📊');
  };

  const handleStartEditTask = (task: ProTask) => {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
    setEditingCategory(task.category);
    setEditingTime(task.time || '08:00');
  };

  const handleSaveEditTask = () => {
    if (!editingTaskId) return;
    store.updateTask(editingTaskId, {
      title: editingTitle,
      category: editingCategory,
      time: editingTime,
    });
    setEditingTaskId(null);
  };

  const handleCreateNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    store.addTask(newTaskTitle, newTaskCategory, newTaskTime);
    setNewTaskTitle('');
    setNewTaskModalOpen(false);
  };

  const activeDhikrItem =
    state.tasbeeh.items.find((i) => i.id === state.tasbeeh.activeDhikrId) ??
    state.tasbeeh.items[0];
  const activeDhikrTodayCount =
    (state.tasbeeh.countsByDate[todayKey] ?? {})[activeDhikrItem.id] ?? 0;
  const activeDhikrProgressPct = Math.min(
    100,
    Math.round((activeDhikrTodayCount / Math.max(1, activeDhikrItem.dailyGoal)) * 100)
  );

  const todayWaterCups = state.water.cupsByDate[todayKey] ?? 0;
  const waterProgressPct = Math.min(
    100,
    Math.round((todayWaterCups / Math.max(1, state.water.dailyGoal)) * 100)
  );
  const previewSleepHours = calculateSleepHours(sleepTimeInput, wakeTimeInput);

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#0F0F10] text-[#F4F4F6] font-sans pb-28 selection:bg-[#D4AF37]/30 selection:text-[#D4AF37]"
    >
      {/* إشعار Toast عائم */}
      {store.toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md rounded-2xl bg-[#1A1A1C] border border-[#D4AF37]/60 px-4 py-3 shadow-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D4AF37]/20 text-[#D4AF37]">
              <Check className="h-4 w-4" />
            </span>
            <p className="text-sm font-bold text-white">{store.toastMessage}</p>
          </div>
        </div>
      )}

      {/* الاحتفال عند الوصول إلى 33 أو 100 تسبيحة */}
      {store.milestoneBanner && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#B89020] text-[#0F0F10] px-6 py-3.5 shadow-2xl font-display font-extrabold text-base flex items-center gap-3 animate-bounce">
          <Sparkles className="h-5 w-5 shrink-0" />
          <span>
            ما شاء الله! بلغت {store.milestoneBanner.count} في «{store.milestoneBanner.dhikrText}»
          </span>
        </div>
      )}

      {/* الشريط العلوي (Top Bar): التاريخ، البحث، الإشعارات، السلسلة 🔥، الأدوات */}
      <header className="sticky top-0 z-30 bg-[#0F0F10]/95 backdrop-blur-md border-b border-white/10">
        <div className="mx-auto max-w-4xl px-4 py-3 flex items-center justify-between gap-2">
          {/* الهوية والتاريخ */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#9A7B1C] text-[#0F0F10] font-display font-black text-lg shadow-md">
              R
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base sm:text-lg font-extrabold tracking-tight text-white truncate">
                  Routine Pro
                </h1>
                <span
                  className="rounded-md px-2 py-0.5 text-[11px] font-bold border"
                  style={{
                    color: userLevel.color,
                    borderColor: `${userLevel.color}55`,
                    backgroundColor: `${userLevel.color}18`,
                  }}
                >
                  {userLevel.name}
                </span>
              </div>
              <p className="text-xs text-zinc-400 truncate flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                <span>{arabicDateFormatted.gregorian}</span>
                <span className="text-zinc-600">•</span>
                <span className="text-[#D4AF37] font-semibold">{arabicDateFormatted.hijri}</span>
              </p>
            </div>
          </div>

          {/* أزرار الشريط العلوي المتناسقة: السلسلة 🔥، البحث، الإشعارات، والأدوات */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              title="سلسلة الالتزام اليومي"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#1A1A1C] border border-[#D4AF37]/40 px-2.5 sm:px-3 text-xs font-extrabold text-[#D4AF37] whitespace-nowrap shrink-0"
            >
              <Flame className="h-4 w-4 text-amber-400 fill-amber-400 shrink-0" />
              <span className="tabular-nums">{state.streakDays}</span>
              <span className="hidden sm:inline">أيام متتالية</span>
              <span className="sm:hidden">يوم</span>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="بحث"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer ${
                searchOpen
                  ? 'bg-[#D4AF37] text-[#0F0F10] border-[#D4AF37]'
                  : 'bg-[#1A1A1C] text-zinc-300 border-white/10 hover:border-[#D4AF37]/50'
              }`}
            >
              <Search className="h-4 w-4" />
            </button>

            <div className="relative">
              {unreadNotificationsCount > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-0.5 rounded-xl bg-[#D4AF37]/35 animate-ping"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((v) => !v);
                  setToolsMenuOpen(false);
                }}
                aria-label="الإشعارات"
                className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition cursor-pointer ${
                  unreadNotificationsCount > 0
                    ? 'bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37] shadow-[0_0_16px_rgba(212,175,55,0.5)] animate-pulse'
                    : 'bg-[#1A1A1C] text-zinc-300 border-white/10 hover:border-[#D4AF37]/50'
                }`}
              >
                <Bell
                  className={`h-4 w-4 ${
                    unreadNotificationsCount > 0 ? 'text-[#D4AF37] fill-[#D4AF37]/25' : ''
                  }`}
                />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D4AF37] opacity-75" />
                    <span className="relative inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D4AF37] px-1 text-[10px] font-black text-[#0F0F10]">
                      {unreadNotificationsCount}
                    </span>
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute left-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#1A1A1C] border border-white/15 shadow-2xl p-4 z-50">
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10">
                    <h3 className="font-display text-sm font-extrabold text-white flex items-center gap-2">
                      <Bell className="h-4 w-4 text-[#D4AF37]" />
                      <span>مركز التنبيهات والإشعارات</span>
                    </h3>
                    <div className="flex items-center gap-2">
                      {unreadNotificationsCount > 0 && (
                        <button
                          type="button"
                          onClick={() => store.markAllNotificationsRead()}
                          className="rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-2 py-1 text-[11px] font-bold text-[#D4AF37] hover:bg-[#D4AF37]/25 cursor-pointer"
                        >
                          تحديد كمقروء ✓
                        </button>
                      )}
                      {state.notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={() => store.clearAllNotifications()}
                          className="rounded-lg bg-white/5 px-2 py-1 text-[11px] font-bold text-zinc-400 hover:text-rose-400 cursor-pointer"
                        >
                          مسح الكل
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-zinc-400 hover:text-white cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2.5 max-h-80 overflow-y-auto">
                    {state.notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-zinc-500">
                        لا توجد تنبيهات جديدة حالياً
                      </p>
                    ) : (
                      state.notifications.map((item) => (
                        <div
                          key={item.id}
                          className={`rounded-xl bg-[#0F0F10] border p-3 text-right transition ${
                            !item.read
                              ? 'border-[#D4AF37]/50 shadow-[0_0_10px_rgba(212,175,55,0.12)]'
                              : 'border-white/10 opacity-75'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              {!item.read && (
                                <span className="h-2 w-2 shrink-0 rounded-full bg-[#D4AF37] animate-pulse" />
                              )}
                              <p className="text-xs font-bold text-[#D4AF37] truncate">
                                {item.title}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[11px] text-zinc-500">{item.createdAt}</span>
                              <button
                                type="button"
                                onClick={() => store.dismissNotification(item.id)}
                                title="إخفاء التنبيه"
                                className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="mt-1 text-xs text-zinc-300 leading-relaxed">{item.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* قائمة الأدوات الشاملة (المصحف الصوتي، مواقيت الصلاة، الإعدادات والتحديثات، الدعم الفني) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setToolsMenuOpen((v) => !v);
                  setNotificationsOpen(false);
                }}
                title="المصحف، الصلاة، الإعدادات والتحديثات"
                className="flex h-9 items-center gap-1.5 rounded-xl bg-[#1A1A1C] px-2.5 text-xs font-bold text-zinc-200 border border-white/10 hover:border-[#D4AF37]/50 transition cursor-pointer"
              >
                <LayoutGrid className="h-4 w-4 text-[#D4AF37]" />
                <span className="hidden sm:inline">الأدوات</span>
              </button>

              {toolsMenuOpen && (
                <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-[#1A1A1C] border border-white/15 shadow-2xl p-2 z-50 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      onOpenClassicScreen('quran');
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-right text-xs font-bold text-zinc-200 hover:bg-white/5 cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 text-[#D4AF37]" />
                    <span>المصحف الكامل والتلاوة الصوتية</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      onOpenClassicScreen('prayer');
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-right text-xs font-bold text-zinc-200 hover:bg-white/5 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4 text-[#D4AF37]" />
                    <span>مواقيت الصلاة والأذان</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      onOpenClassicScreen('focus');
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-right text-xs font-bold text-zinc-200 hover:bg-white/5 cursor-pointer"
                  >
                    <Clock className="h-4 w-4 text-[#3B82F6]" />
                    <span>مؤقت التركيز (بومودورو 25/50)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      onOpenClassicScreen('settings');
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-right text-xs font-bold text-zinc-200 hover:bg-white/5 cursor-pointer"
                  >
                    <Settings className="h-4 w-4 text-[#22C55E]" />
                    <span>الإعدادات وفحص التحديثات</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      onOpenSupport();
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-right text-xs font-bold text-zinc-200 hover:bg-white/5 cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
                    <span>الدعم الفني ومعلومات المطور</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      onOpenAccountLock();
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-right text-xs font-bold text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Lock className="h-4 w-4" />
                    <span>حسابي / شاشة الدخول</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* شريط البحث السريع القابل للطي */}
        {searchOpen && (
          <div className="mx-auto max-w-4xl px-4 pb-3">
            <div className="relative flex items-center">
              <Search className="absolute right-3.5 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن مهمة، ذكر، قالب روتين، أو تحدي..."
                className="w-full rounded-xl bg-[#1A1A1C] border border-[#D4AF37]/40 pr-10 pl-9 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D4AF37]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute left-3 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* المحتوى الرئيسي */}
      <main className="mx-auto max-w-4xl px-4 pt-5 space-y-6">
        {/* ==================== التبويب 1: اليوم (Main Dashboard "يومي") ==================== */}
        {activeTab === 'today' && (
          <div className="space-y-6">
            {/* البطاقة العلوية: التاريخ، السلسلة، نقاط اليوم، المستويات، وزر مشاركة إنجازي */}
            <section className="rounded-2xl bg-[#1A1A1C] border border-white/10 p-5 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37]/15 px-2.5 py-1 text-xs font-bold text-[#D4AF37]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>لوحة «يومي» • نظام النقاط الموحد</span>
                  </span>
                  <h2 className="mt-2 font-display text-2xl sm:text-3xl font-black text-white">
                    مرحباً، {state.nickname} 👋
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    أتممت اليوم{' '}
                    <span className="font-bold text-white">{todayTaskStats.completed}</span> من أصل{' '}
                    <span className="font-bold text-white">{todayTaskStats.total}</span> مهام (
                    <span className="font-bold text-[#22C55E]">{todayTaskStats.percent}%</span>)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setDailyShareModalOpen(true)}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89020] px-4 py-2.5 text-sm font-extrabold text-[#0F0F10] shadow-md hover:brightness-110 transition cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  <span>مشاركة إنجازي</span>
                </button>
              </div>

              {/* إحصائيات سريعة: نقاط اليوم، الرصيد الكلي، السلسلة، مستوى المستخدم */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-[#0F0F10] border border-[#D4AF37]/30 p-3.5">
                  <p className="text-xs text-zinc-400">نقاط اليوم</p>
                  <p className="mt-1 font-display text-2xl font-black text-[#D4AF37]">
                    +{todayPoints}
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">عبادة • صحة • إنتاجية</p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-amber-500/30 p-3.5">
                  <p className="text-xs text-zinc-400">سلسلة الالتزام</p>
                  <p className="mt-1 font-display text-2xl font-black text-amber-400">
                    🔥 {state.streakDays} أيام
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">أيام متتالية</p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-[#22C55E]/30 p-3.5">
                  <p className="text-xs text-zinc-400">إنجاز اليوم</p>
                  <p className="mt-1 font-display text-2xl font-black text-[#22C55E]">
                    {todayTaskStats.percent}%
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    {todayTaskStats.completed}/{todayTaskStats.total} مكتملة
                  </p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-[#3B82F6]/30 p-3.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-zinc-400">المستوى</p>
                    <span className="text-xs font-bold text-[#3B82F6]">{totalPoints} نقطة</span>
                  </div>
                  <p className="mt-1 font-display text-xl font-black text-white">
                    {userLevel.name}
                  </p>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${userLevel.progress}%`,
                        backgroundColor: userLevel.color,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* أزرار الإجراءات السريعة (Quick Actions): + مهمة | + كوب ماء | + تسبيح */}
              <div className="mt-5 pt-4 border-t border-white/10">
                <p className="text-xs font-bold text-zinc-400 mb-2.5">إجراءات سريعة فورية:</p>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setNewTaskModalOpen(true)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/40 hover:bg-[#3B82F6]/25 py-3 px-3 text-xs sm:text-sm font-extrabold text-[#3B82F6] transition cursor-pointer"
                  >
                    <Plus className="h-4 w-4 shrink-0" />
                    <span>+ مهمة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => store.adjustWater(1)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/40 hover:bg-[#22C55E]/25 py-3 px-3 text-xs sm:text-sm font-extrabold text-[#22C55E] transition cursor-pointer"
                  >
                    <Droplets className="h-4 w-4 shrink-0" />
                    <span>+ كوب ماء (+5)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => store.incrementTasbeeh()}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 hover:bg-[#D4AF37]/25 py-3 px-3 text-xs sm:text-sm font-extrabold text-[#D4AF37] transition cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>+ تسبيح ({activeDhikrTodayCount})</span>
                  </button>
                </div>
              </div>
            </section>

            {/* قائمة مهام اليوم مع Checkboxes وإمكانية التعديل والحذف */}
            <section className="rounded-2xl bg-[#1A1A1C] border border-white/10 p-5 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-white flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-[#D4AF37]" />
                    <span>مهام اليوم</span>
                  </h3>
                  <p className="text-xs text-zinc-400">
                    عبادة (+20) • رياضة (+15) • صحة (+10) • إنتاجية (+10)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setNewTaskModalOpen(true)}
                  className="flex items-center gap-1.5 rounded-xl bg-[#3B82F6] px-3.5 py-2 text-xs font-extrabold text-white hover:brightness-110 transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>إضافة مهمة جديدة</span>
                </button>
              </div>

              {/* شريط تقدم المهام اليومي */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-zinc-400">تقدم مهام اليوم</span>
                  <span className="font-bold text-[#22C55E]">{todayTaskStats.percent}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#0F0F10] overflow-hidden border border-white/5">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-[#22C55E] to-[#D4AF37] transition-all duration-300"
                    style={{ width: `${todayTaskStats.percent}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredTasks.length === 0 ? (
                  <div className="rounded-xl bg-[#0F0F10] border border-white/5 p-6 text-center text-sm text-zinc-400">
                    لا توجد مهام مطابقة حالياً. أضف مهمة جديدة أو طبّق أحد القوالب الجاهزة بالأسفل.
                  </div>
                ) : (
                  filteredTasks.map((task) => {
                    const isDone = Boolean(task.completedByDate[todayKey]);
                    const catMeta = CATEGORY_META[task.category];
                    const isEditing = editingTaskId === task.id;

                    if (isEditing) {
                      return (
                        <div
                          key={task.id}
                          className="rounded-xl bg-[#0F0F10] border border-[#D4AF37]/50 p-3.5 space-y-3"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              className="sm:col-span-2 rounded-lg bg-[#1A1A1C] border border-white/15 px-3 py-2 text-sm text-white"
                              placeholder="عنوان المهمة"
                            />
                            <input
                              type="time"
                              value={editingTime}
                              onChange={(e) => setEditingTime(e.target.value)}
                              className="rounded-lg bg-[#1A1A1C] border border-white/15 px-3 py-2 text-sm text-white"
                            />
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-1.5">
                              {(Object.keys(CATEGORY_META) as ProTaskCategory[]).map((catKey) => (
                                <button
                                  key={catKey}
                                  type="button"
                                  onClick={() => setEditingCategory(catKey)}
                                  className={`rounded-lg px-2.5 py-1 text-xs font-bold border cursor-pointer ${
                                    editingCategory === catKey
                                      ? 'border-white text-white'
                                      : 'border-white/10 text-zinc-400'
                                  }`}
                                  style={{
                                    backgroundColor:
                                      editingCategory === catKey
                                        ? CATEGORY_META[catKey].bgSoft
                                        : 'transparent',
                                  }}
                                >
                                  {CATEGORY_META[catKey].label} (+{CATEGORY_META[catKey].points})
                                </button>
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={handleSaveEditTask}
                                className="rounded-lg bg-[#22C55E] px-3 py-1.5 text-xs font-bold text-[#0F0F10] cursor-pointer"
                              >
                                حفظ التعديل
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingTaskId(null)}
                                className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-bold text-zinc-300 cursor-pointer"
                              >
                                إلغاء
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={task.id}
                        className={`flex items-center justify-between gap-3 rounded-xl p-3.5 border transition ${
                          isDone
                            ? 'bg-[#0F0F10]/60 border-[#22C55E]/30'
                            : 'bg-[#0F0F10] border-white/10 hover:border-white/20'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => store.toggleTask(task.id)}
                          className="flex items-center gap-3.5 text-right flex-1 min-w-0 cursor-pointer"
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition ${
                              isDone
                                ? 'bg-[#22C55E] border-[#22C55E] text-[#0F0F10]'
                                : 'border-zinc-600 hover:border-[#D4AF37]'
                            }`}
                          >
                            {isDone && <Check className="h-4 w-4 stroke-[3]" />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm sm:text-base font-bold truncate ${
                                isDone ? 'line-through text-zinc-500' : 'text-white'
                              }`}
                            >
                              {task.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <span
                                className="rounded-md px-2 py-0.5 text-[11px] font-bold"
                                style={{
                                  color: catMeta.color,
                                  backgroundColor: catMeta.bgSoft,
                                }}
                              >
                                {catMeta.label}
                              </span>
                              <span className="text-[11px] font-extrabold text-[#D4AF37]">
                                +{task.points} نقطة
                              </span>
                              {task.time && (
                                <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {task.time}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEditTask(task)}
                            title="تعديل المهمة"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => store.deleteTask(task.id)}
                            title="حذف المهمة"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* متتبع الماء والنوم (Water & Sleep Tracker - Package 1.3) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* بطاقة متتبع الماء */}
              <section className="rounded-2xl bg-[#1A1A1C] border border-[#22C55E]/30 p-5 shadow-lg flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#22C55E]/15 text-[#22C55E]">
                        <Droplets className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-display text-base font-extrabold text-white">
                          متتبع شرب الماء
                        </h3>
                        <p className="text-xs text-zinc-400">كل كوب = +5 نقاط صحة</p>
                      </div>
                    </div>

                    <span className="rounded-xl bg-[#22C55E]/15 px-3 py-1 text-xs font-extrabold text-[#22C55E]">
                      {todayWaterCups} / {state.water.dailyGoal} أكواب
                    </span>
                  </div>

                  {/* أزرار + / - وتقدم اليوم */}
                  <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-[#0F0F10] p-3.5 border border-white/5">
                    <button
                      type="button"
                      onClick={() => store.adjustWater(-1)}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1A1A1C] border border-white/10 text-xl font-black text-zinc-300 hover:border-white/30 cursor-pointer"
                    >
                      −
                    </button>

                    <div className="text-center">
                      <p className="font-display text-3xl font-black text-[#22C55E]">
                        {todayWaterCups}
                      </p>
                      <p className="text-xs text-zinc-400">
                        +{todayWaterCups * 5} نقطة مكتسبة اليوم
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => store.adjustWater(1)}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#22C55E] text-xl font-black text-[#0F0F10] hover:brightness-110 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  {/* شريط التقدم */}
                  <div className="mt-3 h-2 w-full rounded-full bg-[#0F0F10] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#22C55E] transition-all duration-300"
                      style={{ width: `${waterProgressPct}%` }}
                    />
                  </div>

                  {/* مخطط الماء لآخر 7 أيام */}
                  <div className="mt-4">
                    <p className="text-xs font-bold text-zinc-400 mb-2">مخطط الماء (آخر 7 أيام):</p>
                    <div className="grid grid-cols-7 gap-1.5 items-end h-24 pt-4 px-2 rounded-xl bg-[#0F0F10] border border-white/5">
                      {getLast7DateKeys().map((d) => {
                        const cups = state.water.cupsByDate[d.dateKey] ?? 0;
                        const hPct = Math.min(
                          100,
                          Math.round((cups / Math.max(1, state.water.dailyGoal)) * 100)
                        );
                        return (
                          <div
                            key={d.dateKey}
                            className="flex flex-col items-center justify-end h-full gap-1"
                          >
                            <span className="text-[10px] font-bold text-[#22C55E]">{cups}</span>
                            <div className="w-full max-w-[18px] bg-zinc-800 rounded-t-md h-12 flex items-end overflow-hidden">
                              <div
                                className="w-full bg-[#22C55E] rounded-t-md transition-all"
                                style={{ height: `${Math.max(12, hPct)}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-zinc-400">{d.shortLabel}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* إعداد التذكير كل ساعتين والهدف اليومي */}
                <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
                    <input
                      type="checkbox"
                      checked={state.water.reminderEvery2Hours}
                      onChange={(e) =>
                        store.updateWaterSettings(state.water.dailyGoal, e.target.checked)
                      }
                      className="accent-[#22C55E] h-4 w-4 rounded"
                    />
                    <span>تذكير شرب الماء كل ساعتين ⏰</span>
                  </label>

                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-400">الهدف:</span>
                    <select
                      value={state.water.dailyGoal}
                      onChange={(e) =>
                        store.updateWaterSettings(
                          Number(e.target.value),
                          state.water.reminderEvery2Hours
                        )
                      }
                      className="rounded-lg bg-[#0F0F10] border border-white/15 px-2 py-1 text-xs font-bold text-white"
                    >
                      {[6, 8, 10, 12, 15].map((g) => (
                        <option key={g} value={g}>
                          {g} أكواب
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              {/* بطاقة متتبع النوم */}
              <section className="rounded-2xl bg-[#1A1A1C] border border-[#3B82F6]/30 p-5 shadow-lg flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B82F6]/15 text-[#3B82F6]">
                        <Moon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-display text-base font-extrabold text-white">
                          متتبع النوم والاستشفاء
                        </h3>
                        <p className="text-xs text-zinc-400">نوم جيد = +20 نقطة صحة</p>
                      </div>
                    </div>

                    <span className="rounded-xl bg-[#3B82F6]/15 px-3 py-1 text-xs font-extrabold text-[#3B82F6]">
                      {previewSleepHours} ساعات
                    </span>
                  </div>

                  {/* وقت النوم + وقت الاستيقاظ */}
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#0F0F10] p-3 border border-white/5">
                      <label className="block text-xs text-zinc-400 mb-1">وقت النوم</label>
                      <input
                        type="time"
                        value={sleepTimeInput}
                        onChange={(e) => setSleepTimeInput(e.target.value)}
                        className="w-full rounded-lg bg-[#1A1A1C] border border-white/10 px-2.5 py-1.5 text-sm font-bold text-white"
                      />
                    </div>
                    <div className="rounded-xl bg-[#0F0F10] p-3 border border-white/5">
                      <label className="block text-xs text-zinc-400 mb-1">وقت الاستيقاظ</label>
                      <input
                        type="time"
                        value={wakeTimeInput}
                        onChange={(e) => setWakeTimeInput(e.target.value)}
                        className="w-full rounded-lg bg-[#1A1A1C] border border-white/10 px-2.5 py-1.5 text-sm font-bold text-white"
                      />
                    </div>
                  </div>

                  {/* تقييم جودة النوم 1 - 5 */}
                  <div className="mt-3 rounded-xl bg-[#0F0F10] p-3 border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-zinc-400">تقييم جودة النوم (1 - 5):</span>
                      <span className="text-xs font-bold text-[#D4AF37]">
                        {sleepQualityInput} / 5 نجوم
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      {([1, 2, 3, 4, 5] as const).map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setSleepQualityInput(star)}
                          className={`flex-1 flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-bold border transition cursor-pointer ${
                            sleepQualityInput >= star
                              ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#D4AF37]'
                              : 'bg-[#1A1A1C] border-white/10 text-zinc-500'
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              sleepQualityInput >= star ? 'fill-[#D4AF37]' : ''
                            }`}
                          />
                          <span>{star}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      store.saveSleepRecord(sleepTimeInput, wakeTimeInput, sleepQualityInput)
                    }
                    className="mt-3 w-full rounded-xl bg-[#3B82F6] py-2.5 text-xs font-extrabold text-white hover:brightness-110 transition cursor-pointer"
                  >
                    حفظ سجل النوم ({previewSleepHours} ساعة • +20 نقطة للنوم الجيد)
                  </button>
                </div>

                {/* تذكير قبل موعد النوم بـ 30 دقيقة */}
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
                    <input
                      type="checkbox"
                      checked={state.sleep.reminder30MinBefore}
                      onChange={(e) => store.toggleSleepReminder(e.target.checked)}
                      className="accent-[#3B82F6] h-4 w-4 rounded"
                    />
                    <span>تذكير الاستعداد للنوم قبل الموعد بـ 30 دقيقة 🌙</span>
                  </label>
                </div>
              </section>
            </div>

            {/* قوالب الروتين الجاهزة (Ready Routine Templates - Package 3.2) */}
            <section className="rounded-2xl bg-[#1A1A1C] border border-white/10 p-5 shadow-lg">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-white flex items-center gap-2">
                    <Zap className="h-5 w-5 text-[#D4AF37]" />
                    <span>قوالب الروتين الجاهزة</span>
                  </h3>
                  <p className="text-xs text-zinc-400">
                    اضغط «تطبيق القالب» لإضافة جميع مهام القالب إلى جدول يومك فوراً (قابلة للتعديل والحذف)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {READY_TEMPLATES.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="rounded-xl bg-[#0F0F10] border border-white/10 p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4
                          className="font-display text-base font-extrabold"
                          style={{ color: tpl.accentColor }}
                        >
                          {tpl.name}
                        </h4>
                        <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-zinc-300">
                          {tpl.tasks.length} مهام
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">{tpl.subtitle}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {tpl.tasks.map((t, i) => (
                          <span
                            key={i}
                            className="rounded-lg bg-[#1A1A1C] border border-white/10 px-2.5 py-1 text-xs text-zinc-200"
                          >
                            {t.title}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => store.applyRoutineTemplate(tpl)}
                      className="mt-4 w-full rounded-xl py-2.5 text-xs font-extrabold text-[#0F0F10] transition hover:brightness-110 cursor-pointer"
                      style={{ backgroundColor: tpl.accentColor }}
                    >
                      تطبيق القالب +
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ==================== التبويب 2: الختمة (Quran Khatma - Package 1.1) ==================== */}
        {activeTab === 'khatma' && (
          <div className="space-y-6">
            <section className="rounded-2xl bg-[#1A1A1C] border border-[#D4AF37]/40 p-5 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37]/15 px-2.5 py-1 text-xs font-bold text-[#D4AF37]">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>نظام ختمة القرآن الكريم</span>
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-black text-white">
                    خطة الختمة والورد اليومي
                  </h2>
                  <p className="text-xs text-zinc-400">
                    اختر خطة الختمة وسيقوم النظام بحساب عدد الصفحات اليومية والأجزاء المتبقية تلقائياً
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenClassicScreen('quran')}
                  className="flex items-center gap-2 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37] px-4 py-2.5 text-xs font-extrabold text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#0F0F10] transition cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>فتح المصحف الكامل والتلاوة</span>
                </button>
              </div>

              {/* خطط الختمة: 30، 90، 180، 365 يوم */}
              <div className="mt-5">
                <p className="text-xs font-bold text-zinc-300 mb-2.5">اختر خطة الختمة:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {([30, 90, 180, 365] as KhatmaPlanDays[]).map((plan) => {
                    const active = state.khatma.planDays === plan;
                    const pages = Math.ceil(604 / plan);
                    return (
                      <button
                        key={plan}
                        type="button"
                        onClick={() => store.setKhatmaPlan(plan)}
                        className={`rounded-xl p-3.5 border text-right transition cursor-pointer ${
                          active
                            ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-white'
                            : 'bg-[#0F0F10] border-white/10 text-zinc-300 hover:border-[#D4AF37]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-lg font-black text-[#D4AF37]">
                            {plan} يوم
                          </span>
                          {active && <CheckCircle2 className="h-4 w-4 text-[#D4AF37]" />}
                        </div>
                        <p className="mt-1 text-xs text-zinc-300 font-bold">
                          {pages} صفحة يومياً
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* الحسابات التلقائية: الصفحات يومياً، الأجزاء المتبقية، نسبة الإنجاز، سلسلة الختمة */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5">
                  <p className="text-xs text-zinc-400">الورد اليومي المطلوب</p>
                  <p className="mt-1 font-display text-2xl font-black text-[#D4AF37]">
                    {khatmaMetrics.pagesPerDay} صفحة
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    خطة {state.khatma.planDays} يوماً
                  </p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5">
                  <p className="text-xs text-zinc-400">الأجزاء المتبقية</p>
                  <p className="mt-1 font-display text-2xl font-black text-white">
                    {khatmaMetrics.remainingJuz} جزء
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    أتممت {khatmaMetrics.completedJuz} من 30 جزءاً
                  </p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5">
                  <p className="text-xs text-zinc-400">نسبة إتمام الختمة</p>
                  <p className="mt-1 font-display text-2xl font-black text-[#22C55E]">
                    {khatmaMetrics.totalCompletionPercent}%
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    {khatmaMetrics.completedPages} / 604 صفحة
                  </p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5">
                  <p className="text-xs text-zinc-400">سلسلة التزام الختمة</p>
                  <p className="mt-1 font-display text-2xl font-black text-amber-400">
                    🔥 {state.khatma.khatmaStreak} أيام
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">أوراد متتالية</p>
                </div>
              </div>

              {/* شريط التقدم اليومي وشريط تقدم الختمة الكلي */}
              <div className="mt-5 space-y-3 rounded-xl bg-[#0F0F10] p-4 border border-white/10">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold text-zinc-300">
                      تقدم ورد اليوم ({khatmaMetrics.todayPagesRead} / {khatmaMetrics.pagesPerDay}{' '}
                      صفحة)
                    </span>
                    <span className="font-extrabold text-[#D4AF37]">
                      {khatmaMetrics.dailyProgressPercent}%
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-[#D4AF37] to-[#22C55E] transition-all duration-300"
                      style={{ width: `${khatmaMetrics.dailyProgressPercent}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold text-zinc-300">
                      التقدم الكلي للختمة ({khatmaMetrics.completedPages} صفحة مكتملة)
                    </span>
                    <span className="font-extrabold text-[#22C55E]">
                      {khatmaMetrics.totalCompletionPercent}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#22C55E] transition-all duration-300"
                      style={{ width: `${khatmaMetrics.totalCompletionPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* أزرار الإنجاز والتعويض: "أتممت ورد اليوم" و "تعويض ورد فائت" */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => store.completeTodayWird()}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89020] py-3.5 px-5 text-sm font-black text-[#0F0F10] shadow-lg hover:brightness-110 transition cursor-pointer"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>أتممت ورد اليوم (+20 نقطة)</span>
                </button>

                <button
                  type="button"
                  onClick={() => store.compensateMissedWird()}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#0F0F10] border border-[#D4AF37]/50 hover:bg-[#D4AF37]/15 py-3.5 px-5 text-sm font-extrabold text-[#D4AF37] transition cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>
                    تعويض ورد فائت ({state.khatma.missedWirdsCount} فائت • +20 نقطة)
                  </span>
                </button>
              </div>
            </section>

            {/* المخطط الأسبوعي لقراءة صفحات الختمة + منبه التذكير اليومي */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <section className="md:col-span-2 rounded-2xl bg-[#1A1A1C] border border-white/10 p-5">
                <h3 className="font-display text-base font-extrabold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-[#D4AF37]" />
                  <span>المخطط الأسبوعي لصفحات الختمة</span>
                </h3>
                <div className="grid grid-cols-7 gap-2 items-end h-44 pt-6 px-3 rounded-xl bg-[#0F0F10] border border-white/5">
                  {getLast7DateKeys().map((d) => {
                    const pages = state.khatma.dailyPagesByDate[d.dateKey] ?? 0;
                    const maxRef = Math.max(25, khatmaMetrics.pagesPerDay);
                    const pct = Math.min(100, Math.round((pages / maxRef) * 100));
                    return (
                      <div
                        key={d.dateKey}
                        className="flex flex-col items-center justify-end h-full gap-1.5"
                      >
                        <span className="text-xs font-bold text-[#D4AF37]">{pages}</span>
                        <div className="w-full max-w-[26px] bg-zinc-800 rounded-t-lg h-28 flex items-end overflow-hidden">
                          <div
                            className="w-full bg-gradient-to-t from-[#9A7B1C] to-[#D4AF37] rounded-t-lg transition-all duration-300"
                            style={{ height: `${Math.max(10, pct)}%` }}
                          />
                        </div>
                        <span className="text-xs text-zinc-400">{d.shortLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-2xl bg-[#1A1A1C] border border-white/10 p-5 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-base font-extrabold text-white mb-2 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-[#D4AF37]" />
                    <span>منبه الورد اليومي</span>
                  </h3>
                  <p className="text-xs text-zinc-400 mb-4">
                    حدد وقت التذكير اليومي لقراءة وردك من القرآن الكريم
                  </p>

                  <label className="block text-xs text-zinc-300 mb-1.5">وقت التذكير:</label>
                  <input
                    type="time"
                    value={state.khatma.reminderTime}
                    onChange={(e) =>
                      store.updateKhatmaReminder(e.target.value, state.khatma.reminderEnabled)
                    }
                    className="w-full rounded-xl bg-[#0F0F10] border border-[#D4AF37]/40 px-3.5 py-2.5 text-base font-bold text-white"
                  />

                  <label className="mt-4 flex items-center gap-2.5 cursor-pointer text-xs text-zinc-200">
                    <input
                      type="checkbox"
                      checked={state.khatma.reminderEnabled}
                      onChange={(e) =>
                        store.updateKhatmaReminder(state.khatma.reminderTime, e.target.checked)
                      }
                      className="accent-[#D4AF37] h-4 w-4 rounded"
                    />
                    <span>تفعيل الإشعار اليومي للختمة</span>
                  </label>
                </div>

                <div className="mt-5 rounded-xl bg-[#0F0F10] p-3 border border-white/5 text-xs text-zinc-400">
                  الإحصائيات: سلسلة{' '}
                  <span className="text-[#D4AF37] font-bold">{state.khatma.khatmaStreak} أيام</span>{' '}
                  • نسبة الإنجاز{' '}
                  <span className="text-[#22C55E] font-bold">
                    {khatmaMetrics.totalCompletionPercent}%
                  </span>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* ==================== التبويب 3: التسبيح (Tasbeeh Counter - Package 1.2) ==================== */}
        {activeTab === 'tasbeeh' && (
          <div className="space-y-6">
            <section className="rounded-2xl bg-[#1A1A1C] border border-[#D4AF37]/40 p-5 shadow-lg">
              {/* اختيار الذكر الجاهز */}
              <div className="mb-5">
                <h2 className="font-display text-xl font-black text-white mb-1">
                  مسبحة الأذكار الإلكترونية
                </h2>
                <p className="text-xs text-zinc-400 mb-3">
                  اهتزاز وتنبيه بصري تلقائي عند العدد 33 و 100 مع نقاط مكافأة فورية
                </p>

                <div className="flex flex-wrap gap-2">
                  {state.tasbeeh.items.map((item) => {
                    const active = item.id === activeDhikrItem.id;
                    const count = (state.tasbeeh.countsByDate[todayKey] ?? {})[item.id] ?? 0;
                    return (
                      <div key={item.id} className="inline-flex items-center">
                        <button
                          type="button"
                          onClick={() => store.selectDhikr(item.id)}
                          className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-extrabold border transition cursor-pointer flex items-center gap-2 ${
                            active
                              ? 'bg-[#D4AF37] text-[#0F0F10] border-[#D4AF37] shadow-md'
                              : 'bg-[#0F0F10] text-zinc-200 border-white/10 hover:border-[#D4AF37]/50'
                          }`}
                        >
                          <span>{item.text}</span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[11px] ${
                              active
                                ? 'bg-[#0F0F10]/20 text-[#0F0F10]'
                                : 'bg-white/5 text-[#D4AF37]'
                            }`}
                          >
                            {count}/{item.dailyGoal}
                          </span>
                        </button>
                        {item.isCustom && (
                          <button
                            type="button"
                            onClick={() => store.deleteCustomDhikr(item.id)}
                            title="حذف الذكر المخصص"
                            className="mr-1 text-zinc-500 hover:text-rose-400 p-1 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* زر التسبيح الدائري الكبير الفاخر */}
              <div className="flex flex-col items-center justify-center py-6">
                <button
                  type="button"
                  onClick={() => {
                    setTasbeehPulse(true);
                    store.incrementTasbeeh(activeDhikrItem.id);
                    window.setTimeout(() => setTasbeehPulse(false), 180);
                  }}
                  className={`relative flex h-56 w-56 sm:h-64 sm:w-64 flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#252529] to-[#0F0F10] border-4 border-[#D4AF37] shadow-[0_0_50px_rgba(212,175,55,0.22)] transition-transform duration-150 cursor-pointer select-none active:scale-95 ${
                    tasbeehPulse ? 'scale-105 ring-8 ring-[#D4AF37]/30' : ''
                  }`}
                >
                  <span className="text-xs font-bold text-[#D4AF37] tracking-wider">
                    اضغط للتسبيح
                  </span>
                  <span className="mt-2 font-display text-2xl sm:text-3xl font-black text-white px-4 text-center leading-snug">
                    {activeDhikrItem.text}
                  </span>
                  <span className="mt-3 font-display text-5xl sm:text-6xl font-black text-[#D4AF37] tabular-nums">
                    {activeDhikrTodayCount}
                  </span>
                  <span className="mt-1 text-xs text-zinc-400">
                    الهدف اليومي: {activeDhikrItem.dailyGoal}
                  </span>
                </button>

                {/* شريط تقدم الذكر الحالي + تعديل الهدف وتصفير العداد */}
                <div className="mt-6 w-full max-w-md space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">
                      نسبة إتمام هدف «{activeDhikrItem.text}»
                    </span>
                    <span className="font-bold text-[#D4AF37]">{activeDhikrProgressPct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#0F0F10] overflow-hidden border border-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-[#D4AF37] to-[#22C55E] transition-all duration-200"
                      style={{ width: `${activeDhikrProgressPct}%` }}
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-zinc-400">تحديد الهدف اليومي:</span>
                      {[33, 100, 300, 500, 1000].map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => store.updateDhikrGoal(activeDhikrItem.id, g)}
                          className={`rounded-lg px-2 py-1 font-bold border cursor-pointer ${
                            activeDhikrItem.dailyGoal === g
                              ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#D4AF37]'
                              : 'bg-[#0F0F10] border-white/10 text-zinc-400'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => store.resetTodayDhikrCount(activeDhikrItem.id)}
                      className="flex items-center gap-1 rounded-lg bg-[#0F0F10] border border-white/10 px-2.5 py-1 text-xs text-zinc-400 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>تصفير</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* إحصائيات التسبيح: اليوم، هذا الأسبوع، هذا الشهر */}
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5 text-center">
                  <p className="text-xs text-zinc-400">مجموع اليوم</p>
                  <p className="mt-1 font-display text-2xl font-black text-[#D4AF37]">
                    {tasbeehStats.todayTotal}
                  </p>
                  <p className="text-[11px] text-zinc-500">تسبيحة</p>
                </div>
                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5 text-center">
                  <p className="text-xs text-zinc-400">هذا الأسبوع</p>
                  <p className="mt-1 font-display text-2xl font-black text-[#22C55E]">
                    {tasbeehStats.weekTotal}
                  </p>
                  <p className="text-[11px] text-zinc-500">تسبيحة</p>
                </div>
                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5 text-center">
                  <p className="text-xs text-zinc-400">هذا الشهر</p>
                  <p className="mt-1 font-display text-2xl font-black text-[#3B82F6]">
                    {tasbeehStats.monthTotal}
                  </p>
                  <p className="text-[11px] text-zinc-500">تسبيحة</p>
                </div>
              </div>
            </section>

            {/* إضافة ذكر مخصص بهدف مخصص */}
            <section className="rounded-2xl bg-[#1A1A1C] border border-white/10 p-5">
              <h3 className="font-display text-base font-extrabold text-white mb-3 flex items-center gap-2">
                <Plus className="h-5 w-5 text-[#D4AF37]" />
                <span>إضافة ذكر مخصص مع هدف يومي</span>
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!customDhikrText.trim()) return;
                  store.addCustomDhikr(customDhikrText, Number(customDhikrGoal) || 100);
                  setCustomDhikrText('');
                }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  value={customDhikrText}
                  onChange={(e) => setCustomDhikrText(e.target.value)}
                  placeholder="اكتب الذكر (مثال: لا حول ولا قوة إلا بالله)"
                  className="sm:col-span-2 rounded-xl bg-[#0F0F10] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500"
                />
                <input
                  type="number"
                  min={10}
                  max={10000}
                  value={customDhikrGoal}
                  onChange={(e) => setCustomDhikrGoal(e.target.value)}
                  placeholder="الهدف اليومي (مثال: 100)"
                  className="rounded-xl bg-[#0F0F10] border border-white/15 px-3.5 py-2.5 text-sm text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#D4AF37] py-2.5 px-4 text-sm font-black text-[#0F0F10] hover:brightness-110 transition cursor-pointer"
                >
                  إضافة الذكر +
                </button>
              </form>
            </section>
          </div>
        )}

        {/* ==================== التبويب 4: التقارير والشارات (Motivation & Reports - Package 2) ==================== */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            {/* نظام النقاط والمستويات (مبتدئ، ملتزم، محترف، أسطورة) */}
            <section className="rounded-2xl bg-[#1A1A1C] border border-[#D4AF37]/40 p-5 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37]/15 px-2.5 py-1 text-xs font-bold text-[#D4AF37]">
                    <Crown className="h-3.5 w-3.5" />
                    <span>نظام النقاط والمستويات</span>
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-black text-white">
                    مستواك الحالي: <span style={{ color: userLevel.color }}>{userLevel.name}</span>
                  </h2>
                  <p className="text-xs text-zinc-400">
                    عبادة = 20 نقطة • رياضة = 15 نقطة • صحة = 10 نقاط • إنتاجية = 10 نقاط • كوب ماء = 5 • نوم جيد = 20
                  </p>
                </div>

                <div className="text-left">
                  <p className="text-xs text-zinc-400">الرصيد الكلي</p>
                  <p className="font-display text-3xl font-black text-[#D4AF37]">
                    {totalPoints} نقطة
                  </p>
                </div>
              </div>

              {/* شريط المستويات الأربعة */}
              <div className="mt-5 grid grid-cols-4 gap-2">
                {[
                  { name: 'مبتدئ', min: 0, color: '#D4AF37' },
                  { name: 'ملتزم', min: 200, color: '#22C55E' },
                  { name: 'محترف', min: 600, color: '#3B82F6' },
                  { name: 'أسطورة', min: 1200, color: '#D4AF37' },
                ].map((lvl) => {
                  const reached = totalPoints >= lvl.min;
                  const current = userLevel.name === lvl.name;
                  return (
                    <div
                      key={lvl.name}
                      className={`rounded-xl p-3 border text-center ${
                        current
                          ? 'bg-[#D4AF37]/20 border-[#D4AF37]'
                          : reached
                            ? 'bg-[#0F0F10] border-[#22C55E]/40'
                            : 'bg-[#0F0F10]/50 border-white/10 opacity-60'
                      }`}
                    >
                      <p className="font-display text-sm font-black text-white">{lvl.name}</p>
                      <p className="text-[11px] text-zinc-400">{lvl.min}+ نقطة</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* لوحة الشارات الخمس (Badges) */}
            <section className="rounded-2xl bg-[#1A1A1C] border border-white/10 p-5 shadow-lg">
              <h3 className="font-display text-lg font-extrabold text-white mb-4 flex items-center gap-2">
                <Award className="h-5 w-5 text-[#D4AF37]" />
                <span>شارات الإنجاز (Badges)</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {badges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`rounded-xl p-4 border transition ${
                      badge.unlocked
                        ? 'bg-[#0F0F10] border-[#D4AF37]/60 shadow-md'
                        : 'bg-[#0F0F10]/50 border-white/10 opacity-75'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: badge.unlocked
                            ? 'rgba(212, 175, 55, 0.2)'
                            : 'rgba(255,255,255,0.05)',
                          color: badge.unlocked ? badge.accent : '#71717A',
                        }}
                      >
                        <Trophy className="h-5 w-5" />
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          badge.unlocked
                            ? 'bg-[#22C55E]/20 text-[#22C55E]'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {badge.unlocked ? 'مفتوحة ✓' : 'مغلقة 🔒'}
                      </span>
                    </div>
                    <h4 className="mt-3 font-display text-base font-extrabold text-white">
                      {badge.title}
                    </h4>
                    <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                      {badge.description}
                    </p>
                    <p className="mt-2.5 text-xs font-bold text-[#D4AF37]">{badge.progressText}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* التقرير الأسبوعي الشامل (Weekly Report - Package 2.2) */}
            <section className="rounded-2xl bg-[#1A1A1C] border border-white/10 p-5 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6]/15 px-2.5 py-1 text-xs font-bold text-[#3B82F6]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>يصدر تلقائياً كل جمعة الساعة 8:00 مساءً</span>
                  </span>
                  <h3 className="mt-1.5 font-display text-xl font-black text-white">
                    التقرير الأسبوعي للأداء
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadWeeklyReportImage}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89020] px-4 py-2.5 text-xs sm:text-sm font-black text-[#0F0F10] shadow-md hover:brightness-110 transition cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>مشاركة التقرير كصورة</span>
                </button>
              </div>

              {/* الرسالة التحفيزية الذكية (>80% تهنئة، <50% تشجيع) */}
              <div
                className={`mb-5 rounded-xl p-4 border ${
                  weeklyReportData.motivationalStatus === 'high'
                    ? 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]'
                    : weeklyReportData.motivationalStatus === 'low'
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'bg-[#3B82F6]/15 border-[#3B82F6]/40 text-blue-300'
                }`}
              >
                <p className="font-display text-sm sm:text-base font-extrabold">
                  {weeklyReportData.motivationalMessage}
                </p>
              </div>

              {/* عناصر التقرير السبعة المطلوبة */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5">
                  <p className="text-xs text-zinc-400">نسبة إنجاز المهام</p>
                  <p className="mt-1 font-display text-2xl font-black text-[#22C55E]">
                    {weeklyReportData.avgCompletionPct}%
                  </p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5">
                  <p className="text-xs text-zinc-400">أفضل يوم</p>
                  <p className="mt-1 font-display text-lg font-black text-[#22C55E]">
                    {weeklyReportData.bestDay.dayLabel} ({weeklyReportData.bestDay.completionPct}%)
                  </p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5">
                  <p className="text-xs text-zinc-400">أقل يوم</p>
                  <p className="mt-1 font-display text-lg font-black text-amber-400">
                    {weeklyReportData.worstDay.dayLabel} ({weeklyReportData.worstDay.completionPct}
                    %)
                  </p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5">
                  <p className="text-xs text-zinc-400">مجموع النقاط</p>
                  <p className="mt-1 font-display text-2xl font-black text-[#D4AF37]">
                    {weeklyReportData.weekPoints}
                  </p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5">
                  <p className="text-xs text-zinc-400">ساعات النوم</p>
                  <p className="mt-1 font-display text-xl font-black text-[#3B82F6]">
                    {weeklyReportData.weekSleepHours} ساعة
                  </p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5">
                  <p className="text-xs text-zinc-400">أكواب الماء</p>
                  <p className="mt-1 font-display text-xl font-black text-[#22C55E]">
                    {weeklyReportData.weekWaterCups} كوب
                  </p>
                </div>

                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-3.5 sm:col-span-2">
                  <p className="text-xs text-zinc-400">إجمالي التسبيح الأسبوعي</p>
                  <p className="mt-1 font-display text-xl font-black text-[#D4AF37]">
                    {weeklyReportData.weekTasbeeh} تسبيحة
                  </p>
                </div>
              </div>

              {/* الرسم البياني الأسبوعي (Weekly Bar Chart) */}
              <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-4">
                <p className="text-xs font-bold text-zinc-300 mb-3">
                  مخطط الإنجاز اليومي خلال الأسبوع:
                </p>
                <div className="grid grid-cols-7 gap-2 items-end h-44 pt-6 px-2">
                  {weeklyReportData.dayBreakdown.map((d) => (
                    <div
                      key={d.dateKey}
                      className="flex flex-col items-center justify-end h-full gap-1.5"
                    >
                      <span className="text-[11px] font-bold text-[#22C55E]">
                        {d.completionPct}%
                      </span>
                      <div className="w-full max-w-[28px] bg-zinc-800 rounded-t-lg h-28 flex items-end overflow-hidden">
                        <div
                          className="w-full rounded-t-lg transition-all duration-300"
                          style={{
                            height: `${Math.max(10, d.completionPct)}%`,
                            backgroundColor:
                              d.completionPct >= 80
                                ? '#22C55E'
                                : d.completionPct >= 50
                                  ? '#3B82F6'
                                  : '#D4AF37',
                          }}
                        />
                      </div>
                      <span className="text-xs text-zinc-400">{d.shortLabel}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ==================== التبويب 5: التحديات والقوالب (Challenges & Templates - Package 3) ==================== */}
        {activeTab === 'challenges' && (
          <div className="space-y-6">
            {/* الاسم المستعار البسيط + الانضمام برمز التحدي أو إنشاء تحدي جديد */}
            <section className="rounded-2xl bg-[#1A1A1C] border border-[#D4AF37]/40 p-5 shadow-lg">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37]/15 px-2.5 py-1 text-xs font-bold text-[#D4AF37]">
                <Users className="h-3.5 w-3.5" />
                <span>تحديات الأصدقاء المباشرة</span>
              </span>
              <h2 className="mt-2 font-display text-2xl font-black text-white">
                نافس أصدقاءك بالاسم المستعار ورمز التحدي
              </h2>
              <p className="text-xs text-zinc-400">
                لا حاجة لتعقيد الحسابات: أدخل اسمك المستعار ورمز التحدي للانضمام أو أنشئ تحدياً جديداً وشارك الرابط
              </p>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* بطاقة الاسم المستعار والانضمام برمز */}
                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-4 space-y-3">
                  <label className="block text-xs font-bold text-zinc-300">
                    اسمك المستعار في التحديات:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={challengeNicknameInput}
                      onChange={(e) => setChallengeNicknameInput(e.target.value)}
                      placeholder="اسمك المستعار"
                      className="flex-1 rounded-xl bg-[#1A1A1C] border border-white/15 px-3 py-2 text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        store.updateNickname(challengeNicknameInput);
                        store.showToast('تم حفظ الاسم المستعار ✓');
                      }}
                      className="rounded-xl bg-white/10 hover:bg-white/15 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      حفظ الاسم
                    </button>
                  </div>

                  <label className="block text-xs font-bold text-zinc-300 pt-1">
                    الانضمام عبر رمز التحدي (Challenge Code):
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value)}
                      placeholder="مثال: RTN-770"
                      className="flex-1 rounded-xl bg-[#1A1A1C] border border-white/15 px-3 py-2 text-sm text-white uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        store.joinChallengeByCode(joinCodeInput, challengeNicknameInput);
                        setJoinCodeInput('');
                      }}
                      className="rounded-xl bg-[#3B82F6] px-4 py-2 text-xs font-extrabold text-white hover:brightness-110 cursor-pointer"
                    >
                      انضمام
                    </button>
                  </div>
                </div>

                {/* بطاقة إنشاء تحدي جديد (3 أنواع) */}
                <div className="rounded-xl bg-[#0F0F10] border border-white/10 p-4 space-y-2.5">
                  <p className="text-xs font-bold text-zinc-300">إنشاء تحدي جديد ودعوة الأصدقاء:</p>
                  <button
                    type="button"
                    onClick={() => store.createChallenge('7_days_routine', challengeNicknameInput)}
                    className="w-full flex items-center justify-between rounded-xl bg-[#1A1A1C] hover:bg-white/5 border border-[#D4AF37]/40 px-3.5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <span>🔥 تحدي روتين 7 أيام</span>
                    <span className="text-[#D4AF37]">إنشاء +</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => store.createChallenge('30_days_sport', challengeNicknameInput)}
                    className="w-full flex items-center justify-between rounded-xl bg-[#1A1A1C] hover:bg-white/5 border border-[#22C55E]/40 px-3.5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <span>💪 تحدي رياضة 30 يوم</span>
                    <span className="text-[#22C55E]">إنشاء +</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => store.createChallenge('1_juz_khatma', challengeNicknameInput)}
                    className="w-full flex items-center justify-between rounded-xl bg-[#1A1A1C] hover:bg-white/5 border border-[#3B82F6]/40 px-3.5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <span>📖 تحدي ختم جزء قرآن</span>
                    <span className="text-[#3B82F6]">إنشاء +</span>
                  </button>
                </div>
              </div>
            </section>

            {/* قائمة التحديات النشطة ولوحة المتصدرين (Leaderboard) */}
            <div className="space-y-4">
              {state.challenges.map((ch) => (
                <section
                  key={ch.id}
                  className="rounded-2xl bg-[#1A1A1C] border border-white/10 p-5 shadow-lg"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-white/10">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-lg font-black text-white">{ch.title}</h3>
                        <span className="rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-2.5 py-0.5 text-xs font-extrabold text-[#D4AF37]">
                          الرمز: {ch.code}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        الهدف: {ch.targetValue} {ch.unit} • يرسل إشعاراً فورياً عند تخطي صديق لك أو عند فوزك
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const shareUrl = `${window.location.origin}/?challenge=${ch.code}`;
                          if (navigator.clipboard) {
                            void navigator.clipboard.writeText(
                              `انضم معي إلى "${ch.title}" في تطبيق Routine Pro عبر الرمز: ${ch.code} أو الرابط: ${shareUrl}`
                            );
                          }
                          store.showToast(`تم نسخ رابط ورمز الدعوة (${ch.code}) 📋`);
                        }}
                        className="flex items-center gap-1.5 rounded-xl bg-[#0F0F10] border border-white/15 px-3 py-2 text-xs font-bold text-zinc-200 hover:border-[#D4AF37] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>نسخ رابط/رمز الدعوة</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => store.advanceMyChallengeProgress(ch.id)}
                        className="rounded-xl bg-[#22C55E] px-3.5 py-2 text-xs font-black text-[#0F0F10] hover:brightness-110 cursor-pointer"
                      >
                        + تسجيل تقدمي اليوم
                      </button>

                      <button
                        type="button"
                        onClick={() => store.simulateFriendPassingYou(ch.id)}
                        title="اختبار إشعار عندما يتخطاك صديق"
                        className="rounded-xl bg-amber-500/15 border border-amber-500/40 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                      >
                        اختبار تخطي صديق ⚡
                      </button>
                    </div>
                  </div>

                  {/* لوحة الصدارة (Leaderboard) */}
                  <div className="space-y-2">
                    {ch.participants.map((p, index) => {
                      const pct = Math.min(
                        100,
                        Math.round((p.progress / Math.max(1, ch.targetValue)) * 100)
                      );
                      return (
                        <div
                          key={p.id}
                          className={`flex items-center justify-between gap-3 rounded-xl p-3 border ${
                            p.isCurrentUser
                              ? 'bg-[#D4AF37]/10 border-[#D4AF37]/50'
                              : 'bg-[#0F0F10] border-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display text-xs font-black ${
                                index === 0
                                  ? 'bg-[#D4AF37] text-[#0F0F10]'
                                  : index === 1
                                    ? 'bg-zinc-300 text-[#0F0F10]'
                                    : 'bg-zinc-800 text-zinc-300'
                              }`}
                            >
                              {index + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-extrabold text-white truncate">
                                  {p.nickname}
                                </p>
                                {p.isCurrentUser && (
                                  <span className="rounded bg-[#D4AF37]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#D4AF37]">
                                    أنت
                                  </span>
                                )}
                              </div>
                              <div className="mt-1.5 h-1.5 w-full max-w-xs rounded-full bg-zinc-800 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#22C55E]"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="text-left shrink-0">
                            <p className="font-display text-sm font-black text-[#D4AF37]">
                              {p.score} نقطة
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              {p.progress} / {ch.targetValue} {ch.unit}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>

            {/* قوالب الروتين الجاهزة داخل قسم التحديات والقوالب أيضاً */}
            <section className="rounded-2xl bg-[#1A1A1C] border border-white/10 p-5 shadow-lg">
              <h3 className="font-display text-lg font-extrabold text-white mb-1">
                قوالب الروتين الجاهزة
              </h3>
              <p className="text-xs text-zinc-400 mb-4">
                اختر القالب المناسب لأسلوب حياتك لإضافة مهامه فوراً إلى جدول يومك
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {READY_TEMPLATES.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="rounded-xl bg-[#0F0F10] border border-white/10 p-4 flex flex-col justify-between"
                  >
                    <div>
                      <h4
                        className="font-display text-base font-extrabold"
                        style={{ color: tpl.accentColor }}
                      >
                        {tpl.name}
                      </h4>
                      <p className="mt-1 text-xs text-zinc-400">{tpl.subtitle}</p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {tpl.tasks.map((t, i) => (
                          <span
                            key={i}
                            className="rounded-lg bg-[#1A1A1C] px-2 py-1 text-xs text-zinc-300"
                          >
                            {t.title}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        store.applyRoutineTemplate(tpl);
                        setActiveTab('today');
                      }}
                      className="mt-4 w-full rounded-xl py-2.5 text-xs font-extrabold text-[#0F0F10] cursor-pointer"
                      style={{ backgroundColor: tpl.accentColor }}
                    >
                      تطبيق القالب
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* نافذة إضافة مهمة جديدة */}
      {newTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-[#1A1A1C] border border-white/15 p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
              <h3 className="font-display text-lg font-extrabold text-white">
                إضافة مهمة جديدة لليوم
              </h3>
              <button
                type="button"
                onClick={() => setNewTaskModalOpen(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewTask} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  عنوان المهمة:
                </label>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="مثال: قراءة أذكار المساء أو تمرين 20 دقيقة"
                  className="w-full rounded-xl bg-[#0F0F10] border border-white/15 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  القسم والنقاط المكتسبة:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(CATEGORY_META) as ProTaskCategory[]).map((catKey) => {
                    const meta = CATEGORY_META[catKey];
                    const selected = newTaskCategory === catKey;
                    return (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => setNewTaskCategory(catKey)}
                        className={`rounded-xl p-2.5 text-right border text-xs font-bold transition cursor-pointer ${
                          selected ? 'border-white text-white' : 'border-white/10 text-zinc-400'
                        }`}
                        style={{
                          backgroundColor: selected ? meta.bgSoft : '#0F0F10',
                        }}
                      >
                        <p style={{ color: meta.color }}>{meta.label}</p>
                        <p className="text-[11px] text-zinc-300 mt-0.5">+{meta.points} نقطة</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  الوقت المفضل:
                </label>
                <input
                  type="time"
                  value={newTaskTime}
                  onChange={(e) => setNewTaskTime(e.target.value)}
                  className="w-full rounded-xl bg-[#0F0F10] border border-white/15 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewTaskModalOpen(false)}
                  className="rounded-xl bg-zinc-800 px-4 py-2.5 text-xs font-bold text-zinc-300 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#D4AF37] px-5 py-2.5 text-xs font-black text-[#0F0F10] cursor-pointer"
                >
                  حفظ المهمة +
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* نافذة بطاقة الإنجاز اليومي القابلة للمشاركة (Daily Achievement Card - Package 2.3) */}
      {dailyShareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-[#1A1A1C] border-2 border-[#D4AF37] p-6 shadow-2xl text-center relative">
            <button
              type="button"
              onClick={() => setDailyShareModalOpen(false)}
              className="absolute top-4 left-4 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/15 px-3 py-1 text-xs font-extrabold text-[#D4AF37]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Routine Pro • بطاقة إنجازي اليومي</span>
            </span>

            <h3 className="mt-3 font-display text-2xl font-black text-white">{state.nickname}</h3>
            <p className="text-xs text-zinc-400">
              {arabicDateFormatted.gregorian} • {arabicDateFormatted.hijri}
            </p>

            {/* دائرة الإنجاز */}
            <div className="my-6 mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-full bg-[#0F0F10] border-4 border-[#22C55E] shadow-[0_0_30px_rgba(34,197,94,0.25)]">
              <span className="font-display text-4xl font-black text-white">
                {todayTaskStats.percent}%
              </span>
              <span className="text-[11px] font-bold text-[#22C55E]">إنجاز اليوم</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="rounded-2xl bg-[#0F0F10] border border-[#D4AF37]/30 p-3.5">
                <p className="text-xs text-zinc-400">نقاط اليوم</p>
                <p className="mt-1 font-display text-2xl font-black text-[#D4AF37]">
                  +{todayPoints} نقطة
                </p>
              </div>
              <div className="rounded-2xl bg-[#0F0F10] border border-amber-500/30 p-3.5">
                <p className="text-xs text-zinc-400">سلسلة الالتزام</p>
                <p className="mt-1 font-display text-2xl font-black text-amber-400">
                  🔥 {state.streakDays} أيام
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleDownloadDailyCardImage}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89020] py-3 px-4 text-xs sm:text-sm font-black text-[#0F0F10] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>تحميل البطاقة كصورة PNG</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const text = `إنجازي اليوم في Routine Pro 🔥:\n✅ نسبة الإنجاز: ${todayTaskStats.percent}%\n⭐ نقاط اليوم: +${todayPoints} نقطة\n🔥 السلسلة: ${state.streakDays} أيام متتالية`;
                  if (navigator.clipboard) {
                    void navigator.clipboard.writeText(text);
                  }
                  store.showToast('تم نسخ نص بطاقة الإنجاز للمشاركة 📋');
                }}
                className="rounded-xl bg-[#0F0F10] border border-white/15 py-3 px-4 text-xs font-bold text-zinc-200 hover:border-[#D4AF37] cursor-pointer"
              >
                نسخ النص
              </button>
            </div>
          </div>
        </div>
      )}

      {/* شريط التنقل السفلي الثابت (Bottom Navigation): اليوم | الختمة | التسبيح | التقارير | التحديات */}
      <nav
        aria-label="التنقل الرئيسي"
        className="fixed bottom-0 inset-x-0 z-40 bg-[#0F0F10]/95 backdrop-blur-lg border-t border-white/10"
      >
        <div className="mx-auto max-w-xl px-2 py-2 grid grid-cols-5 gap-1">
          {[
            { id: 'today' as ProTab, label: 'اليوم', icon: Target, accent: '#22C55E' },
            { id: 'khatma' as ProTab, label: 'الختمة', icon: BookOpen, accent: '#D4AF37' },
            { id: 'tasbeeh' as ProTab, label: 'التسبيح', icon: Sparkles, accent: '#D4AF37' },
            { id: 'reports' as ProTab, label: 'التقارير', icon: TrendingUp, accent: '#3B82F6' },
            { id: 'challenges' as ProTab, label: 'التحديات', icon: Trophy, accent: '#D4AF37' },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center rounded-xl py-2 px-1 transition cursor-pointer ${
                  active ? 'bg-[#1A1A1C] text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon
                  className="h-5 w-5 mb-1 transition-transform"
                  style={{
                    color: active ? item.accent : undefined,
                    transform: active ? 'scale(1.12)' : undefined,
                  }}
                />
                <span
                  className="text-xs font-extrabold"
                  style={{ color: active ? item.accent : undefined }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
