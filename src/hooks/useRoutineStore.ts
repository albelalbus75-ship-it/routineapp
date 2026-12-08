import { useCallback, useEffect, useRef, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, query, serverTimestamp, where, writeBatch } from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  onAuthStateChanged,
  OperationType,
} from '../firebase.js';
import { buildInitialState, CATEGORY_META, inferTimeBlock, toDateKey } from '../data/defaults';
import {
  buildDailyLogPayload,
  buildJournalEntryPayload,
  buildRoutinePayload,
  buildSelfCarePayload,
  buildUserProfileFields,
  ensureUserWorkspaceInFirestore,
  sanitizeCategories,
  sanitizeCycle,
  sanitizeDateKey,
  sanitizeId,
  sanitizePreferences,
  syncDailyLogUpsert,
  syncFocusSessionCreate,
  syncFocusSessionDelete,
  syncJournalEntryUpsert,
  syncPrivateContact,
  syncRoutineCreateOrUpdate,
  syncRoutineDelete,
  syncRoutinePartialUpdate,
  syncSelfCareCreate,
  syncSelfCareDelete,
  syncSelfCareToggle,
  syncUserFields,
  syncWorkoutLogCreate,
  syncWorkoutLogDelete,
} from '../services/firestoreRoutineSync';
import {
  CycleSettings,
  DailyLog,
  FitnessExercise,
  FocusSessionLog,
  Gender,
  JournalEntryItem,
  MoodOption,
  RoutineItem,
  RoutineStoreState,
  SelfCareActivityItem,
  SelfCareCategoryType,
  UserPreferences,
  UserProfile,
  WorkoutLog,
} from '../types/routine';
import { syncTasbeehFeedbackSettings } from '../utils/tasbeehFeedback';

export type CloudSyncStatus = 'guest' | 'loading' | 'synced' | 'offline-pending' | 'error';

