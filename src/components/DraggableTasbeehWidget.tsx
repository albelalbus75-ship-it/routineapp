import { useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { toDateKey } from '../data/defaults';
import { triggerTasbeehSensoryFeedback } from '../utils/tasbeehFeedback';

const COUNTS_STORAGE_KEY = 'routineher_hisn_counts_v1';
const QUICK_TASBEEH_KEY = 'routineher_quick_tasbeeh_v1';
const POS_STORAGE_KEY = 'routineher_tasbeeh_pos_v1';
const VISIBLE_STORAGE_KEY = 'routineher_tasbeeh_visible_v1';

export function DraggableTasbeehWidget() {
  const todayKey = toDateKey(new Date());

  const [isVisible, setIsVisible] = useState<boolean>(() => {
    try {
      const raw = window.localStorage.getItem(VISIBLE_STORAGE_KEY);
      if (raw !== null) return JSON.parse(raw);
    } catch {}
    return true;
  });

  const [count, setCount] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem(QUICK_TASBEEH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed[todayKey] !== undefined) return parsed[todayKey];
      }
      const rawHisn = window.localStorage.getItem(COUNTS_STORAGE_KEY);
      if (rawHisn) {
        const hisnCounts = JSON.parse(rawHisn);
        let sum = 0;
        for (const [k, v] of Object.entries(hisnCounts)) {
          if (k.startsWith(`${todayKey}_`) && typeof v === 'number') sum += v;
        }
        return sum;
      }
      return 0;
    } catch {
      return 0;
    }
  });

  const [isPulsing, setIsPulsing] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number }>(() => {
    try {
      const raw = window.localStorage.getItem(POS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { x: 24, y: 120 };
  });

  const isDragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  const handleToggleVisible = (show: boolean) => {
    setIsVisible(show);
    try {
      window.localStorage.setItem(VISIBLE_STORAGE_KEY, JSON.stringify(show));
    } catch {}
  };

  if (!isVisible) {
    return (
      <button
        type="button"
        onClick={() => handleToggleVisible(true)}
        aria-label="إظهار عداد التسبيح العائم"
        className="fixed bottom-20 left-4 z-50 flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-teal-600 text-white text-xs font-bold shadow-lg hover:bg-teal-500 transition-all active:scale-95 cursor-pointer"
      >
        <span>📿</span>
        <span>إظهار العداد العائم</span>
      </button>
    );
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    dragOffset.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
    try {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const newX = Math.max(10, Math.min(window.innerWidth - 160, e.clientX - dragOffset.current.x));
    const newY = Math.max(70, Math.min(window.innerHeight - 120, e.clientY - dragOffset.current.y));
    setPosition({ x: newX, y: newY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    try {
      window.localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(position));
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  const incrementTasbeeh = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = count + 1;
    setCount(next);
    setIsPulsing(true);
    setTimeout(() => setIsPulsing(false), 200);

    try {
      const raw = window.localStorage.getItem(QUICK_TASBEEH_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      parsed[todayKey] = next;
      window.localStorage.setItem(QUICK_TASBEEH_KEY, JSON.stringify(parsed));

      const rawHisn = window.localStorage.getItem(COUNTS_STORAGE_KEY);
      const hisnCounts = rawHisn ? JSON.parse(rawHisn) : {};
      const generalKey = `${todayKey}_quick_general`;
      hisnCounts[generalKey] = (hisnCounts[generalKey] || 0) + 1;
      window.localStorage.setItem(COUNTS_STORAGE_KEY, JSON.stringify(hisnCounts));
    } catch {}

    triggerTasbeehSensoryFeedback({ completed: next % 33 === 0 });
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        touchAction: 'none',
      }}
      className="fixed z-50 cursor-grab active:cursor-grabbing select-none"
    >
      <div
        onClick={incrementTasbeeh}
        className={`relative flex items-center gap-3 rounded-2xl bg-teal-600/95 dark:bg-teal-700/95 text-white px-4 py-3 shadow-xl backdrop-blur-md border border-teal-400/40 transition-transform duration-150 ${
          isPulsing ? 'scale-110 bg-teal-500' : 'scale-100 hover:scale-105'
        }`}
      >
        {/* Small Close Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleToggleVisible(false);
          }}
          aria-label="إغلاق العداد"
          title="إغلاق"
          className="absolute -top-2.5 -left-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 hover:bg-rose-600 text-white text-xs font-bold border border-white/20 shadow-md transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 text-lg">
          📿
        </span>
        <div className="text-right">
          <div className="flex items-center gap-1">
            <span className="text-[11px] font-semibold text-teal-100">عداد التسبيح السريع</span>
            <Sparkles className="w-3 h-3 text-amber-300 animate-pulse" />
          </div>
          <p className="font-mono text-2xl font-black tabular-nums leading-none mt-1">
            {count}
          </p>
        </div>
        <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-md">
          +1
        </span>
      </div>
    </div>
  );
}

export default DraggableTasbeehWidget;
