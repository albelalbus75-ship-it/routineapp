import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import {
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Delete,
  Volume2,
  VolumeX,
  PhoneCall,
  MessageCircle,
  Headphones,
  X,
  User,
  Plus,
} from 'lucide-react';
import { Gender } from '../types/routine';

export interface LampUser {
  id: string;
  name: string;
  username: string;
  gender: Gender;
  role: 'admin' | 'accountant' | 'manager' | 'viewer';
  phone?: string;
  hashedPassword?: string;
  hashedPin?: string;
  isPinEnabled: boolean;
  createdAt: string;
}

export interface LampLoginProps {
  initialSetupMode?: boolean;
  onLoginSuccess?: (user: LampUser) => void;
  onOpenContact?: () => void;
  onCloseOrSkip?: () => void;
  supportPhone?: string;
  supportWhatsapp?: string;
}

const STORAGE_USERS_KEY = 'smart_salary_users_v2';
const STORAGE_ACTIVE_USER_KEY = 'smart_salary_active_session_user';
const STORAGE_SOUND_KEY = 'lamp_sound_fx_enabled';

async function hashPasswordOrPin(plainText: string): Promise<string> {
  if (!plainText) return '';
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(plainText.trim());
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    let hash = 0;
    for (let i = 0; i < plainText.length; i++) {
      hash = (hash << 5) - hash + plainText.charCodeAt(i);
      hash |= 0;
    }
    return `fallback_${Math.abs(hash)}`;
  }
}

function playSynthesizedSound(
  type: 'pull' | 'release' | 'lampOn' | 'lampOff' | 'keypad' | 'success' | 'error'
) {
  try {
    if (typeof window === 'undefined') return;
    if (localStorage.getItem(STORAGE_SOUND_KEY) === 'false') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (type === 'pull') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'lampOn') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'lampOff') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.1);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (type === 'keypad') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(650, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'success') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.12, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.15);
      });
    } else if (type === 'error') {
      [220, 185].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
        gain.gain.setValueAtTime(0.14, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.14);
      });
    }
  } catch {
    // Web Audio fallback
  }
}

const LAMP_COLORS = [
  { id: 'warm-gold', nameAr: 'ذهبي دافئ', hex: '#fbbf24', rgb: '251, 191, 36' },
  { id: 'emerald', nameAr: 'أخضر زمردي', hex: '#10b981', rgb: '16, 185, 129' },
  { id: 'cyan', nameAr: 'أزرق سماوي', hex: '#06b6d4', rgb: '6, 182, 212' },
  { id: 'amethyst', nameAr: 'أرجواني ملكي', hex: '#a855f7', rgb: '168, 85, 247' },
  { id: 'soft-white', nameAr: 'أبيض ناصع', hex: '#f8fafc', rgb: '248, 250, 252' },
];

