import { useCallback, useEffect, useState } from 'react';
import { toDateKey } from '../data/defaults';
import { DailyLog, RoutineItem, UserPreferences, WorkoutLog } from '../types/routine';

export type DailyReminderType = 'water' | 'routine' | 'workout';

export interface DailyReminderAlert {
  id: string;
  type: DailyReminderType;
  title: string;
  body: string;
  triggeredAt: number;
}

const FIRED_STORAGE_KEY = 'routineher_daily_reminders_fired_v1';

/** تحويل وقت بصيغة HH:mm إلى عدد الدقائق منذ منتصف الليل */
function timeToMinutes(hhmm?: string): number {
  if (!hhmm || !hhmm.includes(':')) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

/** التحقق هل الوقت الحالي يقع ضمن ساعات عدم الإزعاج */
function isWithinDndWindow(nowMinutes: number, dndFrom?: string, dndTo?: string): boolean {
  if (!dndFrom || !dndTo) return false;
  const fromMin = timeToMinutes(dndFrom);
  const toMin = timeToMinutes(dndTo);
  if (fromMin === toMin) return false;
  // إذا امتدت فترة عدم الإزعاج عبر منتصف الليل (مثلاً 22:00 إلى 04:00)
  if (fromMin > toMin) {
    return nowMinutes >= fromMin || nowMinutes < toMin;
  }
  return nowMinutes >= fromMin && nowMinutes < toMin;
}

/** تشغيل نغمة تنبيه هادئة محلياً عبر Web Audio API دون إنترنت */
function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.08, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.26);
    });
  } catch {
    // تجاهل أي قيود صوتية من المتصفح
  }
}

interface UseDailyRemindersArgs {
  preferences: UserPreferences;
  routines: RoutineItem[];
  todayLog: DailyLog;
  workoutLogs: WorkoutLog[];
}

/**
 * خطاف التذكير اليومي الشامل (الماء + المهام اليومية + التمارين)
 * يعمل محلياً دون الحاجة للاتصال بالإنترنت ويحترم ساعات عدم الإزعاج.
 */
