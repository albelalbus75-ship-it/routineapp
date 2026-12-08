import React, { useEffect, useState } from 'react';
import { CheckCircle2, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { CloudSyncStatus } from '../hooks/useRoutineStore';
import { useLanguage } from '../i18n/LanguageContext';
import { SaveToastEvent, subscribeSaveToast } from '../utils/saveToast';

interface OfflineIndicatorProps {
  syncStatus?: CloudSyncStatus;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = () => {
  const isOnline = useOnlineStatus();
  const { dir, t, tr } = useLanguage();
  const [activeToast, setActiveToast] = useState<SaveToastEvent | null>(null);

  useEffect(() => {
    let timerId: number | undefined;
    const unsubscribe = subscribeSaveToast((event) => {
      setActiveToast(event);
      if (timerId) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        setActiveToast(null);
      }, 2400);
    });
    return () => {
      if (timerId) window.clearTimeout(timerId);
      unsubscribe();
    };
  }, []);

  if (activeToast) {
    const label =
      activeToast.kind === 'task'
        ? tr('تم حفظ المهمة ✓', 'Task saved ✓')
        : activeToast.kind === 'goal'
          ? tr('تم حفظ الهدف ✓', 'Goal saved ✓')
          : tr('تم الحفظ ✓', 'Saved ✓');

    return (
      <div
        dir={dir}
        role="status"
        aria-live="polite"
        className="fixed bottom-20 right-4 z-[60] flex items-center gap-2 rounded-2xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg"
      >
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>{label}</span>
      </div>
    );
  }

  if (isOnline) return null;

  return (
    <div
      dir={dir}
      role="status"
      aria-live="polite"
      className="fixed bottom-20 right-4 z-[60] flex items-center gap-2 rounded-2xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>{t('offline_banner')}</span>
    </div>
  );
};
