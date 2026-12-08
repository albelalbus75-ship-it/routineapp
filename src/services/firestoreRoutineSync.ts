// طبقة المزامنة والتنظيف والتحقق من الحدود لبيانات Firestore وفق firebase-blueprint.json
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase.js';
import {
  CategoryConfig,
  CycleSettings,
  DailyLog,
  FocusSessionLog,
  Gender,
  JournalEntryItem,
  RoutineItem,
  RoutineStoreState,
  SelfCareActivityItem,
  SelfCareCategoryType,
  SkinType,
  TimeBlock,
  UserGoal,
  UserPreferences,
  UserProfile,
  WorkoutLog,
} from '../types/routine';

const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const TIME24_REGEX = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

const VALID_SKIN_TYPES: SkinType[] = ['normal', 'dry', 'oily', 'combination', 'sensitive'];
const VALID_GOALS: UserGoal[] = ['maintain', 'glow', 'fitness', 'focus', 'balance'];
const VALID_BLOCKS: TimeBlock[] = ['morning', 'midday', 'evening'];
const VALID_SELF_CARE_CATS: SelfCareCategoryType[] = ['MIND', 'BODY', 'SOUL', 'SOCIAL', 'HOBBY'];

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

export function sanitizeId(raw: string | number, prefix = 'id'): string {
  const cleaned = String(raw ?? '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 128);
  return ID_REGEX.test(cleaned) && cleaned.length > 0 ? cleaned : `${prefix}-${Date.now()}`;
}

export function sanitizeDateKey(raw: string): string {
  if (DATE_REGEX.test(raw)) return raw;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function sanitizeTime24(raw: unknown, fallback = '08:00'): string {
  if (typeof raw !== 'string') return fallback;
  const parts = raw.trim().split(':');
  if (parts.length === 2) {
    const h = clampInt(parts[0], 0, 23, 8);
    const m = clampInt(parts[1], 0, 59, 0);
    const formatted = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    if (TIME24_REGEX.test(formatted)) return formatted;
  }
  return fallback;
}

export function sanitizePreferences(prefs: UserPreferences): UserPreferences {
  return {
    theme: prefs.theme === 'dark' ? 'dark' : 'light',
    language: prefs.language === 'en' ? 'en' : 'ar',
    dailyWaterGoal: clampInt(prefs.dailyWaterGoal, 4, 20, 8),
    notificationsEnabled: Boolean(prefs.notificationsEnabled),
    dndFrom: sanitizeTime24(prefs.dndFrom, '22:00'),
    dndTo: sanitizeTime24(prefs.dndTo, '04:00'),
    waterReminderEnabled: prefs.waterReminderEnabled !== false,
    waterReminderIntervalHours: clampInt(prefs.waterReminderIntervalHours, 1, 12, 2),
    routineReminderEnabled: prefs.routineReminderEnabled !== false,
    routineReminderTime: sanitizeTime24(prefs.routineReminderTime, '08:00'),
    workoutReminderEnabled: Boolean(prefs.workoutReminderEnabled),
    workoutReminderTime: sanitizeTime24(prefs.workoutReminderTime, '17:00'),
    tasbeehSoundEnabled: prefs.tasbeehSoundEnabled !== false,
    tasbeehHapticEnabled: prefs.tasbeehHapticEnabled !== false,
  };
}

export function sanitizeCycle(cycle: CycleSettings): CycleSettings {
  return {
    lastPeriodStart: sanitizeDateKey(cycle.lastPeriodStart),
    cycleLengthDays: clampInt(cycle.cycleLengthDays, 18, 45, 28),
    periodLengthDays: clampInt(cycle.periodLengthDays, 2, 12, 5),
  };
}

export function sanitizeCategories(
  categories: Record<string, CategoryConfig>
): Record<string, CategoryConfig> {
  const entries = Object.entries(categories ?? {}).slice(0, 30);
  const result: Record<string, CategoryConfig> = {};
  for (const [k, v] of entries) {
    const key = String(k).trim().slice(0, 50);
    if (!key || !v) continue;
    result[key] = {
      label: String(v.label ?? key).slice(0, 60),
      colorHex: String(v.colorHex ?? '#6B46C1').slice(0, 20),
      textClass: String(v.textClass ?? 'text-[#6B46C1]').slice(0, 100),
      softBgClass: String(v.softBgClass ?? 'bg-[#F4F0FC]').slice(0, 100),
    };
  }
  return result;
}

export function buildUserProfileFields(user: UserProfile) {
  const gender: Gender = user.gender === 'female' ? 'female' : 'male';
  const skinType: SkinType = VALID_SKIN_TYPES.includes(user.skinType) ? user.skinType : 'normal';
  const goal: UserGoal = VALID_GOALS.includes(user.goal) ? user.goal : 'maintain';

  return {
    name: (String(user.name ?? '').trim() || 'المستخدم').slice(0, 80),
    username: String(user.username ?? '').trim().slice(0, 50),
    gender,
    accountSetupCompleted: Boolean(user.accountSetupCompleted),
    age: clampInt(user.age, 1, 120, 26),
    city: String(user.city ?? '').trim().slice(0, 80),
    skinType,
    goal,
    wakeUpTime: sanitizeTime24(user.wakeUpTime, '04:30'),
    sleepTime: sanitizeTime24(user.sleepTime, '22:30'),
    cycleTrackingEnabled: Boolean(user.cycleTrackingEnabled),
  };
}

export function buildRoutinePayload(uid: string, r: RoutineItem, includeCreatedAt = false) {
  const id = sanitizeId(r.id, 'rt');
  const days = Array.isArray(r.daysOfWeek)
    ? r.daysOfWeek
        .map((d) => clampInt(d, 0, 6, 0))
        .filter((d, idx, arr) => arr.indexOf(d) === idx)
        .slice(0, 7)
    : [];
  const safeDays = days.length > 0 ? days : [0, 1, 2, 3, 4, 5, 6];
  const safeSteps = (Array.isArray(r.steps) ? r.steps : []).slice(0, 30).map((s, idx) => ({
    id: sanitizeId(s.id || `st-${idx}`, 'st'),
    label: (String(s.label ?? '').trim() || 'خطوة').slice(0, 160),
  }));

  const base = {
    uid,
    id,
    title: (String(r.title ?? '').trim() || 'مهمة يومية').slice(0, 120),
    category: (String(r.category ?? 'SELF_CARE').trim() || 'SELF_CARE').slice(0, 50),
    block: VALID_BLOCKS.includes(r.block) ? r.block : ('morning' as TimeBlock),
    scheduledTime: sanitizeTime24(r.scheduledTime, '08:00'),
    durationMinutes: clampInt(r.durationMinutes, 1, 720, 15),
    iconName: (String(r.iconName ?? 'self_care').trim() || 'self_care').slice(0, 40),
    enabled: Boolean(r.enabled),
    order: clampInt(r.order, 0, 1000, 1),
    daysOfWeek: safeDays,
    steps: safeSteps,
    notes: String(r.notes ?? '').slice(0, 1000),
    createdAtIso: String(r.createdAt || new Date().toISOString()).slice(0, 40),
    updatedAt: serverTimestamp(),
  };

  return includeCreatedAt ? { ...base, createdAt: serverTimestamp() } : base;
}

export function buildDailyLogPayload(uid: string, log: DailyLog, includeCreatedAt = false) {
  const dateKey = sanitizeDateKey(log.dateKey);
  const completedIds = (log.completedRoutineIds ?? []).slice(0, 100).map((id) => String(id).slice(0, 128));
  const skippedIds = (log.skippedRoutineIds ?? []).slice(0, 100).map((id) => String(id).slice(0, 128));
  const postponedIds = (log.postponedRoutineIds ?? []).slice(0, 100).map((id) => String(id).slice(0, 128));

  const timestamps: Record<string, number> = {};
  for (const [k, v] of Object.entries(log.completedTimestamps ?? {}).slice(0, 100)) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      timestamps[String(k).slice(0, 128)] = v;
    }
  }

  const stepIds: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(log.completedStepIds ?? {}).slice(0, 100)) {
    if (Array.isArray(v)) {
      stepIds[String(k).slice(0, 128)] = v.slice(0, 30).map((s) => String(s).slice(0, 128));
    }
  }

  const base: Record<string, unknown> = {
    uid,
    dateKey,
    completedRoutineIds: completedIds,
    skippedRoutineIds: skippedIds,
    postponedRoutineIds: postponedIds,
    completedTimestamps: timestamps,
    completedStepIds: stepIds,
    waterGlasses: clampInt(log.waterGlasses, 0, 20, 0),
    waterGoal: clampInt(log.waterGoal, 1, 30, 8),
    reflection: String(log.reflection ?? '').slice(0, 2000),
    updatedAt: serverTimestamp(),
  };

  if (typeof log.mood === 'string' && log.mood.trim().length > 0) {
    base.mood = log.mood.trim().slice(0, 30);
  }
  if (typeof log.energyLevel === 'number' && Number.isFinite(log.energyLevel)) {
    base.energyLevel = clampInt(log.energyLevel, 0, 5, 3);
  }

  return includeCreatedAt ? { ...base, createdAt: serverTimestamp() } : base;
}

