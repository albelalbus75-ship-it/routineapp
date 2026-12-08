import { motion, useReducedMotion } from 'framer-motion';
import { MuscleGroup, WorkoutLibrary } from '../types/routine';
import { getWorkoutLibraryMeta } from '../data/fitnessData';
import { useLanguage } from '../i18n/LanguageContext';

export type IllustrationSize = 'sm' | 'card' | 'banner' | 'hero';

interface WorkoutMotionIllustrationProps {
  library: WorkoutLibrary;
  muscleGroup?: MuscleGroup;
  color?: string;
  size?: IllustrationSize;
  paused?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<IllustrationSize, string> = {
  sm: 'h-12 w-12 rounded-xl',
  card: 'h-28 w-full rounded-xl',
  banner: 'h-20 w-20 sm:h-24 sm:w-24 rounded-2xl shrink-0',
  hero: 'h-36 w-full rounded-2xl',
};

export function WorkoutMotionIllustration({
  library,
  color = '#6B46C1',
  size = 'card',
  paused = false,
  className = '',
}: WorkoutMotionIllustrationProps) {
  const { lang } = useLanguage();
  const prefersReduced = useReducedMotion();
  const animateMotion = !paused && !prefersReduced;
  const libMeta = getWorkoutLibraryMeta(library, lang);

  const showLabel = size === 'card' || size === 'hero';

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center border border-black/5 dark:border-white/10 ${SIZE_CLASSES[size]} ${className}`}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${color}24, ${color}0c 65%, transparent 100%)`,
      }}
      aria-label={libMeta?.label ?? library}
    >
      {/* Subtle ambient breathing ring */}
      <motion.div
        aria-hidden="true"
        className="absolute rounded-full pointer-events-none"
        style={{
          width: size === 'sm' ? 36 : 92,
          height: size === 'sm' ? 36 : 92,
          border: `1.5px dashed ${color}33`,
        }}
        animate={
          animateMotion
            ? { scale: [0.92, 1.08, 0.92], opacity: [0.35, 0.75, 0.35] }
            : { scale: 1, opacity: 0.3 }
        }
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Sport-specific animated SVG scene */}
      <svg
        viewBox="0 0 120 84"
        className={
          size === 'sm'
            ? 'w-10 h-10'
            : size === 'banner'
              ? 'w-20 h-16'
              : size === 'hero'
                ? 'w-44 h-32'
                : 'w-36 h-24'
        }
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle ground reference line for ground-based sports */}
        {library !== 'SWIMMING' && (
          <line
            x1="14"
            y1="74"
            x2="106"
            y2="74"
            stroke={color}
            strokeOpacity="0.22"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}

        {renderSportAnimation(library, color, animateMotion)}
      </svg>

      {/* Quiet sport type corner tag on larger previews */}
      {showLabel && libMeta && (
        <span
          className="absolute bottom-2 right-2.5 text-[10px] font-bold tracking-tight px-2 py-0.5 rounded-md backdrop-blur-xs bg-white/75 dark:bg-[#12161A]/80 text-[#181D24] dark:text-[#F1F4F8] border border-black/5 dark:border-white/10"
        >
          {libMeta.emoji} {libMeta.label}
        </span>
      )}
    </div>
  );
}

