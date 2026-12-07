import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  Clock,
  LocateFixed,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GenderTheme } from '../data/genderThemes';
import { DailyLog } from '../types/routine';

interface PrayerTimesViewProps {
  logs: Record<string, DailyLog>;
  genderTheme?: GenderTheme;
  onTogglePrayerRoutine?: (routineId: string) => void;
}

interface CityOption {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  utcOffset: number;
}

type PrayerId = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
type AdhanTone = 'makkah' | 'madinah' | 'aqsa' | 'soft' | 'silent';
type CalcMethod = 'umm_alqura' | 'mwl' | 'egypt';

interface PrayerSettings {
  cityId: string;
  customLat?: number;
  customLng?: number;
  customOffset?: number;
  customLabel?: string;
  adhanTone: AdhanTone;
  reminderBeforeMin: 0 | 5 | 10 | 15;
  calcMethod: CalcMethod;
  enabledAlerts: Record<PrayerId, boolean>;
}

const STORAGE_KEY = 'routineher_prayer_settings_v2';

const CITIES: CityOption[] = [
  { id: 'riyadh', name: 'الرياض', country: 'السعودية', lat: 24.7136, lng: 46.6753, utcOffset: 3 },
  { id: 'makkah', name: 'مكة المكرمة', country: 'السعودية', lat: 21.4225, lng: 39.8262, utcOffset: 3 },
  { id: 'madinah', name: 'المدينة المنورة', country: 'السعودية', lat: 24.4672, lng: 39.6111, utcOffset: 3 },
  { id: 'jeddah', name: 'جدة', country: 'السعودية', lat: 21.4858, lng: 39.1925, utcOffset: 3 },
  { id: 'dammam', name: 'الدمام', country: 'السعودية', lat: 26.4207, lng: 50.0888, utcOffset: 3 },
  { id: 'dubai', name: 'دبي', country: 'الإمارات', lat: 25.2048, lng: 55.2708, utcOffset: 4 },
  { id: 'abudhabi', name: 'أبوظبي', country: 'الإمارات', lat: 24.4539, lng: 54.3773, utcOffset: 4 },
  { id: 'doha', name: 'الدوحة', country: 'قطر', lat: 25.2854, lng: 51.531, utcOffset: 3 },
  { id: 'kuwait', name: 'الكويت', country: 'الكويت', lat: 29.3759, lng: 47.9774, utcOffset: 3 },
  { id: 'manama', name: 'المنامة', country: 'البحرين', lat: 26.2285, lng: 50.586, utcOffset: 3 },
  { id: 'muscat', name: 'مسقط', country: 'عُمان', lat: 23.588, lng: 58.3829, utcOffset: 4 },
  { id: 'cairo', name: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357, utcOffset: 2 },
  { id: 'amman', name: 'عمّان', country: 'الأردن', lat: 31.9454, lng: 35.9284, utcOffset: 3 },
  { id: 'beirut', name: 'بيروت', country: 'لبنان', lat: 33.8938, lng: 35.5018, utcOffset: 2 },
  { id: 'baghdad', name: 'بغداد', country: 'العراق', lat: 33.3152, lng: 44.3661, utcOffset: 3 },
  { id: 'sanaa', name: 'صنعاء', country: 'اليمن', lat: 15.3694, lng: 44.191, utcOffset: 3 },
  { id: 'rabat', name: 'الرباط', country: 'المغرب', lat: 34.0209, lng: -6.8416, utcOffset: 1 },
  { id: 'algiers', name: 'الجزائر', country: 'الجزائر', lat: 36.7538, lng: 3.0588, utcOffset: 1 },
  { id: 'tunis', name: 'تونس', country: 'تونس', lat: 36.8065, lng: 10.1815, utcOffset: 1 },
  { id: 'istanbul', name: 'إسطنبول', country: 'تركيا', lat: 41.0082, lng: 28.9784, utcOffset: 3 },
  { id: 'london', name: 'لندن', country: 'بريطانيا', lat: 51.5072, lng: -0.1276, utcOffset: 0 },
];

