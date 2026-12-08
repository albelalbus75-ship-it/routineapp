import { useLanguage } from '../i18n/LanguageContext';

interface ProgressRingProps {
  progress: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  label?: string;
  subLabel?: string;
  inverted?: boolean;
}

export function ProgressRing({
  progress,
  size = 86,
  strokeWidth = 6,
  label,
  subLabel,
  inverted = false,
}: ProgressRingProps) {
  const { tr } = useLanguage();
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={tr(`${clamped}% مكتمل`, `${clamped}% completed`)}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={
            inverted
              ? 'stroke-white/25'
              : 'stroke-[#E5E8ED] dark:stroke-[#272D36]'
          }
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`transition-[stroke-dashoffset] duration-300 ease-out ${
            inverted
              ? 'stroke-white'
              : 'stroke-[#6B2D5C] dark:stroke-[#C984B8]'
          }`}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center px-2">
        <span
          className={`font-mono text-base font-medium tabular-nums leading-none ${
            inverted ? 'text-white' : 'text-[#181D24] dark:text-[#F1F4F8]'
          }`}
        >
          {label ?? `${clamped}%`}
        </span>
        {subLabel && (
          <span
            className={`mt-1 text-[10px] leading-tight ${
              inverted
                ? 'text-white/80'
                : 'text-[#5B6472] dark:text-[#9BA4B2]'
            }`}
          >
            {subLabel}
          </span>
        )}
      </div>
    </div>
  );
}
