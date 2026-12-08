import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { EyeOff, GripVertical, Minus, RotateCcw, Sparkles, VolumeX, X } from 'lucide-react';
import { toDateKey } from '../data/defaults';
import { useLanguage } from '../i18n/LanguageContext';
import {
  isTasbeehMutedByQuran,
  triggerTasbeehSensoryFeedback,
} from '../utils/tasbeehFeedback';

const COUNTS_STORAGE_KEY = 'routineher_hisn_counts_v1';
const QUICK_TASBEEH_KEY = 'routineher_quick_tasbeeh_v1';
const POS_STORAGE_KEY = 'routineher_tasbeeh_pos_v1';
const MODE_STORAGE_KEY = 'routineher_tasbeeh_mode_v2';

type TasbeehWidgetMode = 'expanded' | 'icon' | 'hidden';

interface DraggableTasbeehWidgetProps {
  isQuranPlaying?: boolean;
}

export function DraggableTasbeehWidget({ isQuranPlaying = false }: DraggableTasbeehWidgetProps) {
  const { isEn, tr } = useLanguage();
  const todayKey = toDateKey(new Date());

  const [mode, setMode] = useState<TasbeehWidgetMode>(() => {
    try {
      const saved = window.localStorage.getItem(MODE_STORAGE_KEY) as TasbeehWidgetMode | null;
      if (saved === 'expanded' || saved === 'icon' || saved === 'hidden') {
        return saved;
      }
    } catch {}
    return 'expanded';
  });

  const [count, setCount] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem(QUICK_TASBEEH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed[todayKey] === 'number') return parsed[todayKey];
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
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return {
            x: Math.max(8, Math.min(window.innerWidth - 150, parsed.x)),
            y: Math.max(68, Math.min(window.innerHeight - 130, parsed.y)),
          };
        }
      }
    } catch {}
    return { x: 18, y: 120 };
  });

  const isDraggingRef = useRef(false);
  const hasMovedRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const startCoordRef = useRef({ x: 0, y: 0 });
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const posRef = useRef(position);

  useEffect(() => {
    posRef.current = position;
  }, [position]);

  const updateMode = (nextMode: TasbeehWidgetMode) => {
    setMode(nextMode);
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, nextMode);
    } catch {}
  };

  const persistCount = (nextVal: number) => {
    setCount(nextVal);
    try {
      const raw = window.localStorage.getItem(QUICK_TASBEEH_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      parsed[todayKey] = nextVal;
      window.localStorage.setItem(QUICK_TASBEEH_KEY, JSON.stringify(parsed));

      const rawHisn = window.localStorage.getItem(COUNTS_STORAGE_KEY);
      const hisnCounts = rawHisn ? JSON.parse(rawHisn) : {};
      const generalKey = `${todayKey}_quick_general`;
      hisnCounts[generalKey] = nextVal;
      window.localStorage.setItem(COUNTS_STORAGE_KEY, JSON.stringify(hisnCounts));
    } catch {}
  };

  const doIncrement = () => {
    const next = count + 1;
    persistCount(next);
    setIsPulsing(true);
    window.setTimeout(() => setIsPulsing(false), 180);

    if (!isQuranPlaying && !isTasbeehMutedByQuran()) {
      triggerTasbeehSensoryFeedback({ completed: next % 33 === 0 });
    }
  };

  const handleResetCount = (e: React.MouseEvent) => {
    e.stopPropagation();
    persistCount(0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // تجاهل النقر على الأزرار الفرعية (الإغلاق / التصغير / التصفير)
    const target = e.target as HTMLElement;
    if (target.closest('[data-tasbeeh-action="true"]')) {
      return;
    }

    isDraggingRef.current = true;
    hasMovedRef.current = false;
    pointerIdRef.current = e.pointerId;
    startCoordRef.current = { x: e.clientX, y: e.clientY };
    dragOffsetRef.current = {
      x: e.clientX - posRef.current.x,
      y: e.clientY - posRef.current.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || pointerIdRef.current !== e.pointerId) return;

    const dx = Math.abs(e.clientX - startCoordRef.current.x);
    const dy = Math.abs(e.clientY - startCoordRef.current.y);

    if (!hasMovedRef.current && (dx > 6 || dy > 6)) {
      hasMovedRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
    }

    if (hasMovedRef.current) {
      const maxW = mode === 'expanded' ? 175 : 64;
      const newX = Math.max(8, Math.min(window.innerWidth - maxW, e.clientX - dragOffsetRef.current.x));
      const newY = Math.max(64, Math.min(window.innerHeight - 110, e.clientY - dragOffsetRef.current.y));
      setPosition({ x: newX, y: newY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || pointerIdRef.current !== e.pointerId) return;
    isDraggingRef.current = false;
    pointerIdRef.current = null;

    if (hasMovedRef.current) {
      try {
        window.localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(posRef.current));
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {}
      return;
    }

    // إذا كانت نقرة بدون سحب:
    if (mode === 'icon') {
      updateMode('expanded');
    } else if (mode === 'expanded') {
      doIncrement();
    }
  };

  // الوضع المخفي: يظهر مقبض جانبي صغير على طرف الشاشة لإظهار المسبحة عند الحاجة
  if (mode === 'hidden') {
    return (
      <button
        type="button"
        onClick={() => updateMode('expanded')}
        aria-label={tr('إظهار المسبحة', 'Show Tasbeeh')}
        title={tr('إظهار المسبحة', 'Show Tasbeeh')}
        style={{ top: `${Math.max(80, Math.min(window.innerHeight - 120, position.y))}px` }}
        className="fixed left-0 z-40 flex h-10 w-6 items-center justify-center rounded-r-xl bg-teal-600/80 hover:bg-teal-600 text-white text-sm shadow-md backdrop-blur-xs transition-all cursor-pointer"
      >
        <span>📿</span>
      </button>
    );
  }

  // وضع أيقونة المسبحة المصغرة المتحركة القابلة للسحب والنقل أو الإخفاء
  if (mode === 'icon') {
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
        className="fixed z-50 select-none cursor-grab active:cursor-grabbing"
      >
        {/* زر إخفاء صغير أعلى الأيقونة */}
        <button
          type="button"
          data-tasbeeh-action="true"
          onClick={(e) => {
            e.stopPropagation();
            updateMode('hidden');
          }}
          aria-label={tr('إخفاء المسبحة', 'Hide Tasbeeh')}
          title={tr('إخفاء المسبحة', 'Hide Tasbeeh')}
          className="absolute -top-2 -left-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/90 hover:bg-rose-600 text-white border border-white/30 shadow-md transition-colors cursor-pointer"
        >
          <X className="h-3 w-3" />
        </button>

        <motion.div
          role="button"
          tabIndex={0}
          aria-label={tr('المسبحة الإلكترونية (اضغط للفتح أو اسحب للنقل)', 'Tasbeeh Counter (Tap to open or drag to move)')}
          title={tr('اضغط لفتح العداد أو اسحب للنقل', 'Tap to open counter or drag to move')}
          animate={{
            scale: [1, 1.06, 1],
            y: [0, -3, 0],
          }}
          transition={{
            scale: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
            y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="relative flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-700 text-white shadow-xl shadow-teal-600/35 border-2 border-white/35 hover:from-teal-400 hover:to-emerald-600"
        >
          <span className="absolute inset-0 rounded-2xl bg-teal-400/20 animate-ping pointer-events-none" />
          <motion.span
            animate={{ rotate: [-8, 8, -8] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="relative text-2xl leading-none drop-shadow-sm select-none"
          >
            📿
          </motion.span>
          <span className="absolute -bottom-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-amber-400 text-slate-950 font-mono text-[10px] font-black flex items-center justify-center shadow-sm">
            {count}
          </span>
        </motion.div>
      </div>
    );
  }

  const mutedByQuran = isQuranPlaying || isTasbeehMutedByQuran();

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
        role="button"
        tabIndex={0}
        aria-label={tr('اضغط للتسبيح أو اسحب للنقل', 'Tap to count or drag to move')}
        className={`relative flex items-center gap-2.5 rounded-2xl bg-teal-600/95 dark:bg-teal-700/95 text-white px-3.5 py-2.5 shadow-xl backdrop-blur-md border border-teal-400/40 transition-transform duration-150 ${
          isPulsing ? 'scale-108 bg-teal-500' : 'scale-100 hover:scale-102'
        }`}
      >
        {/* أزرار التصغير والتصفير والإخفاء */}
        <div
          data-tasbeeh-action="true"
          className="absolute -top-2.5 -left-2 flex items-center gap-1"
        >
          <button
            type="button"
            data-tasbeeh-action="true"
            onClick={(e) => {
              e.stopPropagation();
              updateMode('icon');
            }}
            aria-label={tr('تصغير إلى رمز المسبحة', 'Minimize to Tasbeeh icon')}
            title={tr('تصغير إلى رمز المسبحة', 'Minimize to icon')}
            className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 hover:bg-teal-500 text-white text-xs font-bold border border-white/25 shadow-md transition-colors cursor-pointer"
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            type="button"
            data-tasbeeh-action="true"
            onClick={handleResetCount}
            aria-label={tr('تصفير العداد', 'Reset counter')}
            title={tr('تصفير العداد', 'Reset counter')}
            className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 hover:bg-amber-500 text-white text-xs font-bold border border-white/25 shadow-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-2.5 h-2.5" />
          </button>
          <button
            type="button"
            data-tasbeeh-action="true"
            onClick={(e) => {
              e.stopPropagation();
              updateMode('hidden');
            }}
            aria-label={tr('إخفاء المسبحة', 'Hide Tasbeeh')}
            title={tr('إخفاء المسبحة', 'Hide Tasbeeh')}
            className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 hover:bg-rose-600 text-white text-xs font-bold border border-white/25 shadow-md transition-colors cursor-pointer"
          >
            <EyeOff className="w-2.5 h-2.5" />
          </button>
        </div>

        <GripVertical className="w-3.5 h-3.5 text-white/50 -mx-1 shrink-0" />

        <motion.span
          animate={{ rotate: [-8, 8, -8] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 text-xl"
        >
          📿
        </motion.span>

        <div className={isEn ? 'text-left' : 'text-right'}>
          <div className="flex items-center gap-1">
            <span className="text-[11px] font-bold text-teal-100">
              {tr('سبّح', 'Tasbeeh')}
            </span>
            {mutedByQuran ? (
              <span
                title={tr('تم كتم صوت المسبحة أثناء تشغيل القرآن', 'Tasbeeh sound muted during Quran playback')}
                className="inline-flex items-center gap-0.5 rounded-md bg-black/25 px-1 py-0.5 text-[9px] text-amber-200"
              >
                <VolumeX className="w-2.5 h-2.5" />
              </span>
            ) : (
              <Sparkles className="w-3 h-3 text-amber-300 animate-pulse" />
            )}
          </div>
          <p className="font-mono text-2xl font-black tabular-nums leading-none mt-0.5">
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