export const LampLogin: React.FC<LampLoginProps> = ({
  initialSetupMode = false,
  onLoginSuccess,
  onOpenContact,
  onCloseOrSkip,
  supportPhone = '+967 775 526 937',
  supportWhatsapp = 'https://wa.me/967775526937',
}) => {
  const [users, setUsers] = useState<LampUser[]>([]);
  const [activeColor, setActiveColor] = useState(LAMP_COLORS[0]);
  const [isLampOn, setIsLampOn] = useState(true);
  const [isFlickering, setIsFlickering] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [authMode, setAuthMode] = useState<'password' | 'pin'>('pin');
  const [isSetupMode, setIsSetupMode] = useState(initialSetupMode);

  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [pinDigits, setPinDigits] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Registration & Account Setup State (Merged)
  const [setupGender, setSetupGender] = useState<Gender>('male');
  const [setupFullName, setSetupFullName] = useState('');
  const [setupUsername, setSetupUsername] = useState('');
  const [setupPhone, setSetupPhone] = useState('');
  const [setupRole] = useState<'admin' | 'accountant' | 'manager'>('admin');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupPin, setSetupPin] = useState('');
  const [setupShowPassword, setSetupShowPassword] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const cordY = useMotionValue(0);
  const cordLength = useTransform(cordY, [0, 50], [42, 85]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_USERS_KEY);
      if (stored) {
        const parsed: LampUser[] = JSON.parse(stored);
        setUsers(parsed);
        if (parsed.length === 0 || initialSetupMode) {
          setIsSetupMode(true);
        } else {
          setIsSetupMode(false);
          setUsernameInput(parsed[0].username);
        }
      } else {
        setIsSetupMode(true);
      }
      const soundVal = localStorage.getItem(STORAGE_SOUND_KEY);
      if (soundVal !== null) setSoundEnabled(soundVal === 'true');
    } catch {
      setIsSetupMode(true);
    }
  }, [initialSetupMode]);

  const toggleLamp = () => {
    if (isLampOn) {
      playSynthesizedSound('lampOff');
      setIsLampOn(false);
    } else {
      playSynthesizedSound('lampOn');
      setIsLampOn(true);
      setIsFlickering(true);
      setTimeout(() => setIsFlickering(false), 350);
    }
  };

  const handleCordDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: { offset: { y: number } }
  ) => {
    if (info.offset.y > 18) toggleLamp();
  };

  const handlePinDigitPress = (digit: string) => {
    if (!isLampOn) {
      setIsLampOn(true);
      playSynthesizedSound('lampOn');
    }
    if (pinDigits.length < 6) {
      playSynthesizedSound('keypad');
      setPinDigits((prev) => prev + digit);
      setErrorMessage(null);
    }
  };

  const handlePinDelete = () => {
    playSynthesizedSound('pull');
    setPinDigits((prev) => prev.slice(0, -1));
    setErrorMessage(null);
  };

  const handlePinClear = () => {
    playSynthesizedSound('pull');
    setPinDigits('');
    setErrorMessage(null);
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!isLampOn) {
      setIsLampOn(true);
      playSynthesizedSound('lampOn');
    }
    const matchedUser = users.find(
      (u) => u.username.toLowerCase() === usernameInput.trim().toLowerCase()
    );
    if (!matchedUser) {
      playSynthesizedSound('error');
      setErrorMessage('اسم المستخدم غير مسجل');
      return;
    }
    const hashed = await hashPasswordOrPin(passwordInput);
    if (matchedUser.hashedPassword === hashed) {
      playSynthesizedSound('success');
      localStorage.setItem(STORAGE_ACTIVE_USER_KEY, JSON.stringify(matchedUser));
      setSuccessMessage(`مرحباً بك مجدداً، ${matchedUser.name}!`);
      setTimeout(() => onLoginSuccess?.(matchedUser), 600);
    } else {
      playSynthesizedSound('error');
      setErrorMessage('كلمة المرور غير صحيحة');
    }
  };

  const handlePinSubmit = async () => {
    setErrorMessage(null);
    if (pinDigits.length < 4) {
      setErrorMessage('رمز PIN يجب أن يتكون من 4 إلى 6 أرقام');
      return;
    }
    const hashed = await hashPasswordOrPin(pinDigits);
    const matchedUser = users.find((u) => u.hashedPin === hashed);
    if (matchedUser) {
      playSynthesizedSound('success');
      localStorage.setItem(STORAGE_ACTIVE_USER_KEY, JSON.stringify(matchedUser));
      setSuccessMessage(`تم التحقق بنجاح! أهلاً بك، ${matchedUser.name}`);
      setTimeout(() => onLoginSuccess?.(matchedUser), 600);
    } else {
      playSynthesizedSound('error');
      setErrorMessage('رمز PIN غير صحيح');
      setPinDigits('');
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!setupFullName.trim()) {
      setErrorMessage('يرجى كتابة الاسم الكامل');
      return;
    }
    if (!setupUsername.trim()) {
      setErrorMessage('يرجى كتابة اسم المستخدم');
      return;
    }
    if (!setupPassword && !setupPin) {
      setErrorMessage('يرجى تحديد كلمة مرور أو رمز PIN للدخول');
      return;
    }
    const hashedPassword = setupPassword ? await hashPasswordOrPin(setupPassword) : undefined;
    const hashedPin = setupPin ? await hashPasswordOrPin(setupPin) : undefined;

    const newUser: LampUser = {
      id: `usr_${Date.now()}`,
      name: setupFullName.trim(),
      username: setupUsername.trim().toLowerCase(),
      gender: setupGender,
      phone: setupPhone.trim() || undefined,
      role: setupRole,
      hashedPassword,
      hashedPin,
      isPinEnabled: Boolean(hashedPin),
      createdAt: new Date().toISOString(),
    };

    const updated = [...users.filter((u) => u.username !== newUser.username), newUser];
    setUsers(updated);
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(updated));
    localStorage.setItem(STORAGE_ACTIVE_USER_KEY, JSON.stringify(newUser));

    playSynthesizedSound('success');
    setSuccessMessage(`تم تهيئة حساب ${newUser.gender === 'female' ? 'Routine Her 🌸' : 'Routine Pro ⚡'} بنجاح!`);
    setTimeout(() => {
      setIsSetupMode(false);
      onLoginSuccess?.(newUser);
    }, 650);
  };

  const isPrivacyEyesActive = isPasswordFocused || (authMode === 'pin' && pinDigits.length > 0);

  return (
    <div
      dir="rtl"
      className="relative min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col justify-between overflow-x-hidden p-3 sm:p-6 transition-colors duration-700 select-none font-sans"
      style={{
        backgroundImage: isLampOn
          ? `radial-gradient(ellipse at 50% 30%, rgba(${activeColor.rgb}, 0.22) 0%, rgba(2, 6, 23, 0.95) 75%)`
          : 'radial-gradient(ellipse at 50% 40%, rgba(30, 41, 59, 0.3) 0%, #020617 80%)',
      }}
    >
      {/* Top Header Navigation */}
      <header className="relative z-30 w-full max-w-5xl mx-auto flex items-center justify-between gap-2 pt-2">
        <div className="flex items-center gap-2">
          {!isSetupMode && (
            <button
              type="button"
              onClick={() => {
                setIsLampOn(true);
                setIsSetupMode(true);
                setErrorMessage(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold border border-slate-700 border-b-[3px] border-b-slate-950 active:border-b active:translate-y-[1px] shadow-sm cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>إعداد حساب جديد</span>
            </button>
          )}

          {isSetupMode && users.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setIsSetupMode(false);
                setErrorMessage(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold border border-slate-700 border-b-[3px] border-b-slate-950 active:border-b active:translate-y-[1px] shadow-sm cursor-pointer"
            >
              العودة لتسجيل الدخول
            </button>
          )}

          {onOpenContact && (
            <button
              type="button"
              onClick={onOpenContact}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 hover:text-white text-xs font-bold flex items-center gap-1.5 border border-slate-700 border-b-[3px] border-b-slate-950 active:border-b active:translate-y-[1px] shadow-sm cursor-pointer"
            >
              <Headphones className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">الدعم الفني | المطور</span>
            </button>
          )}
        </div>

        {/* Instant Glow Color Switcher & Sound */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 border-b-[3px] border-b-slate-950 px-3 py-1.5 rounded-2xl shadow-sm">
          <button
            type="button"
            onClick={() => {
              const nextVal = !soundEnabled;
              setSoundEnabled(nextVal);
              localStorage.setItem(STORAGE_SOUND_KEY, String(nextVal));
            }}
            title={soundEnabled ? 'كتم الصوت' : 'تفعيل المؤثرات الصوتية'}
            className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center border border-slate-700 cursor-pointer"
            style={{ color: soundEnabled ? activeColor.hex : '#64748b' }}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <div className="flex items-center gap-1.5">
            {LAMP_COLORS.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => {
                  setActiveColor(col);
                  if (!isLampOn) {
                    setIsLampOn(true);
                    playSynthesizedSound('lampOn');
                  }
                }}
                className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                  col.id === activeColor.id
                    ? 'scale-125 ring-2 ring-white shadow-md'
                    : 'opacity-70 hover:opacity-100'
                }`}
                style={{ backgroundColor: col.hex }}
              />
            ))}
          </div>
        </div>
      </header>

      {/* Main Workspace: Interactive Desk Lamp + Screen Fitted Auth Card */}
      <main className="relative z-20 flex-1 w-full max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-10 my-auto py-4">
        {/* Desk Lamp Vector & Physics Pull-Cord */}
        <div className="relative flex flex-col items-center justify-center shrink-0 w-full max-w-[200px] sm:max-w-[240px] lg:max-w-[280px]">
          <div className="relative w-44 h-48 sm:w-56 sm:h-60 flex items-center justify-center">
            {/* Cone of Light */}
            <AnimatePresence>
              {isLampOn && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: isFlickering ? [0, 1, 0.4, 1] : 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute top-[36%] left-1/2 -translate-x-1/2 w-[280px] h-[200px] z-0"
                  style={{
                    background: `conic-gradient(from 180deg at 50% 0%, transparent 135deg, rgba(${activeColor.rgb}, 0.28) 165deg, rgba(${activeColor.rgb}, 0.45) 180deg, rgba(${activeColor.rgb}, 0.28) 195deg, transparent 225deg)`,
                    filter: 'blur(16px)',
                  }}
                />
              )}
            </AnimatePresence>

            {/* Draggable Pull-Cord */}
            <div className="absolute top-[37%] left-[27%] z-30 flex flex-col items-center">
              <motion.div
                style={{ height: cordLength }}
                className="w-[1.5px] bg-slate-300 origin-top shadow-xs"
              />
              <motion.button
                type="button"
                drag="y"
                dragConstraints={{ top: 0, bottom: 50 }}
                dragElastic={0.3}
                style={{ y: cordY }}
                onDragEnd={handleCordDragEnd}
                onClick={toggleLamp}
                whileHover={{ scale: 1.15 }}
                className="-mt-0.5 flex flex-col items-center cursor-grab active:cursor-grabbing focus:outline-none"
              >
                <div className="w-2 h-2 rounded-full bg-slate-300 border border-slate-500" />
                <div
                  className="w-3.5 h-6 rounded-full border shadow-sm transition-colors duration-300"
                  style={{
                    background: isLampOn
                      ? `linear-gradient(180deg, #ffffff 0%, ${activeColor.hex} 100%)`
                      : '#475569',
                    borderColor: isLampOn ? '#ffffff' : '#64748b',
                  }}
                />
              </motion.button>
            </div>

            {/* SVG Lamp Illustration with Expressive Eyes */}
            <svg
              viewBox="0 0 280 320"
              className="relative z-20 w-full h-full drop-shadow-2xl"
              fill="none"
            >
              <ellipse
                cx="145"
                cy="296"
                rx="86"
                ry="12"
                fill={isLampOn ? activeColor.hex : '#020617'}
                fillOpacity={isLampOn ? '0.25' : '0.7'}
              />
              <path
                d="M175 280 C 198 225, 196 125, 152 62"
                stroke="#334155"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <circle
                cx="152"
                cy="62"
                r="10"
                fill="#475569"
                stroke="#64748b"
                strokeWidth="2"
              />
              <ellipse
                cx="128"
                cy="122"
                rx="32"
                ry="15"
                fill={isLampOn ? activeColor.hex : '#334155'}
                fillOpacity={isLampOn ? '0.95' : '0.4'}
              />
              <path
                d="M94 56 H162 L188 120 C188 124 184 127 179 127 H77 C72 127 68 124 68 120 L94 56 Z"
                fill="#0f172a"
                stroke={isLampOn ? activeColor.hex : '#475569'}
                strokeWidth="2.5"
              />
              <line
                x1="71"
                y1="125"
                x2="185"
                y2="125"
                stroke={isLampOn ? activeColor.hex : '#334155'}
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Expressive Face */}
              {!isLampOn ? (
                <g>
                  <path
                    d="M96 88 Q106 98 116 88"
                    stroke="#94a3b8"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M140 88 Q150 98 160 88"
                    stroke="#94a3b8"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <text x="175" y="52" fill="#64748b" fontSize="13" fontWeight="bold">
                    Zzz
                  </text>
                </g>
              ) : isPrivacyEyesActive ? (
                <g>
                  <path
                    d="M96 92 Q106 82 116 92"
                    stroke="#ffffff"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M140 92 Q150 82 160 92"
                    stroke="#ffffff"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              ) : (
                <g>
                  <circle cx="106" cy="90" r="7" fill="#ffffff" />
                  <circle cx="108" cy="90" r="3.5" fill="#0f172a" />
                  <circle cx="150" cy="90" r="7" fill="#ffffff" />
                  <circle cx="152" cy="90" r="3.5" fill="#0f172a" />
                  <path
                    d="M123 105 Q128 111 133 105"
                    stroke="#ffffff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              )}
            </svg>
          </div>

          <button
            type="button"
            onClick={toggleLamp}
            className="mt-1 px-3 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 border-b-[2px] border-b-slate-950 active:border-b active:translate-y-[1px] text-[10px] font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            style={{ color: isLampOn ? activeColor.hex : '#94a3b8' }}
          >
            <Sparkles className="w-3 h-3" />
            <span>
              {isLampOn
                ? isPrivacyEyesActive
                  ? 'المصباح يحمي خصوصيتك 🔒'
                  : 'المصباح مضيء — اسحب لإطفائه'
                : 'اسحب الخيط أو اضغط لإشعال المصباح'}
            </span>
          </button>
        </div>

        {/* Auth / PIN / Setup Form Card */}
        <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-md rounded-3xl border border-slate-800 p-5 shadow-2xl">
          {/* Registered Users Carousel Selector (When not in setup mode) */}
          {!isSetupMode && users.length > 0 && (
            <div className="mb-4 pb-3 border-b border-slate-800">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-2">
                <span>المستخدمون المسجلون:</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsSetupMode(true);
                    setErrorMessage(null);
                  }}
                  className="text-amber-400 hover:text-amber-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>حساب جديد</span>
                </button>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {users.map((u) => {
                  const isSelected = u.username.toLowerCase() === usernameInput.toLowerCase();
                  const isFemale = u.gender === 'female';
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setUsernameInput(u.username);
                        setPinDigits('');
                        setErrorMessage(null);
                      }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-2xl border transition-all shrink-0 cursor-pointer text-right ${
                        isSelected
                          ? isFemale
                            ? 'bg-purple-950/70 border-purple-400 text-white shadow-md ring-1 ring-purple-400/50'
                            : 'bg-blue-950/70 border-blue-400 text-white shadow-md ring-1 ring-blue-400/50'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-sm shrink-0">
                        {isFemale ? '🌸' : '⚡'}
                      </div>
                      <div>
                        <div className="text-xs font-black leading-tight text-white">{u.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {isFemale ? 'أنثى' : 'ذكر'} • @{u.username}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dual Auth Tabs (When not in setup mode) */}
          {!isSetupMode && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-950/70 border border-slate-800 mb-4">
              <button
                type="button"
                onClick={() => setAuthMode('pin')}
                className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  authMode === 'pin'
                    ? 'bg-slate-800 text-white shadow-md border border-slate-700 border-b-[2px] border-b-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                style={{ color: authMode === 'pin' ? activeColor.hex : undefined }}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>لوحة PIN السريعة</span>
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('password')}
                className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  authMode === 'password'
                    ? 'bg-slate-800 text-white shadow-md border border-slate-700 border-b-[2px] border-b-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                style={{ color: authMode === 'password' ? activeColor.hex : undefined }}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>كلمة المرور</span>
              </button>
            </div>
          )}

          {/* Feedback Alerts */}
          {errorMessage && (
            <div className="mb-3 px-3 py-2 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}
          {successMessage && (
            <div className="mb-3 px-3 py-2 rounded-xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* PIN Mode */}
          {!isSetupMode && authMode === 'pin' && (
            <div className="flex flex-col items-center">
              <div className="flex items-center justify-center gap-3 my-3">
                {[0, 1, 2, 3, 4, 5].map((idx) => {
                  const isFilled = pinDigits.length > idx;
                  return (
                    <div
                      key={idx}
                      className="w-4 h-4 rounded-full border-2 transition-all duration-300 flex items-center justify-center"
                      style={{
                        borderColor: isFilled ? activeColor.hex : '#475569',
                        backgroundColor: isFilled ? activeColor.hex : 'transparent',
                        boxShadow: isFilled ? `0 0 10px ${activeColor.hex}` : 'none',
                      }}
                    />
                  );
                })}
              </div>

              {/* 3D Tactile Numpad */}
              <div className="grid grid-cols-3 gap-2 w-full max-w-[280px] mt-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handlePinDigitPress(digit)}
                    className="h-12 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 border-b-[3px] border-b-slate-950 active:border-b active:translate-y-[1px] text-white font-black text-lg shadow-sm cursor-pointer"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handlePinClear}
                  className="h-12 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 border-b-[3px] border-b-slate-950 active:border-b active:translate-y-[1px] text-slate-400 text-xs font-bold cursor-pointer"
                >
                  مسح
                </button>
                <button
                  type="button"
                  onClick={() => handlePinDigitPress('0')}
                  className="h-12 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 border-b-[3px] border-b-slate-950 active:border-b active:translate-y-[1px] text-white font-black text-lg shadow-sm cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handlePinDelete}
                  className="h-12 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 border-b-[3px] border-b-slate-950 active:border-b active:translate-y-[1px] text-rose-400 flex items-center justify-center cursor-pointer"
                >
                  <Delete className="w-5 h-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handlePinSubmit}
                disabled={pinDigits.length < 4}
                className="w-full max-w-[280px] h-11 mt-4 rounded-xl text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all border border-b-[3px] border-b-black/40 active:border-b active:translate-y-[1px] shadow-md cursor-pointer disabled:opacity-40"
                style={{ backgroundColor: activeColor.hex }}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>دخول برمز PIN</span>
              </button>
            </div>
          )}

          {/* Password Mode */}
          {!isSetupMode && authMode === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">اسم المستخدم</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="admin"
                    className="w-full h-10 px-3 pl-8 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:outline-none"
                  />
                  <User className="w-4 h-4 text-slate-500 absolute top-3 left-2.5" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-300">كلمة المرور</label>
                  <button
                    type="button"
                    onClick={() => setIsForgotModalOpen(true)}
                    className="text-[11px] text-teal-400 hover:underline cursor-pointer"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={passwordInput}
                    onFocus={() => setIsPasswordFocused(true)}
                    onBlur={() => setIsPasswordFocused(false)}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-10 px-3 pl-8 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-2.5 left-2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all border border-b-[3px] border-b-black/40 active:border-b active:translate-y-[1px] shadow-md cursor-pointer"
                style={{ backgroundColor: activeColor.hex }}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>تسجيل الدخول</span>
              </button>
            </form>
          )}

          {/* First-Run Setup / Register User Mode with Integrated Gender Selector */}
          {isSetupMode && (
            <form onSubmit={handleCreateAccount} className="space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4" style={{ color: activeColor.hex }} />
                  <span>تهيئة حساب جديد واختيار المظهر</span>
                </h3>
                {users.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsSetupMode(false);
                      setErrorMessage(null);
                    }}
                    className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                  >
                    إلغاء والعودة
                  </button>
                )}
              </div>

              {/* Gender Selection Cards */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1.5">
                  نوع الحساب والسمة <span className="text-rose-400">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSetupGender('female')}
                    className={`p-3 rounded-2xl border text-right transition-all cursor-pointer relative ${
                      setupGender === 'female'
                        ? 'bg-purple-950/60 border-purple-400 shadow-md ring-2 ring-purple-400/40 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">🌸</span>
                      {setupGender === 'female' && (
                        <CheckCircle2 className="w-4 h-4 text-purple-400" />
                      )}
                    </div>
                    <div className="font-black text-xs mt-1 text-white">أنثى — Routine Her</div>
                    <p className="text-[10px] text-purple-300/80 mt-0.5 leading-snug">
                      تنظيم يوم المرأة، العناية، وتتبع الدورة
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSetupGender('male')}
                    className={`p-3 rounded-2xl border text-right transition-all cursor-pointer relative ${
                      setupGender === 'male'
                        ? 'bg-blue-950/60 border-blue-400 shadow-md ring-2 ring-blue-400/40 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">⚡</span>
                      {setupGender === 'male' && (
                        <CheckCircle2 className="w-4 h-4 text-blue-400" />
                      )}
                    </div>
                    <div className="font-black text-xs mt-1 text-white">ذكر — Routine Pro</div>
                    <p className="text-[10px] text-blue-300/80 mt-0.5 leading-snug">
                      اللياقة البدنية، الإنتاجية، والعبادات
                    </p>
                  </button>
                </div>
              </div>

              {/* Full Name & Username */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    الاسم الكامل <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={setupFullName}
                    onChange={(e) => setSetupFullName(e.target.value)}
                    placeholder="أدخل الاسم الكامل"
                    className="w-full h-9 px-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    اسم المستخدم <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={setupUsername}
                    onChange={(e) => setSetupUsername(e.target.value)}
                    placeholder="username"
                    className="w-full h-9 px-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>
              </div>

              {/* Phone (Optional) */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  رقم الهاتف (اختياري)
                </label>
                <input
                  type="tel"
                  value={setupPhone}
                  onChange={(e) => setSetupPhone(e.target.value)}
                  placeholder="775..."
                  className="w-full h-9 px-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              {/* Password & PIN */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    كلمة المرور
                  </label>
                  <div className="relative">
                    <input
                      type={setupShowPassword ? 'text' : 'password'}
                      value={setupPassword}
                      onFocus={() => setIsPasswordFocused(true)}
                      onBlur={() => setIsPasswordFocused(false)}
                      onChange={(e) => setSetupPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-9 px-2.5 pl-7 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() => setSetupShowPassword(!setupShowPassword)}
                      className="absolute top-2.5 left-2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      {setupShowPassword ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    رمز PIN (4-6 أرقام)
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    value={setupPin}
                    onChange={(e) => setSetupPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="1234"
                    className="w-full h-9 px-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-amber-400 font-mono tracking-widest text-center"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all border border-b-[3px] border-b-black/40 active:border-b active:translate-y-[1px] shadow-md cursor-pointer mt-2"
                style={{ backgroundColor: activeColor.hex }}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>حفظ وإنشاء الحساب وبدء الاستخدام 🚀</span>
              </button>
            </form>
          )}
        </div>
      </main>

      {/* Forgot Password Modal */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700 p-5 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" style={{ color: activeColor.hex }} />
                <span>استعادة كلمة المرور</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsForgotModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 py-3 leading-relaxed">
              يتم حفظ كلمات المرور والرموز مشفرة محلياً 100%. في حال نسيان الرمز، تواصل مع الدعم
              الفني:
            </p>
            <div className="space-y-2">
              <a
                href={supportWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>مراسلة واتساب ({supportPhone})</span>
              </a>
              <a
                href={`tel:${supportPhone.replace(/\s+/g, '')}`}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all"
              >
                <PhoneCall className="w-4 h-4" style={{ color: activeColor.hex }} />
                <span>اتصال هاتفي مباشر</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LampLogin;
