import { useCallback, useEffect, useMemo, useState } from 'react';
import { toDateKey } from '../data/defaults';
import { triggerTasbeehSensoryFeedback } from '../utils/tasbeehFeedback';

export type ProTab = 'today' | 'khatma' | 'tasbeeh' | 'reports' | 'challenges';
export type ProTaskCategory = 'worship' | 'sport' | 'health' | 'productivity';
export type KhatmaPlanDays = 30 | 90 | 180 | 365;

export interface ProTask {
  id: string;
  title: string;
  category: ProTaskCategory;
  points: number;
  time?: string;
  completedByDate: Record<string, boolean>;
}

export interface DhikrItem {
  id: string;
  text: string;
  dailyGoal: number;
  isCustom?: boolean;
}

export interface SleepRecord {
  sleepTime: string; // HH:mm
  wakeTime: string; // HH:mm
  totalHours: number;
  quality: 1 | 2 | 3 | 4 | 5;
  pointsAwarded: boolean;
}

export interface ChallengeParticipant {
  id: string;
  nickname: string;
  score: number;
  progress: number;
  isCurrentUser?: boolean;
}

export interface FriendChallenge {
  id: string;
  type: '7_days_routine' | '30_days_sport' | '1_juz_khatma';
  title: string;
  targetValue: number;
  unit: string;
  code: string;
  createdAt: string;
  participants: ChallengeParticipant[];
}

export interface ProNotificationItem {
  id: string;
  title: string;
  body: string;
  type: 'challenge' | 'report' | 'reminder' | 'badge';
  createdAt: string;
  read: boolean;
}

export interface RoutineTemplateDef {
  id: string;
  name: string;
  subtitle: string;
  accentColor: string;
  tasks: { title: string; category: ProTaskCategory; time: string }[];
}

export interface RoutineProState {
  nickname: string;
  streakDays: number;
  bonusPoints: number;
  tasks: ProTask[];
  khatma: {
    planDays: KhatmaPlanDays;
    completedPages: number;
    missedWirdsCount: number;
    khatmaStreak: number;
    reminderTime: string;
    reminderEnabled: boolean;
    dailyPagesByDate: Record<string, number>;
    lastCompletedDate?: string;
  };
  tasbeeh: {
    activeDhikrId: string;
    items: DhikrItem[];
    countsByDate: Record<string, Record<string, number>>;
  };
  water: {
    dailyGoal: number;
    cupsByDate: Record<string, number>;
    reminderEvery2Hours: boolean;
  };
  sleep: {
    reminder30MinBefore: boolean;
    bedtimeTarget: string;
    recordsByDate: Record<string, SleepRecord>;
  };
  challenges: FriendChallenge[];
  notifications: ProNotificationItem[];
}

export const CATEGORY_META: Record<
  ProTaskCategory,
  { label: string; points: number; color: string; bgSoft: string }
> = {
  worship: {
    label: 'عبادة وأذكار',
    points: 20,
    color: '#D4AF37',
    bgSoft: 'rgba(212, 175, 55, 0.14)',
  },
  sport: {
    label: 'رياضة ونشاط',
    points: 15,
    color: '#22C55E',
    bgSoft: 'rgba(34, 197, 94, 0.14)',
  },
  health: {
    label: 'صحة وعناية',
    points: 10,
    color: '#22C55E',
    bgSoft: 'rgba(34, 197, 94, 0.14)',
  },
  productivity: {
    label: 'إنتاجية وعمل',
    points: 10,
    color: '#3B82F6',
    bgSoft: 'rgba(59, 130, 246, 0.14)',
  },
};

export const READY_TEMPLATES: RoutineTemplateDef[] = [
  {
    id: 'tpl_merchant',
    name: 'روتين التاجر',
    subtitle: 'انضباط صباحي، إدارة أعمال، وورد يومي متوازن',
    accentColor: '#D4AF37',
    tasks: [
      { title: 'أذكار صباح', category: 'worship', time: '05:30' },
      { title: 'مراجعة مهام', category: 'productivity', time: '08:00' },
      { title: 'رياضة خفيفة', category: 'sport', time: '17:00' },
      { title: 'قراءة 10 صفحات', category: 'productivity', time: '20:30' },
      { title: 'مراجعة مصاريف', category: 'productivity', time: '21:30' },
    ],
  },
  {
    id: 'tpl_student',
    name: 'روتين الطالب',
    subtitle: 'تركيز دراسي عالٍ مع المحافظة على الصلاة والنشاط',
    accentColor: '#3B82F6',
    tasks: [
      { title: 'مذاكرة', category: 'productivity', time: '16:00' },
      { title: 'صلاة', category: 'worship', time: '12:15' },
      { title: 'رياضة', category: 'sport', time: '18:00' },
      { title: 'نوم مبكر', category: 'health', time: '22:30' },
    ],
  },
  {
    id: 'tpl_athlete',
    name: 'روتين الرياضي',
    subtitle: 'ترطيب مثالي، تمرين يومي، واستشفاء بالنوم الكافي',
    accentColor: '#22C55E',
    tasks: [
      { title: 'ماء (8 أكواب)', category: 'health', time: '09:00' },
      { title: 'تمرين', category: 'sport', time: '17:30' },
      { title: 'نوم 8 ساعات', category: 'health', time: '22:00' },
    ],
  },
  {
    id: 'tpl_ramadan',
    name: 'روتين رمضان',
    subtitle: 'ختمة القرآن، قيام التراويح، الدعاء، وبركة السحور',
    accentColor: '#D4AF37',
    tasks: [
      { title: 'ختمة', category: 'worship', time: '16:30' },
      { title: 'تراويح', category: 'worship', time: '20:30' },
      { title: 'دعاء', category: 'worship', time: '18:00' },
      { title: 'سحور', category: 'health', time: '03:45' },
    ],
  },
];