const ADHAN_OPTIONS: { id: AdhanTone; label: string }[] = [
  { id: 'makkah', label: 'أذان مكة' },
  { id: 'madinah', label: 'أذان المدينة' },
  { id: 'aqsa', label: 'أذان الأقصى' },
  { id: 'soft', label: 'تنبيه هادئ' },
  { id: 'silent', label: 'صامت' },
];

const METHOD_PARAMS: Record<CalcMethod, { label: string; fajrAngle: number; ishaAngle?: number; ishaOffsetMin?: number }> = {
  umm_alqura: { label: 'أم القرى', fajrAngle: 18.5, ishaOffsetMin: 90 },
  mwl: { label: 'الرابطة', fajrAngle: 18, ishaAngle: 17 },
  egypt: { label: 'مصر', fajrAngle: 19.5, ishaAngle: 17.5 },
};

const DEFAULT_SETTINGS: PrayerSettings = {
  cityId: 'riyadh',
  adhanTone: 'makkah',
  reminderBeforeMin: 5,
  calcMethod: 'umm_alqura',
  enabledAlerts: {
    fajr: true,
    sunrise: false,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
};

function rad(deg: number) {
  return (deg * Math.PI) / 180;
}

function deg(radVal: number) {
  return (radVal * 180) / Math.PI;
}

function normalizeHour(h: number) {
  return ((h % 24) + 24) % 24;
}

function calculatePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  utcOffset: number,
  method: CalcMethod
): Record<PrayerId, number> {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const b = (2 * Math.PI * (dayOfYear - 81)) / 365;
  const eqTimeMin = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const decl = 23.45 * Math.sin((2 * Math.PI * (284 + dayOfYear)) / 365);

  const solarNoon = 12 + utcOffset - lng / 15 - eqTimeMin / 60;

  const hourAngleForAltitude = (altDeg: number) => {
    const cosH =
      (Math.sin(rad(altDeg)) - Math.sin(rad(lat)) * Math.sin(rad(decl))) /
      (Math.cos(rad(lat)) * Math.cos(rad(decl)));
    const clamped = Math.max(-0.999, Math.min(0.999, cosH));
    return deg(Math.acos(clamped)) / 15;
  };

  const m = METHOD_PARAMS[method];
  const sunriseH = solarNoon - hourAngleForAltitude(-0.833);
  const maghribH = solarNoon + hourAngleForAltitude(-0.833);
  const fajrH = solarNoon - hourAngleForAltitude(-m.fajrAngle);

  // Shafi'i / Standard Asr (shadow factor = 1)
  const asrAlt = deg(Math.atan(1 / (1 + Math.tan(Math.abs(rad(lat - decl))))));
  const asrH = solarNoon + hourAngleForAltitude(asrAlt);

  const ishaH = m.ishaOffsetMin
    ? maghribH + m.ishaOffsetMin / 60
    : solarNoon + hourAngleForAltitude(-(m.ishaAngle ?? 17));

  return {
    fajr: normalizeHour(fajrH),
    sunrise: normalizeHour(sunriseH),
    dhuhr: normalizeHour(solarNoon + 2 / 60),
    asr: normalizeHour(asrH),
    maghrib: normalizeHour(maghribH),
    isha: normalizeHour(ishaH),
  };
}

