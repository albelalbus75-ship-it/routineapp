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
  Globe,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { Gender } from '../types/routine';
import { authenticateWithUsernameAndSecret, signInWithGoogle } from '../firebase.js';
import { buildInitialState } from '../data/defaults';
import { ensureUserWorkspaceInFirestore } from '../services/firestoreRoutineSync';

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
  onGoogleSuccess?: (displayName: string | null, gender: Gender) => void;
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
  onGoogleSuccess,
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
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const { isEn, dir, setLang, tr } = useLanguage();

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
      setErrorMessage(tr('اسم المستخدم غير مسجل', 'Username not registered'));
      return;
    }
    const hashed = await hashPasswordOrPin(passwordInput);
    if (matchedUser.hashedPassword === hashed) {
      await authenticateWithUsernameAndSecret(
        matchedUser.username,
        matchedUser.hashedPassword || matchedUser.hashedPin || hashed,
        matchedUser.name,
        false
      );
      playSynthesizedSound('success');
      localStorage.setItem(STORAGE_ACTIVE_USER_KEY, JSON.stringify(matchedUser));
      setSuccessMessage(tr(`مرحباً بك مجدداً، ${matchedUser.name}!`, `Welcome back, ${matchedUser.name}!`));
      setTimeout(() => onLoginSuccess?.(matchedUser), 450);
    } else {
      playSynthesizedSound('error');
      setErrorMessage(tr('كلمة المرور غير صحيحة', 'Incorrect password'));
    }
  };

  const handlePinSubmit = async () => {
    setErrorMessage(null);
    if (pinDigits.length < 4) {
      setErrorMessage(tr('رمز PIN يجب أن يتكون من 4 إلى 6 أرقام', 'PIN must be 4 to 6 digits'));
      return;
    }
    const hashed = await hashPasswordOrPin(pinDigits);
    const matchedUser = users.find((u) => u.hashedPin === hashed);
    if (matchedUser) {
      await authenticateWithUsernameAndSecret(
        matchedUser.username,
        matchedUser.hashedPassword || matchedUser.hashedPin || hashed,
        matchedUser.name,
        false
      );
      playSynthesizedSound('success');
      localStorage.setItem(STORAGE_ACTIVE_USER_KEY, JSON.stringify(matchedUser));
      setSuccessMessage(tr(`تم التحقق بنجاح! أهلاً بك، ${matchedUser.name}`, `Verified! Welcome, ${matchedUser.name}`));
      setTimeout(() => onLoginSuccess?.(matchedUser), 450);
    } else {
      playSynthesizedSound('error');
      setErrorMessage(tr('رمز PIN غير صحيح', 'Incorrect PIN'));
      setPinDigits('');
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!setupFullName.trim()) {
      setErrorMessage(tr('يرجى كتابة الاسم الكامل', 'Please enter your full name'));
      return;
    }
    if (!setupUsername.trim()) {
      setErrorMessage(tr('يرجى كتابة اسم المستخدم', 'Please enter a username'));
      return;
    }
    if (!setupPassword && !setupPin) {
      setErrorMessage(tr('يرجى تحديد كلمة مرور أو رمز PIN للدخول', 'Please set a password or PIN to log in'));
      return;
    }
    const hashedPassword = setupPassword ? await hashPasswordOrPin(setupPassword) : undefined;
    const hashedPin = setupPin ? await hashPasswordOrPin(setupPin) : undefined;

    const fbUser = await authenticateWithUsernameAndSecret(
      setupUsername.trim().toLowerCase(),
      hashedPassword || hashedPin || 'default_secret',
      setupFullName.trim(),
      true
    );

    const newUser: LampUser = {
      id: fbUser?.uid || `usr_${Date.now()}`,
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

    if (fbUser?.uid) {
      const seed = buildInitialState(setupGender);
      seed.user = {
        ...seed.user,
        name: newUser.name,
        username: newUser.username,
        gender: newUser.gender,
        phone: newUser.phone ?? '',
        pin: newUser.hashedPin ?? '',
        accountSetupCompleted: true,
        cycleTrackingEnabled: newUser.gender === 'female',
      };
      await ensureUserWorkspaceInFirestore(fbUser.uid, seed, newUser.name).catch(() => {});
    }

    const updated = [...users.filter((u) => u.username !== newUser.username), newUser];
    setUsers(updated);
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(updated));
    localStorage.setItem(STORAGE_ACTIVE_USER_KEY, JSON.stringify(newUser));

    playSynthesizedSound('success');
    setSuccessMessage(
      tr(
        `تم تهيئة حساب ${newUser.gender === 'female' ? 'Routine Her 🌸' : 'Routine Pro ⚡'} بنجاح!`,
        `${newUser.gender === 'female' ? 'Routine Her 🌸' : 'Routine Pro ⚡'} account created!`
      )
    );
    setTimeout(() => {
      setIsSetupMode(false);
      onLoginSuccess?.(newUser);
    }, 500);
  };

  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);
    try {
      const cred = await signInWithGoogle();
      const uid = cred.user.uid;
      const displayName = cred.user.displayName?.trim() || tr('المستخدم', 'User');
      const derivedUsername =
        (cred.user.email?.split('@')[0] || displayName)
          .toLowerCase()
          .replace(/[^a-z0-9._-]/g, '') || 'google_user';

      // إنشاء profile في users/{uid}/profile تلقائياً إذا كانت أول مرة
      const seed = buildInitialState(setupGender);
      seed.user = {
        ...seed.user,
        name: displayName,
        username: derivedUsername,
        gender: setupGender,
        accountSetupCompleted: true,
        cycleTrackingEnabled: setupGender === 'female',
      };
      await ensureUserWorkspaceInFirestore(uid, seed, displayName).catch(() => {});

      // حفظ جلسة الدخول محلياً والدخول مباشرة بدون طلب PIN
      const googleSessionUser: LampUser = {
        id: uid,
        name: displayName,
        username: derivedUsername,
        gender: setupGender,
        role: 'admin',
        isPinEnabled: false,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_ACTIVE_USER_KEY, JSON.stringify(googleSessionUser));

      playSynthesizedSound('success');
      setSuccessMessage(
        tr(
          `تم تسجيل الدخول بنجاح! مرحباً ${displayName}`,
          `Signed in! Welcome ${displayName}`
        )
      );
      onGoogleSuccess?.(cred.user.displayName ?? null, setupGender);
    } catch (err) {
      playSynthesizedSound('error');
      const message = err instanceof Error ? err.message : '';
      if (message.includes('popup-closed-by-user')) {
        setErrorMessage(tr('تم إغلاق نافذة تسجيل الدخول قبل الإكمال.', 'Sign-in window was closed before finishing.'));
      } else {
        setErrorMessage(
          tr(
            'تعذّر تسجيل الدخول عبر Google. تأكد من الاتصال بالإنترنت أو السماح بالنوافذ المنبثقة.',
            'Google sign-in failed. Check your connection or allow popups.'
          )
        );
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const isPrivacyEyesActive = isPasswordFocused || (authMode === 'pin' && pinDigits.length > 0);

  return (
    <div
      dir={dir}
      className="relative min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col justify-between overflow-x-hidden p-3 sm:p-6 transition-colors duration-700 select-none font-sans"
      style={{
        backgroundImage: isLampOn
          ? `radial-gradient(ellipse at 50% 30%, rgba(${activeColor.rgb}, 0.22) 0%, rgba(2, 6, 23, 0.95) 75%)`
          : 'radial-gradient(ellipse at 50% 40%, rgba(30, 41, 59, 0.3) 0%, #020617 80%)',
      }}
    >
      {/* Top Header Navigation */}
      <header className="relative z-30 w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2 pt-2">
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
              <span>{tr('إعداد حساب جديد', 'New Account Setup')}</span>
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
              {tr('العودة لتسجيل الدخول', 'Back to Login')}
            </button>
          )}

          {onOpenContact && (
            <button
              type="button"
              onClick={onOpenContact}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 hover:text-white text-xs font-bold flex items-center gap-1.5 border border-slate-700 border-b-[3px] border-b-slate-950 active:border-b active:translate-y-[1px] shadow-sm cursor-pointer"
            >
              <Headphones className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">{tr('الدعم الفني | المطور', 'Support | Developer')}</span>
            </button>
          )}
        </div>

        {/* Instant Language, Glow Color Switcher & Sound */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 border-b-[3px] border-b-slate-950 px-3 py-1.5 rounded-2xl shadow-sm">
          <button
            type="button"
            onClick={() => setLang(isEn ? 'ar' : 'en')}
            title={tr('تبديل اللغة إلى الإنجليزية', 'Switch to Arabic')}
            className="px-2 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200 flex items-center gap-1 border border-slate-700 cursor-pointer"
          >
            <Globe className="w-3 h-3" style={{ color: activeColor.hex }} />
            <span>{isEn ? 'العربية' : 'EN'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const nextVal = !soundEnabled;
              setSoundEnabled(nextVal);
              localStorage.setItem(STORAGE_SOUND_KEY, String(nextVal));
            }}
            title={soundEnabled ? tr('كتم الصوت', 'Mute sound') : tr('تفعيل المؤثرات الصوتية', 'Enable sound effects')}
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
                  ? tr('المصباح يحمي خصوصيتك 🔒', 'Lamp protects your privacy 🔒')
                  : tr('المصباح مضيء — اسحب لإطفائه', 'Lamp is ON — pull cord to switch off')
                : tr('اسحب الخيط أو اضغط لإشعال المصباح', 'Pull cord or tap to turn lamp ON')}
            </span>
          </button>
        </div>

        {/* Auth / PIN / Setup Form Card */}
        <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-md rounded-3xl border border-slate-800 p-5 shadow-2xl">
          {/* زر تبديل اللغة في شاشة الدخول */}
          <div className="mb-3.5 flex items-center justify-between rounded-2xl bg-slate-950/70 border border-slate-800 px-3 py-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <Globe className="w-3.5 h-3.5" style={{ color: activeColor.hex }} />
              <span>{tr('لغة الواجهة', 'Language')}</span>
            </div>
            <div className="inline-flex rounded-xl bg-slate-900 p-0.5 border border-slate-800">
              <button
                type="button"
                onClick={() => setLang('ar')}
                className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  !isEn ? 'text-slate-950 shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
                style={!isEn ? { backgroundColor: activeColor.hex } : undefined}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  isEn ? 'text-slate-950 shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
                style={isEn ? { backgroundColor: activeColor.hex } : undefined}
              >
                English
              </button>
            </div>
          </div>

          {/* زر المتابعة باستخدام Google في أعلى شاشة الدخول عند وضع تسجيل الدخول */}
          {!isSetupMode && (
            <div className="mb-4 space-y-3">
              <button
                type="button"
                disabled={isGoogleLoading}
                onClick={handleGoogleLogin}
                className="w-full h-11 rounded-2xl bg-white hover:bg-slate-100 text-black font-black text-xs flex items-center justify-center gap-2.5 shadow-md transition-all cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                <span>
                  {isGoogleLoading
                    ? tr('جاري المتابعة باستخدام Google...', 'Continuing with Google...')
                    : tr('المتابعة باستخدام Google', 'Continue with Google')}
                </span>
              </button>
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-800" />
                <span className="text-[11px] font-bold text-slate-400">
                  {tr('أو إنشاء حساب جديد', 'Or create a new account')}
                </span>
                <div className="h-px flex-1 bg-slate-800" />
              </div>
            </div>
          )}

          {/* Registered Users Carousel Selector */}
          {!isSetupMode && users.length > 0 && (
            <div className="mb-4 pb-3 border-b border-slate-800">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-2">
                <span>{tr('المستخدمون المسجلون:', 'Saved Accounts:')}</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsSetupMode(true);
                    setErrorMessage(null);
                  }}
                  className="text-amber-400 hover:text-amber-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{tr('حساب جديد', 'New Account')}</span>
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
                      className={`flex items-center gap-2 px-3 py-2 rounded-2xl border transition-all shrink-0 cursor-pointer ${
                        isEn ? 'text-left' : 'text-right'
                      } ${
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
                          {isFemale ? tr('أنثى', 'Female') : tr('ذكر', 'Male')} • @{u.username}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dual Auth Tabs */}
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
                <span>{tr('لوحة PIN السريعة', 'Quick PIN Pad')}</span>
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
                <span>{tr('كلمة المرور', 'Password')}</span>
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
                  {tr('مسح', 'Clear')}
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
                <span>{tr('دخول برمز PIN', 'Unlock with PIN')}</span>
              </button>
            </div>
          )}

          {/* Password Mode */}
          {!isSetupMode && authMode === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  {tr('اسم المستخدم', 'Username')}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="admin"
                    className={`w-full h-10 px-3 ${isEn ? 'pr-8' : 'pl-8'} rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:outline-none`}
                  />
                  <User className={`w-4 h-4 text-slate-500 absolute top-3 ${isEn ? 'right-2.5' : 'left-2.5'}`} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-300">
                    {tr('كلمة المرور', 'Password')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsForgotModalOpen(true)}
                    className="text-[11px] text-teal-400 hover:underline cursor-pointer"
                  >
                    {tr('نسيت كلمة المرور؟', 'Forgot password?')}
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
                    className={`w-full h-10 px-3 ${isEn ? 'pr-8' : 'pl-8'} rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:outline-none`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute top-2.5 ${isEn ? 'right-2' : 'left-2'} text-slate-400 hover:text-white cursor-pointer`}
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
                <span>{tr('تسجيل الدخول', 'Sign In')}</span>
              </button>
            </form>
          )}

          {/* First-Run Setup / Register User Mode */}
          {isSetupMode && (
            <form onSubmit={handleCreateAccount} className="space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4" style={{ color: activeColor.hex }} />
                  <span>{tr('تهيئة حساب جديد واختيار المظهر', 'Create Account & Choose Theme')}</span>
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
                    {tr('إلغاء والعودة', 'Cancel')}
                  </button>
                )}
              </div>

              {/* Gender Selection Cards */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1.5">
                  {tr('نوع الحساب والسمة', 'Account Mode & Theme')} <span className="text-rose-400">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSetupGender('female')}
                    className={`p-3 rounded-2xl border ${isEn ? 'text-left' : 'text-right'} transition-all cursor-pointer relative ${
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
                    <div className="font-black text-xs mt-1 text-white">
                      {tr('أنثى — Routine Her', 'Female — Routine Her')}
                    </div>
                    <p className="text-[10px] text-purple-300/80 mt-0.5 leading-snug">
                      {tr('تنظيم يوم المرأة، العناية، وتتبع الدورة', 'Daily wellness, skincare & cycle tracking')}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSetupGender('male')}
                    className={`p-3 rounded-2xl border ${isEn ? 'text-left' : 'text-right'} transition-all cursor-pointer relative ${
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
                    <div className="font-black text-xs mt-1 text-white">
                      {tr('ذكر — Routine Pro', 'Male — Routine Pro')}
                    </div>
                    <p className="text-[10px] text-blue-300/80 mt-0.5 leading-snug">
                      {tr('اللياقة البدنية، الإنتاجية، والعبادات', 'Fitness, productivity & worship habits')}
                    </p>
                  </button>
                </div>
              </div>

              {/* زر المتابعة باستخدام Google وخط فاصل فوق حقل الاسم الكامل */}
              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  disabled={isGoogleLoading}
                  onClick={handleGoogleLogin}
                  className="w-full h-11 rounded-2xl bg-white hover:bg-slate-100 text-black font-black text-xs flex items-center justify-center gap-2.5 shadow-md transition-all cursor-pointer disabled:opacity-60"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  <span>
                    {isGoogleLoading
                      ? tr('جاري المتابعة باستخدام Google...', 'Continuing with Google...')
                      : tr('المتابعة باستخدام Google', 'Continue with Google')}
                  </span>
                </button>
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-800" />
                  <span className="text-[11px] font-bold text-slate-400">
                    {tr('أو إنشاء حساب جديد', 'Or create a new account')}
                  </span>
                  <div className="h-px flex-1 bg-slate-800" />
                </div>
              </div>

              {/* Full Name & Username */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    {tr('الاسم الكامل', 'Full Name')} <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={setupFullName}
                    onChange={(e) => setSetupFullName(e.target.value)}
                    placeholder={tr('أدخل الاسم الكامل', 'Enter full name')}
                    className="w-full h-9 px-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    {tr('اسم المستخدم', 'Username')} <span className="text-rose-400">*</span>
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
                  {tr('رقم الهاتف (اختياري)', 'Phone Number (Optional)')}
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
                    {tr('كلمة المرور', 'Password')}
                  </label>
                  <div className="relative">
                    <input
                      type={setupShowPassword ? 'text' : 'password'}
                      value={setupPassword}
                      onFocus={() => setIsPasswordFocused(true)}
                      onBlur={() => setIsPasswordFocused(false)}
                      onChange={(e) => setSetupPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full h-9 px-2.5 ${isEn ? 'pr-7' : 'pl-7'} rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-amber-400`}
                    />
                    <button
                      type="button"
                      onClick={() => setSetupShowPassword(!setupShowPassword)}
                      className={`absolute top-2.5 ${isEn ? 'right-2' : 'left-2'} text-slate-400 hover:text-white cursor-pointer`}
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
                    {tr('رمز PIN (4-6 أرقام)', 'PIN Code (4-6 digits)')}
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
                <span>{tr('حفظ وإنشاء الحساب وبدء الاستخدام 🚀', 'Create Account & Start 🚀')}</span>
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
                <span>{tr('استعادة كلمة المرور', 'Password Recovery')}</span>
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
              {tr(
                'يتم حفظ كلمات المرور والرموز مشفرة محلياً 100%. في حال نسيان الرمز، تواصل مع الدعم الفني:',
                'Passwords and PINs are encrypted locally 100%. If forgotten, contact technical support:'
              )}
            </p>
            <div className="space-y-2">
              <a
                href={supportWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{tr('مراسلة واتساب', 'WhatsApp Support')} ({supportPhone})</span>
              </a>
              <a
                href={`tel:${supportPhone.replace(/\s+/g, '')}`}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all"
              >
                <PhoneCall className="w-4 h-4" style={{ color: activeColor.hex }} />
                <span>{tr('اتصال هاتفي مباشر', 'Direct Phone Call')}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LampLogin;
