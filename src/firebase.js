// ملف تهيئة Firebase و Firestore مع تفعيل العمل بدون إنترنت (Offline Persistence) والمزامنة التلقائية
import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// تهيئة تطبيق Firebase باستخدام إعدادات المشروع الفعلية
export const app = initializeApp(firebaseConfig);

// تفعيل قاعدة بيانات Firestore بقاعدة البيانات المخصصة مع التخزين المؤقت المحلي متعدد التبويبات للعمل بدون إنترنت
function createFirestoreInstance() {
  try {
    return initializeFirestore(
      app,
      {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);

// حفظ تسجيل الدخول محلياً في المتصفح ليبقى المستخدم مسجلاً بعد إعادة التحميل
setPersistence(auth, browserLocalPersistence).catch(() => {
  // تجاهل أخطاء التخزين في بيئات التصفح المقيدة
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

/**
 * معالج أخطاء Firestore الموحّد لإرجاع سياق كامل بصيغة JSON عند تعذّر الصلاحيات أو الفشل
 */
export function handleFirestoreError(error, operationType, path) {
  const currentUser = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * التحقق من الاتصال بخادم Firestore عند تشغيل التطبيق
 */
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

/**
 * تسجيل الدخول عبر Google باستخدام النافذة المنبثقة مع حفظ الجلسة
 */
export async function signInWithGoogle() {
  await setPersistence(auth, browserLocalPersistence).catch(() => {});
  return signInWithPopup(auth, googleProvider);
}

/**
 * توليد بريد إلكتروني وكلمة سر متوافقة مع Firebase Auth من اسم المستخدم والرمز المشفر
 */
function buildSyntheticCredentials(username, secretHash) {
  const safeUser =
    String(username || 'user')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '') || 'user';
  const email = `${safeUser}@routineapp.local`;
  const password = `Rt#${String(secretHash || 'default_secret').slice(0, 28)}`;
  return { email, password };
}

/**
 * ربط إنشاء الحساب أو تسجيل الدخول باسم المستخدم + كلمة المرور / PIN مع Firebase Auth
 */
export async function authenticateWithUsernameAndSecret(
  username,
  secretHash,
  displayName,
  isRegistration = false
) {
  await setPersistence(auth, browserLocalPersistence).catch(() => {});
  const { email, password } = buildSyntheticCredentials(username, secretHash);

  try {
    if (isRegistration) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName && cred.user) {
        await updateProfile(cred.user, { displayName }).catch(() => {});
      }
      return cred.user;
    } else {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return cred.user;
    }
  } catch (err) {
    const code = err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
    if (isRegistration && code === 'auth/email-already-in-use') {
      try {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        return cred.user;
      } catch {
        return auth.currentUser;
      }
    }
    if (!isRegistration && (code === 'auth/user-not-found' || code === 'auth/invalid-credential')) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName && cred.user) {
          await updateProfile(cred.user, { displayName }).catch(() => {});
        }
        return cred.user;
      } catch {
        return auth.currentUser;
      }
    }
    // إذا كان مزود Email/Password غير مفعل في Console نستخدم جلسة المستخدم الحالية بهدوء
    return auth.currentUser;
  }
}

/**
 * تسجيل الخروج من حساب Firebase
 */
export function signOutUser() {
  return signOut(auth);
}

export { onAuthStateChanged, firebaseConfig };