export function useDailyReminders({
  preferences,
  routines,
  todayLog,
  workoutLogs,
}: UseDailyRemindersArgs) {
  const [activeAlert, setActiveAlert] = useState<DailyReminderAlert | null>(null);

  const triggerReminder = useCallback(
    (type: DailyReminderType, customBody?: string, isTest = false) => {
      const titleMap: Record<DailyReminderType, string> = {
        water: '💧 تذكير شرب الماء',
        routine: '📋 تذكير المهام اليومية',
        workout: '💪 وقت النشاط والتمارين',
      };
      const defaultBodyMap: Record<DailyReminderType, string> = {
        water: `شربت حتى الآن ${todayLog.waterGlasses} من ${todayLog.waterGoal} أكواب — خذ رشفة ماء الآن.`,
        routine: 'لديك مهام مجدولة بانتظار الإنجاز ضمن روتينك اليومي.',
        workout: 'خصص بضع دقائق للحركة والتمارين للحفاظ على نشاطك اليومي.',
      };

      const title = isTest ? `${titleMap[type]} (معاينة)` : titleMap[type];
      const body = customBody ?? defaultBodyMap[type];

      setActiveAlert({
        id: `${type}_${Date.now()}`,
        type,
        title,
        body,
        triggeredAt: Date.now(),
      });

      if (preferences.tasbeehSoundEnabled !== false) {
        playGentleChime();
      }

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, {
            body,
            dir: 'rtl',
            lang: 'ar',
            tag: isTest ? `daily_test_${type}` : `daily_${type}`,
          });
        } catch {
          // الإشعار الداخلي سيظل ظاهراً كبديل مضمون
        }
      }
    },
    [todayLog.waterGlasses, todayLog.waterGoal, preferences.tasbeehSoundEnabled]
  );

  const dismissAlert = useCallback(() => {
    setActiveAlert(null);
  }, []);

  useEffect(() => {
    if (!preferences.notificationsEnabled) return;

    const checkReminders = () => {
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const todayKey = toDateKey(now);
      const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      // احترام ساعات عدم الإزعاج المحفوظة في التفضيلات
      if (isWithinDndWindow(nowMinutes, preferences.dndFrom, preferences.dndTo)) {
        return;
      }

      let firedMap: Record<string, number> = {};
      try {
        const raw = window.localStorage.getItem(FIRED_STORAGE_KEY);
        firedMap = raw ? JSON.parse(raw) : {};
      } catch {
        firedMap = {};
      }

      const saveFired = (key: string, ts: number) => {
        firedMap[key] = ts;
        const cleaned: Record<string, number> = {};
        for (const [k, v] of Object.entries(firedMap)) {
          if (k.startsWith(`${todayKey}_`) || k.startsWith('water_last_')) {
            cleaned[k] = v;
          }
        }
        try {
          window.localStorage.setItem(FIRED_STORAGE_KEY, JSON.stringify(cleaned));
        } catch {}
      };

      // 1. تذكير المهام اليومية في الوقت المحدد أو قبل موعد مهمة مجدولة
      if (preferences.routineReminderEnabled !== false) {
        const todayDow = now.getDay();
        const pendingToday = routines.filter(
          (r) =>
            r.enabled &&
            r.daysOfWeek.includes(todayDow) &&
            !todayLog.completedRoutineIds.includes(r.id)
        );

        const scheduledCheckTime = preferences.routineReminderTime || '08:00';
        if (currentHHMM === scheduledCheckTime && pendingToday.length > 0) {
          const rKey = `${todayKey}_routine_${scheduledCheckTime}`;
          if (!firedMap[rKey]) {
            saveFired(rKey, Date.now());
            triggerReminder(
              'routine',
              `لديك ${pendingToday.length} مهام متبقية اليوم — أقربها "${pendingToday[0].title}".`
            );
            return;
          }
        }

        // تذكير فوري قبل بدء أي مهمة خلال 3 دقائق
        const upcoming = pendingToday.find((r) => {
          const diff = timeToMinutes(r.scheduledTime) - nowMinutes;
          return diff >= 0 && diff <= 3;
        });
        if (upcoming) {
          const uKey = `${todayKey}_upcoming_${upcoming.id}`;
          if (!firedMap[uKey]) {
            saveFired(uKey, Date.now());
            triggerReminder(
              'routine',
              `حان وقت مهمة "${upcoming.title}" (${upcoming.scheduledTime}).`
            );
            return;
          }
        }
      }

      // 2. تذكير التمارين اليومية إذا لم يُسجّل أي تمرين اليوم
      if (preferences.workoutReminderEnabled) {
        const wTime = preferences.workoutReminderTime || '17:00';
        const hasTodayWorkout = workoutLogs.some((w) => w.date === todayKey);
        if (currentHHMM === wTime && !hasTodayWorkout) {
          const wKey = `${todayKey}_workout_${wTime}`;
          if (!firedMap[wKey]) {
            saveFired(wKey, Date.now());
            triggerReminder('workout');
            return;
          }
        }
      }

      // 3. تذكير شرب الماء الدوري حسب الفاصل الزمني المختار
      if (
        preferences.waterReminderEnabled !== false &&
        todayLog.waterGlasses < todayLog.waterGoal
      ) {
        const intervalHours = Math.max(1, preferences.waterReminderIntervalHours ?? 2);
        const intervalMs = intervalHours * 60 * 60 * 1000;
        const lastWaterTs = firedMap[`water_last_${todayKey}`] ?? 0;
        if (lastWaterTs === 0) {
          // تهيئة أول نقطة مرجعية دون إزعاج فوري عند الفتح
          saveFired(`water_last_${todayKey}`, Date.now());
        } else if (Date.now() - lastWaterTs >= intervalMs) {
          saveFired(`water_last_${todayKey}`, Date.now());
          triggerReminder('water');
        }
      }
    };

    checkReminders();
    const id = window.setInterval(checkReminders, 30_000);
    return () => window.clearInterval(id);
  }, [
    preferences.notificationsEnabled,
    preferences.dndFrom,
    preferences.dndTo,
    preferences.waterReminderEnabled,
    preferences.waterReminderIntervalHours,
    preferences.routineReminderEnabled,
    preferences.routineReminderTime,
    preferences.workoutReminderEnabled,
    preferences.workoutReminderTime,
    routines,
    todayLog.completedRoutineIds,
    todayLog.waterGlasses,
    todayLog.waterGoal,
    workoutLogs,
    triggerReminder,
  ]);

  return {
    activeAlert,
    dismissAlert,
    triggerReminder,
  };
}