export function buildWorkoutLogPayload(uid: string, w: WorkoutLog, includeCreatedAt = false) {
  const id = sanitizeId(w.id, 'wl');
  const base = {
    uid,
    id,
    date: sanitizeDateKey(w.date),
    exerciseId: (String(w.exerciseId ?? 'ex-1').trim() || 'ex-1').slice(0, 80),
    exerciseName: (String(w.exerciseName ?? 'تمرين').trim() || 'تمرين').slice(0, 120),
    library: (String(w.library ?? 'STRENGTH').trim() || 'STRENGTH').slice(0, 50),
    muscleGroup: (String(w.muscleGroup ?? 'FULL_BODY').trim() || 'FULL_BODY').slice(0, 40),
    durationSec: clampInt(w.durationSec, 1, 14400, 120),
    calories: clampNum(w.calories, 0, 5000, 0),
    completedAt: clampNum(w.completedAt, 1, 9999999999999, Date.now()),
    updatedAt: serverTimestamp(),
  };
  return includeCreatedAt ? { ...base, createdAt: serverTimestamp() } : base;
}

export function buildFocusSessionPayload(uid: string, s: FocusSessionLog, includeCreatedAt = false) {
  const id = sanitizeId(s.id, 'fs');
  const base: Record<string, unknown> = {
    uid,
    id,
    date: sanitizeDateKey(s.date),
    routineTitle: (String(s.routineTitle ?? 'جلسة تركيز').trim() || 'جلسة تركيز').slice(0, 120),
    mode: s.mode === 'break' ? 'break' : 'focus',
    durationMinutes: clampInt(s.durationMinutes, 1, 240, 25),
    completedAt: clampNum(s.completedAt, 1, 9999999999999, Date.now()),
    updatedAt: serverTimestamp(),
  };
  if (typeof s.routineId === 'string' && s.routineId.trim().length > 0) {
    base.routineId = s.routineId.trim().slice(0, 128);
  }
  return includeCreatedAt ? { ...base, createdAt: serverTimestamp() } : base;
}

