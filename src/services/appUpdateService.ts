import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase.js';

export interface AppVersionConfig {
  latestVersionCode: number;
  latestVersionName: string;
  apkUrl: string;
  whatsNew: string[];
  forceUpdate: boolean;
}

declare global {
  interface Window {
    AndroidBridge?: {
      getAppVersionCode?: () => number;
      getAppVersionName?: () => string;
      openExternalUrl?: (url: string) => void;
    };
  }
}

export const CURRENT_APP_VERSION_CODE = 4;
export const CURRENT_APP_VERSION_NAME = '1.2';
const SESSION_CHECKED_KEY = 'yawmi_app_update_checked_session_v2';

export const DEFAULT_APP_VERSION_CONFIG: AppVersionConfig = {
  latestVersionCode: 4,
  latestVersionName: '1.3',
  apkUrl: 'https://github.com/albahri/routineapp/releases/latest/download/app-release.apk',
  whatsNew: [
    'إضافة تذكير جديد',
    'إصلاح مشكلة تسجيل الدخول',
    'تحسين سرعة التطبيق',
  ],
  forceUpdate: false,
};

export function getCurrentAppVersionCode(): number {
  try {
    const nativeCode = window.AndroidBridge?.getAppVersionCode?.();
    if (typeof nativeCode === 'number' && Number.isFinite(nativeCode) && nativeCode >= 1) {
      return Math.round(nativeCode);
    }
  } catch {}
  return CURRENT_APP_VERSION_CODE;
}

export function getCurrentAppVersionName(): string {
  try {
    const nativeVersion = window.AndroidBridge?.getAppVersionName?.();
    if (nativeVersion && typeof nativeVersion === 'string' && nativeVersion.trim().length > 0) {
      return nativeVersion.trim();
    }
  } catch {}
  return CURRENT_APP_VERSION_NAME;
}

export const getCurrentAppVersion = getCurrentAppVersionName;

/**
 * مقارنة versionCode الحالي مع latestVersionCode في Firestore
 * ترجع true إذا كان latestVersionCode أكبر من currentVersionCode
 */
export function isUpdateAvailable(
  currentVersionCode: number,
  config: AppVersionConfig
): boolean {
  return Number(config.latestVersionCode) > Number(currentVersionCode);
}

export function hasCheckedUpdateInThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_CHECKED_KEY) === '1';
  } catch {
    return false;
  }
}

export function markUpdateCheckedInThisSession(): void {
  try {
    window.sessionStorage.setItem(SESSION_CHECKED_KEY, '1');
  } catch {}
}

function sanitizeVersionName(raw: unknown, fallback = '1.3'): string {
  const cleaned = String(raw ?? '')
    .trim()
    .replace(/^v/i, '')
    .slice(0, 32);
  return /^[0-9]+(\.[0-9]+)*$/.test(cleaned) ? cleaned : fallback;
}

function sanitizeVersionCode(raw: unknown, fallback = 4): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 1) return fallback;
  return Math.min(1000000, Math.round(num));
}

function sanitizeWhatsNew(raw: unknown, fallbackChangelog?: unknown): string[] {
  if (Array.isArray(raw)) {
    const cleaned = raw
      .map((item) =>
        String(item ?? '')
          .replace(/^[\s•✅✨\-*]+/, '')
          .trim()
          .slice(0, 300)
      )
      .filter((item) => item.length > 0)
      .slice(0, 30);
    if (cleaned.length > 0) return cleaned;
  }

  if (typeof fallbackChangelog === 'string' && fallbackChangelog.trim().length > 0) {
    const lines = fallbackChangelog
      .split(/\r?\n/)
      .map((line) =>
        line
          .replace(/^[\s•✅✨\-*]+/, '')
          .trim()
          .slice(0, 300)
      )
      .filter((line) => line.length > 0)
      .slice(0, 30);
    if (lines.length > 0) return lines;
  }

  return DEFAULT_APP_VERSION_CONFIG.whatsNew;
}

function buildFirestorePayload(config: AppVersionConfig, uid: string) {
  const safeWhatsNew = sanitizeWhatsNew(config.whatsNew);
  const safeVersionName = sanitizeVersionName(
    config.latestVersionName,
    DEFAULT_APP_VERSION_CONFIG.latestVersionName
  );
  return {
    latestVersionCode: sanitizeVersionCode(
      config.latestVersionCode,
      DEFAULT_APP_VERSION_CONFIG.latestVersionCode
    ),
    latestVersionName: safeVersionName,
    apkUrl:
      (config.apkUrl || DEFAULT_APP_VERSION_CONFIG.apkUrl).trim().slice(0, 1000) ||
      DEFAULT_APP_VERSION_CONFIG.apkUrl,
    whatsNew: safeWhatsNew,
    forceUpdate: Boolean(config.forceUpdate),
    latestVersion: safeVersionName,
    changelog: safeWhatsNew.join('\n').slice(0, 4000),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };
}