function renderSportAnimation(
  library: WorkoutLibrary,
  color: string,
  active: boolean
) {
  switch (library) {
    case 'YOGA':
      return (
        <g>
          {/* Expanding meditation aura */}
          <motion.circle
            cx="60"
            cy="42"
            r="24"
            stroke={color}
            strokeOpacity="0.28"
            strokeWidth="1.5"
            animate={active ? { r: [20, 29, 20], opacity: [0.25, 0.65, 0.25] } : {}}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.g
            animate={active ? { y: [0, -3.5, 0] } : {}}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Head */}
            <circle cx="60" cy="22" r="5.5" fill={color} />
            {/* Torso */}
            <path d="M60 28 V49" stroke={color} strokeWidth="4" strokeLinecap="round" />
            {/* Raised Lotus Arms */}
            <motion.path
              d="M60 33 C51 34 45 26 42 20"
              stroke={color}
              strokeWidth="3.2"
              strokeLinecap="round"
              animate={active ? { d: ['M60 33 C51 34 45 26 42 20', 'M60 33 C52 29 49 20 55 13', 'M60 33 C51 34 45 26 42 20'] } : {}}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M60 33 C69 34 75 26 78 20"
              stroke={color}
              strokeWidth="3.2"
              strokeLinecap="round"
              animate={active ? { d: ['M60 33 C69 34 75 26 78 20', 'M60 33 C68 29 71 20 65 13', 'M60 33 C69 34 75 26 78 20'] } : {}}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Crossed Lotus Legs */}
            <path
              d="M60 49 L44 62 L58 65 M60 49 L76 62 L62 65"
              stroke={color}
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.g>
        </g>
      );

    case 'PILATES':
      return (
        <g>
          {/* Mat */}
          <line x1="22" y1="70" x2="98" y2="70" stroke={color} strokeOpacity="0.4" strokeWidth="3.5" strokeLinecap="round" />
          {/* V-Sit Core Teaser Pulse */}
          <motion.g
            animate={active ? { rotate: [0, -7, 0] } : {}}
            style={{ originX: '58px', originY: '62px' }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Torso leaning back */}
            <path d="M58 62 L40 42" stroke={color} strokeWidth="4.2" strokeLinecap="round" />
            <circle cx="35" cy="36" r="5" fill={color} />
            {/* Extended arms */}
            <path d="M44 46 L68 42" stroke={color} strokeWidth="3" strokeLinecap="round" />
          </motion.g>
          {/* Elevated Legs */}
          <motion.path
            d="M58 62 L84 40"
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
            animate={active ? { d: ['M58 62 L84 40', 'M58 62 L88 52', 'M58 62 L84 40'] } : {}}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Core stability arc */}
          <motion.path
            d="M48 34 Q60 28 72 34"
            stroke={color}
            strokeOpacity="0.45"
            strokeWidth="1.8"
            strokeDasharray="3 3"
            animate={active ? { opacity: [0.3, 0.9, 0.3] } : {}}
            transition={{ duration: 2.4, repeat: Infinity }}
          />
        </g>
      );

    case 'HIIT':
      return (
        <g>
          {/* Energy bursts */}
          <motion.path
            d="M28 24 L20 18 M92 24 L100 18 M25 42 L16 42 M95 42 L104 42"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
            animate={active ? { opacity: [0.15, 0.95, 0.15], scale: [0.9, 1.12, 0.9] } : {}}
            style={{ originX: '60px', originY: '36px' }}
            transition={{ duration: 0.75, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Jumping Jack Athlete */}
          <motion.g
            animate={active ? { y: [0, -7, 0] } : {}}
            transition={{ duration: 0.75, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="60" cy="20" r="5.2" fill={color} />
            <path d="M60 26 V48" stroke={color} strokeWidth="4" strokeLinecap="round" />
            <motion.path
              d="M60 31 L42 19 M60 31 L78 19"
              stroke={color}
              strokeWidth="3.2"
              strokeLinecap="round"
              animate={active ? { d: ['M60 31 L42 19 M60 31 L78 19', 'M60 31 L44 43 M60 31 L76 43', 'M60 31 L42 19 M60 31 L78 19'] } : {}}
              transition={{ duration: 0.75, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M60 48 L47 68 M60 48 L73 68"
              stroke={color}
              strokeWidth="3.6"
              strokeLinecap="round"
              animate={active ? { d: ['M60 48 L47 68 M60 48 L73 68', 'M60 48 L56 69 M60 48 L64 69', 'M60 48 L47 68 M60 48 L73 68'] } : {}}
              transition={{ duration: 0.75, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.g>
        </g>
      );

    case 'STRENGTH':
      return (
        <g>
          {/* Athlete Body */}
          <circle cx="60" cy="34" r="5" fill={color} />
          <path d="M60 40 V55 L50 70 M60 55 L70 70" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Arms + Barbell Overhead Press */}
          <motion.g
            animate={active ? { y: [8, -4, 8] } : {}}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Arms holding bar */}
            <path d="M46 42 L44 26 M74 42 L76 26" stroke={color} strokeWidth="3" strokeLinecap="round" />
            <path d="M46 42 L60 42 L74 42" stroke={color} strokeWidth="3" strokeLinecap="round" />
            {/* Barbell shaft */}
            <line x1="22" y1="25" x2="98" y2="25" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
            {/* Weight Plates */}
            <rect x="24" y="16" width="5.5" height="18" rx="2" fill={color} />
            <rect x="31" y="19" width="4" height="12" rx="1.5" fill={color} fillOpacity="0.8" />
            <rect x="90.5" y="16" width="5.5" height="18" rx="2" fill={color} />
            <rect x="85" y="19" width="4" height="12" rx="1.5" fill={color} fillOpacity="0.8" />
          </motion.g>
        </g>
      );

    case 'CARDIO':
      return (
        <g>
          {/* Heartbeat pulse line */}
          <motion.path
            d="M16 26 H34 L39 16 L45 34 L50 22 L54 26 H70"
            stroke={color}
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={active ? { pathLength: [0.3, 1, 0.3], opacity: [0.3, 0.9, 0.3] } : {}}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Speed motion lines */}
          <motion.g
            animate={active ? { x: [0, -10, 0], opacity: [0.25, 0.75, 0.25] } : {}}
            transition={{ duration: 0.9, repeat: Infinity }}
          >
            <line x1="22" y1="48" x2="36" y2="48" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <line x1="16" y1="56" x2="32" y2="56" stroke={color} strokeWidth="2" strokeLinecap="round" />
          </motion.g>
          {/* Striding runner */}
          <motion.g
            animate={active ? { y: [0, -3, 0] } : {}}
            transition={{ duration: 0.55, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="68" cy="22" r="5" fill={color} />
            <path d="M66 28 L60 47" stroke={color} strokeWidth="4" strokeLinecap="round" />
            <motion.path
              d="M64 33 L78 39 M64 33 L50 38"
              stroke={color}
              strokeWidth="3"
              strokeLinecap="round"
              animate={active ? { d: ['M64 33 L78 39 M64 33 L50 38', 'M64 33 L54 41 M64 33 L76 31', 'M64 33 L78 39 M64 33 L50 38'] } : {}}
              transition={{ duration: 0.55, repeat: Infinity }}
            />
            <motion.path
              d="M60 47 L75 68 M60 47 L43 63"
              stroke={color}
              strokeWidth="3.6"
              strokeLinecap="round"
              animate={active ? { d: ['M60 47 L75 68 M60 47 L43 63', 'M60 47 L45 68 M60 47 L77 60', 'M60 47 L75 68 M60 47 L43 63'] } : {}}
              transition={{ duration: 0.55, repeat: Infinity }}
            />
          </motion.g>
        </g>
      );

    case 'CALISTHENICS':
      return (
        <g>
          {/* Push-up motion */}
          <motion.g
            animate={active ? { y: [0, 8, 0] } : {}}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="84" cy="38" r="5" fill={color} />
            {/* Body plank angle */}
            <path d="M30 68 L78 44" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
            {/* Supporting arm */}
            <motion.path
              d="M73 46 L73 70"
              stroke={color}
              strokeWidth="3.4"
              strokeLinecap="round"
              animate={active ? { d: ['M73 46 L73 70', 'M73 46 L81 58 L73 62', 'M73 46 L73 70'] } : {}}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.g>
        </g>
      );

    case 'STRETCHING':
      return (
        <g>
          {/* Side bend / Overhead stretch */}
          <circle cx="60" cy="24" r="5" fill={color} />
          <path d="M60 48 L48 70 M60 48 L72 70" stroke={color} strokeWidth="3.8" strokeLinecap="round" />
          <motion.g
            animate={active ? { rotate: [-12, 12, -12] } : {}}
            style={{ originX: '60px', originY: '48px' }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M60 48 L60 30" stroke={color} strokeWidth="4" strokeLinecap="round" />
            <path d="M60 31 C52 24 50 15 58 11" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M60 31 C68 24 70 15 62 11" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
          </motion.g>
          {/* Flexibility sweep arc */}
          <path
            d="M36 20 A 28 28 0 0 1 84 20"
            stroke={color}
            strokeOpacity="0.28"
            strokeWidth="1.8"
            strokeDasharray="4 4"
          />
        </g>
      );

    case 'HOME':
      return (
        <g>
          {/* House Roof Outline */}
          <path
            d="M24 38 L60 14 L96 38"
            stroke={color}
            strokeOpacity="0.35"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Mat */}
          <rect x="30" y="68" width="60" height="4" rx="2" fill={color} fillOpacity="0.35" />
          {/* Bodyweight Squat */}
          <motion.g
            animate={active ? { y: [0, 8, 0] } : {}}
            transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="60" cy="30" r="4.8" fill={color} />
            <path d="M60 36 V50" stroke={color} strokeWidth="3.8" strokeLinecap="round" />
            <path d="M60 39 L44 37 M60 39 L76 37" stroke={color} strokeWidth="3" strokeLinecap="round" />
          </motion.g>
          <motion.path
            d="M60 50 L49 59 L52 68 M60 50 L71 59 L68 68"
            stroke={color}
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={active ? { d: ['M60 50 L49 59 L52 68 M60 50 L71 59 L68 68', 'M60 58 L44 59 L48 68 M60 58 L76 59 L72 68', 'M60 50 L49 59 L52 68 M60 50 L71 59 L68 68'] } : {}}
            transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );

    case 'DUMBBELL':
      return (
        <g>
          {/* Center Figure */}
          <circle cx="60" cy="24" r="5" fill={color} />
          <path d="M60 30 V53 L52 70 M60 53 L68 70" stroke={color} strokeWidth="4" strokeLinecap="round" />
          {/* Left Dumbbell Arm Curl */}
          <motion.g
            animate={active ? { y: [6, -9, 6] } : {}}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M60 34 L42 40" stroke={color} strokeWidth="3" strokeLinecap="round" />
            <rect x="30" y="36" width="14" height="4" rx="2" fill={color} />
            <rect x="28" y="33" width="4" height="10" rx="1.5" fill={color} />
            <rect x="42" y="33" width="4" height="10" rx="1.5" fill={color} />
          </motion.g>
          {/* Right Dumbbell Arm Curl (alternating phase) */}
          <motion.g
            animate={active ? { y: [-9, 6, -9] } : {}}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M60 34 L78 40" stroke={color} strokeWidth="3" strokeLinecap="round" />
            <rect x="76" y="36" width="14" height="4" rx="2" fill={color} />
            <rect x="74" y="33" width="4" height="10" rx="1.5" fill={color} />
            <rect x="88" y="33" width="4" height="10" rx="1.5" fill={color} />
          </motion.g>
        </g>
      );

    case 'KETTLEBELL':
      return (
        <g>
          {/* Swing trajectory arc */}
          <path
            d="M42 60 Q60 22 86 30"
            stroke={color}
            strokeOpacity="0.28"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          {/* Swinging Kettlebell */}
          <motion.g
            animate={active ? { rotate: [-38, 42, -38] } : {}}
            style={{ originX: '48px', originY: '36px' }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Arm tether */}
            <line x1="48" y1="36" x2="68" y2="54" stroke={color} strokeWidth="3" strokeLinecap="round" />
            {/* Kettlebell Handle + Bell */}
            <circle cx="71" cy="56" r="4.5" stroke={color} strokeWidth="2.4" />
            <circle cx="74" cy="63" r="6.5" fill={color} />
          </motion.g>
          {/* Athlete hip-hinge */}
          <circle cx="44" cy="24" r="5" fill={color} />
          <path d="M46 30 L50 48 L41 70 M50 48 L59 70" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'BANDS':
      return (
        <g>
          {/* Elastic Band + Stretching Hands */}
          <circle cx="60" cy="24" r="5" fill={color} />
          <path d="M60 30 V52 L52 70 M60 52 L68 70" stroke={color} strokeWidth="3.8" strokeLinecap="round" />
          {/* Left pulling arm */}
          <motion.path
            d="M60 36 L34 36"
            stroke={color}
            strokeWidth="3.2"
            strokeLinecap="round"
            animate={active ? { d: ['M60 36 L44 36', 'M60 36 L26 36', 'M60 36 L44 36'] } : {}}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Right pulling arm */}
          <motion.path
            d="M60 36 L86 36"
            stroke={color}
            strokeWidth="3.2"
            strokeLinecap="round"
            animate={active ? { d: ['M60 36 L76 36', 'M60 36 L94 36', 'M60 36 L76 36'] } : {}}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Elastic Resistance Band */}
          <motion.line
            x1="44"
            y1="38"
            x2="76"
            y2="38"
            stroke={color}
            strokeWidth="4.5"
            strokeLinecap="round"
            animate={active ? { x1: [44, 24, 44], x2: [76, 96, 76], strokeWidth: [5, 2.8, 5] } : {}}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );

    case 'WALKING_PROGRAM':
      return (
        <g>
          {/* Step dots trail */}
          <motion.g
            animate={active ? { opacity: [0.3, 0.9, 0.3] } : {}}
            transition={{ duration: 1.6, repeat: Infinity }}
          >
            <circle cx="24" cy="69" r="2.2" fill={color} />
            <circle cx="34" cy="69" r="2.2" fill={color} />
            <circle cx="44" cy="69" r="2.2" fill={color} />
          </motion.g>
          {/* Brisk walker */}
          <motion.g
            animate={active ? { y: [0, -2.5, 0] } : {}}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="64" cy="21" r="5" fill={color} />
            <path d="M63 27 L60 47" stroke={color} strokeWidth="4" strokeLinecap="round" />
            <motion.path
              d="M62 33 L73 41 M62 33 L51 42"
              stroke={color}
              strokeWidth="3"
              strokeLinecap="round"
              animate={active ? { d: ['M62 33 L73 41 M62 33 L51 42', 'M62 33 L52 41 M62 33 L73 41', 'M62 33 L73 41 M62 33 L51 42'] } : {}}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
            <motion.path
              d="M60 47 L70 70 M60 47 L50 70"
              stroke={color}
              strokeWidth="3.6"
              strokeLinecap="round"
              animate={active ? { d: ['M60 47 L70 70 M60 47 L50 70', 'M60 47 L50 70 M60 47 L70 70', 'M60 47 L70 70 M60 47 L50 70'] } : {}}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
          </motion.g>
        </g>
      );

    case 'PRENATAL':
      return (
        <g>
          {/* Soothing breathing waves */}
          <motion.circle
            cx="60"
            cy="42"
            r="26"
            stroke={color}
            strokeOpacity="0.22"
            strokeWidth="2"
            animate={active ? { scale: [0.92, 1.08, 0.92], opacity: [0.2, 0.6, 0.2] } : {}}
            style={{ originX: '60px', originY: '42px' }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.g
            animate={active ? { y: [0, -2.5, 0] } : {}}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Stability ball */}
            <circle cx="60" cy="59" r="12" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2.4" />
            {/* Seated figure */}
            <circle cx="58" cy="23" r="4.8" fill={color} />
            <path d="M58 29 C63 36 63 45 58 50" stroke={color} strokeWidth="4" strokeLinecap="round" />
            <path d="M58 35 C65 39 67 45 62 47" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M58 50 L72 56 L72 70" stroke={color} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </g>
      );

    case 'POSTNATAL':
      return (
        <g>
          {/* Gentle Glute Bridge / Core Recovery Lift */}
          <line x1="20" y1="68" x2="100" y2="68" stroke={color} strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
          <circle cx="30" cy="61" r="4.8" fill={color} />
          <motion.path
            d="M36 64 L58 52 L76 66"
            stroke={color}
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={active ? { d: ['M36 64 L58 63 L76 66', 'M36 64 L58 47 L76 66', 'M36 64 L58 63 L76 66'] } : {}}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <path d="M76 66 L82 68" stroke={color} strokeWidth="3.6" strokeLinecap="round" />
          {/* Gentle rising heart/halo */}
          <motion.circle
            cx="58"
            cy="35"
            r="4"
            fill={color}
            fillOpacity="0.35"
            animate={active ? { y: [4, -5, 4], opacity: [0.25, 0.85, 0.25] } : {}}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );

    case 'DANCE_AEROBICS':
      return (
        <g>
          {/* Floating rhythm notes/bars */}
          <motion.g
            animate={active ? { y: [0, -5, 0], opacity: [0.4, 0.95, 0.4] } : {}}
            transition={{ duration: 0.9, repeat: Infinity }}
          >
            <rect x="24" y="24" width="3.5" height="12" rx="1.7" fill={color} />
            <rect x="30" y="19" width="3.5" height="17" rx="1.7" fill={color} />
            <rect x="88" y="20" width="3.5" height="15" rx="1.7" fill={color} />
            <rect x="94" y="25" width="3.5" height="10" rx="1.7" fill={color} />
          </motion.g>
          {/* Dancing Groove Silhouette */}
          <motion.g
            animate={active ? { rotate: [-6, 6, -6], y: [0, -3.5, 0] } : {}}
            style={{ originX: '60px', originY: '62px' }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="60" cy="21" r="5" fill={color} />
            <path d="M60 27 L58 48" stroke={color} strokeWidth="4" strokeLinecap="round" />
            <motion.path
              d="M59 32 L43 24 M59 32 L76 39"
              stroke={color}
              strokeWidth="3.2"
              strokeLinecap="round"
              animate={active ? { d: ['M59 32 L43 24 M59 32 L76 39', 'M59 32 L44 40 M59 32 L77 23', 'M59 32 L43 24 M59 32 L76 39'] } : {}}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
            <path d="M58 48 L48 68 M58 48 L72 67" stroke={color} strokeWidth="3.6" strokeLinecap="round" />
          </motion.g>
        </g>
      );

    case 'BARRE_TONING':
      return (
        <g>
          {/* Ballet Barre Rail */}
          <line x1="22" y1="42" x2="54" y2="42" stroke={color} strokeOpacity="0.45" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="28" y1="42" x2="28" y2="73" stroke={color} strokeOpacity="0.3" strokeWidth="2.5" strokeLinecap="round" />
          {/* Dancer Arabesque */}
          <circle cx="58" cy="22" r="4.8" fill={color} />
          <path d="M58 28 V49 L56 71" stroke={color} strokeWidth="3.8" strokeLinecap="round" />
          <path d="M58 33 L42 41" stroke={color} strokeWidth="3" strokeLinecap="round" />
          {/* Lifting leg */}
          <motion.path
            d="M58 49 L84 40"
            stroke={color}
            strokeWidth="3.6"
            strokeLinecap="round"
            animate={active ? { d: ['M58 49 L80 54', 'M58 49 L88 33', 'M58 49 L80 54'] } : {}}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );

    case 'PELVIC_POSTURE':
      return (
        <g>
          {/* Alignment vertical axis */}
          <line
            x1="60"
            y1="14"
            x2="60"
            y2="72"
            stroke={color}
            strokeOpacity="0.25"
            strokeWidth="2"
            strokeDasharray="3 3"
          />
          {/* Animated spine vertebrae dots */}
          {[28, 35, 42, 49].map((cy, idx) => (
            <motion.circle
              key={cy}
              cx="60"
              cy={cy}
              r="3"
              fill={color}
              animate={active ? { cx: [57, 60, 57] } : {}}
              transition={{ duration: 2.4, delay: idx * 0.12, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
          <circle cx="60" cy="19" r="4.8" fill={color} />
          <path d="M60 52 L50 71 M60 52 L70 71" stroke={color} strokeWidth="3.6" strokeLinecap="round" />
          {/* Alignment halo */}
          <motion.ellipse
            cx="60"
            cy="52"
            rx="16"
            ry="5"
            stroke={color}
            strokeOpacity="0.45"
            strokeWidth="2"
            animate={active ? { rx: [13, 18, 13], opacity: [0.3, 0.8, 0.3] } : {}}
            transition={{ duration: 2.4, repeat: Infinity }}
          />
        </g>
      );

    case 'SWIMMING':
      return (
        <g>
          {/* Freestyle Swimmer */}
          <motion.g
            animate={active ? { x: [-4, 4, -4], y: [0, -2, 0] } : {}}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="78" cy="36" r="4.8" fill={color} />
            <path d="M36 42 Q56 38 72 40" stroke={color} strokeWidth="4.2" strokeLinecap="round" />
            {/* Rotating freestyle stroke arm */}
            <motion.path
              d="M66 40 C74 26 86 28 84 40"
              stroke={color}
              strokeWidth="3.2"
              strokeLinecap="round"
              animate={active ? { d: ['M66 40 C74 24 88 28 84 40', 'M66 40 C60 22 48 28 54 40', 'M66 40 C74 24 88 28 84 40'] } : {}}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.g>
          {/* Two undulating water waves */}
          <motion.path
            d="M12 52 Q26 46 40 52 T68 52 T96 52 T112 52"
            stroke={color}
            strokeWidth="2.8"
            strokeLinecap="round"
            animate={active ? { x: [-6, 6, -6] } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M16 62 Q30 57 44 62 T72 62 T100 62"
            stroke={color}
            strokeOpacity="0.45"
            strokeWidth="2.2"
            strokeLinecap="round"
            animate={active ? { x: [6, -6, 6] } : {}}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );

    case 'RUNNING':
      return (
        <g>
          {/* Speed wind lines */}
          <motion.g
            animate={active ? { x: [8, -14], opacity: [0, 0.8, 0] } : {}}
            transition={{ duration: 0.75, repeat: Infinity, ease: 'linear' }}
          >
            <line x1="20" y1="26" x2="38" y2="26" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="14" y1="40" x2="34" y2="40" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="24" y1="54" x2="40" y2="54" stroke={color} strokeWidth="2" strokeLinecap="round" />
          </motion.g>
          {/* Forward-leaning Sprinter */}
          <motion.g
            animate={active ? { y: [0, -3.5, 0] } : {}}
            transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="72" cy="21" r="5" fill={color} />
            <path d="M70 27 L60 47" stroke={color} strokeWidth="4.2" strokeLinecap="round" />
            {/* Pumping arms */}
            <motion.path
              d="M67 32 L82 37 M67 32 L50 35"
              stroke={color}
              strokeWidth="3.2"
              strokeLinecap="round"
              animate={active ? { d: ['M67 32 L82 37 M67 32 L50 35', 'M67 32 L54 41 M67 32 L80 28', 'M67 32 L82 37 M67 32 L50 35'] } : {}}
              transition={{ duration: 0.45, repeat: Infinity }}
            />
            {/* Sprinting legs */}
            <motion.path
              d="M60 47 L79 65 M60 47 L41 61"
              stroke={color}
              strokeWidth="3.8"
              strokeLinecap="round"
              animate={active ? { d: ['M60 47 L79 65 M60 47 L41 61', 'M60 47 L42 66 M60 47 L81 56', 'M60 47 L79 65 M60 47 L41 61'] } : {}}
              transition={{ duration: 0.45, repeat: Infinity }}
            />
          </motion.g>
        </g>
      );

    case 'CYCLING':
      return (
        <g>
          {/* Rear Wheel */}
          <motion.g
            animate={active ? { rotate: 360 } : {}}
            style={{ originX: '36px', originY: '58px' }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
          >
            <circle cx="36" cy="58" r="13" stroke={color} strokeWidth="3" />
            <line x1="25" y1="58" x2="47" y2="58" stroke={color} strokeOpacity="0.45" strokeWidth="1.6" />
            <line x1="36" y1="47" x2="36" y2="69" stroke={color} strokeOpacity="0.45" strokeWidth="1.6" />
          </motion.g>
          {/* Front Wheel */}
          <motion.g
            animate={active ? { rotate: 360 } : {}}
            style={{ originX: '84px', originY: '58px' }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
          >
            <circle cx="84" cy="58" r="13" stroke={color} strokeWidth="3" />
            <line x1="73" y1="58" x2="95" y2="58" stroke={color} strokeOpacity="0.45" strokeWidth="1.6" />
            <line x1="84" y1="47" x2="84" y2="69" stroke={color} strokeOpacity="0.45" strokeWidth="1.6" />
          </motion.g>
          {/* Bike Frame */}
          <path
            d="M36 58 L56 58 L72 40 L48 40 L36 58 M72 40 L84 58 M56 58 L48 40"
            stroke={color}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cyclist Silhouette */}
          <circle cx="64" cy="20" r="4.6" fill={color} />
          <path d="M62 25 L50 38 M60 28 L74 37" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
          {/* Pedaling crank */}
          <motion.line
            x1="56"
            y1="58"
            x2="62"
            y2="63"
            stroke={color}
            strokeWidth="2.8"
            strokeLinecap="round"
            animate={active ? { rotate: 360 } : {}}
            style={{ originX: '56px', originY: '58px' }}
            transition={{ duration: 1.0, repeat: Infinity, ease: 'linear' }}
          />
        </g>
      );

    case 'BOXING_MARTIAL':
      return (
        <g>
          {/* Boxer Guard Stance */}
          <motion.g
            animate={active ? { x: [-2, 3, -2] } : {}}
            transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="48" cy="22" r="5.2" fill={color} />
            <path d="M48 28 L46 50 L36 70 M46 50 L58 70" stroke={color} strokeWidth="4" strokeLinecap="round" />
            {/* Jabbing Glove */}
            <motion.g
              animate={active ? { x: [0, 22, 0] } : {}}
              transition={{ duration: 0.65, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path d="M49 34 L68 32" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
              <circle cx="72" cy="32" r="5.2" fill={color} />
            </motion.g>
          </motion.g>
          {/* Impact Shockwaves */}
          <motion.path
            d="M84 23 L92 18 M87 32 L97 32 M84 41 L92 46"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
            animate={active ? { opacity: [0, 1, 0], scale: [0.7, 1.15, 0.7] } : {}}
            style={{ originX: '84px', originY: '32px' }}
            transition={{ duration: 0.65, repeat: Infinity, ease: 'easeOut' }}
          />
        </g>
      );

    case 'CROSSFIT':
      return (
        <g>
          {/* Plyo Box */}
          <rect x="66" y="48" width="26" height="24" rx="3" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2.6" />
          {/* Box Jump Figure */}
          <motion.g
            animate={active ? { x: [0, 28, 0], y: [0, -24, 0] } : {}}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="46" cy="24" r="4.8" fill={color} />
            <path d="M46 30 L44 46" stroke={color} strokeWidth="3.8" strokeLinecap="round" />
            <path d="M45 34 L56 26 M45 34 L34 30" stroke={color} strokeWidth="3" strokeLinecap="round" />
            <path d="M44 46 L38 61 M44 46 L52 60" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
          </motion.g>
        </g>
      );

    case 'FOOTBALL_AGILITY':
      return (
        <g>
          {/* Slalom Agility Cone */}
          <polygon points="88,72 94,54 100,72" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          {/* Dribbling Athlete */}
          <motion.g
            animate={active ? { x: [-4, 4, -4] } : {}}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="42" cy="22" r="4.8" fill={color} />
            <path d="M42 28 L40 48 L30 70 M40 48 L52 66" stroke={color} strokeWidth="3.8" strokeLinecap="round" />
            <path d="M41 34 L54 39 M41 34 L29 40" stroke={color} strokeWidth="3" strokeLinecap="round" />
          </motion.g>
          {/* Bouncing & Spinning Football */}
          <motion.g
            animate={active ? { x: [0, 16, 0], y: [0, -10, 0], rotate: [0, 180, 360] } : {}}
            style={{ originX: '64px', originY: '64px' }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="64" cy="64" r="7.5" fill="white" stroke={color} strokeWidth="2.5" />
            <polygon points="64,60 67,63 66,67 62,67 61,63" fill={color} />
          </motion.g>
        </g>
      );

    case 'RACQUET_SPORTS':
      return (
        <g>
          {/* Athlete */}
          <circle cx="42" cy="24" r="4.8" fill={color} />
          <path d="M42 30 V50 L33 71 M42 50 L52 71" stroke={color} strokeWidth="3.8" strokeLinecap="round" />
          {/* Swinging Racquet */}
          <motion.g
            animate={active ? { rotate: [-28, 22, -28] } : {}}
            style={{ originX: '44px', originY: '36px' }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          >
            <line x1="44" y1="36" x2="66" y2="28" stroke={color} strokeWidth="3" strokeLinecap="round" />
            <ellipse
              cx="73"
              cy="25"
              rx="8.5"
              ry="6"
              transform="rotate(-20 73 25)"
              stroke={color}
              strokeWidth="2.6"
              fill={color}
              fillOpacity="0.16"
            />
          </motion.g>
          {/* Flying Tennis/Padel Ball */}
          <motion.circle
            cx="90"
            cy="26"
            r="4.2"
            fill={color}
            animate={active ? { x: [-12, 12, -12], y: [0, -10, 4] } : {}}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );

    default:
      return (
        <motion.circle
          cx="60"
          cy="42"
          r="14"
          stroke={color}
          strokeWidth="3.5"
          animate={active ? { scale: [0.9, 1.1, 0.9] } : {}}
          style={{ originX: '60px', originY: '42px' }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
      );
  }
}
