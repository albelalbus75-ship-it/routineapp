export type AlertSoundId =
  | 'islamic_tasbeeh'
  | 'islamic_salawat'
  | 'islamic_mosque'
  | 'fajr_breeze'
  | 'classic_chime';

export type AdhanToneId = 'makkah' | 'madinah' | 'aqsa' | 'soft' | 'silent';

export interface AlertSoundOption {
  id: AlertSoundId;
  labelAr: string;
  labelEn: string;
  descAr: string;
  descEn: string;
  isIslamic: boolean;
}

export const ALERT_SOUND_STORAGE_KEY = 'routineher_alert_sound_v1';

export const ALERT_SOUND_OPTIONS: AlertSoundOption[] = [
  {
    id: 'islamic_tasbeeh',
    labelAr: 'تنبيه إسلامي — تسبيح وتكبير 📿',
    labelEn: 'Islamic Alert — Tasbeeh & Takbeer 📿',
    descAr: 'نغمة مقام حجاز هادئة مع تذكير صوتي بالتسبيح (سبحان الله وبحمده)',
    descEn: 'Warm Hijaz melody with spoken Tasbeeh reminder',
    isIslamic: true,
  },
  {
    id: 'islamic_salawat',
    labelAr: 'تنبيه إسلامي — الصلاة على النبي ﷺ 🕌',
    labelEn: 'Islamic Alert — Salawat on the Prophet ﷺ 🕌',
    descAr: 'رنين إيماني لطيف مع تذكير بالصلاة على النبي ﷺ',
    descEn: 'Gentle spiritual chime with Salawat reminder',
    isIslamic: true,
  },
  {
    id: 'islamic_mosque',
    labelAr: 'تنبيه إسلامي — نسيم المحراب 🌙',
    labelEn: 'Islamic Alert — Sanctuary Chime 🌙',
    descAr: 'نغمة روحانية مستوحاة من أجواء المسجد الهادئة',
    descEn: 'Serene sanctuary harmonic chime',
    isIslamic: true,
  },
  {
    id: 'fajr_breeze',
    labelAr: 'إشراقة الفجر الهادئة 🌅',
    labelEn: 'Fajr Dawn Melody 🌅',
    descAr: 'تدرج صوتي ناعم ومريح للتنبيهات الصباحية واليومية',
    descEn: 'Soft ascending dawn notes for daily reminders',
    isIslamic: false,
  },
  {
    id: 'classic_chime',
    labelAr: 'نغمة تنبيه كلاسيكية 🔔',
    labelEn: 'Classic Notification Bell 🔔',
    descAr: 'نغمة تنبيه قصيرة وواضحة',
    descEn: 'Crisp classic two-tone notification chime',
    isIslamic: false,
  },
];

export function getSelectedAlertSound(): AlertSoundId {
  try {
    const saved = window.localStorage.getItem(ALERT_SOUND_STORAGE_KEY) as AlertSoundId | null;
    if (saved && ALERT_SOUND_OPTIONS.some((o) => o.id === saved)) {
      return saved;
    }
  } catch {}
  return 'islamic_tasbeeh';
}

export function setSelectedAlertSound(soundId: AlertSoundId): void {
  try {
    window.localStorage.setItem(ALERT_SOUND_STORAGE_KEY, soundId);
  } catch {}
}

function speakArabicPhrase(phrase: string) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(phrase);
    utter.lang = 'ar-SA';
    utter.rate = 0.92;
    utter.pitch = 1.0;
    utter.volume = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar'));
    if (arabicVoice) {
      utter.voice = arabicVoice;
    }
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech synthesis restrictions
  }
}

function playMelodicNotes(
  notes: { freq: number; duration: number; delay: number; type?: OscillatorType; gain?: number }[]
) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.type ?? 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.delay);
      const peak = n.gain ?? 0.14;
      gain.gain.setValueAtTime(0.001, now + n.delay);
      gain.gain.exponentialRampToValueAtTime(peak, now + n.delay + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.delay + n.duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.delay);
      osc.stop(now + n.delay + n.duration + 0.02);
    });
  } catch {
    // ignore Web Audio errors
  }
}