function formatHour12(decimalHour: number): string {
  const totalMinutes = Math.round(decimalHour * 60) % (24 * 60);
  const h24 = Math.floor(totalMinutes / 60);
  const min = totalMinutes % 60;
  const period = h24 >= 12 ? 'م' : 'ص';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(min).padStart(2, '0')} ${period}`;
}

function playPreviewTone(tone: AdhanTone) {
  if (tone === 'silent') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const notesByTone: Record<Exclude<AdhanTone, 'silent'>, number[]> = {
      makkah: [392, 440, 493.88, 523.25],
      madinah: [349.23, 392, 440, 523.25],
      aqsa: [329.63, 392, 440, 493.88],
      soft: [523.25, 659.25],
    };
    const freqs = notesByTone[tone];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const startAt = ctx.currentTime + idx * 0.24;
      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.14, startAt + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + 0.45);
    });
  } catch {
    // Web Audio blocked or unavailable
  }
}

export function PrayerTimesView({ genderTheme }: PrayerTimesViewProps) {
  const [settings, setSettings] = useState<PrayerSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_SETTINGS;
  });

  const [now, setNow] = useState<Date>(() => new Date());
  const [showSettings, setShowSettings] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const saveSettings = (patch: Partial<PrayerSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const selectedCity = useMemo(
    () => CITIES.find((c) => c.id === settings.cityId) ?? CITIES[0],
    [settings.cityId]
  );

  const activeCoords = useMemo(() => {
    if (settings.cityId === 'gps' && settings.customLat !== undefined && settings.customLng !== undefined) {
      return {
        label: settings.customLabel || 'موقعي الحالي',
        lat: settings.customLat,
        lng: settings.customLng,
        utcOffset: settings.customOffset ?? -new Date().getTimezoneOffset() / 60,
      };
    }
    return {
      label: `${selectedCity.name}، ${selectedCity.country}`,
      lat: selectedCity.lat,
      lng: selectedCity.lng,
      utcOffset: selectedCity.utcOffset,
    };
  }, [settings, selectedCity]);

  const times = useMemo(
    () =>
      calculatePrayerTimes(
        now,
        activeCoords.lat,
        activeCoords.lng,
        activeCoords.utcOffset,
        settings.calcMethod
      ),
    [now.toDateString(), activeCoords, settings.calcMethod]
  );

  const prayersList = useMemo(
    () => [
      { id: 'fajr' as PrayerId, name: 'الفجر', time: times.fajr, iqamaOffset: 20, icon: Moon },
      { id: 'sunrise' as PrayerId, name: 'الشروق', time: times.sunrise, iqamaOffset: 0, icon: Sunrise },
      { id: 'dhuhr' as PrayerId, name: 'الظهر', time: times.dhuhr, iqamaOffset: 15, icon: Sun },
      { id: 'asr' as PrayerId, name: 'العصر', time: times.asr, iqamaOffset: 15, icon: Sun },
      { id: 'maghrib' as PrayerId, name: 'المغرب', time: times.maghrib, iqamaOffset: 10, icon: Sunset },
      { id: 'isha' as PrayerId, name: 'العشاء', time: times.isha, iqamaOffset: 15, icon: Moon },
    ],
    [times]
  );

  // Current city local time in decimal hours
  const currentCityHour = useMemo(() => {
    const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
    return normalizeHour(utcHours + activeCoords.utcOffset);
  }, [now, activeCoords.utcOffset]);

  const { nextPrayer, countdownText } = useMemo(() => {
    const prayerOnly = prayersList.filter((p) => p.id !== 'sunrise');
    let next = prayerOnly.find((p) => p.time > currentCityHour);
    let diffHours = 0;
    if (next) {
      diffHours = next.time - currentCityHour;
    } else {
      next = prayerOnly[0];
      diffHours = 24 - currentCityHour + next.time;
    }

    const totalSec = Math.max(0, Math.floor(diffHours * 3600));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return {
      nextPrayer: next,
      countdownText: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
    };
  }, [prayersList, currentCityHour]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGeoNotice('المتصفح لا يدعم تحديد الموقع');
      return;
    }
    setGeoNotice('جاري تحديد موقعك...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const offset = -new Date().getTimezoneOffset() / 60;
        saveSettings({
          cityId: 'gps',
          customLat: pos.coords.latitude,
          customLng: pos.coords.longitude,
          customOffset: offset,
          customLabel: `موقعي (UTC${offset >= 0 ? `+${offset}` : offset})`,
        });
        setGeoNotice('تم تحديث الموقع والتوقيت');
        window.setTimeout(() => setGeoNotice(null), 2500);
      },
      () => {
        setGeoNotice('تعذّر الوصول للموقع — اختر المدينة يدوياً');
        window.setTimeout(() => setGeoNotice(null), 3000);
      }
    );
  };

  const togglePrayerAlert = (id: PrayerId) => {
    saveSettings({
      enabledAlerts: {
        ...settings.enabledAlerts,
        [id]: !settings.enabledAlerts[id],
      },
    });
  };

  const primary = genderTheme?.primaryColor ?? '#7C5CC4';
  const secondary = genderTheme?.secondaryColor ?? '#552349';

  const activeAlertsCount = Object.values(settings.enabledAlerts).filter(Boolean).length;

  return (
    <div className="space-y-4 max-w-xl mx-auto pb-8">
      {/* Compact Header & Region Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#181D24] dark:text-[#F1F4F8] truncate">
            مواقيت الصلاة 🕌
          </h1>
          <div className="flex items-center gap-1 text-xs text-[#5B6472] dark:text-[#9BA4B2] mt-0.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: primary }} />
            <span className="truncate">{activeCoords.label}</span>
            <span className="font-mono text-[10px] opacity-80 shrink-0" dir="ltr">
              (UTC{activeCoords.utcOffset >= 0 ? `+${activeCoords.utcOffset}` : activeCoords.utcOffset})
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSettings((s) => !s)}
          aria-label="ضبط المنطقة والأذان"
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border text-xs font-bold transition-all shrink-0 ${
            showSettings
              ? 'text-white border-transparent shadow-sm'
              : 'bg-white dark:bg-[#171B20] border-[#DCE0E6] dark:border-[#2F3742] text-[#181D24] dark:text-[#F1F4F8]'
          }`}
          style={showSettings ? { backgroundColor: primary } : undefined}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>الضبط</span>
        </button>
      </div>

      {/* Collapsible Region, Timezone & Adhan Settings */}
      {showSettings && (
        <section className="rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 space-y-4 shadow-sm">
          {/* City & GPS */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8]">
                المنطقة والتوقيت
              </label>
              <button
                type="button"
                onClick={handleDetectLocation}
                className="inline-flex items-center gap-1 text-[11px] font-bold hover:underline"
                style={{ color: primary }}
              >
                <LocateFixed className="h-3.5 w-3.5" />
                <span>تحديد تلقائي</span>
              </button>
            </div>
            <select
              value={settings.cityId}
              onChange={(e) => saveSettings({ cityId: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3 text-xs sm:text-sm font-medium focus:outline-none"
            >
              {settings.cityId === 'gps' && (
                <option value="gps">{settings.customLabel || 'موقعي الحالي (GPS)'}</option>
              )}
              {CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name} — {city.country} (UTC{city.utcOffset >= 0 ? `+${city.utcOffset}` : city.utcOffset})
                </option>
              ))}
            </select>
            {geoNotice && (
              <p className="text-[11px] font-medium" style={{ color: primary }}>
                {geoNotice}
              </p>
            )}
          </div>

          {/* Calculation Method & Reminder */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#5B6472] dark:text-[#9BA4B2]">
                طريقة الحساب
              </label>
              <select
                value={settings.calcMethod}
                onChange={(e) => saveSettings({ calcMethod: e.target.value as CalcMethod })}
                className="w-full min-h-[38px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-2.5 text-xs font-medium"
              >
                {Object.entries(METHOD_PARAMS).map(([id, m]) => (
                  <option key={id} value={id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#5B6472] dark:text-[#9BA4B2]">
                تنبيه مسبق
              </label>
              <select
                value={settings.reminderBeforeMin}
                onChange={(e) =>
                  saveSettings({ reminderBeforeMin: Number(e.target.value) as 0 | 5 | 10 | 15 })
                }
                className="w-full min-h-[38px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-2.5 text-xs font-medium"
              >
                <option value={0}>عند الأذان</option>
                <option value={5}>قبل 5 د</option>
                <option value={10}>قبل 10 د</option>
                <option value={15}>قبل 15 د</option>
              </select>
            </div>
          </div>

          {/* Adhan Tone Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8]">
                صوت الأذان والتنبيه
              </label>
              <button
                type="button"
                disabled={settings.adhanTone === 'silent'}
                onClick={() => playPreviewTone(settings.adhanTone)}
                className="inline-flex items-center gap-1 text-[11px] font-bold disabled:opacity-40"
                style={{ color: primary }}
              >
                {settings.adhanTone === 'silent' ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
                <span>تجربة</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ADHAN_OPTIONS.map((opt) => {
                const active = settings.adhanTone === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      saveSettings({ adhanTone: opt.id });
                      playPreviewTone(opt.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                      active
                        ? 'text-white shadow-xs'
                        : 'bg-[#F3F5F8] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2]'
                    }`}
                    style={active ? { backgroundColor: primary } : undefined}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Next Prayer Compact Card */}
      <section
        className="rounded-3xl p-5 text-white shadow-md relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
              <Sparkles className="h-3 w-3" />
              <span>الصلاة القادمة</span>
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">{nextPrayer.name}</h2>
            <p className="text-xs text-white/90 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>متبقي</span>
              <strong className="font-mono tabular-nums" dir="ltr">
                {countdownText}
              </strong>
            </p>
          </div>

          <div className="text-left shrink-0 rounded-2xl bg-white/15 backdrop-blur-md px-3.5 py-2.5 border border-white/20">
            <span className="block font-mono text-xl sm:text-2xl font-bold tabular-nums" dir="ltr">
              {formatHour12(nextPrayer.time)}
            </span>
            {nextPrayer.iqamaOffset > 0 && (
              <span className="block text-[10px] text-white/85 mt-0.5 font-mono" dir="ltr">
                الإقامة {formatHour12(nextPrayer.time + nextPrayer.iqamaOffset / 60)}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Compact Mobile-Friendly Prayer List */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 space-y-2 shadow-xs">
        <div className="flex items-center justify-between pb-2.5 border-b border-[#EEF0F3] dark:border-[#242A33]">
          <span className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
            مواقيت اليوم
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2]">
            {settings.adhanTone === 'silent' ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" style={{ color: primary }} />
            )}
            <span>
              {ADHAN_OPTIONS.find((a) => a.id === settings.adhanTone)?.label} • {activeAlertsCount}/6
            </span>
          </span>
        </div>

        <ul className="divide-y divide-[#EEF0F3] dark:divide-[#242A33]">
          {prayersList.map((p) => {
            const Icon = p.icon;
            const isNext = p.id === nextPrayer.id;
            const alertOn = settings.enabledAlerts[p.id];

            return (
              <li
                key={p.id}
                className={`flex items-center justify-between gap-2 py-2.5 px-2.5 rounded-2xl transition-colors ${
                  isNext ? 'font-semibold' : ''
                }`}
                style={isNext ? { backgroundColor: `${primary}14` } : undefined}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isNext
                        ? 'text-white'
                        : 'bg-[#EFF2F5] text-[#5B6472] dark:bg-[#1E232A] dark:text-[#9BA4B2]'
                    }`}
                    style={isNext ? { backgroundColor: primary } : undefined}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                        {p.name}
                      </span>
                      {isNext && (
                        <span
                          className="rounded-full px-2 py-0.5 text-[9px] font-bold text-white"
                          style={{ backgroundColor: primary }}
                        >
                          التالية
                        </span>
                      )}
                    </div>
                    {p.iqamaOffset > 0 && (
                      <span className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2] font-mono">
                        الإقامة +{p.iqamaOffset}د
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className="font-mono text-sm font-bold tabular-nums text-[#181D24] dark:text-[#F1F4F8]"
                    dir="ltr"
                  >
                    {formatHour12(p.time)}
                  </span>

                  <button
                    type="button"
                    onClick={() => togglePrayerAlert(p.id)}
                    aria-label={alertOn ? `إيقاف تنبيه ${p.name}` : `تفعيل تنبيه ${p.name}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                      alertOn
                        ? 'text-white shadow-xs'
                        : 'bg-[#F3F5F8] dark:bg-[#12161A] text-[#9BA4B2]'
                    }`}
                    style={alertOn ? { backgroundColor: primary } : undefined}
                  >
                    {alertOn ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
