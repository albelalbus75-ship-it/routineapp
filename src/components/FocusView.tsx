import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Coffee,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { toDateKey } from '../data/defaults';
import { FocusSessionLog, Gender, RoutineItem } from '../types/routine';
import { ProgressRing } from './ProgressRing';

interface FocusViewProps {
  routines: RoutineItem[];
  focusSessions: FocusSessionLog[];
  gender?: Gender;
  onLogSession: (payload: Omit<FocusSessionLog, 'id' | 'date' | 'completedAt'>) => void;
  onDeleteSession: (id: string) => void;
}

type FocusMode = 'focus_25' | 'focus_50' | 'short_break' | 'long_break';

const MODE_CONFIG: Record<
  FocusMode,
  { label: string; minutes: number; sessionType: 'focus' | 'break'; subtitle: string }
> = {
  focus_25: {
    label: 'بومودورو 25 د',
    minutes: 25,
    sessionType: 'focus',
    subtitle: 'جلسة تركيز عميق بدون تشتت',
  },
  focus_50: {
    label: 'عمل عميق 50 د',
    minutes: 50,
    sessionType: 'focus',
    subtitle: 'جلسة مطوّلة للإنجاز المكثف',
  },
  short_break: {
    label: 'راحة 5 د',
    minutes: 5,
    sessionType: 'break',
    subtitle: 'استراحة قصيرة لشرب الماء وإراحة العينين',
  },
  long_break: {
    label: 'راحة 15 د',
    minutes: 15,
    sessionType: 'break',
    subtitle: 'استراحة استشفاء بعد 4 جلسات تركيز',
  },
};

/** تشغيل صوت لطيف عند انتهاء جلسة التركيز دون إنترنت */
function playFocusCompleteChime() {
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
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.1, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.36);
    });
  } catch {
    // تجاهل أي قيود صوتية
  }
}

/**
 * شاشة مؤقت التركيز (بومودورو) — مرتبطة بمهام اليوم ومحفوظة محلياً في LocalStorage
 */
