import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  Clock,
  LocateFixed,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Square,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';
import { DailyLog } from '../types/routine';
import {
  AdhanToneId,
  playAdhanAudio,
  stopAdhanAudio,
  subscribeAdhanPlaying,
} from '../utils/notificationSounds';

interface PrayerTimesViewProps {
  logs: Record<string, DailyLog>;
  genderTheme?: GenderTheme;
  onTogglePrayerRoutine?: (routineId: string) => void;
}

export interface CityOption {
  id: string;
  name: string;
  enName: string;
  country: string;
  enCountry: string;
  lat: number;
  lng: number;
  utcOffset: number;
  isYemen?: boolean;
}

export type PrayerId = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type AdhanTone = AdhanToneId;
export type CalcMethod = 'umm_alqura' | 'mwl' | 'egypt';

export interface PrayerSettings {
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

export const PRAYER_STORAGE_KEY = 'routineher_prayer_settings_v2';
const ADHAN_FIRED_STORAGE_KEY = 'routineher_adhan_fired_v1';

export const CITIES: CityOption[] = [
  // مدن ومحافظات الجمهورية اليمنية
  { id: 'sanaa', name: 'صنعاء', enName: "Sana'a", country: 'اليمن', enCountry: 'Yemen', lat: 15.3694, lng: 44.191, utcOffset: 3, isYemen: true },
  { id: 'aden', name: 'عدن', enName: 'Aden', country: 'اليمن', enCountry: 'Yemen', lat: 12.7855, lng: 45.0187, utcOffset: 3, isYemen: true },
  { id: 'taiz', name: 'تعز', enName: 'Taiz', country: 'اليمن', enCountry: 'Yemen', lat: 13.5795, lng: 44.0209, utcOffset: 3, isYemen: true },
  { id: 'mukalla', name: 'المكلا (حضرموت)', enName: 'Al Mukalla (Hadhramaut)', country: 'اليمن', enCountry: 'Yemen', lat: 14.5425, lng: 49.1242, utcOffset: 3, isYemen: true },
  { id: 'seiyun', name: 'سيئون (وادي حضرموت)', enName: 'Seiyun (Hadhramaut)', country: 'اليمن', enCountry: 'Yemen', lat: 15.943, lng: 48.7873, utcOffset: 3, isYemen: true },
  { id: 'ibb', name: 'إب', enName: 'Ibb', country: 'اليمن', enCountry: 'Yemen', lat: 13.9667, lng: 44.1833, utcOffset: 3, isYemen: true },
  { id: 'hudaydah', name: 'الحديدة', enName: 'Al Hudaydah', country: 'اليمن', enCountry: 'Yemen', lat: 14.7978, lng: 42.9545, utcOffset: 3, isYemen: true },
  { id: 'marib', name: 'مأرب', enName: 'Marib', country: 'اليمن', enCountry: 'Yemen', lat: 15.4623, lng: 45.325, utcOffset: 3, isYemen: true },
  { id: 'dhamar', name: 'ذمار', enName: 'Dhamar', country: 'اليمن', enCountry: 'Yemen', lat: 14.5426, lng: 44.4051, utcOffset: 3, isYemen: true },
  { id: 'ghaydah', name: 'الغيضة (المهرة)', enName: 'Al Ghaydah (Al Mahrah)', country: 'اليمن', enCountry: 'Yemen', lat: 16.2079, lng: 52.176, utcOffset: 3, isYemen: true },
  { id: 'ataq', name: 'عتق (شبوة)', enName: 'Ataq (Shabwah)', country: 'اليمن', enCountry: 'Yemen', lat: 14.5377, lng: 46.8319, utcOffset: 3, isYemen: true },
  { id: 'lahij', name: 'الحوطة (لحج)', enName: 'Al Hawtah (Lahij)', country: 'اليمن', enCountry: 'Yemen', lat: 13.0567, lng: 44.8819, utcOffset: 3, isYemen: true },
  { id: 'abyan', name: 'زنجبار (أبين)', enName: 'Zinjibar (Abyan)', country: 'اليمن', enCountry: 'Yemen', lat: 13.1287, lng: 45.3807, utcOffset: 3, isYemen: true },
  { id: 'dhale', name: 'الضالع', enName: "Ad Dali'", country: 'اليمن', enCountry: 'Yemen', lat: 13.6957, lng: 44.7314, utcOffset: 3, isYemen: true },
  { id: 'bayda', name: 'البيضاء', enName: 'Al Bayda', country: 'اليمن', enCountry: 'Yemen', lat: 13.9852, lng: 45.5727, utcOffset: 3, isYemen: true },
  { id: 'amran', name: 'عمران', enName: 'Amran', country: 'اليمن', enCountry: 'Yemen', lat: 15.6594, lng: 43.9439, utcOffset: 3, isYemen: true },
  { id: 'hajjah', name: 'حجة', enName: 'Hajjah', country: 'اليمن', enCountry: 'Yemen', lat: 15.6943, lng: 43.6058, utcOffset: 3, isYemen: true },
  { id: 'sadah', name: 'صعدة', enName: "Sa'dah", country: 'اليمن', enCountry: 'Yemen', lat: 16.9402, lng: 43.7639, utcOffset: 3, isYemen: true },
  { id: 'mahwit', name: 'المحويت', enName: 'Al Mahwit', country: 'اليمن', enCountry: 'Yemen', lat: 15.4701, lng: 43.5448, utcOffset: 3, isYemen: true },
  { id: 'raymah', name: 'الجبين (ريمة)', enName: 'Al Jabin (Raymah)', country: 'اليمن', enCountry: 'Yemen', lat: 14.6964, lng: 43.6197, utcOffset: 3, isYemen: true },
  { id: 'jawf', name: 'الحزم (الجوف)', enName: 'Al Hazm (Al Jawf)', country: 'اليمن', enCountry: 'Yemen', lat: 16.1641, lng: 44.7769, utcOffset: 3, isYemen: true },
  { id: 'socotra', name: 'حديبو (سقطرى)', enName: 'Hadibu (Socotra)', country: 'اليمن', enCountry: 'Yemen', lat: 12.65, lng: 54.0333, utcOffset: 3, isYemen: true },

  // مدن عربية وعالمية
  { id: 'makkah', name: 'مكة المكرمة', enName: 'Makkah', country: 'السعودية', enCountry: 'Saudi Arabia', lat: 21.4225, lng: 39.8262, utcOffset: 3 },
  { id: 'madinah', name: 'المدينة المنورة', enName: 'Madinah', country: 'السعودية', enCountry: 'Saudi Arabia', lat: 24.4672, lng: 39.6111, utcOffset: 3 },
  { id: 'riyadh', name: 'الرياض', enName: 'Riyadh', country: 'السعودية', enCountry: 'Saudi Arabia', lat: 24.7136, lng: 46.6753, utcOffset: 3 },
  { id: 'jeddah', name: 'جدة', enName: 'Jeddah', country: 'السعودية', enCountry: 'Saudi Arabia', lat: 21.4858, lng: 39.1925, utcOffset: 3 },
  { id: 'dammam', name: 'الدمام', enName: 'Dammam', country: 'السعودية', enCountry: 'Saudi Arabia', lat: 26.4207, lng: 50.0888, utcOffset: 3 },
  { id: 'dubai', name: 'دبي', enName: 'Dubai', country: 'الإمارات', enCountry: 'UAE', lat: 25.2048, lng: 55.2708, utcOffset: 4 },
  { id: 'abudhabi', name: 'أبوظبي', enName: 'Abu Dhabi', country: 'الإمارات', enCountry: 'UAE', lat: 24.4539, lng: 54.3773, utcOffset: 4 },
  { id: 'doha', name: 'الدوحة', enName: 'Doha', country: 'قطر', enCountry: 'Qatar', lat: 25.2854, lng: 51.531, utcOffset: 3 },
  { id: 'kuwait', name: 'الكويت', enName: 'Kuwait City', country: 'الكويت', enCountry: 'Kuwait', lat: 29.3759, lng: 47.9774, utcOffset: 3 },
  { id: 'manama', name: 'المنامة', enName: 'Manama', country: 'البحرين', enCountry: 'Bahrain', lat: 26.2285, lng: 50.586, utcOffset: 3 },
  { id: 'muscat', name: 'مسقط', enName: 'Muscat', country: 'عُمان', enCountry: 'Oman', lat: 23.588, lng: 58.3829, utcOffset: 4 },
  { id: 'cairo', name: 'القاهرة', enName: 'Cairo', country: 'مصر', enCountry: 'Egypt', lat: 30.0444, lng: 31.2357, utcOffset: 2 },
  { id: 'amman', name: 'عمّان', enName: 'Amman', country: 'الأردن', enCountry: 'Jordan', lat: 31.9454, lng: 35.9284, utcOffset: 3 },
  { id: 'beirut', name: 'بيروت', enName: 'Beirut', country: 'لبنان', enCountry: 'Lebanon', lat: 33.8938, lng: 35.5018, utcOffset: 2 },
  { id: 'baghdad', name: 'بغداد', enName: 'Baghdad', country: 'العراق', enCountry: 'Iraq', lat: 33.3152, lng: 44.3661, utcOffset: 3 },
  { id: 'rabat', name: 'الرباط', enName: 'Rabat', country: 'المغرب', enCountry: 'Morocco', lat: 34.0209, lng: -6.8416, utcOffset: 1 },
  { id: 'algiers', name: 'الجزائر', enName: 'Algiers', country: 'الجزائر', enCountry: 'Algeria', lat: 36.7538, lng: 3.0588, utcOffset: 1 },
  { id: 'tunis', name: 'تونس', enName: 'Tunis', country: 'تونس', enCountry: 'Tunisia', lat: 36.8065, lng: 10.1815, utcOffset: 1 },
  { id: 'istanbul', name: 'إسطنبول', enName: 'Istanbul', country: 'تركيا', enCountry: 'Turkey', lat: 41.0082, lng: 28.9784, utcOffset: 3 },
  { id: 'london', name: 'لندن', enName: 'London', country: 'بريطانيا', enCountry: 'UK', lat: 51.5072, lng: -0.1276, utcOffset: 0 },
];

const ADHAN_OPTIONS: { id: AdhanTone; label: string; enLabel: string }[] = [
  { id: 'makkah', label: 'أذان مكة المكرمة', enLabel: 'Makkah Adhan' },
  { id: 'madinah', label: 'أذان المدينة المنورة', enLabel: 'Madinah Adhan' },
  { id: 'aqsa', label: 'أذان المسجد الأقصى', enLabel: 'Al-Aqsa Adhan' },
  { id: 'soft', label: 'تنبيه هادئ', enLabel: 'Soft Chime' },
  { id: 'silent', label: 'صامت', enLabel: 'Silent' },
];

export const METHOD_PARAMS: Record<
  CalcMethod,
  { label: string; enLabel: string; fajrAngle: number; ishaAngle?: number; ishaOffsetMin?: number }
> = {
  umm_alqura: { label: 'أم القرى', enLabel: 'Umm Al-Qura', fajrAngle: 18.5, ishaOffsetMin: 90 },
  mwl: { label: 'رابطة العالم الإسلامي', enLabel: 'Muslim World League', fajrAngle: 18, ishaAngle: 17 },
  egypt: { label: 'الهيئة المصرية العامة', enLabel: 'Egyptian Authority', fajrAngle: 19.5, ishaAngle: 17.5 },
};

export const DEFAULT_PRAYER_SETTINGS: PrayerSettings = {
  cityId: 'sanaa',
  adhanTone: 'makkah',
  reminderBeforeMin: 0,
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

export function normalizeHour(h: number) {
  return ((h % 24) + 24) % 24;
}

export function calculatePrayerTimes(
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

function formatHour12(decimalHour: number, isEn = false): string {
  const totalMinutes = Math.round(decimalHour * 60) % (24 * 60);
  const h24 = Math.floor(totalMinutes / 60);
  const min = totalMinutes % 60;
  const period = isEn ? (h24 >= 12 ? 'PM' : 'AM') : h24 >= 12 ? 'م' : 'ص';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(min).padStart(2, '0')} ${period}`;
}

function haversineDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestCity(lat: number, lng: number): { city: CityOption; distanceKm: number } {
  let best = CITIES[0];
  let bestDist = Infinity;
  for (const c of CITIES) {
    const dist = haversineDistanceKm(lat, lng, c.lat, c.lng);
    if (dist < bestDist) {
      bestDist = dist;
      best = c;
    }
  }
  return { city: best, distanceKm: bestDist };
}

export function PrayerTimesView({ genderTheme }: PrayerTimesViewProps) {
  const { isEn, tr } = useLanguage();
  const [settings, setSettings] = useState<PrayerSettings>(() => {
    try {
      const saved = localStorage.getItem(PRAYER_STORAGE_KEY);
      if (saved) return { ...DEFAULT_PRAYER_SETTINGS, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_PRAYER_SETTINGS;
  });

  const [now, setNow] = useState<Date>(() => new Date());
  const [showSettings, setShowSettings] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [detectingGps, setDetectingGps] = useState(false);
  const [adhanPlaying, setAdhanPlaying] = useState(false);
  const [activePrayerBanner, setActivePrayerBanner] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return subscribeAdhanPlaying(setAdhanPlaying);
  }, []);

  const saveSettings = (patch: Partial<PrayerSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(PRAYER_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const yemenCities = useMemo(() => CITIES.filter((c) => c.isYemen), []);
  const otherCities = useMemo(() => CITIES.filter((c) => !c.isYemen), []);

  const selectedCity = useMemo(
    () => CITIES.find((c) => c.id === settings.cityId) ?? CITIES[0],
    [settings.cityId]
  );

  const activeCoords = useMemo(() => {
    if (
      settings.cityId === 'gps' &&
      settings.customLat !== undefined &&
      settings.customLng !== undefined
    ) {
      return {
        label: settings.customLabel || tr('موقعي التلقائي (GPS)', 'Auto Location (GPS)'),
        lat: settings.customLat,
        lng: settings.customLng,
        utcOffset: settings.customOffset ?? -new Date().getTimezoneOffset() / 60,
      };
    }
    return {
      label: isEn
        ? `${selectedCity.enName}, ${selectedCity.enCountry}`
        : `${selectedCity.name}، ${selectedCity.country}`,
      lat: selectedCity.lat,
      lng: selectedCity.lng,
      utcOffset: selectedCity.utcOffset,
    };
  }, [settings, selectedCity, isEn, tr]);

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
      { id: 'fajr' as PrayerId, name: tr('الفجر', 'Fajr'), time: times.fajr, iqamaOffset: 20, icon: Moon },
      { id: 'sunrise' as PrayerId, name: tr('الشروق', 'Sunrise'), time: times.sunrise, iqamaOffset: 0, icon: Sunrise },
      { id: 'dhuhr' as PrayerId, name: tr('الظهر', 'Dhuhr'), time: times.dhuhr, iqamaOffset: 15, icon: Sun },
      { id: 'asr' as PrayerId, name: tr('العصر', 'Asr'), time: times.asr, iqamaOffset: 15, icon: Sun },
      { id: 'maghrib' as PrayerId, name: tr('المغرب', 'Maghrib'), time: times.maghrib, iqamaOffset: 10, icon: Sunset },
      { id: 'isha' as PrayerId, name: tr('العشاء', 'Isha'), time: times.isha, iqamaOffset: 15, icon: Moon },
    ],
    [times, tr]
  );

  // Current city local time in decimal hours
  const currentCityHour = useMemo(() => {
    const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
    return normalizeHour(utcHours + activeCoords.utcOffset);
  }, [now, activeCoords.utcOffset]);

  // تشغيل صوت الأذان تلقائياً عند حلول موعد الصلاة
  useEffect(() => {
    if (settings.adhanTone === 'silent') return;

    const nowTotalMin = Math.floor(currentCityHour * 60);
    const dateKey = now.toISOString().slice(0, 10);

    let firedMap: Record<string, boolean> = {};
    try {
      const raw = localStorage.getItem(ADHAN_FIRED_STORAGE_KEY);
      firedMap = raw ? JSON.parse(raw) : {};
    } catch {}

    for (const p of prayersList) {
      if (p.id === 'sunrise') continue;
      if (!settings.enabledAlerts[p.id]) continue;

      const prayerMin = Math.round(p.time * 60) % (24 * 60);
      const triggerMin = (prayerMin - settings.reminderBeforeMin + 24 * 60) % (24 * 60);
      const fireKey = `${dateKey}_${p.id}_${settings.reminderBeforeMin}`;

      if (nowTotalMin === triggerMin && !firedMap[fireKey]) {
        firedMap[fireKey] = true;
        try {
          localStorage.setItem(ADHAN_FIRED_STORAGE_KEY, JSON.stringify(firedMap));
        } catch {}

        playAdhanAudio(settings.adhanTone);
        setActivePrayerBanner(
          settings.reminderBeforeMin === 0
            ? tr(`حان الآن موعد أذان ${p.name} 🕌`, `It is now time for ${p.name} Adhan 🕌`)
            : tr(
                `اقترب موعد أذان ${p.name} (بعد ${settings.reminderBeforeMin} دقائق) 🕌`,
                `${p.name} Adhan in ${settings.reminderBeforeMin} minutes 🕌`
              )
        );
        break;
      }
    }
  }, [
    currentCityHour,
    now,
    prayersList,
    settings.adhanTone,
    settings.enabledAlerts,
    settings.reminderBeforeMin,
    tr,
  ]);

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
      setGeoNotice(
        tr('المتصفح لا يدعم تحديد الموقع التلقائي', 'Geolocation is not supported by your browser')
      );
      return;
    }
    setDetectingGps(true);
    setGeoNotice(tr('جاري تحديد موقعك تلقائياً عبر GPS...', 'Detecting your GPS location...'));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDetectingGps(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const offset = -new Date().getTimezoneOffset() / 60;
        const { city, distanceKm } = findNearestCity(lat, lng);

        const friendlyLabel =
          distanceKm <= 65
            ? isEn
              ? `Auto GPS — ${city.enName}, ${city.enCountry}`
              : `تحديد تلقائي — ${city.name}، ${city.country}`
            : `${tr('موقعي التلقائي', 'My GPS Location')} (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`;

        saveSettings({
          cityId: 'gps',
          customLat: lat,
          customLng: lng,
          customOffset: offset,
          customLabel: friendlyLabel,
        });
        setGeoNotice(
          tr(
            `تم تحديد الموقع تلقائياً: ${friendlyLabel} ✓`,
            `Location auto-detected: ${friendlyLabel} ✓`
          )
        );
        window.setTimeout(() => setGeoNotice(null), 3500);
      },
      () => {
        setDetectingGps(false);
        setGeoNotice(
          tr(
            'تعذّر الوصول للموقع التلقائي — تأكد من تفعيل صلاحية الموقع أو اختر مدينتك من القائمة',
            'Could not access GPS — check location permission or select your city manually'
          )
        );
        window.setTimeout(() => setGeoNotice(null), 4000);
      },
      { enableHighAccuracy: true, timeout: 10000 }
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
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#181D24] dark:text-[#F1F4F8] truncate">
            {tr('مواقيت الصلاة 🕌', 'Prayer Times 🕌')}
          </h1>
          <div className="flex items-center gap-1 text-xs text-[#5B6472] dark:text-[#9BA4B2] mt-0.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: primary }} />
            <span className="truncate">{activeCoords.label}</span>
            <span className="font-mono text-[10px] opacity-80 shrink-0" dir="ltr">
              (UTC{activeCoords.utcOffset >= 0 ? `+${activeCoords.utcOffset}` : activeCoords.utcOffset})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={detectingGps}
            title={tr('تحديد الموقع تلقائياً عبر GPS', 'Auto-detect location via GPS')}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-white dark:bg-[#171B20] text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-all cursor-pointer disabled:opacity-50"
          >
            <LocateFixed
              className={`h-4 w-4 ${detectingGps ? 'animate-spin' : ''}`}
              style={{ color: primary }}
            />
            <span>{tr('موقعي تلقائياً', 'Auto GPS')}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            aria-label={tr('ضبط المنطقة والأذان', 'Location and Adhan settings')}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border text-xs font-bold transition-all shrink-0 cursor-pointer ${
              showSettings
                ? 'text-white border-transparent shadow-sm'
                : 'bg-white dark:bg-[#171B20] border-[#DCE0E6] dark:border-[#2F3742] text-[#181D24] dark:text-[#F1F4F8]'
            }`}
            style={showSettings ? { backgroundColor: primary } : undefined}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>{tr('الضبط', 'Settings')}</span>
          </button>
        </div>
      </div>

      {geoNotice && !showSettings && (
        <div
          className="rounded-2xl px-3.5 py-2 text-xs font-semibold flex items-center gap-2"
          style={{ backgroundColor: `${primary}15`, color: primary }}
        >
          <LocateFixed className="h-3.5 w-3.5 shrink-0" />
          <span>{geoNotice}</span>
        </div>
      )}

      {/* شريط تنبيه رفع الأذان الحالي مع زر إيقاف */}
      {(adhanPlaying || activePrayerBanner) && (
        <div
          className="rounded-2xl p-3.5 text-white shadow-md flex items-center justify-between gap-3"
          style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Volume2 className="h-5 w-5 shrink-0 animate-pulse" />
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">
                {activePrayerBanner || tr('جاري تشغيل صوت الأذان 🕌', 'Playing Adhan Audio 🕌')}
              </p>
              <p className="text-[11px] text-white/85">
                {tr(
                  'حيّ على الصلاة • حيّ على الفلاح',
                  'Hayya ala as-Salah • Hayya ala al-Falah'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopAdhanAudio();
              setActivePrayerBanner(null);
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-white/20 hover:bg-white/30 px-3 py-1.5 text-xs font-bold text-white shrink-0 cursor-pointer"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>{tr('إيقاف الأذان', 'Stop Adhan')}</span>
          </button>
        </div>
      )}

      {/* Collapsible Region, Timezone & Adhan Settings */}
      {showSettings && (
        <section className="rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 space-y-4 shadow-sm">
          {/* City & GPS */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('المنطقة والتوقيت (مدن اليمن والعالم)', 'Region & Timezone (Yemen & World)')}
              </label>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={detectingGps}
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold text-white shadow-xs cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: primary }}
              >
                <LocateFixed className={`h-3.5 w-3.5 ${detectingGps ? 'animate-spin' : ''}`} />
                <span>{tr('تحديد الموقع تلقائياً (GPS)', 'Auto-Detect Location (GPS)')}</span>
              </button>
            </div>

            <select
              value={settings.cityId}
              onChange={(e) => saveSettings({ cityId: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3 text-xs sm:text-sm font-medium focus:outline-none"
            >
              {settings.cityId === 'gps' && (
                <option value="gps">
                  📍 {settings.customLabel || tr('موقعي التلقائي (GPS)', 'My Current Location (GPS)')}
                </option>
              )}
              <optgroup
                label={tr('🇾🇪 مدن ومحافظات الجمهورية اليمنية', '🇾🇪 Yemen Cities & Governorates')}
              >
                {yemenCities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {isEn ? `${city.enName} — ${city.enCountry}` : `${city.name} — ${city.country}`} (UTC
                    {city.utcOffset >= 0 ? `+${city.utcOffset}` : city.utcOffset})
                  </option>
                ))}
              </optgroup>
              <optgroup label={tr('🌍 مدن عربية وعالمية', '🌍 Arab & World Cities')}>
                {otherCities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {isEn ? `${city.enName} — ${city.enCountry}` : `${city.name} — ${city.country}`} (UTC
                    {city.utcOffset >= 0 ? `+${city.utcOffset}` : city.utcOffset})
                  </option>
                ))}
              </optgroup>
            </select>

            {geoNotice && (
              <p className="text-[11px] font-semibold" style={{ color: primary }}>
                {geoNotice}
              </p>
            )}
          </div>

          {/* Calculation Method & Reminder */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('طريقة الحساب', 'Calculation Method')}
              </label>
              <select
                value={settings.calcMethod}
                onChange={(e) => saveSettings({ calcMethod: e.target.value as CalcMethod })}
                className="w-full min-h-[38px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-2.5 text-xs font-medium"
              >
                {Object.entries(METHOD_PARAMS).map(([id, m]) => (
                  <option key={id} value={id}>
                    {isEn ? m.enLabel : m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('وقت تشغيل الأذان', 'Adhan Trigger Time')}
              </label>
              <select
                value={settings.reminderBeforeMin}
                onChange={(e) =>
                  saveSettings({ reminderBeforeMin: Number(e.target.value) as 0 | 5 | 10 | 15 })
                }
                className="w-full min-h-[38px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-2.5 text-xs font-medium"
              >
                <option value={0}>{tr('عند موعد الأذان مباشرة', 'Exactly at Adhan time')}</option>
                <option value={5}>{tr('قبل الأذان بـ 5 دقائق', '5 min before Adhan')}</option>
                <option value={10}>{tr('قبل الأذان بـ 10 دقائق', '10 min before Adhan')}</option>
                <option value={15}>{tr('قبل الأذان بـ 15 دقيقة', '15 min before Adhan')}</option>
              </select>
            </div>
          </div>

          {/* Adhan Tone Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('صوت الأذان عند مواعيد الصلاة', 'Adhan Sound at Prayer Times')}
              </label>
              {adhanPlaying ? (
                <button
                  type="button"
                  onClick={() => stopAdhanAudio()}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>{tr('إيقاف الصوت', 'Stop Audio')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={settings.adhanTone === 'silent'}
                  onClick={() => playAdhanAudio(settings.adhanTone)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold disabled:opacity-40 cursor-pointer"
                  style={{ color: primary }}
                >
                  {settings.adhanTone === 'silent' ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  <span>{tr('سماع الأذان', 'Play Adhan')}</span>
                </button>
              )}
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
                      if (opt.id === 'silent') {
                        stopAdhanAudio();
                      } else {
                        playAdhanAudio(opt.id);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'text-white shadow-xs'
                        : 'bg-[#F3F5F8] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2]'
                    }`}
                    style={active ? { backgroundColor: primary } : undefined}
                  >
                    {isEn ? opt.enLabel : opt.label}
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
              <span>{tr('الصلاة القادمة', 'Next Prayer')}</span>
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">{nextPrayer.name}</h2>
            <p className="text-xs text-white/90 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>{tr('متبقي', 'Remaining')}</span>
              <strong className="font-mono tabular-nums" dir="ltr">
                {countdownText}
              </strong>
            </p>
          </div>

          <div
            className={`${
              isEn ? 'text-right' : 'text-left'
            } shrink-0 rounded-2xl bg-white/15 backdrop-blur-md px-3.5 py-2.5 border border-white/20`}
          >
            <span className="block font-mono text-xl sm:text-2xl font-bold tabular-nums" dir="ltr">
              {formatHour12(nextPrayer.time, isEn)}
            </span>
            {nextPrayer.iqamaOffset > 0 && (
              <span className="block text-[10px] text-white/85 mt-0.5 font-mono" dir="ltr">
                {tr('الإقامة', 'Iqama')} {formatHour12(nextPrayer.time + nextPrayer.iqamaOffset / 60, isEn)}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Compact Mobile-Friendly Prayer List */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 space-y-2 shadow-xs">
        <div className="flex items-center justify-between pb-2.5 border-b border-[#EEF0F3] dark:border-[#242A33]">
          <span className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
            {tr('مواقيت اليوم', "Today's Prayer Times")}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5B6472] dark:text-[#9BA4B2]">
            {settings.adhanTone === 'silent' ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" style={{ color: primary }} />
            )}
            <span>
              {(() => {
                const found = ADHAN_OPTIONS.find((a) => a.id === settings.adhanTone);
                return isEn ? found?.enLabel : found?.label;
              })()}{' '}
              • {activeAlertsCount}/6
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
                          {tr('التالية', 'Next')}
                        </span>
                      )}
                    </div>
                    {p.iqamaOffset > 0 && (
                      <span className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2] font-mono">
                        {isEn ? `Iqama +${p.iqamaOffset}m` : `الإقامة +${p.iqamaOffset}د`}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className="font-mono text-sm font-bold tabular-nums text-[#181D24] dark:text-[#F1F4F8]"
                    dir="ltr"
                  >
                    {formatHour12(p.time, isEn)}
                  </span>

                  <button
                    type="button"
                    onClick={() => togglePrayerAlert(p.id)}
                    aria-label={
                      alertOn
                        ? isEn
                          ? `Disable ${p.name} alert`
                          : `إيقاف تنبيه ${p.name}`
                        : isEn
                        ? `Enable ${p.name} alert`
                        : `تفعيل تنبيه ${p.name}`
                    }
                    className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors cursor-pointer ${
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