/**
 * ضمان وجود مستند app_config/version في Firestore بالحقول المطلوبة
 */
export async function ensureAppVersionDocInFirestore(): Promise<void> {
  if (!auth.currentUser) return;
  const docPath = 'app_config/version';
  const ref = doc(db, 'app_config', 'version');
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      // إذا كان المستند موجوداً بنسخة سابقة بدون latestVersionCode أو whatsNew، يتم ترقيته تلقائياً
      if (
        typeof data.latestVersionCode !== 'number' ||
        typeof data.latestVersionName !== 'string' ||
        !Array.isArray(data.whatsNew)
      ) {
        const upgraded: AppVersionConfig = {
          latestVersionCode: sanitizeVersionCode(
            data.latestVersionCode,
            DEFAULT_APP_VERSION_CONFIG.latestVersionCode
          ),
          latestVersionName: sanitizeVersionName(
            data.latestVersionName || data.latestVersion,
            DEFAULT_APP_VERSION_CONFIG.latestVersionName
          ),
          apkUrl:
            typeof data.apkUrl === 'string' && data.apkUrl.trim().length > 0
              ? data.apkUrl.trim().slice(0, 1000)
              : DEFAULT_APP_VERSION_CONFIG.apkUrl,
          whatsNew: sanitizeWhatsNew(data.whatsNew, data.changelog),
          forceUpdate: Boolean(data.forceUpdate),
        };
        await updateDoc(ref, buildFirestorePayload(upgraded, auth.currentUser.uid));
      }
      return;
    }

    await setDoc(ref, {
      ...buildFirestorePayload(DEFAULT_APP_VERSION_CONFIG, auth.currentUser.uid),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (!msg.includes('offline') && !msg.includes('unavailable')) {
      try {
        handleFirestoreError(error, OperationType.WRITE, docPath);
      } catch {}
    }
  }
}

/**
 * جلب بيانات التحديث من Firestore: app_config/version
 */
export async function fetchAppVersionConfig(): Promise<AppVersionConfig | null> {
  const docPath = 'app_config/version';
  const ref = doc(db, 'app_config', 'version');

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const parsed: AppVersionConfig = {
        latestVersionCode: sanitizeVersionCode(
          data.latestVersionCode,
          DEFAULT_APP_VERSION_CONFIG.latestVersionCode
        ),
        latestVersionName: sanitizeVersionName(
          data.latestVersionName || data.latestVersion,
          DEFAULT_APP_VERSION_CONFIG.latestVersionName
        ),
        apkUrl:
          typeof data.apkUrl === 'string' && data.apkUrl.trim().length > 0
            ? data.apkUrl.trim().slice(0, 1000)
            : DEFAULT_APP_VERSION_CONFIG.apkUrl,
        whatsNew: sanitizeWhatsNew(data.whatsNew, data.changelog),
        forceUpdate: Boolean(data.forceUpdate),
      };

      // ترقية المستند في Firestore إن كان ينقصه أحد الحقول الجديدة
      if (
        auth.currentUser &&
        (typeof data.latestVersionCode !== 'number' ||
          typeof data.latestVersionName !== 'string' ||
          !Array.isArray(data.whatsNew))
      ) {
        void updateDoc(ref, buildFirestorePayload(parsed, auth.currentUser.uid)).catch(() => {});
      }

      return parsed;
    }

    if (auth.currentUser) {
      await setDoc(ref, {
        ...buildFirestorePayload(DEFAULT_APP_VERSION_CONFIG, auth.currentUser.uid),
        createdAt: serverTimestamp(),
      });
    }

    return DEFAULT_APP_VERSION_CONFIG;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (!msg.includes('offline') && !msg.includes('unavailable')) {
      try {
        handleFirestoreError(error, OperationType.GET, docPath);
      } catch {}
    }
    return null;
  }
}

/**
 * حفظ تعديلات مستند app_config/version في Firestore
 */
export async function saveAppVersionConfigToFirestore(
  config: AppVersionConfig
): Promise<boolean> {
  if (!auth.currentUser) return false;
  const docPath = 'app_config/version';
  const ref = doc(db, 'app_config', 'version');
  const payload = buildFirestorePayload(config, auth.currentUser.uid);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return true;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    } catch {}
    return false;
  }
}

/**
 * فتح رابط تحميل الـ APK في المتصفح الخارجي
 */
export function openApkDownloadInBrowser(apkUrl: string): void {
  const cleanUrl = (apkUrl || '').trim();
  if (!cleanUrl) return;

  try {
    if (window.AndroidBridge?.openExternalUrl) {
      window.AndroidBridge.openExternalUrl(cleanUrl);
      return;
    }
  } catch {}

  try {
    const link = document.createElement('a');
    link.href = cleanUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch {
    window.location.assign(cleanUrl);
  }
}