export function playAlertSound(customSoundId?: AlertSoundId) {
  const soundId = customSoundId ?? getSelectedAlertSound();

  switch (soundId) {
    case 'islamic_tasbeeh': {
      // Maqam Hijaz spiritual phrase (D4 - Eb4 - F#4 - G4 - A4)
      playMelodicNotes([
        { freq: 293.66, duration: 0.28, delay: 0.0, type: 'sine', gain: 0.14 },
        { freq: 311.13, duration: 0.26, delay: 0.22, type: 'sine', gain: 0.13 },
        { freq: 369.99, duration: 0.32, delay: 0.44, type: 'sine', gain: 0.15 },
        { freq: 392.0, duration: 0.45, delay: 0.72, type: 'sine', gain: 0.16 },
        { freq: 440.0, duration: 0.6, delay: 1.05, type: 'triangle', gain: 0.12 },
      ]);
      speakArabicPhrase('سبحان الله وبحمده، سبحان الله العظيم');
      break;
    }
    case 'islamic_salawat': {
      playMelodicNotes([
        { freq: 349.23, duration: 0.3, delay: 0.0, type: 'sine', gain: 0.14 },
        { freq: 440.0, duration: 0.3, delay: 0.25, type: 'sine', gain: 0.15 },
        { freq: 523.25, duration: 0.45, delay: 0.52, type: 'sine', gain: 0.16 },
        { freq: 587.33, duration: 0.65, delay: 0.85, type: 'triangle', gain: 0.12 },
      ]);
      speakArabicPhrase('اللهم صل وسلم على نبينا محمد');
      break;
    }
    case 'islamic_mosque': {
      playMelodicNotes([
        { freq: 261.63, duration: 0.45, delay: 0.0, type: 'sine', gain: 0.15 },
        { freq: 329.63, duration: 0.45, delay: 0.3, type: 'sine', gain: 0.14 },
        { freq: 392.0, duration: 0.55, delay: 0.6, type: 'sine', gain: 0.15 },
        { freq: 523.25, duration: 0.85, delay: 0.95, type: 'sine', gain: 0.16 },
      ]);
      break;
    }
    case 'fajr_breeze': {
      playMelodicNotes([
        { freq: 440.0, duration: 0.28, delay: 0.0, type: 'sine', gain: 0.12 },
        { freq: 523.25, duration: 0.28, delay: 0.2, type: 'sine', gain: 0.13 },
        { freq: 659.25, duration: 0.35, delay: 0.4, type: 'sine', gain: 0.14 },
        { freq: 783.99, duration: 0.55, delay: 0.65, type: 'sine', gain: 0.13 },
      ]);
      break;
    }
    case 'classic_chime':
    default: {
      playMelodicNotes([
        { freq: 523.25, duration: 0.25, delay: 0.0, type: 'sine', gain: 0.12 },
        { freq: 659.25, duration: 0.35, delay: 0.16, type: 'sine', gain: 0.14 },
      ]);
      break;
    }
  }
}

// ==========================================
// مشغل صوت الأذان الكامل عند مواعيد الصلاة
// ==========================================

const ADHAN_AUDIO_URLS: Record<'makkah' | 'madinah' | 'aqsa', string[]> = {
  makkah: [
    'https://www.islamcan.com/audio/adhan/azan1.mp3',
    'https://www.islamcan.com/audio/adhan/azan2.mp3',
  ],
  madinah: [
    'https://www.islamcan.com/audio/adhan/azan2.mp3',
    'https://www.islamcan.com/audio/adhan/azan1.mp3',
  ],
  aqsa: [
    'https://www.islamcan.com/audio/adhan/azan3.mp3',
    'https://www.islamcan.com/audio/adhan/azan1.mp3',
  ],
};

let activeAdhanAudio: HTMLAudioElement | null = null;
let activeAdhanTimeouts: number[] = [];
let adhanPlayingState = false;
const adhanListeners = new Set<(playing: boolean) => void>();

function notifyAdhanListeners(playing: boolean) {
  adhanPlayingState = playing;
  adhanListeners.forEach((cb) => {
    try {
      cb(playing);
    } catch {}
  });
}

export function isAdhanPlaying(): boolean {
  return adhanPlayingState;
}

