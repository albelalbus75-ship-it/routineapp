import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Phone,
  Sparkles,
  User,
  UserCircle,
  Zap,
} from 'lucide-react';
import { getGenderOptions, getGenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';
import { Gender } from '../types/routine';

interface SetupAccountScreenProps {
  initialGender?: Gender;
  onBack?: () => void;
  onComplete: (payload: {
    fullName: string;
    username: string;
    phone?: string;
    pin?: string;
    gender: Gender;
  }) => void;
}

export function SetupAccountScreen({
  initialGender,
  onBack,
  onComplete,
}: SetupAccountScreenProps) {
  const { lang, isEn, dir, tr } = useLanguage();
  const [gender, setGender] = useState<Gender | null>(initialGender ?? null);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('admin');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pin, setPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const genderOptions = getGenderOptions(lang);
  const activeTheme = gender ? getGenderTheme(gender, lang) : null;
  const accentColor = activeTheme?.primaryColor ?? '#6B46C1';
  const secondaryColor = activeTheme?.secondaryColor ?? '#8E5CE6';
  const BackIcon = isEn ? ArrowLeft : ArrowRight;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gender) {
      setErrorMessage(tr('يرجى اختيار نوع الحساب أولاً.', 'Please select an account type first.'));
      return;
    }
    if (!fullName.trim()) {
      setErrorMessage(tr('يرجى إدخال الاسم الكامل.', 'Please enter your full name.'));
      return;
    }
    if (!username.trim()) {
      setErrorMessage(tr('يرجى إدخال اسم المستخدم.', 'Please enter a username.'));
      return;
    }
    if (password.length < 4) {
      setErrorMessage(
        tr('يجب أن تكون كلمة المرور 4 أحرف على الأقل.', 'Password must be at least 4 characters.')
      );
      return;
    }
    if (password !== confirm) {
      setErrorMessage(tr('كلمتا المرور غير متطابقتين.', 'Passwords do not match.'));
      return;
    }
    if (pin && pin.length !== 4) {
      setErrorMessage(tr('رمز PIN يجب أن يتكون من 4 أرقام.', 'PIN code must be 4 digits.'));
      return;
    }

    onComplete({
      fullName: fullName.trim(),
      username: username.trim(),
      phone: phone.trim(),
      pin: pin.trim(),
      gender,
    });
  };

  const handleQuickStart = () => {
    if (!gender) return;
    onComplete({
      fullName: fullName.trim() || tr('المستخدم', 'User'),
      username: username.trim() || 'admin',
      phone: phone.trim(),
      pin: pin.trim(),
      gender,
    });
  };

  const iconPos = isEn ? 'left-3.5' : 'right-3.5';
  const inputPadding = isEn ? 'pl-10 pr-4' : 'pr-10 pl-4';

  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#F7F8FA] dark:bg-[#0F1215] text-[#181D24] dark:text-[#F1F4F8] flex flex-col"
    >
      {/* Top App Bar with Dynamic Gender Accent */}
      <header
        className="sticky top-0 z-20 border-b border-[#E6E8EC] dark:border-[#242A33] backdrop-blur-md transition-colors duration-300"
        style={{ backgroundColor: `${accentColor}18` }}
      >
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label={tr('رجوع', 'Back')}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 dark:bg-[#171B20]/80 border border-[#DCE0E6] dark:border-[#2F3742] text-[#181D24] dark:text-[#F1F4F8] hover:bg-white dark:hover:bg-[#171B20] transition-colors"
              >
                <BackIcon className="h-5 w-5" />
              </button>
            )}
            <span className="text-2xl">{activeTheme?.emoji ?? '✨'}</span>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight">
                {activeTheme ? activeTheme.appName : tr('مرحبًا بك', 'Welcome')}
              </h1>
              <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                {activeTheme
                  ? activeTheme.tagline
                  : tr('إعداد حسابك الشخصي لأول مرة', 'First-time personal account setup')}
              </p>
            </div>
          </div>

          {gender && (
            <button
              type="button"
              onClick={handleQuickStart}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-transform active:scale-95"
              style={{ backgroundColor: accentColor }}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>{tr('دخول سريع', 'Quick Start')}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-7 pb-16 space-y-6">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-bold tracking-tight">
            {tr('اختر نوع الحساب', 'Choose Account Type')} <span className="text-rose-500">*</span>
          </h2>
          <p className="text-sm text-[#5B6472] dark:text-[#9BA4B2]">
            {tr(
              'سيتم تخصيص المظهر، اسم التطبيق، الروتينات، والتمارين الرياضية تلقائيًا بناءً على اختيارك.',
              'Theme, app title, routines, and workouts will automatically adapt to your choice.'
            )}
          </p>
        </div>

        {/* Gender Selection Cards */}
        <div className="grid grid-cols-2 gap-4">
          {genderOptions.map((option) => {
            const isSelected = gender === option.code;
            const gt = getGenderTheme(option.code, lang);
            return (
              <motion.button
                key={option.code}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setGender(option.code);
                  setErrorMessage(null);
                }}
                className="relative flex flex-col items-center justify-center rounded-3xl p-5 sm:p-6 text-center transition-all border-2 bg-white dark:bg-[#171B20] shadow-sm"
                style={{
                  borderColor: isSelected ? gt.primaryColor : 'rgba(148,163,184,0.22)',
                  backgroundColor: isSelected ? `${gt.primaryColor}16` : undefined,
                }}
              >
                {isSelected && (
                  <span
                    className={`absolute top-3 ${isEn ? 'right-3' : 'left-3'} flex h-6 w-6 items-center justify-center rounded-full text-white shadow-sm`}
                    style={{ backgroundColor: gt.primaryColor }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                )}

                <span className="text-4xl sm:text-5xl mb-2.5">{option.emoji}</span>
                <span
                  className="font-display text-lg font-bold"
                  style={{ color: isSelected ? gt.primaryColor : undefined }}
                >
                  {option.label}
                </span>
                <span className="mt-1 text-xs font-semibold text-[#5B6472] dark:text-[#9BA4B2]">
                  {gt.appName}
                </span>
                <span className="mt-1.5 text-[11px] text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed">
                  {option.summary}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Live Theme Feature Preview Strip */}
        <AnimatePresence mode="wait">
          {activeTheme ? (
            <motion.div
              key={activeTheme.gender}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="space-y-6"
            >
              {/* Preview Banner */}
              <div
                className="rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{
                  background: `linear-gradient(135deg, ${accentColor}16, ${secondaryColor}14)`,
                  borderColor: `${accentColor}40`,
                }}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" style={{ color: accentColor }} />
                    <span className="text-xs font-bold" style={{ color: accentColor }}>
                      {tr(
                        `معاينة التخصيص التلقائي — ${activeTheme.appName}`,
                        `Auto Customization Preview — ${activeTheme.appName}`
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                    {activeTheme.fitnessTitle} • {activeTheme.skincareTitle} •{' '}
                    {activeTheme.selfCareTitle}
                    {activeTheme.showCycleTracking
                      ? tr(' • تتبع الدورة الشهرية', ' • Cycle Tracking')
                      : tr(' • بدون قسم الدورة', ' • No Cycle Section')}
                  </p>
                </div>
                <span
                  className="text-xs font-semibold px-3 py-1 rounded-xl text-white self-start sm:self-center shrink-0"
                  style={{ backgroundColor: accentColor }}
                >
                  {activeTheme.motivationalQuotes[0]}
                </span>
              </div>

              {/* Error Banner */}
              {errorMessage && (
                <div className="flex items-center gap-2.5 rounded-2xl bg-rose-500/12 border border-rose-500/30 p-3.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Account Details Form */}
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4 shadow-sm"
              >
                <h3 className="font-display text-base font-bold pb-1 border-b border-[#EEF0F3] dark:border-[#242A33]">
                  {tr('بيانات الحساب', 'Account Details')}
                </h3>

                {/* Full Name */}
                <div>
                  <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5">
                    {tr('الاسم الكامل *', 'Full Name *')}
                  </label>
                  <div className="relative">
                    <User className={`h-4 w-4 text-[#7E8796] absolute ${iconPos} top-1/2 -translate-y-1/2`} />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setErrorMessage(null);
                      }}
                      placeholder={tr('مثال: الاسم الكامل', 'e.g. Full Name')}
                      className={`w-full min-h-[46px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] ${inputPadding} text-sm focus:outline-none focus:ring-2`}
                      style={{ '--tw-ring-color': accentColor } as React.CSSProperties}
                    />
                  </div>
                </div>

                {/* Username & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5">
                      {tr('اسم المستخدم *', 'Username *')}
                    </label>
                    <div className="relative">
                      <UserCircle className={`h-4 w-4 text-[#7E8796] absolute ${iconPos} top-1/2 -translate-y-1/2`} />
                      <input
                        type="text"
                        dir="ltr"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''));
                          setErrorMessage(null);
                        }}
                        className={`w-full min-h-[46px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] ${inputPadding} font-mono text-sm focus:outline-none focus:ring-2`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5">
                      {tr('رقم الهاتف (اختياري)', 'Phone Number (optional)')}
                    </label>
                    <div className="relative">
                      <Phone className={`h-4 w-4 text-[#7E8796] absolute ${iconPos} top-1/2 -translate-y-1/2`} />
                      <input
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/[^0-9+]/g, ''))}
                        placeholder="05XXXXXXXX"
                        className={`w-full min-h-[46px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] ${inputPadding} font-mono text-sm focus:outline-none focus:ring-2`}
                      />
                    </div>
                  </div>
                </div>

                {/* Password & Confirm */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5">
                      {tr('كلمة المرور *', 'Password *')}
                    </label>
                    <div className="relative">
                      <Lock className={`h-4 w-4 text-[#7E8796] absolute ${iconPos} top-1/2 -translate-y-1/2`} />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setErrorMessage(null);
                        }}
                        placeholder="••••••"
                        className="w-full min-h-[46px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-10 text-sm focus:outline-none focus:ring-2"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={tr('إظهار أو إخفاء كلمة المرور', 'Toggle password visibility')}
                        className={`absolute ${isEn ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-[#7E8796] hover:text-[#181D24] dark:hover:text-white`}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5">
                      {tr('تأكيد كلمة المرور *', 'Confirm Password *')}
                    </label>
                    <div className="relative">
                      <Lock className={`h-4 w-4 text-[#7E8796] absolute ${iconPos} top-1/2 -translate-y-1/2`} />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirm}
                        onChange={(e) => {
                          setConfirm(e.target.value);
                          setErrorMessage(null);
                        }}
                        placeholder="••••••"
                        className={`w-full min-h-[46px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] ${inputPadding} text-sm focus:outline-none focus:ring-2`}
                      />
                    </div>
                  </div>
                </div>

                {/* PIN */}
                <div>
                  <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1.5">
                    {tr('رمز PIN سريع (4 أرقام - اختياري)', 'Quick PIN (4 digits - optional)')}
                  </label>
                  <div className="relative">
                    <KeyRound className={`h-4 w-4 text-[#7E8796] absolute ${iconPos} top-1/2 -translate-y-1/2`} />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      dir="ltr"
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                      placeholder="1234"
                      className={`w-full min-h-[46px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] ${inputPadding} font-mono text-sm tracking-widest focus:outline-none focus:ring-2`}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    className="flex-1 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl text-white font-display text-sm font-bold shadow-lg transition-transform active:scale-[0.98]"
                    style={{
                      background: `linear-gradient(135deg, ${accentColor}, ${secondaryColor})`,
                    }}
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    <span>{tr('إنشاء الحساب والبدء', 'Create Account & Start')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleQuickStart}
                    className="sm:w-auto min-h-[52px] rounded-2xl border border-[#DCE0E6] dark:border-[#2F3742] px-5 text-xs font-semibold text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    {tr('تخطي والبدء فورًا', 'Skip & Start Immediately')}
                  </button>
                </div>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="prompt"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 flex items-center gap-3.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
                <Sparkles className="h-5 w-5" />
              </div>
              <p>
                {tr(
                  'اختر نوع الحساب أعلاه (أنثى أو ذكر) للمتابعة وتخصيص تجربتك الكاملة.',
                  'Choose an account type above (Female or Male) to continue and customize your experience.'
                )}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
