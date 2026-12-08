import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Sparkles, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AppVersionConfig,
  openApkDownloadInBrowser,
} from '../services/appUpdateService';

interface AppUpdateDialogProps {
  isOpen: boolean;
  currentVersionName: string;
  currentVersionCode: number;
  versionConfig: AppVersionConfig | null;
  accentColor?: string;
  onDismiss: () => void;
}

export const AppUpdateDialog: React.FC<AppUpdateDialogProps> = ({
  isOpen,
  currentVersionName,
  currentVersionCode,
  versionConfig,
  accentColor = '#0D9488',
  onDismiss,
}) => {
  const { dir, tr } = useLanguage();
  const isForce = Boolean(versionConfig?.forceUpdate);

  // منع إغلاق النافذة بزر Escape إذا كان التحديث إجبارياً (forceUpdate = true)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isForce) {
          e.preventDefault();
          e.stopPropagation();
        } else {
          onDismiss();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, isForce, onDismiss]);

  if (!isOpen || !versionConfig) return null;

  const handleUpdateNow = () => {
    openApkDownloadInBrowser(versionConfig.apkUrl);
  };

  return (
    <AnimatePresence>
      <div
        dir={dir}
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-update-dialog-title"
        className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
        onClick={() => {
          if (!isForce) onDismiss();
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 14 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#2A313C] shadow-2xl"
        >
          {/* الرأس المتدرج */}
          <div
            className="px-6 pt-6 pb-5 text-white"
            style={{
              background: `linear-gradient(135deg, ${accentColor}, #0F766E)`,
            }}
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs shadow-inner">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h2
                  id="app-update-dialog-title"
                  className="font-display text-base sm:text-lg font-bold leading-snug text-white"
                >
                  {tr(
                    `تحديث جديد متوفر 🎉 - نسخة ${versionConfig.latestVersionName}`,
                    `تحديث جديد متوفر 🎉 - نسخة ${versionConfig.latestVersionName}`
                  )}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center rounded-lg bg-black/25 px-2 py-0.5 font-mono text-[11px] font-semibold text-white/90">
                    {tr(
                      `النسخة الحالية: ${currentVersionName} (#${currentVersionCode})`,
                      `Current: ${currentVersionName} (#${currentVersionCode})`
                    )}
                  </span>
                  <span className="text-xs text-white/80">←</span>
                  <span className="inline-flex items-center rounded-lg bg-white text-slate-900 px-2.5 py-0.5 font-mono text-[11px] font-black shadow-xs">
                    {versionConfig.latestVersionName} (#{versionConfig.latestVersionCode})
                  </span>
                </div>
              </div>
            </div>

            {isForce && (
              <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-amber-400/20 border border-amber-200/40 px-3 py-2 text-xs font-bold text-amber-100">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-200" />
                <span>
                  {tr(
                    'هذا التحديث إجباري ولا يمكن تجاوزه لمتابعة استخدام التطبيق.',
                    'This update is mandatory and required to continue using the app.'
                  )}
                </span>
              </div>
            )}
          </div>

          {/* العنوان الفرعي وقائمة ما الجديد (whatsNew) */}
          <div className="px-6 py-5 space-y-4">
            <div>
              <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8] mb-2.5">
                {tr('ما الجديد في هذا التحديث:', 'ما الجديد في هذا التحديث:')}
              </h3>

              <ul className="max-h-56 overflow-y-auto rounded-2xl bg-[#F7F8FA] dark:bg-[#111418] border border-[#E6E8EC] dark:border-[#252B34] p-4 space-y-2.5">
                {versionConfig.whatsNew.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-[#181D24] dark:text-[#E8EDF4]"
                  >
                    <span className="shrink-0 select-none text-sm leading-5">
                      {idx % 2 === 0 ? '✅' : '✨'}
                    </span>
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* أزرار الإجراءات */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <a
                href={versionConfig.apkUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.preventDefault();
                  handleUpdateNow();
                }}
                className="flex-1 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-lg transition-transform active:scale-98 cursor-pointer"
                style={{ backgroundColor: accentColor }}
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>{tr('تحديث الآن', 'تحديث الآن')}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 opacity-80" />
              </a>

              {!isForce && (
                <button
                  type="button"
                  onClick={onDismiss}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#F7F8FA] dark:bg-[#1E232A] hover:bg-[#ECEFF3] dark:hover:bg-[#272D36] px-5 py-3 text-sm font-bold text-[#5B6472] dark:text-[#9BA4B2] transition-colors cursor-pointer"
                >
                  {tr('لاحقاً', 'لاحقاً')}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AppUpdateDialog;
