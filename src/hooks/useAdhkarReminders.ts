import { useCallback, useEffect, useMemo, useState } from 'react';
import { toDateKey } from '../data/defaults';
import { useLanguage } from '../i18n/LanguageContext';

export interface AdhkarReminderSettings {
  morningEnabled: boolean;
  morningTime: string; // "HH:MM"
  eveningEnabled: boolean;
  eveningTime: string; // "HH:MM"
  soundEnabled: boolean;
}

export interface ActiveReminderAlert {
  id: string;
  type: 'morning' | 'evening';
  title: string;
  body: string;
  triggeredAt: number;
}

export type BrowserNotificationPermission = NotificationPermission | 'unsupported';

const SETTINGS_KEY = 'routineher_adhkar_reminders_v1';
const FIRED_KEY = 'routineher_adhkar_reminders_fired_v1';
const SYNC_EVENT = 'routineher_adhkar_reminders_sync';

const DEFAULT_SETTINGS: AdhkarReminderSettings = {
  morningEnabled: false,
  morningTime: '06:00',
  eveningEnabled: false,
  eveningTime: '17:30',
  soundEnabled: true,
};

function readSettings(): AdhkarReminderSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AdhkarReminderSettings>;
    return {
      morningEnabled: Boolean(parsed.morningEnabled),
      morningTime:
        typeof parsed.morningTime === 'string' && /^\d{2}:\d{2}$/.test(parsed.morningTime)
          ? parsed.morningTime
          : DEFAULT_SETTINGS.morningTime,
      eveningEnabled: Boolean(parsed.eveningEnabled),
      eveningTime:
        typeof parsed.eveningTime === 'string' && /^\d{2}:\d{2}$/.test(parsed.eveningTime)
          ? parsed.eveningTime
          : DEFAULT_SETTINGS.eveningTime,
      soundEnabled: parsed.soundEnabled !== false,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function getPermissionState(): BrowserNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function playReminderChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.09, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.3);
    });
  } catch {
    // Ignore audio context restriction errors
  }
}

