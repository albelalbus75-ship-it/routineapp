import { useCallback, useEffect, useState } from 'react';
import {
  calculatePrayerTimes,
  CITIES,
  DEFAULT_PRAYER_SETTINGS,
  normalizeHour,
  PRAYER_STORAGE_KEY,
  PrayerId,
  PrayerSettings,
} from '../components/PrayerTimesView';
import { getLocalizedRoutineTitle, toDateKey } from '../data/defaults';
import { DailyLog, RoutineItem, UserPreferences, WorkoutLog } from '../types/routine';
import { playAdhanAudio, playAlertSound } from '../utils/notificationSounds';

export type DailyReminderType = 'water' | 'routine' | 'workout' | 'prayer';

export interface DailyReminderAlert {
  id: string;
  type: DailyReminderType;
  title: string;
  body: string;
  triggeredAt: number;
}

const FIRED_STORAGE_KEY = 'routineher_daily_reminders_fired_v1';
const ADHAN_FIRED_STORAGE_KEY = 'routineher_adhan_fired_v1';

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
  if (fromMin > toMin) {
    return nowMinutes >= fromMin || nowMinutes < toMin;
  }
  return nowMinutes >= fromMin && nowMinutes < toMin;
}

interface UseDailyRemindersArgs {
  preferences: UserPreferences;
  routines: RoutineItem[];
  todayLog: DailyLog;
  workoutLogs: WorkoutLog[];
}

/**
 * خطاف التذكير اليومي الشامل (الماء + المهام اليومية + التمارين + مواعيد الأذان)
 * يعمل محلياً دون الحاجة للاتصال بالإنترنت ويدعم الأصوات والتنبيهات الإسلامية والأذان.
 */