const STORAGE_KEY = 'routine_pro_complete_state_v1';

export function calculateSleepHours(sleepTime: string, wakeTime: string): number {
  const [sh, sm] = (sleepTime || '23:00').split(':').map(Number);
  const [wh, wm] = (wakeTime || '06:30').split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(wh)) return 7.5;
  const startMin = sh * 60 + (sm || 0);
  let endMin = wh * 60 + (wm || 0);
  if (endMin <= startMin) {
    endMin += 24 * 60;
  }
  return Math.round(((endMin - startMin) / 60) * 10) / 10;
}

export function getLast7DateKeys(): { dateKey: string; dayLabel: string; shortLabel: string }[] {
  const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const shortNames = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
  const result: { dateKey: string; dayLabel: string; shortLabel: string }[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dk = toDateKey(d);
    const dow = d.getDay();
    result.push({
      dateKey: dk,
      dayLabel: dayNames[dow],
      shortLabel: shortNames[dow],
    });
  }
  return result;
}

function createInitialState(): RoutineProState {
  const last7 = getLast7DateKeys();
  const todayKey = last7[last7.length - 1].dateKey;

  const samplePagesByDate: Record<string, number> = {};
  const sampleWaterByDate: Record<string, number> = {};
  const sampleSleepByDate: Record<string, SleepRecord> = {};
  const sampleTasbeehByDate: Record<string, Record<string, number>> = {};

  const pageHistory = [20, 18, 20, 22, 20, 20, 20];
  const waterHistory = [7, 8, 6, 8, 8, 7, 6];
  const sleepHistory = [7.5, 8, 6.5, 7.5, 8, 7, 7.5];

  last7.forEach((item, idx) => {
    samplePagesByDate[item.dateKey] = pageHistory[idx];
    sampleWaterByDate[item.dateKey] = waterHistory[idx];
    sampleSleepByDate[item.dateKey] = {
      sleepTime: '23:00',
      wakeTime: '06:30',
      totalHours: sleepHistory[idx],
      quality: idx % 2 === 0 ? 5 : 4,
      pointsAwarded: true,
    };
    sampleTasbeehByDate[item.dateKey] = {
      dhikr_subhanallah: idx === 6 ? 66 : 100,
      dhikr_alhamdulillah: idx === 6 ? 33 : 100,
      dhikr_allahuakbar: idx === 6 ? 33 : 100,
      dhikr_lailaha: 50,
      dhikr_astaghfirullah: idx === 6 ? 70 : 100,
    };
  });

  const buildCompletedMap = (pattern: boolean[]) => {
    const map: Record<string, boolean> = {};
    last7.forEach((d, idx) => {
      map[d.dateKey] = Boolean(pattern[idx]);
    });
    return map;
  };

  return {
    nickname: 'بطل الإنجاز',
    streakDays: 7,
    bonusPoints: 40,
    tasks: [
      {
        id: 'task_1',
        title: 'صلاة الفجر وأذكار الصباح',
        category: 'worship',
        points: 20,
        time: '05:15',
        completedByDate: buildCompletedMap([true, true, true, true, true, true, true]),
      },
      {
        id: 'task_2',
        title: 'قراءة ورد القرآن اليومي (20 صفحة)',
        category: 'worship',
        points: 20,
        time: '06:00',
        completedByDate: buildCompletedMap([true, true, true, true, true, true, true]),
      },
      {
        id: 'task_3',
        title: 'تمرين رياضي صباحي (30 دقيقة)',
        category: 'sport',
        points: 15,
        time: '07:30',
        completedByDate: buildCompletedMap([true, false, true, true, true, true, true]),
      },
      {
        id: 'task_4',
        title: 'جلسة عمل عميق وإنجاز الأولويات',
        category: 'productivity',
        points: 10,
        time: '09:30',
        completedByDate: buildCompletedMap([true, true, true, true, true, true, false]),
      },
      {
        id: 'task_5',
        title: 'شرب 8 أكواب ماء ونوم صحي مبكر',
        category: 'health',
        points: 10,
        time: '21:30',
        completedByDate: buildCompletedMap([true, true, false, true, true, true, false]),
      },
    ],
    khatma: {
      planDays: 30,
      completedPages: 140,
      missedWirdsCount: 1,
      khatmaStreak: 7,
      reminderTime: '20:00',
      reminderEnabled: true,
      dailyPagesByDate: samplePagesByDate,
      lastCompletedDate: todayKey,
    },
    tasbeeh: {
      activeDhikrId: 'dhikr_subhanallah',
      items: [
        { id: 'dhikr_subhanallah', text: 'سبحان الله', dailyGoal: 100 },
        { id: 'dhikr_alhamdulillah', text: 'الحمد لله', dailyGoal: 100 },
        { id: 'dhikr_allahuakbar', text: 'الله أكبر', dailyGoal: 100 },
        { id: 'dhikr_lailaha', text: 'لا إله إلا الله', dailyGoal: 100 },
        { id: 'dhikr_astaghfirullah', text: 'أستغفر الله', dailyGoal: 100 },
      ],
      countsByDate: sampleTasbeehByDate,
    },
    water: {
      dailyGoal: 8,
      cupsByDate: sampleWaterByDate,
      reminderEvery2Hours: true,
    },
    sleep: {
      reminder30MinBefore: true,
      bedtimeTarget: '23:00',
      recordsByDate: sampleSleepByDate,
    },
    challenges: [
      {
        id: 'ch_1',
        type: '7_days_routine',
        title: 'تحدي روتين 7 أيام',
        targetValue: 7,
        unit: 'أيام',
        code: 'RTN-770',
        createdAt: todayKey,
        participants: [
          { id: 'p_me', nickname: 'بطل الإنجاز', score: 340, progress: 6, isCurrentUser: true },
          { id: 'p_2', nickname: 'أحمد الملتزم', score: 320, progress: 6 },
          { id: 'p_3', nickname: 'خالد الطموح', score: 270, progress: 5 },
        ],
      },
      {
        id: 'ch_2',
        type: '30_days_sport',
        title: 'تحدي رياضة 30 يوم',
        targetValue: 30,
        unit: 'تمرين',
        code: 'SPT-300',
        createdAt: todayKey,
        participants: [
          { id: 'p_2', nickname: 'سالم الرياضي', score: 420, progress: 14 },
          { id: 'p_me', nickname: 'بطل الإنجاز', score: 390, progress: 13, isCurrentUser: true },
          { id: 'p_4', nickname: 'ياسر', score: 310, progress: 10 },
        ],
      },
      {
        id: 'ch_3',
        type: '1_juz_khatma',
        title: 'تحدي ختم جزء قرآن',
        targetValue: 20,
        unit: 'صفحة',
        code: 'QRN-1JZ',
        createdAt: todayKey,
        participants: [
          { id: 'p_me', nickname: 'بطل الإنجاز', score: 400, progress: 20, isCurrentUser: true },
          { id: 'p_5', nickname: 'عمر', score: 360, progress: 18 },
        ],
      },
    ],
    notifications: [
      {
        id: 'notif_1',
        title: 'التقرير الأسبوعي جاهز 📊',
        body: 'يتم توليد تقريرك الأسبوعي كل جمعة الساعة 8:00 مساءً. راجع أداءك الآن!',
        type: 'report',
        createdAt: 'الجمعة 8:00 م',
        read: false,
      },
      {
        id: 'notif_2',
        title: 'سلسلة التزام رائعة 🔥',
        body: 'أتممت 7 أيام متتالية من الالتزام! تم فتح شارة 7 أيام.',
        type: 'badge',
        createdAt: 'اليوم',
        read: false,
      },
    ],
  };
}