function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function formatTimeArabic12h(hhmm: string, lang: 'ar' | 'en' = 'ar'): string {
  const [hRaw, mRaw] = hhmm.split(':').map(Number);
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return hhmm;
  const period = lang === 'en' ? (hRaw >= 12 ? 'PM' : 'AM') : hRaw >= 12 ? 'م' : 'ص';
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${h12}:${String(mRaw).padStart(2, '0')} ${period}`;
}

export function useAdhkarReminders() {
  const { lang, isEn, dir, tr } = useLanguage();
  const [settings, setSettings] = useState<AdhkarReminderSettings>(readSettings);
  const [permission, setPermission] =
    useState<BrowserNotificationPermission>(getPermissionState);
  const [activeAlert, setActiveAlert] = useState<ActiveReminderAlert | null>(null);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const updateSettings = useCallback((patch: Partial<AdhkarReminderSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
        window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }));
      } catch {}
      return next;
    });
  }, []);

  // Sync changes if multiple components use this hook
  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<AdhkarReminderSettings>;
      if (custom.detail) {
        setSettings(custom.detail);
      }
    };
    window.addEventListener(SYNC_EVENT, handler);
    return () => window.removeEventListener(SYNC_EVENT, handler);
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported' as const;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch {
      const current = Notification.permission;
      setPermission(current);
      return current;
    }
  }, []);

  const triggerReminder = useCallback(
    (type: 'morning' | 'evening', isTest = false) => {
      const title =
        type === 'morning'
          ? tr('🌅 حان وقت أذكار الصباح', '🌅 Time for Morning Adhkar')
          : tr('🌆 حان وقت أذكار المساء', '🌆 Time for Evening Adhkar');
      const body =
        type === 'morning'
          ? tr(
              'ابدأ يومك بذكر الله وطمأنينة القلب من حصن المسلم.',
              'Start your day with the remembrance of Allah and peace of heart from Hisn Al-Muslim.'
            )
          : tr(
              'حصّن مساءك بأذكار المساء المباركة من حصن المسلم.',
              'Protect your evening with blessed evening adhkar from Hisn Al-Muslim.'
            );

      setActiveAlert({
        id: `${type}_${Date.now()}`,
        type,
        title: isTest ? `${title} ${tr('(معاينة)', '(Preview)')}` : title,
        body,
        triggeredAt: Date.now(),
      });

      if (settings.soundEnabled) {
        playReminderChime();
      }

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, {
            body,
            dir,
            lang,
            tag: isTest ? `hisn_test_${type}` : `hisn_daily_${type}`,
          });
        } catch {
          // Fallback to in-app alert banner already displayed
        }
      }
    },
    [settings.soundEnabled, dir, lang, tr]
  );

  const dismissAlert = useCallback(() => {
    setActiveAlert(null);
  }, []);

  // Periodic scheduler checking every 15 seconds if scheduled HH:MM has arrived
  useEffect(() => {
    const checkSchedule = () => {
      const now = new Date();
      setNowTick(now.getTime());

      if (!settings.morningEnabled && !settings.eveningEnabled) return;

      const todayKey = toDateKey(now);
      const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      let firedMap: Record<string, boolean> = {};
      try {
        const raw = window.localStorage.getItem(FIRED_KEY);
        firedMap = raw ? JSON.parse(raw) : {};
      } catch {
        firedMap = {};
      }

      const markFired = (key: string) => {
        firedMap[key] = true;
        // Keep only today's keys to avoid unbounded growth
        const cleaned: Record<string, boolean> = {};
        for (const [k, v] of Object.entries(firedMap)) {
          if (k.startsWith(`${todayKey}_`)) cleaned[k] = v;
        }
        try {
          window.localStorage.setItem(FIRED_KEY, JSON.stringify(cleaned));
        } catch {}
      };

      if (settings.morningEnabled && currentHHMM === settings.morningTime) {
        const key = `${todayKey}_morning_${settings.morningTime}`;
        if (!firedMap[key]) {
          markFired(key);
          triggerReminder('morning', false);
        }
      }

      if (settings.eveningEnabled && currentHHMM === settings.eveningTime) {
        const key = `${todayKey}_evening_${settings.eveningTime}`;
        if (!firedMap[key]) {
          markFired(key);
          triggerReminder('evening', false);
        }
      }
    };

    checkSchedule();
    const interval = window.setInterval(checkSchedule, 15000);
    return () => window.clearInterval(interval);
  }, [
    settings.morningEnabled,
    settings.morningTime,
    settings.eveningEnabled,
    settings.eveningTime,
    triggerReminder,
  ]);

  // Compute the next upcoming scheduled reminder label
  const nextReminderInfo = useMemo(() => {
    const candidates: { type: 'morning' | 'evening'; label: string; time: string; diffMin: number }[] = [];
    const now = new Date(nowTick);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    if (settings.morningEnabled) {
      const targetMin = parseTimeToMinutes(settings.morningTime);
      const diff = targetMin > nowMinutes ? targetMin - nowMinutes : 1440 - nowMinutes + targetMin;
      candidates.push({
        type: 'morning',
        label: tr('أذكار الصباح', 'Morning Adhkar'),
        time: settings.morningTime,
        diffMin: diff,
      });
    }

    if (settings.eveningEnabled) {
      const targetMin = parseTimeToMinutes(settings.eveningTime);
      const diff = targetMin > nowMinutes ? targetMin - nowMinutes : 1440 - nowMinutes + targetMin;
      candidates.push({
        type: 'evening',
        label: tr('أذكار المساء', 'Evening Adhkar'),
        time: settings.eveningTime,
        diffMin: diff,
      });
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => a.diffMin - b.diffMin);
    const next = candidates[0];
    const hours = Math.floor(next.diffMin / 60);
    const mins = next.diffMin % 60;

    let remainingText = '';
    if (isEn) {
      if (hours > 0 && mins > 0) {
        remainingText = `in ${hours}h ${mins}m`;
      } else if (hours > 0) {
        remainingText = `in ${hours} hr`;
      } else {
        remainingText = `in ${mins} min`;
      }
    } else {
      if (hours > 0 && mins > 0) {
        remainingText = `بعد ${hours} س و ${mins} د`;
      } else if (hours > 0) {
        remainingText = `بعد ${hours} ساعة`;
      } else {
        remainingText = `بعد ${mins} دقيقة`;
      }
    }

    return {
      ...next,
      formattedTime: formatTimeArabic12h(next.time, lang),
      remainingText,
    };
  }, [
    settings.morningEnabled,
    settings.morningTime,
    settings.eveningEnabled,
    settings.eveningTime,
    nowTick,
    isEn,
    lang,
    tr,
  ]);

  const activeRemindersCount =
    (settings.morningEnabled ? 1 : 0) + (settings.eveningEnabled ? 1 : 0);

  return {
    settings,
    permission,
    activeAlert,
    activeRemindersCount,
    nextReminderInfo,
    updateSettings,
    requestNotificationPermission,
    triggerReminder,
    dismissAlert,
  };
}