export function useDailyReminders({
  preferences,
  routines,
  todayLog,
  workoutLogs,
}: UseDailyRemindersArgs) {
  const [activeAlert, setActiveAlert] = useState<DailyReminderAlert | null>(null);
  const lang = preferences.language === 'en' ? 'en' : 'ar';
  const isEn = lang === 'en';

  const triggerReminder = useCallback(
    (type: DailyReminderType, customBody?: string, isTest = false, customTitle?: string) => {
      const titleMap: Record<DailyReminderType, string> = isEn
        ? {
            water: '💧 Water Hydration Reminder',
            routine: '📋 Daily Routine Reminder',
            workout: '💪 Time to Move & Work Out',
            prayer: '🕌 Prayer Time & Adhan',
          }
        : {
            water: '💧 تذكير شرب الماء',
            routine: '📋 تذكير المهام اليومية',
            workout: '💪 وقت النشاط والتمارين',
            prayer: '🕌 حان الآن موعد الصلاة والأذان',
          };
      const defaultBodyMap: Record<DailyReminderType, string> = isEn
        ? {
            water: `You drank ${todayLog.waterGlasses} of ${todayLog.waterGoal} glasses so far — take a sip now.`,
            routine: 'You have scheduled tasks waiting in your daily routine.',
            workout: 'Take a few minutes to move and keep your daily energy flowing.',
            prayer: 'Hayya ala as-Salah • Hayya ala al-Falah',
          }
        : {
            water: `شربت حتى الآن ${todayLog.waterGlasses} من ${todayLog.waterGoal} أكواب — خذ رشفة ماء الآن.`,
            routine: 'لديك مهام مجدولة بانتظار الإنجاز ضمن روتينك اليومي.',
            workout: 'خصص بضع دقائق للحركة والتمارين للحفاظ على نشاطك اليومي.',
            prayer: 'حيّ على الصلاة • حيّ على الفلاح',
          };

      const baseTitle = customTitle ?? titleMap[type];
      const title = isTest
        ? `${baseTitle} (${isEn ? 'Preview' : 'معاينة'})`
        : baseTitle;
      const body = customBody ?? defaultBodyMap[type];

      setActiveAlert({
        id: `${type}_${Date.now()}`,
        type,
        title,
        body,
        triggeredAt: Date.now(),
      });

      if (type !== 'prayer' && preferences.tasbeehSoundEnabled !== false) {
        playAlertSound();
      }

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, {
            body,
            dir: isEn ? 'ltr' : 'rtl',
            lang,
            tag: isTest ? `daily_test_${type}` : `daily_${type}`,
          });
        } catch {
          // الإشعار الداخلي سيظل ظاهراً كبديل مضمون
        }
      }
    },
    [todayLog.waterGlasses, todayLog.waterGoal, preferences.tasbeehSoundEnabled, isEn, lang]
  );

  const dismissAlert = useCallback(() => {
    setActiveAlert(null);
  }, []);

  useEffect(() => {
    const checkPrayerAdhan = (now: Date) => {
      try {
        const rawSettings = window.localStorage.getItem(PRAYER_STORAGE_KEY);
        const settings: PrayerSettings = rawSettings
          ? { ...DEFAULT_PRAYER_SETTINGS, ...JSON.parse(rawSettings) }
          : DEFAULT_PRAYER_SETTINGS;

        if (settings.adhanTone === 'silent') return;

        const city = CITIES.find((c) => c.id === settings.cityId) ?? CITIES[0];
        const lat =
          settings.cityId === 'gps' && settings.customLat !== undefined
            ? settings.customLat
            : city.lat;
        const lng =
          settings.cityId === 'gps' && settings.customLng !== undefined
            ? settings.customLng
            : city.lng;
        const utcOffset =
          settings.cityId === 'gps' && settings.customOffset !== undefined
            ? settings.customOffset
            : city.utcOffset;

        const times = calculatePrayerTimes(now, lat, lng, utcOffset, settings.calcMethod);
        const utcHours =
          now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
        const currentCityHour = normalizeHour(utcHours + utcOffset);
        const nowTotalMin = Math.floor(currentCityHour * 60);
        const dateKey = now.toISOString().slice(0, 10);

        let adhanFired: Record<string, boolean> = {};
        try {
          const rawFired = window.localStorage.getItem(ADHAN_FIRED_STORAGE_KEY);
          adhanFired = rawFired ? JSON.parse(rawFired) : {};
        } catch {}

        const prayerNames: { id: PrayerId; ar: string; en: string }[] = [
          { id: 'fajr', ar: 'الفجر', en: 'Fajr' },
          { id: 'dhuhr', ar: 'الظهر', en: 'Dhuhr' },
          { id: 'asr', ar: 'العصر', en: 'Asr' },
          { id: 'maghrib', ar: 'المغرب', en: 'Maghrib' },
          { id: 'isha', ar: 'العشاء', en: 'Isha' },
        ];

        for (const p of prayerNames) {
          if (!settings.enabledAlerts[p.id]) continue;
          const prayerMin = Math.round(times[p.id] * 60) % (24 * 60);
          const triggerMin = (prayerMin - settings.reminderBeforeMin + 24 * 60) % (24 * 60);
          const fireKey = `${dateKey}_${p.id}_${settings.reminderBeforeMin}`;

          if (nowTotalMin === triggerMin && !adhanFired[fireKey]) {
            adhanFired[fireKey] = true;
            try {
              window.localStorage.setItem(ADHAN_FIRED_STORAGE_KEY, JSON.stringify(adhanFired));
            } catch {}

            playAdhanAudio(settings.adhanTone);
            const pName = isEn ? p.en : p.ar;
            triggerReminder(
              'prayer',
              isEn
                ? `Hayya ala as-Salah • It is time for ${pName} prayer.`
                : `حيّ على الصلاة • حان الآن موعد صلاة ${pName}.`,
              false,
              isEn ? `🕌 ${pName} Adhan` : `🕌 أذان صلاة ${pName}`
            );
            break;
          }
        }
      } catch {
        // ignore storage errors
      }
    };

    const checkReminders = () => {
      const now = new Date();
      // فحص مواعيد الأذان دائماً في كل صفحات التطبيق
      checkPrayerAdhan(now);

      if (!preferences.notificationsEnabled) return;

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
            const firstTitle = getLocalizedRoutineTitle(pendingToday[0], lang);
            triggerReminder(
              'routine',
              isEn
                ? `You have ${pendingToday.length} tasks remaining today — next up: "${firstTitle}".`
                : `لديك ${pendingToday.length} مهام متبقية اليوم — أقربها "${firstTitle}".`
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
            const upTitle = getLocalizedRoutineTitle(upcoming, lang);
            triggerReminder(
              'routine',
              isEn
                ? `It's time for "${upTitle}" (${upcoming.scheduledTime}).`
                : `حان وقت مهمة "${upTitle}" (${upcoming.scheduledTime}).`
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
          saveFired(`water_last_${todayKey}`, Date.now());
        } else if (Date.now() - lastWaterTs >= intervalMs) {
          saveFired(`water_last_${todayKey}`, Date.now());
          triggerReminder('water');
        }
      }
    };

    checkReminders();
    const id = window.setInterval(checkReminders, 20_000);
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
    isEn,
    lang,
  ]);

  return {
    activeAlert,
    dismissAlert,
    triggerReminder,
  };
}