export function useRoutineProStore() {
  const todayKey = toDateKey(new Date());

  const [state, setState] = useState<RoutineProState>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.tasks) && parsed.khatma && parsed.tasbeeh) {
          if (!window.localStorage.getItem('routine_pro_notif_pulse_v1')) {
            window.localStorage.setItem('routine_pro_notif_pulse_v1', '1');
            if (Array.isArray(parsed.notifications) && parsed.notifications.length > 0) {
              parsed.notifications = parsed.notifications.map((n: ProNotificationItem) => ({
                ...n,
                read: false,
              }));
            }
          }
          return parsed;
        }
      }
    } catch {}
    return createInitialState();
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [milestoneBanner, setMilestoneBanner] = useState<{
    count: number;
    dhikrText: string;
  } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const pushNotification = useCallback(
    (title: string, body: string, type: ProNotificationItem['type'] = 'challenge') => {
      setState((prev) => ({
        ...prev,
        notifications: [
          {
            id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title,
            body,
            type,
            createdAt: 'الآن',
            read: false,
          },
          ...prev.notifications.slice(0, 19),
        ],
      }));
    },
    []
  );

  // إشعار التقرير الأسبوعي التلقائي يوم الجمعة الساعة 8 مساءً
  useEffect(() => {
    const now = new Date();
    if (now.getDay() === 5 && now.getHours() >= 20) {
      const fridayFlagKey = `routine_pro_friday_report_${todayKey}`;
      try {
        if (!window.localStorage.getItem(fridayFlagKey)) {
          window.localStorage.setItem(fridayFlagKey, '1');
          pushNotification(
            'تقرير الجمعة الأسبوعي (8:00 م) 📊',
            'تم إصدار تقريرك الأسبوعي تلقائياً! اضغط على تبويب التقارير لمراجعة إنجازاتك.',
            'report'
          );
        }
      } catch {}
    }
  }, [todayKey, pushNotification]);

  // حساب نقاط يوم محدد
  const getPointsForDate = useCallback(
    (dateKey: string): number => {
      const taskPoints = state.tasks.reduce((acc, task) => {
        return acc + (task.completedByDate[dateKey] ? task.points : 0);
      }, 0);
      const waterCups = state.water.cupsByDate[dateKey] ?? 0;
      const waterPoints = waterCups * 5;
      const sleepRec = state.sleep.recordsByDate[dateKey];
      const sleepPoints =
        sleepRec && (sleepRec.totalHours >= 7 || sleepRec.quality >= 4) ? 20 : 0;
      return taskPoints + waterPoints + sleepPoints;
    },
    [state.tasks, state.water.cupsByDate, state.sleep.recordsByDate]
  );

  const todayPoints = useMemo(() => getPointsForDate(todayKey), [getPointsForDate, todayKey]);

  const totalPoints = useMemo(() => {
    const last7 = getLast7DateKeys();
    const weekSum = last7.reduce((sum, d) => sum + getPointsForDate(d.dateKey), 0);
    return weekSum + (state.bonusPoints || 0);
  }, [getPointsForDate, state.bonusPoints]);

  const userLevel = useMemo(() => {
    if (totalPoints >= 1200) {
      return { name: 'أسطورة', nextAt: 2000, progress: 100, color: '#D4AF37' };
    }
    if (totalPoints >= 600) {
      return {
        name: 'محترف',
        nextAt: 1200,
        progress: Math.round(((totalPoints - 600) / 600) * 100),
        color: '#3B82F6',
      };
    }
    if (totalPoints >= 200) {
      return {
        name: 'ملتزم',
        nextAt: 600,
        progress: Math.round(((totalPoints - 200) / 400) * 100),
        color: '#22C55E',
      };
    }
    return {
      name: 'مبتدئ',
      nextAt: 200,
      progress: Math.round((totalPoints / 200) * 100),
      color: '#D4AF37',
    };
  }, [totalPoints]);

  // إحصائيات التسبيح (اليوم / الأسبوع / الشهر)
  const tasbeehStats = useMemo(() => {
    const todayCounts = state.tasbeeh.countsByDate[todayKey] ?? {};
    const todayTotal = Object.values(todayCounts).reduce((a, b) => a + b, 0);

    const last7 = getLast7DateKeys();
    const weekTotal = last7.reduce((sum, d) => {
      const map = state.tasbeeh.countsByDate[d.dateKey] ?? {};
      return sum + Object.values(map).reduce((a, b) => a + b, 0);
    }, 0);

    const monthTotal = Object.values(state.tasbeeh.countsByDate).reduce((sum, map) => {
      return sum + Object.values(map).reduce((a, b) => a + b, 0);
    }, 0);

    return { todayTotal, weekTotal, monthTotal };
  }, [state.tasbeeh.countsByDate, todayKey]);

  // الشارات (Badges)
  const badges = useMemo(() => {
    const todayWater = state.water.cupsByDate[todayKey] ?? 0;
    const anyDayWaterGoal = Object.values(state.water.cupsByDate).some(
      (c) => c >= state.water.dailyGoal
    );

    return [
      {
        id: 'badge_7_days',
        title: 'سلسلة 7 أيام التزام',
        description: 'الالتزام بالروتين اليومي لمدة 7 أيام متتالية دون انقطاع',
        unlocked: state.streakDays >= 7,
        progressText: `${Math.min(7, state.streakDays)} / 7 أيام`,
        accent: '#D4AF37',
      },
      {
        id: 'badge_30_days',
        title: 'أسطورة 30 يوماً',
        description: 'مواصلة الالتزام اليومي لمدة 30 يوماً كاملة',
        unlocked: state.streakDays >= 30,
        progressText: `${Math.min(30, state.streakDays)} / 30 يوماً`,
        accent: '#D4AF37',
      },
      {
        id: 'badge_1_juz',
        title: 'ختم جزء كامل',
        description: 'إتمام قراءة جزء كامل (20 صفحة فأكثر) في خطة الختمة',
        unlocked: state.khatma.completedPages >= 20,
        progressText: `${Math.min(20, state.khatma.completedPages)} / 20 صفحة`,
        accent: '#D4AF37',
      },
      {
        id: 'badge_1000_tasbeeh',
        title: 'ذاكر 1000 تسبيحة',
        description: 'الوصول إلى 1000 تسبيحة في عداد الأذكار',
        unlocked: tasbeehStats.monthTotal >= 1000,
        progressText: `${Math.min(1000, tasbeehStats.monthTotal)} / 1000 تسبيحة`,
        accent: '#D4AF37',
      },
      {
        id: 'badge_water_hero',
        title: 'بطل الماء والترطيب',
        description: 'تحقيق هدف شرب الماء اليومي بالكامل (8 أكواب)',
        unlocked: todayWater >= state.water.dailyGoal || anyDayWaterGoal,
        progressText: `${Math.min(state.water.dailyGoal, todayWater)} / ${state.water.dailyGoal} أكواب اليوم`,
        accent: '#22C55E',
      },
    ];
  }, [
    state.streakDays,
    state.khatma.completedPages,
    state.water.cupsByDate,
    state.water.dailyGoal,
    tasbeehStats.monthTotal,
    todayKey,
  ]);

  // المهام (Tasks)
  const toggleTask = useCallback(
    (taskId: string, dateKey = todayKey) => {
      setState((prev) => {
        const updated = prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const nextDone = !t.completedByDate[dateKey];
          return {
            ...t,
            completedByDate: {
              ...t.completedByDate,
              [dateKey]: nextDone,
            },
          };
        });
        return { ...prev, tasks: updated };
      });
    },
    [todayKey]
  );

  const addTask = useCallback(
    (title: string, category: ProTaskCategory, time = '09:00') => {
      const clean = title.trim();
      if (!clean) return;
      const meta = CATEGORY_META[category];
      const newTask: ProTask = {
        id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: clean,
        category,
        points: meta.points,
        time,
        completedByDate: { [todayKey]: false },
      };
      setState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));
      showToast(`تمت إضافة المهمة (+${meta.points} نقطة عند الإنجاز) ✓`);
    },
    [todayKey, showToast]
  );

  const updateTask = useCallback(
    (taskId: string, patch: { title?: string; category?: ProTaskCategory; time?: string }) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const nextCategory = patch.category ?? t.category;
          return {
            ...t,
            title: patch.title !== undefined ? patch.title.trim() || t.title : t.title,
            category: nextCategory,
            points: CATEGORY_META[nextCategory].points,
            time: patch.time !== undefined ? patch.time : t.time,
          };
        }),
      }));
      showToast('تم تحديث المهمة ✓');
    },
    [showToast]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
      showToast('تم حذف المهمة');
    },
    [showToast]
  );

  const applyRoutineTemplate = useCallback(
    (template: RoutineTemplateDef) => {
      setState((prev) => {
        const existingTitles = new Set(prev.tasks.map((t) => t.title.trim()));
        const addedTasks: ProTask[] = template.tasks
          .filter((item) => !existingTitles.has(item.title.trim()))
          .map((item, idx) => ({
            id: `tpl_${template.id}_${Date.now()}_${idx}`,
            title: item.title,
            category: item.category,
            points: CATEGORY_META[item.category].points,
            time: item.time,
            completedByDate: { [todayKey]: false },
          }));

        return {
          ...prev,
          tasks: [...addedTasks, ...prev.tasks],
        };
      });
      showToast(`تم تطبيق "${template.name}" وإضافة مهامه لليوم ✓`);
    },
    [todayKey, showToast]
  );

  // الختمة (Quran Khatma)
  const setKhatmaPlan = useCallback(
    (planDays: KhatmaPlanDays) => {
      setState((prev) => ({
        ...prev,
        khatma: {
          ...prev.khatma,
          planDays,
        },
      }));
      showToast(`تم اعتماد خطة ختمة ${planDays} يوماً ✓`);
    },
    [showToast]
  );

  const completeTodayWird = useCallback(() => {
    setState((prev) => {
      const pagesPerDay = Math.ceil(604 / prev.khatma.planDays);
      const nextPages = Math.min(604, prev.khatma.completedPages + pagesPerDay);
      const currentTodayPages = prev.khatma.dailyPagesByDate[todayKey] ?? 0;
      const nextStreak =
        prev.khatma.lastCompletedDate === todayKey
          ? prev.khatma.khatmaStreak
          : prev.khatma.khatmaStreak + 1;

      return {
        ...prev,
        bonusPoints: (prev.bonusPoints || 0) + 20,
        khatma: {
          ...prev.khatma,
          completedPages: nextPages,
          khatmaStreak: nextStreak,
          lastCompletedDate: todayKey,
          dailyPagesByDate: {
            ...prev.khatma.dailyPagesByDate,
            [todayKey]: currentTodayPages + pagesPerDay,
          },
        },
      };
    });
    showToast('تقبل الله! أتممت ورد اليوم (+20 نقطة عبادة) 🎉');
  }, [todayKey, showToast]);

  const compensateMissedWird = useCallback(() => {
    setState((prev) => {
      const pagesPerDay = Math.ceil(604 / prev.khatma.planDays);
      const nextPages = Math.min(604, prev.khatma.completedPages + pagesPerDay);
      const currentTodayPages = prev.khatma.dailyPagesByDate[todayKey] ?? 0;
      return {
        ...prev,
        bonusPoints: (prev.bonusPoints || 0) + 20,
        khatma: {
          ...prev.khatma,
          completedPages: nextPages,
          missedWirdsCount: Math.max(0, prev.khatma.missedWirdsCount - 1),
          dailyPagesByDate: {
            ...prev.khatma.dailyPagesByDate,
            [todayKey]: currentTodayPages + pagesPerDay,
          },
        },
      };
    });
    showToast('تم تعويض ورد فائت بنجاح (+20 نقطة عبادة) ✨');
  }, [todayKey, showToast]);

  const updateKhatmaReminder = useCallback((reminderTime: string, reminderEnabled: boolean) => {
    setState((prev) => ({
      ...prev,
      khatma: {
        ...prev.khatma,
        reminderTime,
        reminderEnabled,
      },
    }));
  }, []);

  // التسبيح (Tasbeeh Counter)
  const selectDhikr = useCallback((dhikrId: string) => {
    setState((prev) => ({
      ...prev,
      tasbeeh: {
        ...prev.tasbeeh,
        activeDhikrId: dhikrId,
      },
    }));
  }, []);

  const incrementTasbeeh = useCallback(
    (dhikrId?: string) => {
      setState((prev) => {
        const targetId = dhikrId ?? prev.tasbeeh.activeDhikrId;
        const dhikrItem =
          prev.tasbeeh.items.find((i) => i.id === targetId) ?? prev.tasbeeh.items[0];
        const todayMap = prev.tasbeeh.countsByDate[todayKey] ?? {};
        const prevCount = todayMap[dhikrItem.id] ?? 0;
        const nextCount = prevCount + 1;

        const hit33 = nextCount % 33 === 0;
        const hit100 = nextCount % 100 === 0;
        triggerTasbeehSensoryFeedback({ completed: hit33 || hit100 });

        if (hit100 || hit33) {
          setMilestoneBanner({
            count: nextCount,
            dhikrText: dhikrItem.text,
          });
          window.setTimeout(() => setMilestoneBanner(null), 2200);
        }

        const extraBonus = hit100 ? 20 : hit33 ? 10 : 0;

        return {
          ...prev,
          bonusPoints: (prev.bonusPoints || 0) + extraBonus,
          tasbeeh: {
            ...prev.tasbeeh,
            countsByDate: {
              ...prev.tasbeeh.countsByDate,
              [todayKey]: {
                ...todayMap,
                [dhikrItem.id]: nextCount,
              },
            },
          },
        };
      });
    },
    [todayKey]
  );

  const resetTodayDhikrCount = useCallback(
    (dhikrId?: string) => {
      setState((prev) => {
        const targetId = dhikrId ?? prev.tasbeeh.activeDhikrId;
        const todayMap = prev.tasbeeh.countsByDate[todayKey] ?? {};
        return {
          ...prev,
          tasbeeh: {
            ...prev.tasbeeh,
            countsByDate: {
              ...prev.tasbeeh.countsByDate,
              [todayKey]: {
                ...todayMap,
                [targetId]: 0,
              },
            },
          },
        };
      });
      showToast('تم تصفير عداد الذكر الحالي');
    },
    [todayKey, showToast]
  );

  const addCustomDhikr = useCallback(
    (text: string, dailyGoal: number) => {
      const clean = text.trim();
      if (!clean) return;
      const safeGoal = Math.max(10, Math.min(10000, Math.round(dailyGoal) || 100));
      const newItem: DhikrItem = {
        id: `dhikr_custom_${Date.now()}`,
        text: clean,
        dailyGoal: safeGoal,
        isCustom: true,
      };
      setState((prev) => ({
        ...prev,
        tasbeeh: {
          ...prev.tasbeeh,
          activeDhikrId: newItem.id,
          items: [...prev.tasbeeh.items, newItem],
        },
      }));
      showToast(`تمت إضافة الذكر "${clean}" بهدف ${safeGoal} يومياً ✓`);
    },
    [showToast]
  );

  const updateDhikrGoal = useCallback((dhikrId: string, dailyGoal: number) => {
    const safeGoal = Math.max(10, Math.min(10000, Math.round(dailyGoal) || 100));
    setState((prev) => ({
      ...prev,
      tasbeeh: {
        ...prev.tasbeeh,
        items: prev.tasbeeh.items.map((item) =>
          item.id === dhikrId ? { ...item, dailyGoal: safeGoal } : item
        ),
      },
    }));
  }, []);

  const deleteCustomDhikr = useCallback((dhikrId: string) => {
    setState((prev) => {
      const remaining = prev.tasbeeh.items.filter((i) => i.id !== dhikrId);
      if (remaining.length === 0) return prev;
      return {
        ...prev,
        tasbeeh: {
          ...prev.tasbeeh,
          activeDhikrId:
            prev.tasbeeh.activeDhikrId === dhikrId
              ? remaining[0].id
              : prev.tasbeeh.activeDhikrId,
          items: remaining,
        },
      };
    });
  }, []);

  // الماء والنوم (Water & Sleep)
  const adjustWater = useCallback(
    (delta: number, dateKey = todayKey) => {
      setState((prev) => {
        const current = prev.water.cupsByDate[dateKey] ?? 0;
        const next = Math.max(0, Math.min(30, current + delta));
        return {
          ...prev,
          water: {
            ...prev.water,
            cupsByDate: {
              ...prev.water.cupsByDate,
              [dateKey]: next,
            },
          },
        };
      });
      if (delta > 0) {
        showToast('تمت إضافة كوب ماء (+5 نقاط صحة) 💧');
      }
    },
    [todayKey, showToast]
  );

  const updateWaterSettings = useCallback((dailyGoal: number, reminderEvery2Hours: boolean) => {
    setState((prev) => ({
      ...prev,
      water: {
        ...prev.water,
        dailyGoal: Math.max(4, Math.min(20, dailyGoal)),
        reminderEvery2Hours,
      },
    }));
  }, []);

  const saveSleepRecord = useCallback(
    (sleepTime: string, wakeTime: string, quality: 1 | 2 | 3 | 4 | 5, dateKey = todayKey) => {
      const totalHours = calculateSleepHours(sleepTime, wakeTime);
      const isGoodSleep = totalHours >= 7 || quality >= 4;
      setState((prev) => ({
        ...prev,
        sleep: {
          ...prev.sleep,
          bedtimeTarget: sleepTime,
          recordsByDate: {
            ...prev.sleep.recordsByDate,
            [dateKey]: {
              sleepTime,
              wakeTime,
              totalHours,
              quality,
              pointsAwarded: isGoodSleep,
            },
          },
        },
      }));
      showToast(
        isGoodSleep
          ? `تم حفظ سجل النوم (${totalHours} ساعة) — نوم جيد (+20 نقطة) 🌙`
          : `تم حفظ سجل النوم (${totalHours} ساعة)`
      );
    },
    [todayKey, showToast]
  );

  const toggleSleepReminder = useCallback((enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      sleep: {
        ...prev.sleep,
        reminder30MinBefore: enabled,
      },
    }));
  }, []);

  // التحديات مع الأصدقاء (Challenges)
  const updateNickname = useCallback((nickname: string) => {
    const clean = nickname.trim() || 'بطل الإنجاز';
    setState((prev) => ({
      ...prev,
      nickname: clean,
      challenges: prev.challenges.map((ch) => ({
        ...ch,
        participants: ch.participants.map((p) =>
          p.isCurrentUser ? { ...p, nickname: clean } : p
        ),
      })),
    }));
  }, []);

  const createChallenge = useCallback(
    (type: FriendChallenge['type'], customNickname?: string) => {
      const nick = (customNickname || state.nickname).trim() || 'بطل الإنجاز';
      const metaMap: Record<
        FriendChallenge['type'],
        { title: string; targetValue: number; unit: string; prefix: string }
      > = {
        '7_days_routine': {
          title: 'تحدي روتين 7 أيام',
          targetValue: 7,
          unit: 'أيام',
          prefix: 'RTN',
        },
        '30_days_sport': {
          title: 'تحدي رياضة 30 يوم',
          targetValue: 30,
          unit: 'تمرين',
          prefix: 'SPT',
        },
        '1_juz_khatma': {
          title: 'تحدي ختم جزء قرآن',
          targetValue: 20,
          unit: 'صفحة',
          prefix: 'QRN',
        },
      };
      const meta = metaMap[type];
      const randomCode = `${meta.prefix}-${Math.floor(100 + Math.random() * 900)}`;

      const newChallenge: FriendChallenge = {
        id: `ch_${Date.now()}`,
        type,
        title: meta.title,
        targetValue: meta.targetValue,
        unit: meta.unit,
        code: randomCode,
        createdAt: todayKey,
        participants: [
          { id: 'p_me', nickname: nick, score: 100, progress: 1, isCurrentUser: true },
          { id: `p_friend_${Date.now()}`, nickname: 'صديق التحدي', score: 80, progress: 1 },
        ],
      };

      setState((prev) => ({
        ...prev,
        nickname: nick,
        challenges: [newChallenge, ...prev.challenges],
      }));
      showToast(`تم إنشاء "${meta.title}" برمز الدعوة ${randomCode} 🎉`);
    },
    [state.nickname, todayKey, showToast]
  );

  const joinChallengeByCode = useCallback(
    (code: string, nicknameInput: string) => {
      const cleanCode = code.trim().toUpperCase();
      const nick = nicknameInput.trim() || state.nickname;
      if (!cleanCode) return;

      const existing = state.challenges.find((c) => c.code.toUpperCase() === cleanCode);
      if (existing) {
        updateNickname(nick);
        showToast(`أنت منضم بالفعل إلى التحدي (${existing.title}) ✓`);
        return;
      }

      const newChallenge: FriendChallenge = {
        id: `ch_join_${Date.now()}`,
        type: cleanCode.startsWith('SPT')
          ? '30_days_sport'
          : cleanCode.startsWith('QRN')
            ? '1_juz_khatma'
            : '7_days_routine',
        title: cleanCode.startsWith('SPT')
          ? 'تحدي رياضة 30 يوم'
          : cleanCode.startsWith('QRN')
            ? 'تحدي ختم جزء قرآن'
            : 'تحدي روتين 7 أيام',
        targetValue: cleanCode.startsWith('SPT') ? 30 : cleanCode.startsWith('QRN') ? 20 : 7,
        unit: cleanCode.startsWith('SPT') ? 'تمرين' : cleanCode.startsWith('QRN') ? 'صفحة' : 'أيام',
        code: cleanCode,
        createdAt: todayKey,
        participants: [
          { id: 'p_host', nickname: 'صاحب التحدي', score: 160, progress: 3 },
          { id: 'p_me', nickname: nick, score: 120, progress: 2, isCurrentUser: true },
        ],
      };

      setState((prev) => ({
        ...prev,
        nickname: nick,
        challenges: [newChallenge, ...prev.challenges],
      }));
      showToast(`تم الانضمام للتحدي برمز ${cleanCode} بنجاح 🤝`);
    },
    [state.challenges, state.nickname, todayKey, updateNickname, showToast]
  );

  const advanceMyChallengeProgress = useCallback(
    (challengeId: string) => {
      let wonAlert: string | null = null;
      setState((prev) => {
        const updated = prev.challenges.map((ch) => {
          if (ch.id !== challengeId) return ch;
          const nextParticipants = ch.participants.map((p) => {
            if (!p.isCurrentUser) return p;
            const nextProg = Math.min(ch.targetValue, p.progress + 1);
            const nextScore = p.score + 50;
            return { ...p, progress: nextProg, score: nextScore };
          });
          const sorted = [...nextParticipants].sort((a, b) => b.score - a.score);
          const me = sorted.find((p) => p.isCurrentUser);
          if (me && ( sorted[0]?.isCurrentUser || me.progress >= ch.targetValue)) {
            wonAlert =
              me.progress >= ch.targetValue
                ? `🏆 مبروك! أتممت "${ch.title}" بالكامل وفزت بالمركز الأول!`
                : `🔥 تصدرت المركز الأول في "${ch.title}" بمجموع ${me.score} نقطة!`;
          }
          return { ...ch, participants: sorted };
        });
        return { ...prev, bonusPoints: (prev.bonusPoints || 0) + 15, challenges: updated };
      });
      if (wonAlert) {
        pushNotification('فوز وتصدر في التحدي 🏆', wonAlert, 'challenge');
        showToast(wonAlert);
      }
    },
    [pushNotification, showToast]
  );

  const simulateFriendPassingYou = useCallback(
    (challengeId: string) => {
      let passAlert: string | null = null;
      setState((prev) => {
        const updated = prev.challenges.map((ch) => {
          if (ch.id !== challengeId) return ch;
          const me = ch.participants.find((p) => p.isCurrentUser);
          const friend = ch.participants.find((p) => !p.isCurrentUser);
          if (!me || !friend) return ch;
          const nextFriendScore = Math.max(me.score + 30, friend.score + 45);
          const nextFriendProgress = Math.min(ch.targetValue, Math.max(me.progress, friend.progress + 1));
          passAlert = `⚡ تنبيه التحدي: "${friend.nickname}" تخطاك في "${ch.title}" برصيد ${nextFriendScore} نقطة!`;
          const nextParticipants = ch.participants
            .map((p) =>
              p.id === friend.id
                ? { ...p, score: nextFriendScore, progress: nextFriendProgress }
                : p
            )
            .sort((a, b) => b.score - a.score);
          return { ...ch, participants: nextParticipants };
        });
        return { ...prev, challenges: updated };
      });
      if (passAlert) {
        pushNotification('صديقك تخطاك في التحدي ⚡', passAlert, 'challenge');
        showToast(passAlert);
      }
    },
    [pushNotification, showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const dismissNotification = useCallback((notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== notifId),
    }));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: [],
    }));
  }, []);

  return {
    state,
    todayKey,
    todayPoints,
    totalPoints,
    userLevel,
    tasbeehStats,
    badges,
    toastMessage,
    milestoneBanner,
    getPointsForDate,
    toggleTask,
    addTask,
    updateTask,
    deleteTask,
    applyRoutineTemplate,
    setKhatmaPlan,
    completeTodayWird,
    compensateMissedWird,
    updateKhatmaReminder,
    selectDhikr,
    incrementTasbeeh,
    resetTodayDhikrCount,
    addCustomDhikr,
    updateDhikrGoal,
    deleteCustomDhikr,
    adjustWater,
    updateWaterSettings,
    saveSleepRecord,
    toggleSleepReminder,
    updateNickname,
    createChallenge,
    joinChallengeByCode,
    advanceMyChallengeProgress,
    simulateFriendPassingYou,
    markAllNotificationsRead,
    dismissNotification,
    clearAllNotifications,
    showToast,
  };
}
