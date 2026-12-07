export type TimeBlock = 'morning' | 'midday' | 'evening';

export type RoutineCategory =
  | 'RELIGIOUS'
  | 'SKINCARE'
  | 'NUTRITION'
  | 'FITNESS'
  | 'WORK'
  | 'SLEEP'
  | 'SELF_CARE'
  | (string & {});

export interface FocusSessionLog {
  id: string;
  date: string; // YYYY-MM-DD
  routineId?: string;
  routineTitle: string;
  mode: 'focus' | 'break';
  durationMinutes: number;
  completedAt: number;
}

export type SkinType = 'normal' | 'dry' | 'oily' | 'combination' | 'sensitive';

export type UserGoal = 'maintain' | 'glow' | 'fitness' | 'focus' | 'balance';

export type MoodOption = 'هادئة' | 'مركّزة' | 'نشيطة' | 'متأمّلة' | 'متعبة';

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';

export type Gender = 'female' | 'male';

export type AppTab =
  | 'today'
  | 'routines'
  | 'rhythm'
  | 'journal'
  | 'selfcare'
  | 'fitness'
  | 'prayer'
  | 'water'
  | 'adhkar'
  | 'quran'
  | 'spiritual'
  | 'settings'
  | 'qibla'
  | 'stats'
  | 'focus';

export type SelfCareCategoryType = 'MIND' | 'BODY' | 'SOUL' | 'SOCIAL' | 'HOBBY';

export type MuscleGroup =
  | 'CHEST'
  | 'BACK'
  | 'LEGS'
  | 'ARMS'
  | 'CORE'
  | 'CARDIO'
  | 'FLEXIBILITY'
  | 'FULL_BODY';

export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export type FitnessGenderScope = 'ALL' | 'FEMALE' | 'MALE';

export type WorkoutLibrary =
  | 'YOGA'
  | 'PILATES'
  | 'HIIT'
  | 'STRENGTH'
  | 'CARDIO'
  | 'CALISTHENICS'
  | 'STRETCHING'
  | 'HOME'
  | 'DUMBBELL'
  | 'KETTLEBELL'
  | 'BANDS'
  | 'WALKING_PROGRAM'
  | 'PRENATAL'
  | 'POSTNATAL'
  | 'DANCE_AEROBICS'
  | 'BARRE_TONING'
  | 'PELVIC_POSTURE'
  | 'SWIMMING'
  | 'RUNNING'
  | 'CYCLING'
  | 'BOXING_MARTIAL'
  | 'CROSSFIT'
  | 'FOOTBALL_AGILITY'
  | 'RACQUET_SPORTS';

export interface FitnessExercise {
  id: string;
  name: string;
  library: WorkoutLibrary;
  muscleGroup: MuscleGroup;
  difficulty: Difficulty;
  genderScope: FitnessGenderScope;
  durationSec: number;
  sets: number;
  reps: number;
  calories: number;
  instructions: string;
  equipment: string;
}

export interface WorkoutLog {
  id: string;
  date: string;
  exerciseId: string;
  exerciseName: string;
  library: string;
  muscleGroup: MuscleGroup;
  durationSec: number;
  calories: number;
  completedAt: number;
}

export interface DailyWorkoutPlan {
  dayName: string;
  dayIndex: number; // 0 = Sun ... 6 = Sat
  focus: string;
  exercises: FitnessExercise[];
  restDay?: boolean;
  totalCalories: number;
  estimatedMinutes: number;
}

export interface SelfCareActivityItem {
  id: string | number;
  date: string;
  title: string;
  emoji: string;
  category: SelfCareCategoryType;
  completed: boolean;
  order: number;
}

export interface JournalEntryItem {
  date: string;
  mood: string;
  gratitude1: string;
  gratitude2: string;
  gratitude3: string;
  reflection: string;
  createdAt: number;
  updatedAt: number;
}

export interface RoutineStep {
  id: string;
  label: string;
}

export interface RoutineItem {
  id: string;
  title: string;
  category: RoutineCategory;
  block: TimeBlock;
  scheduledTime: string; // HH:mm 24h
  durationMinutes: number;
  iconName: string;
  enabled: boolean;
  order: number;
  daysOfWeek: number[]; // 0 = Sun ... 6 = Sat
  steps: RoutineStep[];
  notes: string;
  createdAt: string;
}

export interface DailyLog {
  dateKey: string; // YYYY-MM-DD
  completedRoutineIds: string[];
  skippedRoutineIds: string[];
  postponedRoutineIds: string[];
  completedTimestamps: Record<string, number>;
  completedStepIds: Record<string, string[]>;
  waterGlasses: number;
  waterGoal: number;
  mood?: MoodOption;
  energyLevel?: number; // 1 to 5
  reflection: string;
}

export interface UserProfile {
  name: string;
  username?: string;
  phone?: string;
  pin?: string;
  gender: Gender;
  accountSetupCompleted: boolean;
  age: number;
  city: string;
  skinType: SkinType;
  goal: UserGoal;
  wakeUpTime: string;
  sleepTime: string;
  cycleTrackingEnabled: boolean;
}

export interface CycleSettings {
  lastPeriodStart: string; // YYYY-MM-DD
  cycleLengthDays: number;
  periodLengthDays: number;
}

export interface CategoryConfig {
  label: string;
  colorHex: string;
  textClass: string;
  softBgClass: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  language?: 'ar' | 'en';
  dailyWaterGoal: number;
  notificationsEnabled: boolean;
  dndFrom?: string; // HH:mm
  dndTo?: string; // HH:mm
  waterReminderEnabled?: boolean;
  waterReminderIntervalHours?: number;
  routineReminderEnabled?: boolean;
  routineReminderTime?: string; // HH:mm
  workoutReminderEnabled?: boolean;
  workoutReminderTime?: string; // HH:mm
  tasbeehSoundEnabled?: boolean;
  tasbeehHapticEnabled?: boolean;
}

export interface RoutineStoreState {
  user: UserProfile;
  routines: RoutineItem[];
  logs: Record<string, DailyLog>;
  cycle: CycleSettings;
  preferences: UserPreferences;
  categories: Record<string, CategoryConfig>;
  selfCareActivities: Record<string, SelfCareActivityItem[]>;
  journalEntries: Record<string, JournalEntryItem>;
  workoutLogs: WorkoutLog[];
  focusSessions?: FocusSessionLog[];
}

export interface RoutineTemplate {
  id: string;
  title: string;
  block: TimeBlock;
  category: RoutineCategory;
  scheduledTime: string;
  durationMinutes: number;
  iconName: string;
  daysOfWeek: number[];
  steps: string[];
  notes: string;
  summary: string;
}
