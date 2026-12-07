import React, { useState } from 'react';
import { Download, Monitor, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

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
          title={isIOS ? 'تثبيت على الآيفون / الآيباد' : 'تثبيت التطبيق على الجهاز'}
          className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-white/55 dark:border-white/20 bg-white/30 dark:bg-white/10 backdrop-blur-xl px-3 py-1.5 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] shadow-[0_6px_14px_rgba(15,23,42,0.1),inset_0_1px_1px_rgba(255,255,255,0.8)] hover:bg-white/50 transition-all cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" style={{ color: accentColor }} />
          <span>تثبيت التطبيق</span>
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
          <span className="flex-1 text-right">
            {isInstallable
              ? 'تثبيت نسخة سطح المكتب / الهاتف'
              : isIOS
                ? 'تثبيت التطبيق على iOS'
                : 'تثبيت التطبيق على سطح المكتب'}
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
            ? 'تثبيت نسخة سطح المكتب / التطبيق الآن'
            : isIOS
              ? 'طريقة التثبيت على iOS'
              : 'تثبيت كتطبيق سطح مكتب مستقل'}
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
  return (
    <div
      dir="rtl"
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
                {isIOS ? 'تثبيت التطبيق على iPhone / iPad' : 'تثبيت نسخة سطح المكتب والهاتف'}
              </h3>
              <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                يعمل بدون اتصال بالإنترنت وبواجهة تطبيق مستقل
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#5B6472] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isIOS ? (
          <ol className="space-y-2.5 text-xs sm:text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed list-decimal list-inside">
            <li>
              اضغط على زر <strong>المشاركة (Share)</strong> في شريط متصفح Safari بالأسفل.
            </li>
            <li>
              مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
            </li>
            <li>
              اضغط <strong>إضافة (Add)</strong> ليظهر التطبيق بأيقونته المستقلة على جهازك.
            </li>
          </ol>
        ) : (
          <ol className="space-y-2.5 text-xs sm:text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed list-decimal list-inside">
            <li>
              في متصفح <strong>Chrome</strong> أو <strong>Edge</strong> على الكمبيوتر أو أندرويد، افتح قائمة المتصفح أو أيقونة التثبيت في شريط العنوان.
            </li>
            <li>
              اختر <strong>تثبيت التطبيق (Install App)</strong> لتشغيله في نافذة سطح مكتب مستقلة بدون شريط المتصفح.
            </li>
            <li>
              أو استخدم ملفات <strong>Electron</strong> و <strong>Android APK</strong> المجهزة داخل المشروع لبناء الحزمة التنفيذية مباشرة.
            </li>
          </ol>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[42px] rounded-xl text-xs font-bold text-white transition-opacity hover:opacity-95 cursor-pointer"
          style={{ backgroundColor: accentColor }}
        >
          فهمت، إغلاق
        </button>
      </div>
    </div>
  );
}
