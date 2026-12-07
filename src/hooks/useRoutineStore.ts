import { useCallback, useEffect, useState } from 'react';
import { buildInitialState, inferTimeBlock, toDateKey } from '../data/defaults';
import {
  CycleSettings,
  DailyLog,
  FitnessExercise,
  FocusSessionLog,
  Gender,
  MoodOption,
  RoutineItem,
  RoutineStoreState,
  UserPreferences,
  UserProfile,
  SelfCareActivityItem,
  SelfCareCategoryType,
  JournalEntryItem,
  WorkoutLog,
} from '../types/routine';
import { syncTasbeehFeedbackSettings } from '../utils/tasbeehFeedback';

const STORAGE_KEY = 'routineher_local_db_v2';

function loadState(): RoutineStoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as Partial<RoutineStoreState>;
    if (!parsed || !Array.isArray(parsed.routines) || typeof parsed.logs !== 'object') {
      return buildInitialState();
    }
    const resolvedGender: Gender = parsed.user?.gender === 'female' ? 'female' : 'male';
    const fallback = buildInitialState(resolvedGender);
    const sanitizedRoutines = parsed.routines.map((r) => {
      if (r.notes === 'استخدمي مؤقّت بومودورو المدمج داخل نافذة المؤقّت لإنجاز عميق دون إرهاق.') {
        return {
          ...r,
          notes: 'يمكن استخدام مؤقّت بومودورو المدمج داخل نافذة المؤقّت لإنجاز عميق دون إرهاق.',
        };
      }
      if (r.notes === 'انتظري دقيقة بين السيروم وواقي الشمس لضمان امتصاص متجانس.') {
        return {
          ...r,
          notes: 'يُفضّل الانتظار دقيقة بين الخطوات لضمان امتصاص متجانس.',
        };
      }
      return r;
    });
    const rawUser = {
      ...fallback.user,
      ...(parsed.user ?? {}),
    };
    if (resolvedGender === 'male' && rawUser.name === 'نورة') {
      rawUser.name = 'المستخدم';
    }
    const rawSelfCare = parsed.selfCareActivities ?? fallback.selfCareActivities;
    const sanitizedSelfCare: Record<string, SelfCareActivityItem[]> = {};
    for (const [k, items] of Object.entries(rawSelfCare)) {
      sanitizedSelfCare[k] = items.map((item) => ({
        ...item,
        emoji: item.emoji === '🧘‍♀️' ? '🧘' : item.emoji,
        title: item.title === 'تواصل مع صديقة/أهل' ? 'تواصل مع الأصدقاء والأهل' : item.title,
      }));
    }
    return {
      user: rawUser,
      routines: sanitizedRoutines,
      logs: parsed.logs ?? fallback.logs,
      cycle: parsed.cycle ?? fallback.cycle,
      preferences: {
        ...fallback.preferences,
        ...(parsed.preferences ?? {}),
      },
      categories: {
        ...fallback.categories,
        ...(parsed.categories ?? {}),
      },
      selfCareActivities: sanitizedSelfCare,
      journalEntries: parsed.journalEntries ?? fallback.journalEntries,
      workoutLogs: Array.isArray(parsed.workoutLogs) ? parsed.workoutLogs : [],
      focusSessions: Array.isArray(parsed.focusSessions) ? parsed.focusSessions : [],
    };
  } catch {
    return buildInitialState();
  }
}