export function FocusView({
  routines,
  focusSessions,
  gender = 'male',
  onLogSession,
  onDeleteSession,
}: FocusViewProps) {
  const [mode, setMode] = useState<FocusMode>('focus_25');
  const [selectedRoutineId, setSelectedRoutineId] = useState<string>('');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(MODE_CONFIG.focus_25.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [justCompletedMsg, setJustCompletedMsg] = useState<string | null>(null);

  const todayKey = toDateKey(new Date());
  const activeConfig = MODE_CONFIG[mode];
  const totalSeconds = activeConfig.minutes * 60;

  const todayRoutines = useMemo(() => {
    const dow = new Date().getDay();
    return routines.filter((r) => r.enabled && r.daysOfWeek.includes(dow));
  }, [routines]);

  const todaySessions = useMemo(
    () => focusSessions.filter((s) => s.date === todayKey),
    [focusSessions, todayKey]
  );

  const todayFocusMinutes = useMemo(
    () =>
      todaySessions
        .filter((s) => s.mode === 'focus')
        .reduce((sum, s) => sum + s.durationMinutes, 0),
    [todaySessions]
  );

  // عد تنازلي للمؤقت وتسجيل الجلسة تلقائياً عند الاكتمال
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playFocusCompleteChime();
          const chosen = routines.find((r) => r.id === selectedRoutineId);
          onLogSession({
            routineId: chosen?.id,
            routineTitle: chosen?.title ?? activeConfig.label,
            mode: activeConfig.sessionType,
            durationMinutes: activeConfig.minutes,
          });
          setJustCompletedMsg(
            activeConfig.sessionType === 'focus'
              ? `تم إتمام جلسة تركيز (${activeConfig.minutes} د) وحفظها في سجلك!`
              : `انتهت الاستراحة (${activeConfig.minutes} د) — جاهز للعودة للعمل.`
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, routines, selectedRoutineId, activeConfig, onLogSession]);

  const handleSelectMode = (nextMode: FocusMode) => {
    setMode(nextMode);
    setIsRunning(false);
    setJustCompletedMsg(null);
    setRemainingSeconds(MODE_CONFIG[nextMode].minutes * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setJustCompletedMsg(null);
    setRemainingSeconds(totalSeconds);
  };

  const handleSaveManualCompletion = () => {
    const chosen = routines.find((r) => r.id === selectedRoutineId);
    onLogSession({
      routineId: chosen?.id,
      routineTitle: chosen?.title ?? activeConfig.label,
      mode: activeConfig.sessionType,
      durationMinutes: activeConfig.minutes,
    });
    setIsRunning(false);
    setRemainingSeconds(totalSeconds);
    setJustCompletedMsg(`تم تسجيل جلسة "${chosen?.title ?? activeConfig.label}" بنجاح.`);
  };

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const progressPct = Math.round(((totalSeconds - remainingSeconds) / Math.max(1, totalSeconds)) * 100);

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-16">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
          مؤقت التركيز (بومودورو) 🍅
        </h1>
        <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
          {gender === 'male'
            ? 'نظّم جلسات عملك العميق مع استراحات منتظمة، وتُحفظ جلساتك تلقائياً في جهازك.'
            : 'نظّمي جلسات عملكِ العميق مع استراحات منتظمة، وتُحفظ جلساتكِ تلقائياً في جهازكِ.'}
        </p>
      </div>

      {/* إشعار إتمام الجلسة */}
      {justCompletedMsg && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl bg-[#F2F8F5] dark:bg-[#15251E] border border-[#2B644D]/25 px-4 py-3 text-sm font-medium text-[#2B644D] dark:text-[#8CD2B3]"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{justCompletedMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setJustCompletedMsg(null)}
            className="text-xs underline"
          >
            إخفاء
          </button>
        </div>
      )}

      {/* البطاقة الرئيسية للمؤقت */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 sm:p-8 space-y-6">
        {/* أزرار اختيار النمط */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl bg-[#EFF2F5] dark:bg-[#111418] p-1.5">
          {(Object.keys(MODE_CONFIG) as FocusMode[]).map((key) => {
            const active = mode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectMode(key)}
                className={`min-h-[42px] rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#181D24] shadow-xs dark:bg-[#242B34] dark:text-[#F1F4F8]'
                    : 'text-[#5B6472] hover:text-[#181D24] dark:text-[#9BA4B2] dark:hover:text-[#F1F4F8]'
                }`}
              >
                {MODE_CONFIG[key].label}
              </button>
            );
          })}
        </div>

        {/* ربط الجلسة بمهمة من مهام اليوم */}
        <div>
          <label
            htmlFor="focus-routine-select"
            className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5"
          >
            ربط الجلسة بمهمة (اختياري)
          </label>
          <select
            id="focus-routine-select"
            value={selectedRoutineId}
            onChange={(e) => setSelectedRoutineId(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-3.5 py-2 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B2D5C] focus:outline-none"
          >
            <option value="">جلسة تركيز عامة</option>
            {todayRoutines.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title} ({r.scheduledTime})
              </option>
            ))}
          </select>
        </div>

        {/* حلقة العد التنازلي */}
        <div className="flex flex-col items-center justify-center py-4 space-y-5">
          <ProgressRing
            progress={progressPct}
            size={190}
            strokeWidth={8}
            label={formattedTime}
            subLabel={activeConfig.subtitle}
          />

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setJustCompletedMsg(null);
                setIsRunning((r) => !r);
              }}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#6B2D5C] px-7 py-2.5 text-sm font-semibold text-white hover:bg-[#552349] active:scale-[0.98] transition-all dark:bg-[#8E437C] dark:hover:bg-[#7A376A]"
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4" />
                  <span>إيقاف مؤقت</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>
                    {remainingSeconds === totalSeconds ? 'بدء الجلسة' : 'استئناف'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-[#DCE0E6] dark:border-[#2E3540] px-4 py-2.5 text-sm font-medium text-[#374151] dark:text-[#CBD5E1] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة</span>
            </button>

            <button
              type="button"
              onClick={handleSaveManualCompletion}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#EFF2F5] dark:bg-[#1E232A] px-4 py-2.5 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#E4E8EE] dark:hover:bg-[#272E37] transition-colors"
            >
              <CheckCircle2 className="h-4 w-4 text-[#2D6A4F] dark:text-[#8CD2B3]" />
              <span>تسجيل كمكتملة</span>
            </button>
          </div>
        </div>
      </section>

      {/* ملخص وسجل جلسات التركيز اليومية */}
      <section className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EEF0F3] dark:border-[#242A33]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#6B2D5C] dark:text-[#DBA3CE]" />
            <h2 className="font-display text-lg font-semibold text-[#181D24] dark:text-[#F1F4F8]">
              سجل جلسات اليوم
            </h2>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#6B2D5C] dark:text-[#DBA3CE]" />
              <strong className="font-mono text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
                {todayFocusMinutes}
              </strong>{' '}
              دقيقة تركيز
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Coffee className="h-4 w-4 text-[#2D6A4F] dark:text-[#8CD2B3]" />
              <strong className="font-mono text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
                {todaySessions.length}
              </strong>{' '}
              جلسات
            </span>
          </div>
        </div>

        {todaySessions.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#5B6472] dark:text-[#9BA4B2]">
            لم تسجل أي جلسات تركيز اليوم بعد — ابدأ جلستك الأولى الآن!
          </p>
        ) : (
          <ul className="divide-y divide-[#EEF0F3] dark:divide-[#242A33]">
            {todaySessions.map((session) => (
              <li
                key={session.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#181D24] dark:text-[#F1F4F8] truncate">
                    {session.routineTitle}
                  </p>
                  <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] mt-0.5">
                    {session.mode === 'focus' ? 'جلسة تركيز' : 'استراحة'} ·{' '}
                    <span className="font-mono tabular-nums">{session.durationMinutes} د</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteSession(session.id)}
                  aria-label="حذف الجلسة"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#7A8494] hover:bg-[#FDF2F4] hover:text-[#9F1239] dark:hover:bg-[#2F161D] dark:hover:text-[#F5A3B7] transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