export function subscribeAdhanPlaying(listener: (playing: boolean) => void): () => void {
  adhanListeners.add(listener);
  listener(adhanPlayingState);
  return () => {
    adhanListeners.delete(listener);
  };
}

export function stopAdhanAudio() {
  if (activeAdhanAudio) {
    try {
      activeAdhanAudio.pause();
      activeAdhanAudio.currentTime = 0;
    } catch {}
    activeAdhanAudio = null;
  }
  activeAdhanTimeouts.forEach((t) => window.clearTimeout(t));
  activeAdhanTimeouts = [];
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {}
  notifyAdhanListeners(false);
}

/**
 * مولّد أذان صوتي ومقامي احتياطي يعمل بدون إنترنت (Web Audio Maqam Hijaz + نداء الأذان)
 */
function playSynthesizedAdhan(tone: AdhanToneId) {
  if (tone === 'silent') return;

  if (tone === 'soft') {
    playMelodicNotes([
      { freq: 523.25, duration: 0.4, delay: 0.0, type: 'sine', gain: 0.15 },
      { freq: 659.25, duration: 0.5, delay: 0.3, type: 'sine', gain: 0.15 },
      { freq: 783.99, duration: 0.7, delay: 0.65, type: 'sine', gain: 0.14 },
    ]);
    return;
  }

  notifyAdhanListeners(true);

  const baseScale =
    tone === 'makkah'
      ? [293.66, 311.13, 369.99, 392.0, 440.0, 392.0, 369.99, 293.66]
      : tone === 'madinah'
        ? [329.63, 349.23, 415.3, 440.0, 493.88, 440.0, 415.3, 329.63]
        : [261.63, 277.18, 329.63, 349.23, 392.0, 349.23, 329.63, 261.63];

  const phrases = [
    { delayMs: 0, text: 'الله أكبر، الله أكبر' },
    { delayMs: 3600, text: 'أشهد أن لا إله إلا الله' },
    { delayMs: 7200, text: 'أشهد أن محمداً رسول الله' },
    { delayMs: 10800, text: 'حي على الصلاة، حي على الفلاح' },
    { delayMs: 14500, text: 'الله أكبر، الله أكبر، لا إله إلا الله' },
  ];

  // Play melodic Maqam Hijaz accompaniment
  baseScale.forEach((freq, idx) => {
    const t = window.setTimeout(() => {
      playMelodicNotes([
        { freq, duration: 1.6, delay: 0, type: 'sine', gain: 0.14 },
        { freq: freq * 1.5, duration: 1.4, delay: 0.15, type: 'triangle', gain: 0.06 },
      ]);
    }, idx * 2100);
    activeAdhanTimeouts.push(t);
  });

  phrases.forEach((p) => {
    const t = window.setTimeout(() => {
      speakArabicPhrase(p.text);
    }, p.delayMs);
    activeAdhanTimeouts.push(t);
  });

  const endTimer = window.setTimeout(() => {
    notifyAdhanListeners(false);
  }, 18500);
  activeAdhanTimeouts.push(endTimer);
}

/**
 * تشغيل صوت الأذان الكامل (ملف صوتي حقيقي مع بديل فوري عند عدم توفر الإنترنت)
 */
export function playAdhanAudio(tone: AdhanToneId) {
  stopAdhanAudio();
  if (tone === 'silent') return;

  if (tone === 'soft') {
    playSynthesizedAdhan('soft');
    return;
  }

  const urls = ADHAN_AUDIO_URLS[tone] ?? ADHAN_AUDIO_URLS.makkah;

  const tryPlayUrl = (index: number) => {
    if (index >= urls.length) {
      playSynthesizedAdhan(tone);
      return;
    }

    try {
      const audio = new Audio(urls[index]);
      audio.preload = 'auto';
      activeAdhanAudio = audio;
      notifyAdhanListeners(true);

      audio.onended = () => {
        activeAdhanAudio = null;
        notifyAdhanListeners(false);
      };

      audio.onerror = () => {
        activeAdhanAudio = null;
        tryPlayUrl(index + 1);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          activeAdhanAudio = null;
          tryPlayUrl(index + 1);
        });
      }
    } catch {
      tryPlayUrl(index + 1);
    }
  };

  tryPlayUrl(0);
}