export function buildJournalEntryPayload(uid: string, j: JournalEntryItem, includeCreatedAt = false) {
  const dateKey = sanitizeDateKey(j.date);
  const base = {
    uid,
    date: dateKey,
    mood: (String(j.mood ?? 'GOOD').trim() || 'GOOD').slice(0, 30),
    gratitude1: String(j.gratitude1 ?? '').slice(0, 300),
    gratitude2: String(j.gratitude2 ?? '').slice(0, 300),
    gratitude3: String(j.gratitude3 ?? '').slice(0, 300),
    reflection: String(j.reflection ?? '').slice(0, 3000),
    clientCreatedAt: clampNum(j.createdAt, 1, 9999999999999, Date.now()),
    clientUpdatedAt: clampNum(j.updatedAt, 1, 9999999999999, Date.now()),
    updatedAt: serverTimestamp(),
  };
  return includeCreatedAt ? { ...base, createdAt: serverTimestamp() } : base;
}

export function buildSelfCarePayload(
  uid: string,
  item: SelfCareActivityItem,
  includeCreatedAt = false
) {
  const id = sanitizeId(item.id, 'sc');
  const category = VALID_SELF_CARE_CATS.includes(item.category) ? item.category : 'MIND';
  const base = {
    uid,
    id,
    date: sanitizeDateKey(item.date),
    title: (String(item.title ?? 'عناية ذاتية').trim() || 'عناية ذاتية').slice(0, 120),
    emoji: (String(item.emoji ?? '🌿').trim() || '🌿').slice(0, 16),
    category,
    completed: Boolean(item.completed),
    order: clampInt(item.order, 0, 500, 1),
    updatedAt: serverTimestamp(),
  };
  return includeCreatedAt ? { ...base, createdAt: serverTimestamp() } : base;
}

