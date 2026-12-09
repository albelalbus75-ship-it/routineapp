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

  // Natural warm incandescent lamp tone (no flashy neon colors)
  const lampHex = '#F3D078';
  const lampRgb = '243, 208, 120';
  const fieldBorderClass = isLampOn
    ? 'border-[#F3D078]/35 focus:border-[#F3D078]/85 bg-black/45'
    : 'border-white/10 focus:border-white/30 bg-black/60';

  return (
    <div
      dir={dir}
      className="relative h-screen max-h-screen w-full bg-[#0B0C0E] text-zinc-100 flex flex-col justify-between overflow-hidden px-3 py-2.5 sm:px-6 sm:py-3 transition-colors duration-700 select-none font-sans"
      style={{
        backgroundImage: isLampOn
          ? `radial-gradient(ellipse at 50% 22%, rgba(${lampRgb}, 0.22) 0%, rgba(${lampRgb}, 0.06) 45%, #0B0C0E 80%)`
          : 'radial-gradient(ellipse at 50% 25%, rgba(255, 255, 255, 0.03) 0%, #0B0C0E 80%)',
      }}
    >
      {/* شريط علوي موحد ومتناسق الأزرار بمحاذاة بطاقة الدخول */}
      <header className="relative z-40 w-full max-w-md mx-auto flex items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {!isSetupMode && (
            <button
              type="button"
              onClick={() => {
                setIsLampOn(true);
                setIsSetupMode(true);
                setErrorMessage(null);
              }}
              className={`h-9 px-3 rounded-xl backdrop-blur-md text-xs font-bold border transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                isLampOn
                  ? 'bg-zinc-900/75 hover:bg-zinc-800/90 text-zinc-100 border-[#F3D078]/35 hover:border-[#F3D078]/70'
                  : 'bg-zinc-900/75 hover:bg-zinc-800 text-zinc-200 hover:text-white border-white/15'
              }`}
            >
              <Plus className="w-3.5 h-3.5 text-[#F3D078] shrink-0" />
              <span>{tr('حساب جديد', 'New Account')}</span>
            </button>
          )}

          {isSetupMode && users.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setIsSetupMode(false);
                setErrorMessage(null);
              }}
              className={`h-9 px-3 rounded-xl backdrop-blur-md text-xs font-bold border transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                isLampOn
                  ? 'bg-zinc-900/75 hover:bg-zinc-800/90 text-zinc-100 border-[#F3D078]/35 hover:border-[#F3D078]/70'
                  : 'bg-zinc-900/75 hover:bg-zinc-800 text-zinc-200 hover:text-white border-white/15'
              }`}
            >
              <span>{tr('تسجيل الدخول', 'Sign In')}</span>
            </button>
          )}

          {onOpenContact && (
            <button
              type="button"
              onClick={onOpenContact}
              title={tr('الدعم الفني | المطور', 'Support | Developer')}
              className={`h-9 px-2.5 sm:px-3 rounded-xl backdrop-blur-md text-xs font-bold border transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                isLampOn
                  ? 'bg-zinc-900/75 hover:bg-zinc-800/90 text-zinc-100 border-[#F3D078]/35 hover:border-[#F3D078]/70'
                  : 'bg-zinc-900/75 hover:bg-zinc-800 text-zinc-200 hover:text-white border-white/15'
              }`}
            >
              <Headphones className="w-3.5 h-3.5 text-[#F3D078] shrink-0" />
              <span>{tr('الدعم', 'Support')}</span>
            </button>
          )}

          {onCloseOrSkip && (
            <button
              type="button"
              onClick={onCloseOrSkip}
              title={tr('العودة للنظام', 'Open App')}
              className={`h-9 px-2.5 sm:px-3 rounded-xl backdrop-blur-md text-xs font-bold border transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                isLampOn
                  ? 'bg-zinc-900/75 hover:bg-zinc-800/90 text-zinc-100 border-[#F3D078]/35 hover:border-[#F3D078]/70'
                  : 'bg-zinc-900/75 hover:bg-zinc-800 text-zinc-200 hover:text-white border-white/15'
              }`}
            >
              <span>{tr('النظام', 'App')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#F3D078] shrink-0" />
            </button>
          )}
        </div>

        {/* أزرار اللغة والصوت بنفس الارتفاع والتصميم تماماً */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setLang(isEn ? 'ar' : 'en')}
            title={tr('تبديل اللغة', 'Switch Language')}
            className={`h-9 px-2.5 rounded-xl backdrop-blur-md text-xs font-bold border transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
              isLampOn
                ? 'bg-zinc-900/75 hover:bg-zinc-800/90 text-zinc-100 border-[#F3D078]/35 hover:border-[#F3D078]/70'
                : 'bg-zinc-900/75 hover:bg-zinc-800 text-zinc-200 hover:text-white border-white/15'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-[#F3D078] shrink-0" />
            <span>{isEn ? 'العربية' : 'EN'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const nextVal = !soundEnabled;
              setSoundEnabled(nextVal);
              localStorage.setItem(STORAGE_SOUND_KEY, String(nextVal));
            }}
            title={soundEnabled ? tr('كتم الصوت', 'Mute sound') : tr('تفعيل الصوت', 'Enable sound')}
            className={`w-9 h-9 rounded-xl backdrop-blur-md border transition-all cursor-pointer inline-flex items-center justify-center shrink-0 ${
              isLampOn
                ? 'bg-zinc-900/75 hover:bg-zinc-800/90 text-zinc-100 border-[#F3D078]/35 hover:border-[#F3D078]/70'
                : 'bg-zinc-900/75 hover:bg-zinc-800 text-zinc-300 hover:text-white border-white/15'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#F3D078]" />
            ) : (
              <VolumeX className="w-4 h-4 text-zinc-500" />
            )}
          </button>
        </div>
      </header>

      {/* المساحة الرئيسية: المصباح بطبيعته خلف شاشة التسجيل الزجاجية الشفافة */}
      <main className="relative flex-1 w-full max-w-4xl mx-auto flex items-center justify-center overflow-hidden">
        {/* طبقة المصباح الخلفية مع إضاءة طبيعية دافئة */}
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-start pt-0">
          <div className="relative w-64 h-64 sm:w-76 sm:h-72 flex items-center justify-center">
            {/* فيض إضاءة المصباح الطبيعي خلف البطاقة */}
            <AnimatePresence>
              {isLampOn && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isFlickering ? [0, 1, 0.4, 1] : 1 }}
                    exit={{ opacity: 0 }}
                    className="pointer-events-none absolute top-[28%] left-1/2 -translate-x-1/2 w-[520px] sm:w-[640px] h-[500px] z-0"
                    style={{
                      background: `conic-gradient(from 180deg at 50% 0%, transparent 120deg, rgba(${lampRgb}, 0.18) 152deg, rgba(${lampRgb}, 0.44) 180deg, rgba(${lampRgb}, 0.18) 208deg, transparent 240deg)`,
                      filter: 'blur(24px)',
                    }}
                  />
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isFlickering ? 0.25 : 0.7 }}
                    exit={{ opacity: 0 }}
                    className="pointer-events-none absolute top-[44%] left-1/2 -translate-x-1/2 w-[380px] sm:w-[460px] h-[340px] rounded-full z-0"
                    style={{
                      background: `radial-gradient(circle, rgba(${lampRgb}, 0.28) 0%, rgba(${lampRgb}, 0.08) 55%, transparent 75%)`,
                      filter: 'blur(30px)',
                    }}
                  />
                </>
              )}
            </AnimatePresence>

            {/* خيط سحب اللمبة التفاعلي */}
            <div className="pointer-events-auto absolute top-[34%] left-[15%] sm:left-[19%] z-40 flex flex-col items-center">
              <motion.div
                style={{ height: cordLength }}
                className="w-[1.5px] bg-zinc-300 origin-top"
              />
              <motion.button
                type="button"
                drag="y"
                dragConstraints={{ top: 0, bottom: 50 }}
                dragElastic={0.3}
                style={{ y: cordY }}
                onDragEnd={handleCordDragEnd}
                onClick={toggleLamp}
                whileHover={{ scale: 1.12 }}
                title={tr('اسحب الخيط أو اضغط لتشغيل/إطفاء اللمبة', 'Pull cord or click to toggle lamp')}
                className="-mt-0.5 flex flex-col items-center cursor-grab active:cursor-grabbing focus:outline-none"
              >
                <div className="w-2 h-2 rounded-full bg-zinc-300 border border-zinc-500" />
                <div
                  className="w-3.5 h-6 rounded-full border transition-colors duration-300"
                  style={{
                    background: isLampOn
                      ? `linear-gradient(180deg, #ffffff 0%, ${lampHex} 100%)`
                      : '#3f3f46',
                    borderColor: isLampOn ? '#ffffff' : '#52525b',
                  }}
                />
              </motion.button>
            </div>

            {/* رسم المصباح الطبيعي */}
            <svg
              viewBox="0 0 280 320"
              onClick={toggleLamp}
              className="pointer-events-auto cursor-pointer relative z-10 w-full h-full drop-shadow-[0_10px_25px_rgba(0,0,0,0.85)] opacity-90"
              fill="none"
            >
              <ellipse
                cx="145"
                cy="296"
                rx="84"
                ry="11"
                fill={isLampOn ? lampHex : '#09090b'}
                fillOpacity={isLampOn ? '0.18' : '0.6'}
              />
              <path
                d="M175 280 C 198 225, 196 125, 152 62"
                stroke="#3f3f46"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <circle
                cx="152"
                cy="62"
                r="9"
                fill="#52525b"
                stroke="#71717a"
                strokeWidth="2"
              />
              <ellipse
                cx="128"
                cy="122"
                rx="33"
                ry="15"
                fill={isLampOn ? '#FFF3C4' : '#3f3f46'}
                fillOpacity={isLampOn ? '0.95' : '0.4'}
              />
              <path
                d="M94 56 H162 L188 120 C188 124 184 127 179 127 H77 C72 127 68 124 68 120 L94 56 Z"
                fill="#18181b"
                stroke={isLampOn ? lampHex : '#52525b'}
                strokeWidth="2.5"
              />
              <line
                x1="71"
                y1="125"
                x2="185"
                y2="125"
                stroke={isLampOn ? lampHex : '#3f3f46'}
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* تعابير وجه المصباح */}
              {!isLampOn ? (
                <g>
                  <path
                    d="M96 88 Q106 98 116 88"
                    stroke="#a1a1aa"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M140 88 Q150 98 160 88"
                    stroke="#a1a1aa"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              ) : isPrivacyEyesActive ? (
                <g>
                  <path
                    d="M96 92 Q106 82 116 92"
                    stroke="#ffffff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M140 92 Q150 82 160 92"
                    stroke="#ffffff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              ) : (
                <g>
                  <circle cx="106" cy="90" r="6.5" fill="#ffffff" />
                  <circle cx="108" cy="90" r="3.2" fill="#18181b" />
                  <circle cx="150" cy="90" r="6.5" fill="#ffffff" />
                  <circle cx="152" cy="90" r="3.2" fill="#18181b" />
                  <path
                    d="M123 105 Q128 110 133 105"
                    stroke="#ffffff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* شاشة التسجيل/الدخول الزجاجية الشفافة — تتضح حدودها وحقولها بإضاءة اللمبة الطبيعية */}
        <div
          className={`relative z-30 w-full max-w-md rounded-3xl px-4 py-4 sm:px-5 sm:py-4 transition-all duration-500 ${
            isLampOn
              ? 'bg-zinc-950/45 backdrop-blur-xl text-zinc-100 border border-[#F3D078]/40 shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_40px_rgba(243,208,120,0.14)]'
              : 'bg-zinc-950/75 backdrop-blur-md text-zinc-400 border border-white/10 shadow-2xl'
          }`}
        >
          {/* زر المتابعة باستخدام Google في أعلى شاشة الدخول عند وضع تسجيل الدخول */}
          {!isSetupMode && (
            <div className="mb-3 space-y-2">
              <button
                type="button"
                disabled={isGoogleLoading}
                onClick={handleGoogleLogin}
                className="w-full h-9 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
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
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-[11px] font-bold text-zinc-400">
                  {tr('أو الدخول بحساب مسجل', 'Or sign in with saved account')}
                </span>
                <div className="h-px flex-1 bg-white/10" />
              </div>
            </div>
          )}

          {/* الحسابات المسجلة (بدون زر حساب جديد مكرر، وبحدود طبيعية) */}
          {!isSetupMode && users.length > 0 && (
            <div className="mb-3 pb-2.5 border-b border-white/10">
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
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
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all shrink-0 cursor-pointer ${
                        isEn ? 'text-left' : 'text-right'
                      } ${
                        isSelected
                          ? isLampOn
                            ? 'bg-white/10 border-[#F3D078]/75 text-white'
                            : 'bg-white/10 border-white/40 text-white'
                          : 'bg-black/35 border-white/10 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <div className="w-6 h-6 rounded-lg bg-black/50 border border-white/10 flex items-center justify-center text-xs shrink-0">
                        {isFemale ? '🌸' : '⚡'}
                      </div>
                      <div>
                        <div className="text-[11px] font-bold leading-tight text-white">{u.name}</div>
                        <div className="text-[9px] text-zinc-400 font-mono">@{u.username}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* تبويبات طريقة الدخول (PIN / كلمة المرور) */}
          {!isSetupMode && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/45 border border-white/10 mb-3">
              <button
                type="button"
                onClick={() => setAuthMode('pin')}
                className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  authMode === 'pin'
                    ? isLampOn
                      ? 'bg-zinc-800/90 text-[#F3D078] border border-[#F3D078]/40'
                      : 'bg-zinc-800 text-white border border-white/20'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{tr('رمز PIN', 'PIN Pad')}</span>
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('password')}
                className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  authMode === 'password'
                    ? isLampOn
                      ? 'bg-zinc-800/90 text-[#F3D078] border border-[#F3D078]/40'
                      : 'bg-zinc-800 text-white border border-white/20'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{tr('كلمة المرور', 'Password')}</span>
              </button>
            </div>
          )}

          {/* رسائل التنبيه */}
          {errorMessage && (
            <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}
          {successMessage && (
            <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* وضع الدخول برمز PIN */}
          {!isSetupMode && authMode === 'pin' && (
            <div className="flex flex-col items-center">
              <div className="flex items-center justify-center gap-2.5 my-2">
                {[0, 1, 2, 3, 4, 5].map((idx) => {
                  const isFilled = pinDigits.length > idx;
                  return (
                    <div
                      key={idx}
                      className="w-3.5 h-3.5 rounded-full border transition-all duration-300"
                      style={{
                        borderColor: isFilled
                          ? lampHex
                          : isLampOn
                            ? 'rgba(243, 208, 120, 0.45)'
                            : 'rgba(255,255,255,0.25)',
                        backgroundColor: isFilled ? lampHex : 'transparent',
                      }}
                    />
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-1.5 w-full max-w-[260px] mt-1">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handlePinDigitPress(digit)}
                    className={`h-10 rounded-xl border text-white font-bold text-base transition cursor-pointer ${
                      isLampOn
                        ? 'bg-black/45 hover:bg-white/10 border-[#F3D078]/30'
                        : 'bg-black/60 hover:bg-white/5 border-white/10'
                    }`}
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handlePinClear}
                  className="h-10 rounded-xl bg-black/45 hover:bg-white/10 border border-white/15 text-zinc-300 text-xs font-bold cursor-pointer"
                >
                  {tr('مسح', 'Clear')}
                </button>
                <button
                  type="button"
                  onClick={() => handlePinDigitPress('0')}
                  className={`h-10 rounded-xl border text-white font-bold text-base transition cursor-pointer ${
                    isLampOn
                      ? 'bg-black/45 hover:bg-white/10 border-[#F3D078]/30'
                      : 'bg-black/60 hover:bg-white/5 border-white/10'
                  }`}
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handlePinDelete}
                  className="h-10 rounded-xl bg-black/45 hover:bg-white/10 border border-white/15 text-zinc-300 flex items-center justify-center cursor-pointer"
                >
                  <Delete className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handlePinSubmit}
                disabled={pinDigits.length < 4}
                className="w-full max-w-[260px] h-10 mt-3 rounded-xl bg-[#F3D078] hover:brightness-105 text-zinc-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-40"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{tr('دخول برمز PIN', 'Unlock with PIN')}</span>
              </button>
            </div>
          )}

          {/* وضع الدخول بكلمة المرور */}
          {!isSetupMode && authMode === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  {tr('اسم المستخدم', 'Username')}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="admin"
                    className={`w-full h-9.5 px-3 ${isEn ? 'pr-8' : 'pl-8'} rounded-xl border text-white text-xs font-bold focus:outline-none transition-colors ${fieldBorderClass}`}
                  />
                  <User className={`w-4 h-4 text-zinc-400 absolute top-2.5 ${isEn ? 'right-2.5' : 'left-2.5'}`} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-zinc-300">
                    {tr('كلمة المرور', 'Password')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsForgotModalOpen(true)}
                    className="text-[11px] text-[#F3D078] hover:underline cursor-pointer"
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
                    className={`w-full h-9.5 px-3 ${isEn ? 'pr-8' : 'pl-8'} rounded-xl border text-white text-xs font-bold focus:outline-none transition-colors ${fieldBorderClass}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute top-2.5 ${isEn ? 'right-2' : 'left-2'} text-zinc-400 hover:text-white cursor-pointer`}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#F3D078] hover:brightness-105 text-zinc-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{tr('تسجيل الدخول', 'Sign In')}</span>
              </button>
            </form>
          )}

          {/* وضع إنشاء حساب جديد — كافة الحقول ظاهرة دفعة واحدة بحدود طبيعية بدون ألوان زاهية أو تكرار */}
          {isSetupMode && (
            <form onSubmit={handleCreateAccount} className="space-y-2.5">
              {/* اختيار نوع الحساب بحدود طبيعية هادئة */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSetupGender('female')}
                  className={`p-2.5 rounded-xl border ${isEn ? 'text-left' : 'text-right'} transition-all cursor-pointer ${
                    setupGender === 'female'
                      ? isLampOn
                        ? 'bg-white/10 border-[#F3D078] text-white'
                        : 'bg-white/10 border-white/50 text-white'
                      : 'bg-black/40 border-white/15 text-zinc-400 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-white">
                      {tr('أنثى — Routine Her', 'Female — Routine Her')}
                    </span>
                    {setupGender === 'female' && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#F3D078] shrink-0" />
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSetupGender('male')}
                  className={`p-2.5 rounded-xl border ${isEn ? 'text-left' : 'text-right'} transition-all cursor-pointer ${
                    setupGender === 'male'
                      ? isLampOn
                        ? 'bg-white/10 border-[#F3D078] text-white'
                        : 'bg-white/10 border-white/50 text-white'
                      : 'bg-black/40 border-white/15 text-zinc-400 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-white">
                      {tr('ذكر — Routine Pro', 'Male — Routine Pro')}
                    </span>
                    {setupGender === 'male' && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#F3D078] shrink-0" />
                    )}
                  </div>
                </button>
              </div>

              {/* زر المتابعة باستخدام Google وخط فاصل فوق حقل الاسم الكامل */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  disabled={isGoogleLoading}
                  onClick={handleGoogleLogin}
                  className="w-full h-9 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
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
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-[10px] font-bold text-zinc-400">
                    {tr('أو إنشاء حساب جديد', 'Or create a new account')}
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>
              </div>

              {/* الاسم الكامل واسم المستخدم */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-300 mb-0.5">
                    {tr('الاسم الكامل', 'Full Name')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={setupFullName}
                    onChange={(e) => setSetupFullName(e.target.value)}
                    placeholder={tr('أدخل الاسم الكامل', 'Enter full name')}
                    className={`w-full h-9 px-2.5 rounded-xl border text-white text-xs font-bold focus:outline-none transition-colors ${fieldBorderClass}`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-zinc-300 mb-0.5">
                    {tr('اسم المستخدم', 'Username')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={setupUsername}
                    onChange={(e) => setSetupUsername(e.target.value)}
                    placeholder="username"
                    className={`w-full h-9 px-2.5 rounded-xl border text-white text-xs font-bold focus:outline-none font-mono transition-colors ${fieldBorderClass}`}
                  />
                </div>
              </div>

              {/* الهاتف وكلمة المرور ورمز PIN */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-300 mb-0.5 truncate">
                    {tr('الهاتف (اختياري)', 'Phone')}
                  </label>
                  <input
                    type="tel"
                    value={setupPhone}
                    onChange={(e) => setSetupPhone(e.target.value)}
                    placeholder="775..."
                    className={`w-full h-9 px-2 rounded-xl border text-white text-xs font-bold focus:outline-none font-mono transition-colors ${fieldBorderClass}`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-300 mb-0.5 truncate">
                    {tr('كلمة المرور', 'Password')}
                  </label>
                  <div className="relative">
                    <input
                      type={setupShowPassword ? 'text' : 'password'}
                      value={setupPassword}
                      onFocus={() => setIsPasswordFocused(true)}
                      onBlur={() => setIsPasswordFocused(false)}
                      onChange={(e) => setSetupPassword(e.target.value)}
                      placeholder="••••••"
                      className={`w-full h-9 px-2 ${isEn ? 'pr-6' : 'pl-6'} rounded-xl border text-white text-xs font-bold focus:outline-none transition-colors ${fieldBorderClass}`}
                    />
                    <button
                      type="button"
                      onClick={() => setSetupShowPassword(!setupShowPassword)}
                      className={`absolute top-2.5 ${isEn ? 'right-1.5' : 'left-1.5'} text-zinc-400 hover:text-white cursor-pointer`}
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
                  <label className="block text-[10px] font-bold text-zinc-300 mb-0.5 truncate">
                    {tr('رمز PIN (4-6)', 'PIN (4-6)')}
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    value={setupPin}
                    onChange={(e) => setSetupPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="1234"
                    className={`w-full h-9 px-2 rounded-xl border text-white text-xs font-bold focus:outline-none font-mono tracking-widest text-center transition-colors ${fieldBorderClass}`}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#F3D078] hover:brightness-105 text-zinc-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer mt-1"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{tr('حفظ وإنشاء الحساب وبدء الاستخدام', 'Create Account & Start')}</span>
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