export function useRoutineStore() {
  const [state, setState] = useState<RoutineStoreState>(() => loadState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore localStorage quota issues gracefully
    }
  }, [state]);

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

  const toggleRoutineCompletion = useCallback((dateKey: string, routineId: string) => {
    setState((prev) => {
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

      return {
        ...prev,
        logs: {
          ...prev.logs,
          [dateKey]: {
            ...existing,
            completedRoutineIds: nextCompletedIds,
            completedTimestamps: nextTimestamps,
            completedStepIds: nextStepMap,
          },
        },
      };
    });
  }, []);

  const toggleStepCompletion = useCallback(
    (dateKey: string, routineId: string, stepId: string) => {
      setState((prev) => {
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

        return {
          ...prev,
          logs: {
            ...prev.logs,
            [dateKey]: {
              ...existing,
              completedRoutineIds: nextCompletedIds,
              completedTimestamps: nextTimestamps,
              completedStepIds: {
                ...existing.completedStepIds,
                [routineId]: nextSteps,
              },
            },
          },
        };
      });
    },
    []
  );

  const markRoutineDone = useCallback((dateKey: string, routineId: string) => {
    setState((prev) => {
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
      if (existing.completedRoutineIds.includes(routineId)) return prev;
      const routine = prev.routines.find((r) => r.id === routineId);
      return {
        ...prev,
        logs: {
          ...prev.logs,
          [dateKey]: {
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
          },
        },
      };
    });
  }, []);

  const updateWater = useCallback((dateKey: string, delta: number) => {
    setState((prev) => {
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
      return {
        ...prev,
        logs: {
          ...prev.logs,
          [dateKey]: {
            ...existing,
            waterGlasses: nextWater,
          },
        },
      };
    });
  }, []);

  const updateDailyCheckIn = useCallback(
    (
      dateKey: string,
      patch: Partial<{ mood: MoodOption; energyLevel: number; reflection: string }>
    ) => {
      setState((prev) => {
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
        return {
          ...prev,
          logs: {
            ...prev.logs,
            [dateKey]: {
              ...existing,
              ...patch,
            },
          },
        };
      });
    },
    []
  );

  const upsertRoutine = useCallback(
    (
      item: Omit<RoutineItem, 'id' | 'createdAt' | 'order' | 'enabled' | 'iconName'> & {
        id?: string;
        enabled?: boolean;
        iconName?: string;
      }
    ) => {
      setState((prev) => {
        if (item.id) {
          return {
            ...prev,
            routines: prev.routines.map((r) =>
              r.id === item.id
                ? {
                    ...r,
                    title: item.title,
                    block: item.block ?? inferTimeBlock(item.scheduledTime),
                    category: item.category,
                    scheduledTime: item.scheduledTime,
                    durationMinutes: item.durationMinutes,
                    daysOfWeek: item.daysOfWeek,
                    steps: item.steps,
                    notes: item.notes,
                    enabled: item.enabled ?? r.enabled,
                  }
                : r
            ),
          };
        }
        const newRoutine: RoutineItem = {
          ...item,
          id: `rt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          block: item.block ?? inferTimeBlock(item.scheduledTime),
          iconName: item.iconName ?? 'self_care',
          enabled: item.enabled ?? true,
          order: prev.routines.length + 1,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          routines: [...prev.routines, newRoutine],
        };
      });
    },
    []
  );

  const toggleRoutineEnabled = useCallback((routineId: string) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) =>
        r.id === routineId ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  }, []);

  const deleteRoutine = useCallback((routineId: string) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.filter((r) => r.id !== routineId),
    }));
  }, []);

  const toggleRoutineDay = useCallback((routineId: string, dayIndex: number) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) => {
        if (r.id !== routineId) return r;
        const hasDay = r.daysOfWeek.includes(dayIndex);
        const nextDays = hasDay
          ? r.daysOfWeek.filter((d) => d !== dayIndex)
          : [...r.daysOfWeek, dayIndex].sort((a, b) => a - b);
        return { ...r, daysOfWeek: nextDays.length > 0 ? nextDays : [dayIndex] };
      }),
    }));
  }, []);

  const updateUserProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        ...patch,
      },
    }));
  }, []);

  const updateCycleSettings = useCallback((patch: Partial<CycleSettings>) => {
    setState((prev) => ({
      ...prev,
      cycle: {
        ...prev.cycle,
        ...patch,
      },
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setState((prev) => {
      const nextPrefs = {
        ...prev.preferences,
        ...patch,
      };
      // تحديث هدف الماء لليوم الحالي عند تغييره من الإعدادات
      const todayKey = toDateKey(new Date());
      const todayLog = prev.logs[todayKey];
      const nextLogs =
        patch.dailyWaterGoal && todayLog
          ? {
              ...prev.logs,
              [todayKey]: {
                ...todayLog,
                waterGoal: patch.dailyWaterGoal,
              },
            }
          : prev.logs;

      return {
        ...prev,
        preferences: nextPrefs,
        logs: nextLogs,
      };
    });
  }, []);

  const resetToDefaults = useCallback(() => {
    setState((prev) => buildInitialState(prev.user.gender));
  }, []);

  const importData = useCallback((jsonString: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonString) as RoutineStoreState;
      if (!parsed || !Array.isArray(parsed.routines) || typeof parsed.logs !== 'object') {
        return { ok: false, error: 'الملف غير مطابق لتنسيق النسخة الاحتياطية للتطبيق.' };
      }
      setState(parsed);
      return { ok: true };
    } catch {
      return { ok: false, error: 'تعذّر قراءة ملف النسخة الاحتياطية.' };
    }
  }, []);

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

  const upsertCategory = useCallback((key: string, label: string, colorHex: string) => {
    setState((prev) => {
      const sanitizedKey = key.trim().toUpperCase().replace(/\s+/g, '_');
      if (!sanitizedKey) return prev;
      return {
        ...prev,
        categories: {
          ...prev.categories,
          [sanitizedKey]: {
            label,
            colorHex,
            textClass: 'text-[#6B46C1] dark:text-[#C5B0F2]',
            softBgClass: 'bg-[#F4F0FC] dark:bg-[#231B33]',
          },
        },
      };
    });
  }, []);

  const deleteCategory = useCallback((key: string) => {
    setState((prev) => {
      const nextCategories = { ...prev.categories };
      delete nextCategories[key];
      return {
        ...prev,
        categories: nextCategories,
      };
    });
  }, []);

  const saveJournalEntry = useCallback((date: string, mood: string, gratitude: string[], reflection: string) => {
    setState((prev) => {
      const existing = prev.journalEntries[date] ?? {
        date,
        mood: 'GOOD',
        gratitude1: '',
        gratitude2: '',
        gratitude3: '',
        reflection: '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      return {
        ...prev,
        journalEntries: {
          ...prev.journalEntries,
          [date]: {
            ...existing,
            mood,
            gratitude1: gratitude[0] ?? '',
            gratitude2: gratitude[1] ?? '',
            gratitude3: gratitude[2] ?? '',
            reflection,
            updatedAt: Date.now(),
          },
        },
      };
    });
  }, []);

  const toggleSelfCareActivity = useCallback((id: string | number) => {
    setState((prev) => {
      const nextActivities = { ...prev.selfCareActivities };
      for (const dateKey of Object.keys(nextActivities)) {
        nextActivities[dateKey] = nextActivities[dateKey].map((item) =>
          item.id === id ? { ...item, completed: !item.completed } : item
        );
      }
      return { ...prev, selfCareActivities: nextActivities };
    });
  }, []);

  const addSelfCareActivity = useCallback((date: string, title: string, emoji: string, category: SelfCareCategoryType) => {
    setState((prev) => {
      const list = prev.selfCareActivities[date] ?? [
        { id: 1, date, title: 'قراءة 10 صفحات', emoji: '📖', category: 'MIND', completed: true, order: 1 },
        { id: 2, date, title: 'تنفس عميق 5 دقائق', emoji: '🧘', category: 'SOUL', completed: true, order: 2 },
      ];
      const newItem: SelfCareActivityItem = {
        id: `sc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date,
        title,
        emoji,
        category,
        completed: false,
        order: list.length + 1,
      };
      return {
        ...prev,
        selfCareActivities: {
          ...prev.selfCareActivities,
          [date]: [...list, newItem],
        },
      };
    });
  }, []);

  const deleteSelfCareActivity = useCallback((id: string | number) => {
    setState((prev) => {
      const nextActivities = { ...prev.selfCareActivities };
      for (const dateKey of Object.keys(nextActivities)) {
        nextActivities[dateKey] = nextActivities[dateKey].filter((item) => item.id !== id);
      }
      return { ...prev, selfCareActivities: nextActivities };
    });
  }, []);

  const setupAccount = useCallback(
    (payload: {
      fullName: string;
      username: string;
      phone?: string;
      pin?: string;
      gender: Gender;
    }) => {
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          name: payload.fullName.trim() || 'المستخدم',
          username: payload.username.trim() || 'admin',
          phone: payload.phone?.trim() ?? '',
          pin: payload.pin?.trim() ?? '',
          gender: payload.gender,
          accountSetupCompleted: true,
          cycleTrackingEnabled: payload.gender === 'female',
        },
      }));
    },
    []
  );

  const updateGender = useCallback((gender: Gender) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        gender,
        cycleTrackingEnabled: gender === 'female',
        name: prev.user.name === 'نورة' && gender === 'male' ? 'المستخدم' : prev.user.name,
      },
    }));
  }, []);

  const logWorkout = useCallback((exercise: FitnessExercise, durationSecOverride?: number) => {
    setState((prev) => {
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
      return {
        ...prev,
        workoutLogs: [entry, ...(prev.workoutLogs ?? [])],
      };
    });
  }, []);

  const deleteWorkoutLog = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      workoutLogs: (prev.workoutLogs ?? []).filter((w) => w.id !== id),
    }));
  }, []);

  /** حفظ جلسة تركيز (بومودورو) مكتملة في LocalStorage */
  const logFocusSession = useCallback(
    (payload: Omit<FocusSessionLog, 'id' | 'date' | 'completedAt'>) => {
      setState((prev) => {
        const todayKey = toDateKey(new Date());
        const entry: FocusSessionLog = {
          ...payload,
          id: `fs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          date: todayKey,
          completedAt: Date.now(),
        };
        return {
          ...prev,
          focusSessions: [entry, ...(prev.focusSessions ?? [])],
        };
      });
    },
    []
  );

  /** حذف جلسة تركيز من السجل */
  const deleteFocusSession = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      focusSessions: (prev.focusSessions ?? []).filter((s) => s.id !== id),
    }));
  }, []);

  return {
    state,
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
