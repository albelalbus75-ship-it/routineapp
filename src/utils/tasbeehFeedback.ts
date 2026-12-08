export interface TasbeehFeedbackSettings {
  soundEnabled: boolean;
  hapticEnabled: boolean;
}

const FEEDBACK_STORAGE_KEY = 'routineher_tasbeeh_feedback_v1';

let sharedAudioCtx: AudioContext | null = null;
let isQuranCurrentlyPlaying = false;

/**
 * يتم استدعاؤها تلقائياً من مشغل القرآن لكتم صوت نقرات المسبحة أثناء تلاوة القرآن
 */
export function setQuranPlayingMutedState(playing: boolean): void {
  isQuranCurrentlyPlaying = playing;
}

export function isTasbeehMutedByQuran(): boolean {
  return isQuranCurrentlyPlaying;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function getTasbeehFeedbackSettings(): TasbeehFeedbackSettings {
  try {
    const raw = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TasbeehFeedbackSettings>;
      return {
        soundEnabled: parsed.soundEnabled !== false,
        hapticEnabled: parsed.hapticEnabled !== false,
      };
    }
  } catch {}
  return { soundEnabled: true, hapticEnabled: true };
}

export function syncTasbeehFeedbackSettings(settings: Partial<TasbeehFeedbackSettings>): void {
  try {
    const current = getTasbeehFeedbackSettings();
    const merged: TasbeehFeedbackSettings = {
      soundEnabled: settings.soundEnabled ?? current.soundEnabled,
      hapticEnabled: settings.hapticEnabled ?? current.hapticEnabled,
    };
    window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(merged));
  } catch {}
}

export function playTasbeehClickSound(completed = false): void {
  // إسكات صوت المسبحة تلقائياً عند تشغيل القرآن الكريم
  if (isQuranCurrentlyPlaying) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (completed) {
      // Gentle two-note warm chime when completing a Dhikr target
      const notes = [587.33, 880]; // D5 -> A5
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.08 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.23);
      });
      return;
    }

    // Soft wooden/bead tap click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {}
}

export function triggerTasbeehVibration(completed = false): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(completed ? [24, 38, 32] : 14);
    } catch {}
  }
}

export function triggerTasbeehSensoryFeedback(options?: { completed?: boolean }): void {
  const completed = Boolean(options?.completed);
  const { soundEnabled, hapticEnabled } = getTasbeehFeedbackSettings();

  if (soundEnabled && !isQuranCurrentlyPlaying) {
    playTasbeehClickSound(completed);
  }
  if (hapticEnabled) {
    triggerTasbeehVibration(completed);
  }
}