/**
 * تهيئة ملف التعريف في users/{uid}/profile/main تلقائياً إذا كانت أول مرة
 */
export async function ensureUserProfileDocInFirestore(
  uid: string,
  profileFields: {
    name: string;
    username: string;
    gender: Gender;
    accountSetupCompleted: boolean;
  }
): Promise<void> {
  const profilePath = `users/${uid}/profile/main`;
  const profileRef = doc(db, 'users', uid, 'profile', 'main');
  try {
    const snap = await getDoc(profileRef);
    if (snap.exists()) return;
    await setDoc(profileRef, {
      uid,
      name: (String(profileFields.name || 'المستخدم').trim() || 'المستخدم').slice(0, 80),
      username: String(profileFields.username ?? '').trim().slice(0, 50),
      gender: profileFields.gender === 'female' ? 'female' : 'male',
      accountSetupCompleted: Boolean(profileFields.accountSetupCompleted),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (!msg.includes('offline') && !msg.includes('unavailable')) {
      handleFirestoreError(error, OperationType.WRITE, profilePath);
    }
  }
}

/**
 * تهيئة مساحة المستخدم في Firestore لمرة واحدة فقط عند أول تسجيل دخول إذا لم يكن المستند موجوداً
 */
export async function ensureUserWorkspaceInFirestore(
  uid: string,
  seedState: RoutineStoreState,
  authDisplayName?: string | null
): Promise<boolean> {
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let exists = false;
  try {
    const snap = await getDoc(userRef);
    exists = snap.exists();
  } catch (error) {
    // في حال عدم وجود كاش محلي وانقطاع الاتصال نتحقق بهدوء، أما أخطاء الصلاحيات فترفع للمعالج
    const msg = error instanceof Error ? error.message : String(error);
    if (!msg.includes('offline') && !msg.includes('unavailable')) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }
    return false;
  }

  const profileFields = buildUserProfileFields({
    ...seedState.user,
    accountSetupCompleted: true,
    name:
      seedState.user.name && seedState.user.name !== 'المستخدم'
        ? seedState.user.name
        : authDisplayName?.trim() || 'المستخدم',
    username:
      seedState.user.username && seedState.user.username !== 'admin'
        ? seedState.user.username
        : (authDisplayName?.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '') || 'user').slice(0, 50),
  });

  if (exists) {
    await ensureUserProfileDocInFirestore(uid, {
      name: profileFields.name,
      username: profileFields.username,
      gender: profileFields.gender,
      accountSetupCompleted: profileFields.accountSetupCompleted,
    });
    return false;
  }

  const userPayload = {
    uid,
    ...profileFields,
    preferences: sanitizePreferences(seedState.preferences),
    cycle: sanitizeCycle(seedState.cycle),
    categories: sanitizeCategories(seedState.categories),
    seededDefaults: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    // كتابة المستند الرئيسي وملف التعريف users/{uid}/profile/main والدفعة الأولية
    const batch = writeBatch(db);
    batch.set(userRef, userPayload);

    const profileRef = doc(db, 'users', uid, 'profile', 'main');
    batch.set(profileRef, {
      uid,
      name: profileFields.name,
      username: profileFields.username,
      gender: profileFields.gender,
      accountSetupCompleted: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (seedState.user.phone?.trim()) {
      const contactRef = doc(db, 'users', uid, 'private', 'contact');
      batch.set(contactRef, {
        uid,
        phone: seedState.user.phone.trim().slice(0, 30),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const initialRoutines = (seedState.routines ?? []).slice(0, 10);
    for (const r of initialRoutines) {
      const rId = sanitizeId(r.id, 'rt');
      const rRef = doc(db, 'users', uid, 'routines', rId);
      batch.set(rRef, buildRoutinePayload(uid, { ...r, id: rId }, true));
    }

    // حفظ سجل اليوم الحالي وسجلات الأسبوع الموجودة (حتى 7 أيام)
    const logEntries = Object.entries(seedState.logs ?? {}).slice(0, 7);
    for (const [dateKey, log] of logEntries) {
      const safeDate = sanitizeDateKey(dateKey);
      const lRef = doc(db, 'users', uid, 'dailyLogs', safeDate);
      batch.set(lRef, buildDailyLogPayload(uid, { ...log, dateKey: safeDate }, true));
    }

    // حفظ تدوينة اليوميات والأنشطة الحالية (إن وجدت)
    for (const [dateKey, j] of Object.entries(seedState.journalEntries ?? {}).slice(0, 3)) {
      const safeDate = sanitizeDateKey(dateKey);
      const jRef = doc(db, 'users', uid, 'journalEntries', safeDate);
      batch.set(jRef, buildJournalEntryPayload(uid, { ...j, date: safeDate }, true));
    }

    const flatSelfCare = Object.values(seedState.selfCareActivities ?? {}).flat().slice(0, 8);
    for (const sc of flatSelfCare) {
      const scId = sanitizeId(`sc-${sc.date}-${sc.id}`, 'sc');
      const scRef = doc(db, 'users', uid, 'selfCareActivities', scId);
      batch.set(scRef, buildSelfCarePayload(uid, { ...sc, id: scId }, true));
    }

    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function syncUserFields(
  uid: string,
  fields: Record<string, unknown>,
  onPermissionError?: (err: Error) => void
) {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...fields,
      updatedAt: serverTimestamp(),
    });
    // مزامنة الحقول الأساسية مع users/{uid}/profile/main إن كانت ضمن التحديث
    const profilePatch: Record<string, unknown> = {};
    if (typeof fields.name === 'string') profilePatch.name = fields.name.slice(0, 80);
    if (typeof fields.username === 'string') profilePatch.username = fields.username.slice(0, 50);
    if (fields.gender === 'female' || fields.gender === 'male') profilePatch.gender = fields.gender;
    if (typeof fields.accountSetupCompleted === 'boolean') {
      profilePatch.accountSetupCompleted = fields.accountSetupCompleted;
    }
    if (Object.keys(profilePatch).length > 0) {
      await updateDoc(doc(db, 'users', uid, 'profile', 'main'), {
        ...profilePatch,
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    }
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncPrivateContact(
  uid: string,
  phone: string,
  existsInFirestore: boolean,
  onPermissionError?: (err: Error) => void
) {
  const path = `users/${uid}/private/contact`;
  const ref = doc(db, 'users', uid, 'private', 'contact');
  const cleanPhone = String(phone ?? '').trim().slice(0, 30);
  try {
    if (existsInFirestore) {
      await updateDoc(ref, {
        phone: cleanPhone,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        phone: cleanPhone,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncRoutineCreateOrUpdate(
  uid: string,
  routine: RoutineItem,
  isExisting: boolean,
  onPermissionError?: (err: Error) => void
) {
  const safeId = sanitizeId(routine.id, 'rt');
  const path = `users/${uid}/routines/${safeId}`;
  const ref = doc(db, 'users', uid, 'routines', safeId);
  try {
    if (isExisting) {
      const payload = buildRoutinePayload(uid, { ...routine, id: safeId }, false);
      const { uid: _u, id: _i, createdAtIso: _c, ...updateFields } = payload;
      await updateDoc(ref, updateFields);
    } else {
      await setDoc(ref, buildRoutinePayload(uid, { ...routine, id: safeId }, true));
    }
  } catch (error) {
    try {
      handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncRoutinePartialUpdate(
  uid: string,
  routineId: string,
  patch: Record<string, unknown>,
  onPermissionError?: (err: Error) => void
) {
  const safeId = sanitizeId(routineId, 'rt');
  const path = `users/${uid}/routines/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'routines', safeId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncRoutineDelete(
  uid: string,
  routineId: string,
  onPermissionError?: (err: Error) => void
) {
  const safeId = sanitizeId(routineId, 'rt');
  const path = `users/${uid}/routines/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'routines', safeId));
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.DELETE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncDailyLogUpsert(
  uid: string,
  log: DailyLog,
  existsInFirestore: boolean,
  partialFields?: Record<string, unknown>,
  onPermissionError?: (err: Error) => void
) {
  const safeDate = sanitizeDateKey(log.dateKey);
  const path = `users/${uid}/dailyLogs/${safeDate}`;
  const ref = doc(db, 'users', uid, 'dailyLogs', safeDate);
  try {
    if (existsInFirestore && partialFields) {
      await updateDoc(ref, {
        ...partialFields,
        updatedAt: serverTimestamp(),
      });
    } else if (existsInFirestore) {
      const full = buildDailyLogPayload(uid, { ...log, dateKey: safeDate }, false);
      const { uid: _u, dateKey: _d, ...updatable } = full;
      await updateDoc(ref, updatable);
    } else {
      await setDoc(ref, buildDailyLogPayload(uid, { ...log, dateKey: safeDate }, true));
    }
  } catch (error) {
    try {
      handleFirestoreError(error, existsInFirestore ? OperationType.UPDATE : OperationType.CREATE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncWorkoutLogCreate(
  uid: string,
  workout: WorkoutLog,
  onPermissionError?: (err: Error) => void
) {
  const safeId = sanitizeId(workout.id, 'wl');
  const path = `users/${uid}/workoutLogs/${safeId}`;
  try {
    await setDoc(
      doc(db, 'users', uid, 'workoutLogs', safeId),
      buildWorkoutLogPayload(uid, { ...workout, id: safeId }, true)
    );
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncWorkoutLogDelete(
  uid: string,
  workoutId: string,
  onPermissionError?: (err: Error) => void
) {
  const safeId = sanitizeId(workoutId, 'wl');
  const path = `users/${uid}/workoutLogs/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'workoutLogs', safeId));
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.DELETE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncFocusSessionCreate(
  uid: string,
  session: FocusSessionLog,
  onPermissionError?: (err: Error) => void
) {
  const safeId = sanitizeId(session.id, 'fs');
  const path = `users/${uid}/focusSessions/${safeId}`;
  try {
    await setDoc(
      doc(db, 'users', uid, 'focusSessions', safeId),
      buildFocusSessionPayload(uid, { ...session, id: safeId }, true)
    );
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncFocusSessionDelete(
  uid: string,
  sessionId: string,
  onPermissionError?: (err: Error) => void
) {
  const safeId = sanitizeId(sessionId, 'fs');
  const path = `users/${uid}/focusSessions/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'focusSessions', safeId));
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.DELETE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncJournalEntryUpsert(
  uid: string,
  entry: JournalEntryItem,
  existsInFirestore: boolean,
  onPermissionError?: (err: Error) => void
) {
  const safeDate = sanitizeDateKey(entry.date);
  const path = `users/${uid}/journalEntries/${safeDate}`;
  const ref = doc(db, 'users', uid, 'journalEntries', safeDate);
  try {
    if (existsInFirestore) {
      const payload = buildJournalEntryPayload(uid, { ...entry, date: safeDate }, false);
      const { uid: _u, date: _d, clientCreatedAt: _c, ...updatable } = payload;
      await updateDoc(ref, updatable);
    } else {
      await setDoc(ref, buildJournalEntryPayload(uid, { ...entry, date: safeDate }, true));
    }
  } catch (error) {
    try {
      handleFirestoreError(error, existsInFirestore ? OperationType.UPDATE : OperationType.CREATE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncSelfCareCreate(
  uid: string,
  item: SelfCareActivityItem,
  onPermissionError?: (err: Error) => void
) {
  const safeId = sanitizeId(item.id, 'sc');
  const path = `users/${uid}/selfCareActivities/${safeId}`;
  try {
    await setDoc(
      doc(db, 'users', uid, 'selfCareActivities', safeId),
      buildSelfCarePayload(uid, { ...item, id: safeId }, true)
    );
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncSelfCareToggle(
  uid: string,
  itemId: string | number,
  completed: boolean,
  onPermissionError?: (err: Error) => void
) {
  const safeId = sanitizeId(itemId, 'sc');
  const path = `users/${uid}/selfCareActivities/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'selfCareActivities', safeId), {
      completed: Boolean(completed),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export async function syncSelfCareDelete(
  uid: string,
  itemId: string | number,
  onPermissionError?: (err: Error) => void
) {
  const safeId = sanitizeId(itemId, 'sc');
  const path = `users/${uid}/selfCareActivities/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'selfCareActivities', safeId));
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.DELETE, path);
    } catch (wrapped) {
      if (onPermissionError && wrapped instanceof Error) {
        onPermissionError(wrapped);
      }
    }
  }
}

export function getUserSubcollectionRef(uid: string, name: string) {
  return collection(db, 'users', uid, name);
}
