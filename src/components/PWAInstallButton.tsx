import React, { useState } from 'react';
import { Download, Monitor, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../i18n/LanguageContext';

interface PWAInstallButtonProps {
  variant?: 'header' | 'drawer' | 'card';
  accentColor?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  accentColor = '#0D9488',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const { isEn, tr } = useLanguage();

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  if (variant === 'header') {
    if (!isInstallable && !isIOS) return null;
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          title={
            isIOS
              ? tr('تثبيت على الآيفون / الآيباد', 'Install on iPhone / iPad')
              : tr('تثبيت التطبيق على الجهاز', 'Install app on device')
          }
          className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-white/55 dark:border-white/20 bg-white/30 dark:bg-white/10 backdrop-blur-xl px-3 py-1.5 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] shadow-[0_6px_14px_rgba(15,23,42,0.1),inset_0_1px_1px_rgba(255,255,255,0.8)] hover:bg-white/50 transition-all cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" style={{ color: accentColor }} />
          <span>{tr('تثبيت التطبيق', 'Install App')}</span>
        </button>

        {showGuideModal && (
          <InstallGuideModal
            isIOS={isIOS}
            accentColor={accentColor}
            onClose={() => setShowGuideModal(false)}
          />
        )}
      </>
    );
  }

  if (variant === 'drawer') {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-[#F3F5F8] dark:hover:bg-[#222831] transition-colors cursor-pointer"
        >
          <Download className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
          <span className={`flex-1 ${isEn ? 'text-left' : 'text-right'}`}>
            {isInstallable
              ? tr('تثبيت نسخة سطح المكتب / الهاتف', 'Install Desktop / Mobile App')
              : isIOS
                ? tr('تثبيت التطبيق على iOS', 'Install App on iOS')
                : tr('تثبيت التطبيق على سطح المكتب', 'Install Desktop App')}
          </span>
        </button>

        {showGuideModal && (
          <InstallGuideModal
            isIOS={isIOS}
            accentColor={accentColor}
            onClose={() => setShowGuideModal(false)}
          />
        )}
      </>
    );
  }

  // Card variant for SettingsView
  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
        style={{ backgroundColor: accentColor }}
      >
        <Monitor className="h-4 w-4" />
        <span>
          {isInstallable
            ? tr('تثبيت نسخة سطح المكتب / التطبيق الآن', 'Install App Now')
            : isIOS
              ? tr('طريقة التثبيت على iOS', 'How to Install on iOS')
              : tr('تثبيت كتطبيق سطح مكتب مستقل', 'Install as Standalone App')}
        </span>
      </button>

      {showGuideModal && (
        <InstallGuideModal
          isIOS={isIOS}
          accentColor={accentColor}
          onClose={() => setShowGuideModal(false)}
        />
      )}
    </>
  );
};

interface InstallGuideModalProps {
  isIOS: boolean;
  accentColor: string;
  onClose: () => void;
}

function InstallGuideModal({ isIOS, accentColor, onClose }: InstallGuideModalProps) {
  const { dir, tr } = useLanguage();
  return (
    <div
      dir={dir}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: accentColor }}
            >
              {isIOS ? <Smartphone className="h-5 w-5" /> : <Monitor className="h-5 w-5" />}
            </span>
            <div>
              <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {isIOS
                  ? tr('تثبيت التطبيق على iPhone / iPad', 'Install on iPhone / iPad')
                  : tr('تثبيت نسخة سطح المكتب والهاتف', 'Install Desktop & Mobile App')}
              </h3>
              <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('يعمل بدون اتصال بالإنترنت وبواجهة تطبيق مستقل', 'Works offline as a standalone app')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('إغلاق', 'Close')}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#5B6472] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isIOS ? (
          <ol className="space-y-2.5 text-xs sm:text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed list-decimal list-inside">
            <li>
              {tr('اضغط على زر ', 'Tap the ')}
              <strong>{tr('المشاركة (Share)', 'Share')}</strong>
              {tr(' في شريط متصفح Safari بالأسفل.', ' button in Safari’s bottom bar.')}
            </li>
            <li>
              {tr('مرّر للأسفل واختر ', 'Scroll down and choose ')}
              <strong>{tr('إضافة إلى الشاشة الرئيسية (Add to Home Screen)', 'Add to Home Screen')}</strong>.
            </li>
            <li>
              {tr('اضغط ', 'Tap ')}
              <strong>{tr('إضافة (Add)', 'Add')}</strong>
              {tr(' ليظهر التطبيق بأيقونته المستقلة على جهازك.', ' to add the standalone app icon to your device.')}
            </li>
          </ol>
        ) : (
          <ol className="space-y-2.5 text-xs sm:text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed list-decimal list-inside">
            <li>
              {tr('في متصفح ', 'In ')}
              <strong>Chrome</strong> {tr('أو ', 'or ')} <strong>Edge</strong>
              {tr(
                ' على الكمبيوتر أو أندرويد، افتح قائمة المتصفح أو أيقونة التثبيت في شريط العنوان.',
                ' on desktop or Android, open the browser menu or the install icon in the address bar.'
              )}
            </li>
            <li>
              {tr('اختر ', 'Select ')}
              <strong>{tr('تثبيت التطبيق (Install App)', 'Install App')}</strong>
              {tr(' لتشغيله في نافذة سطح مكتب مستقلة بدون شريط المتصفح.', ' to run it in a standalone window.')}
            </li>
            <li>
              {tr(
                'أو استخدم ملفات Electron و Android APK المجهزة داخل المشروع لبناء الحزمة التنفيذية مباشرة.',
                'Or use the bundled Electron and Android APK configs in the repo to build native packages.'
              )}
            </li>
          </ol>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[42px] rounded-xl text-xs font-bold text-white transition-opacity hover:opacity-95 cursor-pointer"
          style={{ backgroundColor: accentColor }}
        >
          {tr('فهمت، إغلاق', 'Got it, Close')}
        </button>
      </div>
    </div>
  );
}