export function useRoutineStore() {
  const [state, setState] = useState<RoutineStoreState>(() => buildInitialState());
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('loading');
  const [syncError, setSyncError] = useState<Error | null>(null);

  const stateRef = useRef<RoutineStoreState>(state);
  stateRef.current = state;

  // تتبّع المستندات الموجودة في Firestore لتحديد create (setDoc) مقابل update (updateDoc) بدقة
  const existingRoutineIdsRef = useRef<Set<string>>(new Set());
  const existingDailyLogKeysRef = useRef<Set<string>>(new Set());
  const existingJournalKeysRef = useRef<Set<string>>(new Set());
  const hasPrivateContactRef = useRef<boolean>(false);

  // مؤقتات تأجيل الكتابة للحقول النصية (Debounce >= 1000ms) لتقليل استهلاك الحصة
  const reflectionDebounceRef = useRef<Record<string, number>>({});
  const profileDebounceRef = useRef<number | null>(null);
  const pendingProfilePatchRef = useRef<Partial<UserProfile>>({});

  const reportSyncError = useCallback((err: Error) => {
    setSyncStatus('error');
    setSyncError(err);
  }, []);

  // الاستماع لحالة المصادقة من Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setSyncStatus('guest');
        existingRoutineIdsRef.current.clear();
        existingDailyLogKeysRef.current.clear();
        existingJournalKeysRef.current.clear();
        hasPrivateContactRef.current = false;
      } else {
        setSyncStatus('loading');
      }
    });
    return unsubscribe;
  }, []);

  // الاشتراك اللحظي في مجموعات Firestore مع دعم العمل أوفلاين عبر persistentLocalCache
  useEffect(() => {
    const uid = firebaseUser?.uid;
    if (!authReady || !uid) return;

    let cancelled = false;
    const pendingFlags = {
      user: false,
      routines: false,
      dailyLogs: false,
      workouts: false,
      focus: false,
      journal: false,
      selfCare: false,
    };

    const refreshPendingStatus = () => {
      const hasPending = Object.values(pendingFlags).some(Boolean);
      setSyncStatus(hasPending || !navigator.onLine ? 'offline-pending' : 'synced');
    };

    // تهيئة مساحة المستخدم في Firestore مرة واحدة فقط عند أول تسجيل دخول
    void ensureUserWorkspaceInFirestore(uid, stateRef.current, firebaseUser?.displayName).catch(
      (err) => {
        if (!cancelled && err instanceof Error) {
          reportSyncError(err);
        }
      }
    );

    const userPath = `users/${uid}`;
    const unsubUser = onSnapshot(
      doc(db, 'users', uid),
      { includeMetadataChanges: true },
      (snapshot) => {
        pendingFlags.user = snapshot.metadata.hasPendingWrites;
        refreshPendingStatus();
        if (!snapshot.exists()) return;
        const data = snapshot.data() as Record<string, unknown>;
        setState((prev) => ({
          ...prev,
          user: {
            ...prev.user,
            name: typeof data.name === 'string' ? data.name : prev.user.name,
            username: typeof data.username === 'string' ? data.username : prev.user.username,
            gender: data.gender === 'female' ? 'female' : 'male',
            accountSetupCompleted:
              typeof data.accountSetupCompleted === 'boolean'
                ? data.accountSetupCompleted
                : prev.user.accountSetupCompleted,
            age: typeof data.age === 'number' ? data.age : prev.user.age,
            city: typeof data.city === 'string' ? data.city : prev.user.city,
            skinType: (data.skinType as UserProfile['skinType']) ?? prev.user.skinType,
            goal: (data.goal as UserProfile['goal']) ?? prev.user.goal,
            wakeUpTime: typeof data.wakeUpTime === 'string' ? data.wakeUpTime : prev.user.wakeUpTime,
            sleepTime: typeof data.sleepTime === 'string' ? data.sleepTime : prev.user.sleepTime,
            cycleTrackingEnabled:
              typeof data.cycleTrackingEnabled === 'boolean'
                ? data.cycleTrackingEnabled
                : prev.user.cycleTrackingEnabled,
          },
          preferences:
            data.preferences && typeof data.preferences === 'object'
              ? { ...prev.preferences, ...(data.preferences as Partial<UserPreferences>) }
              : prev.preferences,
          cycle:
            data.cycle && typeof data.cycle === 'object'
              ? { ...prev.cycle, ...(data.cycle as Partial<CycleSettings>) }
              : prev.cycle,
          categories:
            data.categories && typeof data.categories === 'object'
              ? { ...CATEGORY_META, ...(data.categories as RoutineStoreState['categories']) }
              : prev.categories,
        }));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, userPath);
        } catch (wrapped) {
          if (!cancelled && wrapped instanceof Error) reportSyncError(wrapped);
        }
      }
    );

    const profilePath = `users/${uid}/profile/main`;
    const unsubProfile = onSnapshot(
      doc(db, 'users', uid, 'profile', 'main'),
      (snapshot) => {
        if (!snapshot.exists()) return;
        const data = snapshot.data() as Record<string, unknown>;
        setState((prev) => ({
          ...prev,
          user: {
            ...prev.user,
            name: typeof data.name === 'string' && data.name ? data.name : prev.user.name,
            username:
              typeof data.username === 'string' && data.username ? data.username : prev.user.username,
            gender:
              data.gender === 'female' ? 'female' : data.gender === 'male' ? 'male' : prev.user.gender,
            accountSetupCompleted:
              typeof data.accountSetupCompleted === 'boolean'
                ? data.accountSetupCompleted
                : prev.user.accountSetupCompleted,
          },
        }));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, profilePath);
        } catch (wrapped) {
          if (!cancelled && wrapped instanceof Error) reportSyncError(wrapped);
        }
      }
    );

    const contactPath = `users/${uid}/private/contact`;
    const unsubContact = onSnapshot(
      doc(db, 'users', uid, 'private', 'contact'),
      (snapshot) => {
        hasPrivateContactRef.current = snapshot.exists();
        if (!snapshot.exists()) return;
        const data = snapshot.data() as { phone?: string };
        setState((prev) => ({
          ...prev,
          user: {
            ...prev.user,
            phone: typeof data.phone === 'string' ? data.phone : prev.user.phone,
          },
        }));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, contactPath);
        } catch (wrapped) {
          if (!cancelled && wrapped instanceof Error) reportSyncError(wrapped);
        }
      }
    );

    const routinesPath = `users/${uid}/routines`;
    const routinesQuery = query(
      collection(db, 'users', uid, 'routines'),
      where('uid', '==', uid),
      limit(100)
    );
    const unsubRoutines = onSnapshot(
      routinesQuery,
      { includeMetadataChanges: true },
      (snapshot) => {
        pendingFlags.routines = snapshot.metadata.hasPendingWrites;
        refreshPendingStatus();
        const nextIds = new Set<string>();
        const list: RoutineItem[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          const id = String(d.id ?? docSnap.id);
          nextIds.add(id);
          list.push({
            id,
            title: String(d.title ?? ''),
            category: String(d.category ?? 'SELF_CARE'),
            block: (d.block as RoutineItem['block']) ?? 'morning',
            scheduledTime: String(d.scheduledTime ?? '08:00'),
            durationMinutes: Number(d.durationMinutes ?? 15),
            iconName: String(d.iconName ?? 'self_care'),
            enabled: Boolean(d.enabled),
            order: Number(d.order ?? 1),
            daysOfWeek: Array.isArray(d.daysOfWeek) ? (d.daysOfWeek as number[]) : [0, 1, 2, 3, 4, 5, 6],
            steps: Array.isArray(d.steps) ? (d.steps as RoutineItem['steps']) : [],
            notes: String(d.notes ?? ''),
            createdAt: String(d.createdAtIso ?? new Date().toISOString()),
          });
        });
        list.sort((a, b) => a.order - b.order);
        existingRoutineIdsRef.current = nextIds;
        setState((prev) => ({ ...prev, routines: list }));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, routinesPath);
        } catch (wrapped) {
          if (!cancelled && wrapped instanceof Error) reportSyncError(wrapped);
        }
      }
    );

    const dailyLogsPath = `users/${uid}/dailyLogs`;
    const dailyLogsQuery = query(
      collection(db, 'users', uid, 'dailyLogs'),
      where('uid', '==', uid),
      limit(90)
    );
    const unsubDailyLogs = onSnapshot(
      dailyLogsQuery,
      { includeMetadataChanges: true },
      (snapshot) => {
        pendingFlags.dailyLogs = snapshot.metadata.hasPendingWrites;
        refreshPendingStatus();
        const nextKeys = new Set<string>();
        const nextLogs: Record<string, DailyLog> = {};
        snapshot.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          const dateKey = String(d.dateKey ?? docSnap.id);
          nextKeys.add(dateKey);
          nextLogs[dateKey] = {
            dateKey,
            completedRoutineIds: Array.isArray(d.completedRoutineIds)
              ? (d.completedRoutineIds as string[])
              : [],
            skippedRoutineIds: Array.isArray(d.skippedRoutineIds)
              ? (d.skippedRoutineIds as string[])
              : [],
            postponedRoutineIds: Array.isArray(d.postponedRoutineIds)
              ? (d.postponedRoutineIds as string[])
              : [],
            completedTimestamps:
              d.completedTimestamps && typeof d.completedTimestamps === 'object'
                ? (d.completedTimestamps as Record<string, number>)
                : {},
            completedStepIds:
              d.completedStepIds && typeof d.completedStepIds === 'object'
                ? (d.completedStepIds as Record<string, string[]>)
                : {},
            waterGlasses: Number(d.waterGlasses ?? 0),
            waterGoal: Number(d.waterGoal ?? 8),
            mood: typeof d.mood === 'string' && d.mood ? (d.mood as MoodOption) : undefined,
            energyLevel: typeof d.energyLevel === 'number' ? d.energyLevel : undefined,
            reflection: String(d.reflection ?? ''),
          };
        });
        existingDailyLogKeysRef.current = nextKeys;
        setState((prev) => ({ ...prev, logs: nextLogs }));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, dailyLogsPath);
        } catch (wrapped) {
          if (!cancelled && wrapped instanceof Error) reportSyncError(wrapped);
        }
      }
    );

    const workoutLogsPath = `users/${uid}/workoutLogs`;
    const workoutLogsQuery = query(
      collection(db, 'users', uid, 'workoutLogs'),
      where('uid', '==', uid),
      limit(100)
    );
    const unsubWorkouts = onSnapshot(
      workoutLogsQuery,
      { includeMetadataChanges: true },
      (snapshot) => {
        pendingFlags.workouts = snapshot.metadata.hasPendingWrites;
        refreshPendingStatus();
        const items: WorkoutLog[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          items.push({
            id: String(d.id ?? docSnap.id),
            date: String(d.date ?? ''),
            exerciseId: String(d.exerciseId ?? ''),
            exerciseName: String(d.exerciseName ?? ''),
            library: String(d.library ?? 'STRENGTH'),
            muscleGroup: (d.muscleGroup as WorkoutLog['muscleGroup']) ?? 'FULL_BODY',
            durationSec: Number(d.durationSec ?? 120),
            calories: Number(d.calories ?? 0),
            completedAt: Number(d.completedAt ?? Date.now()),
          });
        });
        items.sort((a, b) => b.completedAt - a.completedAt);
        setState((prev) => ({ ...prev, workoutLogs: items }));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, workoutLogsPath);
        } catch (wrapped) {
          if (!cancelled && wrapped instanceof Error) reportSyncError(wrapped);
        }
      }
    );

    const focusPath = `users/${uid}/focusSessions`;
    const focusQuery = query(
      collection(db, 'users', uid, 'focusSessions'),
      where('uid', '==', uid),
      limit(100)
    );
    const unsubFocus = onSnapshot(
      focusQuery,
      { includeMetadataChanges: true },
      (snapshot) => {
        pendingFlags.focus = snapshot.metadata.hasPendingWrites;
        refreshPendingStatus();
        const items: FocusSessionLog[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          items.push({
            id: String(d.id ?? docSnap.id),
            date: String(d.date ?? ''),
            routineId: typeof d.routineId === 'string' ? d.routineId : undefined,
            routineTitle: String(d.routineTitle ?? 'جلسة تركيز'),
            mode: d.mode === 'break' ? 'break' : 'focus',
            durationMinutes: Number(d.durationMinutes ?? 25),
            completedAt: Number(d.completedAt ?? Date.now()),
          });
        });
        items.sort((a, b) => b.completedAt - a.completedAt);
        setState((prev) => ({ ...prev, focusSessions: items }));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, focusPath);
        } catch (wrapped) {
          if (!cancelled && wrapped instanceof Error) reportSyncError(wrapped);
        }
      }
    );

    const journalPath = `users/${uid}/journalEntries`;
    const journalQuery = query(
      collection(db, 'users', uid, 'journalEntries'),
      where('uid', '==', uid),
      limit(90)
    );
    const unsubJournal = onSnapshot(
      journalQuery,
      { includeMetadataChanges: true },
      (snapshot) => {
        pendingFlags.journal = snapshot.metadata.hasPendingWrites;
        refreshPendingStatus();
        const nextKeys = new Set<string>();
        const entries: Record<string, JournalEntryItem> = {};
        snapshot.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          const date = String(d.date ?? docSnap.id);
          nextKeys.add(date);
          entries[date] = {
            date,
            mood: String(d.mood ?? 'GOOD'),
            gratitude1: String(d.gratitude1 ?? ''),
            gratitude2: String(d.gratitude2 ?? ''),
            gratitude3: String(d.gratitude3 ?? ''),
            reflection: String(d.reflection ?? ''),
            createdAt: Number(d.clientCreatedAt ?? Date.now()),
            updatedAt: Number(d.clientUpdatedAt ?? Date.now()),
          };
        });
        existingJournalKeysRef.current = nextKeys;
        setState((prev) => ({ ...prev, journalEntries: entries }));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, journalPath);
        } catch (wrapped) {
          if (!cancelled && wrapped instanceof Error) reportSyncError(wrapped);
        }
      }
    );

    const selfCarePath = `users/${uid}/selfCareActivities`;
    const selfCareQuery = query(
      collection(db, 'users', uid, 'selfCareActivities'),
      where('uid', '==', uid),
      limit(120)
    );
    const unsubSelfCare = onSnapshot(
      selfCareQuery,
      { includeMetadataChanges: true },
      (snapshot) => {
        pendingFlags.selfCare = snapshot.metadata.hasPendingWrites;
        refreshPendingStatus();
        const grouped: Record<string, SelfCareActivityItem[]> = {};
        snapshot.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          const date = String(d.date ?? toDateKey(new Date()));
          const item: SelfCareActivityItem = {
            id: String(d.id ?? docSnap.id),
            date,
            title: String(d.title ?? ''),
            emoji: String(d.emoji ?? '🌿'),
            category: (d.category as SelfCareCategoryType) ?? 'MIND',
            completed: Boolean(d.completed),
            order: Number(d.order ?? 1),
          };
          if (!grouped[date]) grouped[date] = [];
          grouped[date].push(item);
        });
        for (const k of Object.keys(grouped)) {
          grouped[k].sort((a, b) => a.order - b.order);
        }
        setState((prev) => ({ ...prev, selfCareActivities: grouped }));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, selfCarePath);
        } catch (wrapped) {
          if (!cancelled && wrapped instanceof Error) reportSyncError(wrapped);
        }
      }
    );

    return () => {
      cancelled = true;
      unsubUser();
      unsubProfile();
      unsubContact();
      unsubRoutines();
      unsubDailyLogs();
      unsubWorkouts();
      unsubFocus();
      unsubJournal();
      unsubSelfCare();
    };
  }, [authReady, firebaseUser?.uid, firebaseUser?.displayName, reportSyncError]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.preferences.theme]);

  useEffect(() => {
    syncTasbeehFeedbackSettings({
      soundEnabled: state.preferences.tasbeehSoundEnabled !== false,
      hapticEnabled: state.preferences.tasbeehHapticEnabled !== false,
    });
  }, [state.preferences.tasbeehSoundEnabled, state.preferences.tasbeehHapticEnabled]);

  const getLogForDate = useCallback(
    (dateKey: string): DailyLog => {
      const existing = state.logs[dateKey];
      if (existing) {
        return {
          ...existing,
          waterGoal: state.preferences.dailyWaterGoal || existing.waterGoal || 8,
        };
      }
      return {
        dateKey,
        completedRoutineIds: [],
        skippedRoutineIds: [],
        postponedRoutineIds: [],
        completedTimestamps: {},
        completedStepIds: {},
        waterGlasses: 0,
        waterGoal: state.preferences.dailyWaterGoal,
        reflection: '',
      };
    },
    [state.logs, state.preferences.dailyWaterGoal]
  );

  const toggleRoutineCompletion = useCallback(
    (dateKey: string, routineId: string) => {
      const prev = stateRef.current;
      const existing = prev.logs[dateKey] ?? {
        dateKey,
        completedRoutineIds: [],
        skippedRoutineIds: [],
        postponedRoutineIds: [],
        completedTimestamps: {},
        completedStepIds: {},
        waterGlasses: 0,
        waterGoal: prev.preferences.dailyWaterGoal,
        reflection: '',
      };

      const isCompleted = existing.completedRoutineIds.includes(routineId);
      const routine = prev.routines.find((r) => r.id === routineId);
      const nextCompletedIds = isCompleted
        ? existing.completedRoutineIds.filter((id) => id !== routineId)
        : [...existing.completedRoutineIds, routineId];

      const nextTimestamps = { ...(existing.completedTimestamps ?? {}) };
      if (isCompleted) {
        delete nextTimestamps[routineId];
      } else {
        nextTimestamps[routineId] = Date.now();
      }

      const nextStepMap = { ...existing.completedStepIds };
      if (!isCompleted && routine) {
        nextStepMap[routineId] = routine.steps.map((s) => s.id);
      } else if (isCompleted) {
        nextStepMap[routineId] = [];
      }

      const nextLog: DailyLog = {
        ...existing,
        completedRoutineIds: nextCompletedIds,
        completedTimestamps: nextTimestamps,
        completedStepIds: nextStepMap,
      };

      setState((curr) => ({
        ...curr,
        logs: { ...curr.logs, [dateKey]: nextLog },
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        const exists = existingDailyLogKeysRef.current.has(dateKey);
        existingDailyLogKeysRef.current.add(dateKey);
        void syncDailyLogUpsert(
          uid,
          nextLog,
          exists,
          {
            completedRoutineIds: nextLog.completedRoutineIds.slice(0, 100),
            completedTimestamps: nextLog.completedTimestamps,
            completedStepIds: nextLog.completedStepIds,
            skippedRoutineIds: nextLog.skippedRoutineIds.slice(0, 100),
            postponedRoutineIds: nextLog.postponedRoutineIds.slice(0, 100),
          },
          reportSyncError
        );
      }
    },
    [reportSyncError]
  );

  const toggleStepCompletion = useCallback(
    (dateKey: string, routineId: string, stepId: string) => {
      const prev = stateRef.current;
      const existing = prev.logs[dateKey] ?? {
        dateKey,
        completedRoutineIds: [],
        skippedRoutineIds: [],
        postponedRoutineIds: [],
        completedTimestamps: {},
        completedStepIds: {},
        waterGlasses: 0,
        waterGoal: prev.preferences.dailyWaterGoal,
        reflection: '',
      };
      const routine = prev.routines.find((r) => r.id === routineId);
      const currentSteps = existing.completedStepIds[routineId] ?? [];
      const hasStep = currentSteps.includes(stepId);
      const nextSteps = hasStep
        ? currentSteps.filter((id) => id !== stepId)
        : [...currentSteps, stepId];

      let nextCompletedIds = existing.completedRoutineIds;
      const nextTimestamps = { ...(existing.completedTimestamps ?? {}) };
      if (routine && routine.steps.length > 0) {
        const allStepsDone = routine.steps.every((s) => nextSteps.includes(s.id));
        if (allStepsDone && !nextCompletedIds.includes(routineId)) {
          nextCompletedIds = [...nextCompletedIds, routineId];
          nextTimestamps[routineId] = Date.now();
        } else if (!allStepsDone && nextCompletedIds.includes(routineId)) {
          nextCompletedIds = nextCompletedIds.filter((id) => id !== routineId);
          delete nextTimestamps[routineId];
        }
      }

      const nextLog: DailyLog = {
        ...existing,
        completedRoutineIds: nextCompletedIds,
        completedTimestamps: nextTimestamps,
        completedStepIds: {
          ...existing.completedStepIds,
          [routineId]: nextSteps,
        },
      };

      setState((curr) => ({
        ...curr,
        logs: { ...curr.logs, [dateKey]: nextLog },
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        const exists = existingDailyLogKeysRef.current.has(dateKey);
        existingDailyLogKeysRef.current.add(dateKey);
        void syncDailyLogUpsert(
          uid,
          nextLog,
          exists,
          {
            completedRoutineIds: nextLog.completedRoutineIds.slice(0, 100),
            completedTimestamps: nextLog.completedTimestamps,
            completedStepIds: nextLog.completedStepIds,
            skippedRoutineIds: nextLog.skippedRoutineIds.slice(0, 100),
            postponedRoutineIds: nextLog.postponedRoutineIds.slice(0, 100),
          },
          reportSyncError
        );
      }
    },
    [reportSyncError]
  );

  const markRoutineDone = useCallback(
    (dateKey: string, routineId: string) => {
      const prev = stateRef.current;
      const existing = prev.logs[dateKey] ?? {
        dateKey,
        completedRoutineIds: [],
        skippedRoutineIds: [],
        postponedRoutineIds: [],
        completedTimestamps: {},
        completedStepIds: {},
        waterGlasses: 0,
        waterGoal: prev.preferences.dailyWaterGoal,
        reflection: '',
      };
      if (existing.completedRoutineIds.includes(routineId)) return;
      const routine = prev.routines.find((r) => r.id === routineId);
      const nextLog: DailyLog = {
        ...existing,
        completedRoutineIds: [...existing.completedRoutineIds, routineId],
        completedTimestamps: {
          ...(existing.completedTimestamps ?? {}),
          [routineId]: Date.now(),
        },
        completedStepIds: {
          ...existing.completedStepIds,
          [routineId]: routine ? routine.steps.map((s) => s.id) : [],
        },
      };

      setState((curr) => ({
        ...curr,
        logs: { ...curr.logs, [dateKey]: nextLog },
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        const exists = existingDailyLogKeysRef.current.has(dateKey);
        existingDailyLogKeysRef.current.add(dateKey);
        void syncDailyLogUpsert(
          uid,
          nextLog,
          exists,
          {
            completedRoutineIds: nextLog.completedRoutineIds.slice(0, 100),
            completedTimestamps: nextLog.completedTimestamps,
            completedStepIds: nextLog.completedStepIds,
            skippedRoutineIds: nextLog.skippedRoutineIds.slice(0, 100),
            postponedRoutineIds: nextLog.postponedRoutineIds.slice(0, 100),
          },
          reportSyncError
        );
      }
    },
    [reportSyncError]
  );

  const updateWater = useCallback(
    (dateKey: string, delta: number) => {
      const prev = stateRef.current;
      const existing = prev.logs[dateKey] ?? {
        dateKey,
        completedRoutineIds: [],
        skippedRoutineIds: [],
        postponedRoutineIds: [],
        completedTimestamps: {},
        completedStepIds: {},
        waterGlasses: 0,
        waterGoal: prev.preferences.dailyWaterGoal,
        reflection: '',
      };
      const nextWater = Math.max(0, Math.min(20, existing.waterGlasses + delta));
      if (nextWater === existing.waterGlasses && existingDailyLogKeysRef.current.has(dateKey)) {
        return;
      }

      const nextLog: DailyLog = {
        ...existing,
        waterGlasses: nextWater,
        waterGoal: prev.preferences.dailyWaterGoal || existing.waterGoal || 8,
      };

      setState((curr) => ({
        ...curr,
        logs: { ...curr.logs, [dateKey]: nextLog },
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        const exists = existingDailyLogKeysRef.current.has(dateKey);
        existingDailyLogKeysRef.current.add(dateKey);
        void syncDailyLogUpsert(
          uid,
          nextLog,
          exists,
          {
            waterGlasses: nextLog.waterGlasses,
            waterGoal: nextLog.waterGoal,
          },
          reportSyncError
        );
      }
    },
    [reportSyncError]
  );

  const updateDailyCheckIn = useCallback(
    (
      dateKey: string,
      patch: Partial<{ mood: MoodOption; energyLevel: number; reflection: string }>
    ) => {
      const prev = stateRef.current;
      const existing = prev.logs[dateKey] ?? {
        dateKey,
        completedRoutineIds: [],
        skippedRoutineIds: [],
        postponedRoutineIds: [],
        completedTimestamps: {},
        completedStepIds: {},
        waterGlasses: 0,
        waterGoal: prev.preferences.dailyWaterGoal,
        reflection: '',
      };
      const nextLog: DailyLog = {
        ...existing,
        ...patch,
      };

      setState((curr) => ({
        ...curr,
        logs: { ...curr.logs, [dateKey]: nextLog },
      }));

      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const commitCheckIn = () => {
        const latestLog = stateRef.current.logs[dateKey] ?? nextLog;
        const exists = existingDailyLogKeysRef.current.has(dateKey);
        existingDailyLogKeysRef.current.add(dateKey);
        const partial: Record<string, unknown> = {
          reflection: String(latestLog.reflection ?? '').slice(0, 2000),
        };
        if (latestLog.mood) partial.mood = latestLog.mood.slice(0, 30);
        if (typeof latestLog.energyLevel === 'number') {
          partial.energyLevel = Math.max(0, Math.min(5, Math.round(latestLog.energyLevel)));
        }
        void syncDailyLogUpsert(uid, latestLog, exists, partial, reportSyncError);
      };

      // تأجيل الكتابة أثناء الكتابة النصية لتوفير الحصة
      if (patch.reflection !== undefined && patch.mood === undefined && patch.energyLevel === undefined) {
        if (reflectionDebounceRef.current[dateKey]) {
          window.clearTimeout(reflectionDebounceRef.current[dateKey]);
        }
        reflectionDebounceRef.current[dateKey] = window.setTimeout(commitCheckIn, 1200);
      } else {
        commitCheckIn();
      }
    },
    [reportSyncError]
  );

  const upsertRoutine = useCallback(
    (
      item: Omit<RoutineItem, 'id' | 'createdAt' | 'order' | 'enabled' | 'iconName'> & {
        id?: string;
        enabled?: boolean;
        iconName?: string;
      }
    ) => {
      const prev = stateRef.current;
      let targetRoutine: RoutineItem;
      let isExisting = false;

      if (item.id) {
        const existingItem = prev.routines.find((r) => r.id === item.id);
        isExisting = Boolean(existingItem) && existingRoutineIdsRef.current.has(item.id);
        targetRoutine = {
          ...(existingItem ?? {
            id: item.id,
            iconName: item.iconName ?? 'self_care',
            enabled: item.enabled ?? true,
            order: prev.routines.length + 1,
            createdAt: new Date().toISOString(),
          }),
          title: item.title,
          block: item.block ?? inferTimeBlock(item.scheduledTime),
          category: item.category,
          scheduledTime: item.scheduledTime,
          durationMinutes: item.durationMinutes,
          daysOfWeek: item.daysOfWeek,
          steps: item.steps,
          notes: item.notes,
          enabled: item.enabled ?? existingItem?.enabled ?? true,
        };
        setState((curr) => ({
          ...curr,
          routines: curr.routines.map((r) => (r.id === item.id ? targetRoutine : r)),
        }));
      } else {
        const newId = `rt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        targetRoutine = {
          ...item,
          id: newId,
          block: item.block ?? inferTimeBlock(item.scheduledTime),
          iconName: item.iconName ?? 'self_care',
          enabled: item.enabled ?? true,
          order: prev.routines.length + 1,
          createdAt: new Date().toISOString(),
        };
        setState((curr) => ({
          ...curr,
          routines: [...curr.routines, targetRoutine],
        }));
      }

      const uid = auth.currentUser?.uid;
      if (uid) {
        existingRoutineIdsRef.current.add(targetRoutine.id);
        void syncRoutineCreateOrUpdate(uid, targetRoutine, isExisting, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const toggleRoutineEnabled = useCallback(
    (routineId: string) => {
      const current = stateRef.current.routines.find((r) => r.id === routineId);
      if (!current) return;
      const nextEnabled = !current.enabled;

      setState((curr) => ({
        ...curr,
        routines: curr.routines.map((r) =>
          r.id === routineId ? { ...r, enabled: nextEnabled } : r
        ),
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncRoutinePartialUpdate(uid, routineId, { enabled: nextEnabled }, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const deleteRoutine = useCallback(
    (routineId: string) => {
      setState((curr) => ({
        ...curr,
        routines: curr.routines.filter((r) => r.id !== routineId),
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        existingRoutineIdsRef.current.delete(routineId);
        void syncRoutineDelete(uid, routineId, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const toggleRoutineDay = useCallback(
    (routineId: string, dayIndex: number) => {
      const current = stateRef.current.routines.find((r) => r.id === routineId);
      if (!current) return;
      const hasDay = current.daysOfWeek.includes(dayIndex);
      const nextDays = hasDay
        ? current.daysOfWeek.filter((d) => d !== dayIndex)
        : [...current.daysOfWeek, dayIndex].sort((a, b) => a - b);
      const safeDays = nextDays.length > 0 ? nextDays : [dayIndex];

      setState((curr) => ({
        ...curr,
        routines: curr.routines.map((r) =>
          r.id === routineId ? { ...r, daysOfWeek: safeDays } : r
        ),
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncRoutinePartialUpdate(uid, routineId, { daysOfWeek: safeDays }, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const updateUserProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setState((curr) => ({
        ...curr,
        user: { ...curr.user, ...patch },
      }));

      const uid = auth.currentUser?.uid;
      if (!uid) return;

      pendingProfilePatchRef.current = {
        ...pendingProfilePatchRef.current,
        ...patch,
      };

      if (profileDebounceRef.current) {
        window.clearTimeout(profileDebounceRef.current);
      }
      profileDebounceRef.current = window.setTimeout(() => {
        const queued = pendingProfilePatchRef.current;
        pendingProfilePatchRef.current = {};

        const mergedUser = stateRef.current.user;
        const fields = buildUserProfileFields(mergedUser);
        void syncUserFields(uid, fields, reportSyncError);

        if (queued.phone !== undefined) {
          const exists = hasPrivateContactRef.current;
          hasPrivateContactRef.current = true;
          void syncPrivateContact(uid, mergedUser.phone ?? '', exists, reportSyncError);
        }
      }, 900);
    },
    [reportSyncError]
  );

  const updateCycleSettings = useCallback(
    (patch: Partial<CycleSettings>) => {
      const nextCycle = sanitizeCycle({
        ...stateRef.current.cycle,
        ...patch,
      });

      setState((curr) => ({
        ...curr,
        cycle: nextCycle,
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncUserFields(uid, { cycle: nextCycle }, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      const prev = stateRef.current;
      const nextPrefs = sanitizePreferences({
        ...prev.preferences,
        ...patch,
      });
      const todayKey = toDateKey(new Date());
      const todayLog = prev.logs[todayKey];
      const nextTodayLog =
        patch.dailyWaterGoal && todayLog
          ? { ...todayLog, waterGoal: nextPrefs.dailyWaterGoal }
          : undefined;

      setState((curr) => ({
        ...curr,
        preferences: nextPrefs,
        logs: nextTodayLog ? { ...curr.logs, [todayKey]: nextTodayLog } : curr.logs,
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncUserFields(uid, { preferences: nextPrefs }, reportSyncError);
        if (nextTodayLog) {
          const exists = existingDailyLogKeysRef.current.has(todayKey);
          existingDailyLogKeysRef.current.add(todayKey);
          void syncDailyLogUpsert(
            uid,
            nextTodayLog,
            exists,
            { waterGlasses: nextTodayLog.waterGlasses, waterGoal: nextTodayLog.waterGoal },
            reportSyncError
          );
        }
      }
    },
    [reportSyncError]
  );

  const resetToDefaults = useCallback(() => {
    const fresh = buildInitialState(stateRef.current.user.gender);
    setState(fresh);

    const uid = auth.currentUser?.uid;
    if (!uid) return;

    void (async () => {
      try {
        const batch = writeBatch(db);
        const userFields = buildUserProfileFields(fresh.user);
        batch.update(doc(db, 'users', uid), {
          ...userFields,
          preferences: sanitizePreferences(fresh.preferences),
          cycle: sanitizeCycle(fresh.cycle),
          categories: sanitizeCategories(fresh.categories),
          seededDefaults: true,
          updatedAt: serverTimestamp(),
        });

        for (const existingId of existingRoutineIdsRef.current) {
          batch.delete(doc(db, 'users', uid, 'routines', sanitizeId(existingId, 'rt')));
        }
        existingRoutineIdsRef.current.clear();

        for (const r of fresh.routines.slice(0, 10)) {
          const rId = sanitizeId(r.id, 'rt');
          existingRoutineIdsRef.current.add(rId);
          batch.set(
            doc(db, 'users', uid, 'routines', rId),
            buildRoutinePayload(uid, { ...r, id: rId }, true)
          );
        }

        const todayKey = toDateKey(new Date());
        if (fresh.logs[todayKey]) {
          const exists = existingDailyLogKeysRef.current.has(todayKey);
          existingDailyLogKeysRef.current.add(todayKey);
          if (exists) {
            const payload = buildDailyLogPayload(uid, fresh.logs[todayKey], false);
            const { uid: _u, dateKey: _d, ...updatable } = payload;
            batch.update(doc(db, 'users', uid, 'dailyLogs', todayKey), updatable);
          } else {
            batch.set(
              doc(db, 'users', uid, 'dailyLogs', todayKey),
              buildDailyLogPayload(uid, fresh.logs[todayKey], true)
            );
          }
        }

        await batch.commit();
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
        } catch (wrapped) {
          if (wrapped instanceof Error) reportSyncError(wrapped);
        }
      }
    })();
  }, [reportSyncError]);

  const importData = useCallback(
    (jsonString: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonString) as RoutineStoreState;
        if (!parsed || !Array.isArray(parsed.routines) || typeof parsed.logs !== 'object') {
          return { ok: false, error: 'الملف غير مطابق لتنسيق النسخة الاحتياطية للتطبيق.' };
        }
        setState(parsed);

        const uid = auth.currentUser?.uid;
        if (uid) {
          void (async () => {
            try {
              const batch = writeBatch(db);
              const userFields = buildUserProfileFields(parsed.user);
              batch.update(doc(db, 'users', uid), {
                ...userFields,
                preferences: sanitizePreferences(parsed.preferences),
                cycle: sanitizeCycle(parsed.cycle),
                categories: sanitizeCategories(parsed.categories),
                seededDefaults: true,
                updatedAt: serverTimestamp(),
              });

              for (const r of parsed.routines.slice(0, 40)) {
                const rId = sanitizeId(r.id, 'rt');
                const exists = existingRoutineIdsRef.current.has(rId);
                existingRoutineIdsRef.current.add(rId);
                if (exists) {
                  const p = buildRoutinePayload(uid, { ...r, id: rId }, false);
                  const { uid: _u, id: _i, createdAtIso: _c, ...updatable } = p;
                  batch.update(doc(db, 'users', uid, 'routines', rId), updatable);
                } else {
                  batch.set(
                    doc(db, 'users', uid, 'routines', rId),
                    buildRoutinePayload(uid, { ...r, id: rId }, true)
                  );
                }
              }

              for (const [dateKey, log] of Object.entries(parsed.logs ?? {}).slice(0, 40)) {
                const safeDate = sanitizeDateKey(dateKey);
                const exists = existingDailyLogKeysRef.current.has(safeDate);
                existingDailyLogKeysRef.current.add(safeDate);
                if (exists) {
                  const p = buildDailyLogPayload(uid, { ...log, dateKey: safeDate }, false);
                  const { uid: _u, dateKey: _d, ...updatable } = p;
                  batch.update(doc(db, 'users', uid, 'dailyLogs', safeDate), updatable);
                } else {
                  batch.set(
                    doc(db, 'users', uid, 'dailyLogs', safeDate),
                    buildDailyLogPayload(uid, { ...log, dateKey: safeDate }, true)
                  );
                }
              }

              await batch.commit();
            } catch (error) {
              try {
                handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
              } catch (wrapped) {
                if (wrapped instanceof Error) reportSyncError(wrapped);
              }
            }
          })();
        }

        return { ok: true };
      } catch {
        return { ok: false, error: 'تعذّر قراءة ملف النسخة الاحتياطية.' };
      }
    },
    [reportSyncError]
  );

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const prefix = state.user.gender === 'male' ? 'routine-pro' : 'routine-her';
    link.download = `${prefix}-backup-${toDateKey(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [state]);

  const upsertCategory = useCallback(
    (key: string, label: string, colorHex: string) => {
      const sanitizedKey = key.trim().toUpperCase().replace(/\s+/g, '_');
      if (!sanitizedKey) return;

      const nextCategories = sanitizeCategories({
        ...stateRef.current.categories,
        [sanitizedKey]: {
          label,
          colorHex,
          textClass: 'text-[#6B46C1] dark:text-[#C5B0F2]',
          softBgClass: 'bg-[#F4F0FC] dark:bg-[#231B33]',
        },
      });

      setState((curr) => ({ ...curr, categories: nextCategories }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncUserFields(uid, { categories: nextCategories }, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const deleteCategory = useCallback(
    (key: string) => {
      const nextCategories = { ...stateRef.current.categories };
      delete nextCategories[key];
      const safeCategories = sanitizeCategories(nextCategories);

      setState((curr) => ({ ...curr, categories: safeCategories }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncUserFields(uid, { categories: safeCategories }, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const saveJournalEntry = useCallback(
    (date: string, mood: string, gratitude: string[], reflection: string) => {
      const existing = stateRef.current.journalEntries[date] ?? {
        date,
        mood: 'GOOD',
        gratitude1: '',
        gratitude2: '',
        gratitude3: '',
        reflection: '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const nextEntry: JournalEntryItem = {
        ...existing,
        mood,
        gratitude1: gratitude[0] ?? '',
        gratitude2: gratitude[1] ?? '',
        gratitude3: gratitude[2] ?? '',
        reflection,
        updatedAt: Date.now(),
      };

      setState((curr) => ({
        ...curr,
        journalEntries: { ...curr.journalEntries, [date]: nextEntry },
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        const exists = existingJournalKeysRef.current.has(date);
        existingJournalKeysRef.current.add(date);
        void syncJournalEntryUpsert(uid, nextEntry, exists, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const toggleSelfCareActivity = useCallback(
    (id: string | number) => {
      let toggledCompleted: boolean | null = null;
      const nextActivities = { ...stateRef.current.selfCareActivities };
      for (const dateKey of Object.keys(nextActivities)) {
        nextActivities[dateKey] = nextActivities[dateKey].map((item) => {
          if (item.id === id) {
            toggledCompleted = !item.completed;
            return { ...item, completed: toggledCompleted };
          }
          return item;
        });
      }

      setState((curr) => ({ ...curr, selfCareActivities: nextActivities }));

      const uid = auth.currentUser?.uid;
      if (uid && toggledCompleted !== null) {
        void syncSelfCareToggle(uid, id, toggledCompleted, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const addSelfCareActivity = useCallback(
    (date: string, title: string, emoji: string, category: SelfCareCategoryType) => {
      const list = stateRef.current.selfCareActivities[date] ?? [];
      const newItem: SelfCareActivityItem = {
        id: `sc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date,
        title,
        emoji,
        category,
        completed: false,
        order: list.length + 1,
      };

      setState((curr) => ({
        ...curr,
        selfCareActivities: {
          ...curr.selfCareActivities,
          [date]: [...(curr.selfCareActivities[date] ?? []), newItem],
        },
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncSelfCareCreate(uid, newItem, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const deleteSelfCareActivity = useCallback(
    (id: string | number) => {
      const nextActivities = { ...stateRef.current.selfCareActivities };
      for (const dateKey of Object.keys(nextActivities)) {
        nextActivities[dateKey] = nextActivities[dateKey].filter((item) => item.id !== id);
      }

      setState((curr) => ({ ...curr, selfCareActivities: nextActivities }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncSelfCareDelete(uid, id, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const setupAccount = useCallback(
    (payload: {
      fullName: string;
      username: string;
      phone?: string;
      pin?: string;
      gender: Gender;
    }) => {
      const nextUser: UserProfile = {
        ...stateRef.current.user,
        name: payload.fullName.trim() || 'المستخدم',
        username: payload.username.trim() || 'admin',
        phone: payload.phone?.trim() ?? '',
        pin: payload.pin?.trim() ?? '',
        gender: payload.gender,
        accountSetupCompleted: true,
        cycleTrackingEnabled: payload.gender === 'female',
      };

      setState((curr) => ({ ...curr, user: nextUser }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        const nextSeedState = { ...stateRef.current, user: nextUser };
        void ensureUserWorkspaceInFirestore(uid, nextSeedState, nextUser.name)
          .then((createdFresh) => {
            if (createdFresh) {
              if (nextUser.phone?.trim()) {
                hasPrivateContactRef.current = true;
              }
              return;
            }
            void syncUserFields(uid, buildUserProfileFields(nextUser), reportSyncError);
            if (payload.phone !== undefined && nextUser.phone?.trim()) {
              const exists = hasPrivateContactRef.current;
              hasPrivateContactRef.current = true;
              void syncPrivateContact(uid, nextUser.phone ?? '', exists, reportSyncError);
            }
          })
          .catch((err) => {
            if (err instanceof Error) reportSyncError(err);
          });
      }
    },
    [reportSyncError]
  );

  const updateGender = useCallback(
    (gender: Gender) => {
      const prevUser = stateRef.current.user;
      const nextUser: UserProfile = {
        ...prevUser,
        gender,
        cycleTrackingEnabled: gender === 'female',
        name: prevUser.name === 'نورة' && gender === 'male' ? 'المستخدم' : prevUser.name,
      };

      setState((curr) => ({ ...curr, user: nextUser }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncUserFields(
          uid,
          {
            gender: nextUser.gender,
            cycleTrackingEnabled: nextUser.cycleTrackingEnabled,
            name: nextUser.name.slice(0, 80),
          },
          reportSyncError
        );
      }
    },
    [reportSyncError]
  );

  const logWorkout = useCallback(
    (exercise: FitnessExercise, durationSecOverride?: number) => {
      const todayKey = toDateKey(new Date());
      const entry: WorkoutLog = {
        id: `wl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: todayKey,
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        library: exercise.library,
        muscleGroup: exercise.muscleGroup,
        durationSec:
          durationSecOverride ??
          (exercise.durationSec > 0 ? exercise.durationSec : Math.max(120, exercise.sets * 90)),
        calories: exercise.calories,
        completedAt: Date.now(),
      };

      setState((curr) => ({
        ...curr,
        workoutLogs: [entry, ...(curr.workoutLogs ?? [])],
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncWorkoutLogCreate(uid, entry, reportSyncError);
      }
    },
    [reportSyncError]
  );

  const deleteWorkoutLog = useCallback(
    (id: string) => {
      setState((curr) => ({
        ...curr,
        workoutLogs: (curr.workoutLogs ?? []).filter((w) => w.id !== id),
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncWorkoutLogDelete(uid, id, reportSyncError);
      }
    },
    [reportSyncError]
  );

  /** حفظ جلسة تركيز (بومودورو) مكتملة في Firestore */
  const logFocusSession = useCallback(
    (payload: Omit<FocusSessionLog, 'id' | 'date' | 'completedAt'>) => {
      const todayKey = toDateKey(new Date());
      const entry: FocusSessionLog = {
        ...payload,
        id: `fs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: todayKey,
        completedAt: Date.now(),
      };

      setState((curr) => ({
        ...curr,
        focusSessions: [entry, ...(curr.focusSessions ?? [])],
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncFocusSessionCreate(uid, entry, reportSyncError);
      }
    },
    [reportSyncError]
  );

  /** حذف جلسة تركيز من السجل */
  const deleteFocusSession = useCallback(
    (id: string) => {
      setState((curr) => ({
        ...curr,
        focusSessions: (curr.focusSessions ?? []).filter((s) => s.id !== id),
      }));

      const uid = auth.currentUser?.uid;
      if (uid) {
        void syncFocusSessionDelete(uid, id, reportSyncError);
      }
    },
    [reportSyncError]
  );

  return {
    state,
    authReady,
    firebaseUser,
    syncStatus,
    syncError,
    getLogForDate,
    toggleRoutineCompletion,
    toggleStepCompletion,
    markRoutineDone,
    updateWater,
    updateDailyCheckIn,
    upsertRoutine,
    toggleRoutineEnabled,
    deleteRoutine,
    toggleRoutineDay,
    updateUserProfile,
    updateCycleSettings,
    updatePreferences,
    resetToDefaults,
    importData,
    exportData,
    upsertCategory,
    deleteCategory,
    saveJournalEntry,
    toggleSelfCareActivity,
    addSelfCareActivity,
    deleteSelfCareActivity,
    setupAccount,
    updateGender,
    logWorkout,
    deleteWorkoutLog,
    logFocusSession,
    deleteFocusSession,
  };
}
