import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Settings,
  SkipForward,
  Sparkles,
  StopCircle,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { toDateKey } from '../data/defaults';
import {
  DIFFICULTY_META,
  filterExercises,
  getDifficultyLabel,
  getLocalizedDayPlanFocus,
  getLocalizedExercise,
  getMuscleGroupLabel,
  getWorkoutLibraryMeta,
  librariesFor,
  MUSCLE_GROUP_META,
  WEEKLY_WORKOUT_PLANS,
  WORKOUT_LIBRARY_META,
} from '../data/fitnessData';
import { GenderTheme } from '../data/genderThemes';
import { useLanguage } from '../i18n/LanguageContext';
import {
  Difficulty,
  FitnessExercise,
  Gender,
  MuscleGroup,
  WorkoutLibrary,
  WorkoutLog,
} from '../types/routine';
import { WorkoutMotionIllustration } from './WorkoutMotionIllustration';

interface FitnessViewProps {
  gender: Gender;
  genderTheme: GenderTheme;
  workoutLogs: WorkoutLog[];
  onLogWorkout: (exercise: FitnessExercise, durationSec?: number) => void;
  onDeleteWorkoutLog: (id: string) => void;
}

type FitnessSubTab = 'plan' | 'library' | 'logs';

export function FitnessView({
  gender,
  genderTheme,
  workoutLogs,
  onLogWorkout,
  onDeleteWorkoutLog,
}: FitnessViewProps) {
  const { lang, isEn, tr } = useLanguage();
  const [subTab, setSubTab] = useState<FitnessSubTab>('plan');
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(() => new Date().getDay());
  const [selectedLibrary, setSelectedLibrary] = useState<WorkoutLibrary | null>(null);
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'ALL'>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'ALL'>('ALL');
  const [activeExercise, setActiveExercise] = useState<FitnessExercise | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const dayNamesEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const getDayDisplayName = (dayIndex: number, arFallback: string) =>
    isEn ? dayNamesEn[dayIndex] ?? arFallback : arFallback;

  const todayKey = toDateKey(new Date());
  const weeklyPlan = WEEKLY_WORKOUT_PLANS[gender];
  const selectedDayPlan = weeklyPlan[selectedDayIdx] ?? weeklyPlan[0];

  const availableLibraries = useMemo(() => librariesFor(gender), [gender]);

  const filteredExercises = useMemo(() => {
    const list = filterExercises(gender, selectedLibrary, muscleFilter === 'ALL' ? null : muscleFilter);
    return list.filter((ex) => {
      if (difficultyFilter !== 'ALL' && ex.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [gender, selectedLibrary, muscleFilter, difficultyFilter]);

  const todayLogs = useMemo(
    () => workoutLogs.filter((l) => l.date === todayKey),
    [workoutLogs, todayKey]
  );

  const todayCalories = todayLogs.reduce((sum, l) => sum + l.calories, 0);
  const todayMinutes = Math.round(
    todayLogs.reduce((sum, l) => sum + l.durationSec, 0) / 60
  );
  const completedTodayIds = useMemo(
    () => new Set(todayLogs.map((l) => l.exerciseId)),
    [todayLogs]
  );

  const handleCompleteExercise = (exercise: FitnessExercise, elapsedSec?: number) => {
    const localized = getLocalizedExercise(exercise, lang);
    onLogWorkout(exercise, elapsedSec);
    setActiveExercise(null);
    setToastMsg(
      isEn
        ? `Well done! Logged "${localized.name}" (+${exercise.calories} kcal)`
        : `أحسنت${gender === 'female' ? 'ِ' : ''}! تم تسجيل "${exercise.name}" (+${exercise.calories} سعرة)`
    );
    window.setTimeout(() => setToastMsg(null), 3500);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="rounded-2xl p-4 text-sm font-semibold text-white shadow-lg flex items-center justify-between"
            style={{ backgroundColor: genderTheme.primaryColor }}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{toastMsg}</span>
            </div>
            <button type="button" onClick={() => setToastMsg(null)}>
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Today Stats Strip */}
      <section
        className="rounded-3xl p-4 sm:p-5 text-white shadow-md relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${genderTheme.primaryColor}, ${genderTheme.secondaryColor})`,
        }}
      >
        <div className="grid grid-cols-3 gap-2.5 bg-white/15 backdrop-blur-md rounded-2xl p-3.5 border border-white/25">
          <div className="text-center">
            <Trophy className="h-4 w-4 mx-auto mb-1 text-amber-200" />
            <span className="block font-mono text-xl font-bold tabular-nums">
              {todayLogs.length}
            </span>
            <span className="text-[11px] text-white/90">{tr('تمارين اليوم', "Today's workouts")}</span>
          </div>
          <div className="text-center border-x border-white/20 px-2">
            <Flame className="h-4 w-4 mx-auto mb-1 text-orange-200" />
            <span className="block font-mono text-xl font-bold tabular-nums">
              {todayCalories}
            </span>
            <span className="text-[11px] text-white/90">{tr('سعرة محروقة', 'Calories burned')}</span>
          </div>
          <div className="text-center">
            <Clock className="h-4 w-4 mx-auto mb-1 text-sky-100" />
            <span className="block font-mono text-xl font-bold tabular-nums">
              {todayMinutes}
            </span>
            <span className="text-[11px] text-white/90">{tr('دقيقة نشاط', 'Active mins')}</span>
          </div>
        </div>
      </section>

      {/* Sub-tabs Switcher */}
      <div className="inline-flex w-full sm:w-auto items-center gap-1.5 rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-1.5 shadow-xs">
        {(
          [
            { id: 'plan', label: tr('الخطة الأسبوعية', 'Weekly Plan'), icon: Calendar },
            { id: 'library', label: tr('مكتبة التمارين المتخصصة', 'Workout Library'), icon: Dumbbell },
            { id: 'logs', label: isEn ? `Workout Log (${workoutLogs.length})` : `سجل التمارين (${workoutLogs.length})`, icon: Trophy },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[42px] rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                active
                  ? 'text-white shadow-sm'
                  : 'text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
              style={active ? { backgroundColor: genderTheme.primaryColor } : undefined}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: WEEKLY WORKOUT PLAN */}
      {subTab === 'plan' && (
        <div className="space-y-5">
          {/* 7-Day Selector */}
          <div className="grid grid-cols-7 gap-2">
            {weeklyPlan.map((day) => {
              const isSelected = day.dayIndex === selectedDayIdx;
              const isToday = day.dayIndex === new Date().getDay();
              return (
                <button
                  key={day.dayIndex}
                  type="button"
                  onClick={() => setSelectedDayIdx(day.dayIndex)}
                  className={`flex flex-col items-center justify-center rounded-2xl py-3 px-1 border text-center transition-all ${
                    isSelected
                      ? 'text-white shadow-md border-transparent'
                      : 'bg-white dark:bg-[#171B20] border-[#E6E8EC] dark:border-[#262C34] text-[#181D24] dark:text-[#F1F4F8] hover:border-black/20'
                  }`}
                  style={isSelected ? { backgroundColor: genderTheme.primaryColor } : undefined}
                >
                  <span className="text-[11px] sm:text-xs font-bold">
                    {isEn ? getDayDisplayName(day.dayIndex, day.dayName).slice(0, 3) : day.dayName}
                  </span>
                  <span
                    className={`mt-1 text-[10px] ${
                      isSelected ? 'text-white/90' : 'text-[#5B6472] dark:text-[#9BA4B2]'
                    }`}
                  >
                    {day.restDay
                      ? tr('راحة', 'Rest')
                      : isEn
                        ? `${day.exercises.length} ex`
                        : `${day.exercises.length} تمارين`}
                  </span>
                  {isToday && (
                    <span
                      className={`mt-1 h-1.5 w-1.5 rounded-full ${
                        isSelected ? 'bg-white' : ''
                      }`}
                      style={!isSelected ? { backgroundColor: genderTheme.primaryColor } : undefined}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Day Plan Card */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EEF0F3] dark:border-[#242A33]">
              <div>
                <span
                  className="text-xs font-bold"
                  style={{ color: genderTheme.primaryColor }}
                >
                  {isEn
                    ? `${getDayDisplayName(selectedDayPlan.dayIndex, selectedDayPlan.dayName)} Plan`
                    : `خطة يوم ${selectedDayPlan.dayName}`}
                </span>
                <h2 className="font-display text-xl font-bold text-[#181D24] dark:text-[#F1F4F8] mt-0.5">
                  {getLocalizedDayPlanFocus(gender, selectedDayPlan.dayIndex, selectedDayPlan.focus, lang)}
                </h2>
              </div>
              {!selectedDayPlan.restDay && (
                <div className="flex items-center gap-4 text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                  <span className="inline-flex items-center gap-1.5">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <strong className="font-mono text-[#181D24] dark:text-[#F1F4F8]">
                      {selectedDayPlan.totalCalories}
                    </strong>{' '}
                    {tr('سعرة', 'kcal')}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4" style={{ color: genderTheme.primaryColor }} />
                    <strong className="font-mono text-[#181D24] dark:text-[#F1F4F8]">
                      ~{selectedDayPlan.estimatedMinutes}
                    </strong>{' '}
                    {tr('دقيقة', 'min')}
                  </span>
                </div>
              )}
            </div>

            {selectedDayPlan.restDay && (
              <div className="py-6 text-center space-y-3">
                <span className="text-4xl block">🌿</span>
                <h3 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
                  {tr('يوم استشفاء وراحة عضلية', 'Muscle Recovery & Rest Day')}
                </h3>
                <p className="text-xs sm:text-sm text-[#5B6472] dark:text-[#9BA4B2] max-w-md mx-auto">
                  {tr(
                    'الراحة جزء أساسي من التقدم الرياضي. يمكنك ممارسة إطالة خفيفة أو الاسترخاء لتجديد النشاط.',
                    'Rest is essential for fitness progress. Enjoy gentle stretching or relaxation to recharge.'
                  )}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {selectedDayPlan.exercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  primaryColor={genderTheme.primaryColor}
                  isCompletedToday={completedTodayIds.has(exercise.id)}
                  onStart={() => setActiveExercise(exercise)}
                  onQuickComplete={() => handleCompleteExercise(exercise)}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXERCISE LIBRARY */}
      {subTab === 'library' && (
        <div className="space-y-6">
          {/* Specialized Libraries Bar */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
              {tr('📚 مكتبات الرياضة المتخصصة', '📚 Specialized Workout Libraries')}
            </h3>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <button
                type="button"
                onClick={() => setSelectedLibrary(null)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold shrink-0 transition-all ${
                  selectedLibrary === null
                    ? 'text-white shadow-sm'
                    : 'bg-[#F3F5F8] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5'
                }`}
                style={selectedLibrary === null ? { backgroundColor: genderTheme.primaryColor } : undefined}
              >
                <span>
                  {tr('🌐 الكل', '🌐 All')} ({availableLibraries.reduce((s, l) => s + l.exerciseCount, 0)})
                </span>
              </button>
              {availableLibraries.map((info) => {
                const meta = getWorkoutLibraryMeta(info.library, lang);
                const active = selectedLibrary === info.library;
                return (
                  <button
                    key={info.library}
                    type="button"
                    onClick={() => setSelectedLibrary(active ? null : info.library)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold shrink-0 transition-all ${
                      active
                        ? 'text-white shadow-sm'
                        : 'bg-[#F3F5F8] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5'
                    }`}
                    style={active ? { backgroundColor: genderTheme.primaryColor } : undefined}
                  >
                    <span>{meta.emoji}</span>
                    <span>{meta.label}</span>
                    <span className="opacity-75 font-mono">({info.exerciseCount})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Muscle Group & Difficulty Filters */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMuscleFilter('ALL')}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  muscleFilter === 'ALL'
                    ? 'text-white'
                    : 'bg-[#F3F5F8] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2]'
                }`}
                style={
                  muscleFilter === 'ALL'
                    ? { backgroundColor: genderTheme.secondaryColor }
                    : undefined
                }
              >
                {tr('كل العضلات', 'All Muscles')}
              </button>
              {(Object.keys(MUSCLE_GROUP_META) as MuscleGroup[]).map((group) => {
                const meta = MUSCLE_GROUP_META[group];
                const active = muscleFilter === group;
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setMuscleFilter(group)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                      active
                        ? 'text-white'
                        : 'bg-[#F3F5F8] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2]'
                    }`}
                    style={active ? { backgroundColor: genderTheme.secondaryColor } : undefined}
                  >
                    <span>{meta.emoji}</span>
                    <span>{getMuscleGroupLabel(group, lang)}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EEF0F3] dark:border-[#242A33]">
              <span className={`text-xs font-semibold text-[#5B6472] dark:text-[#9BA4B2] ${isEn ? 'mr-1' : 'ml-1'}`}>
                {tr('المستوى:', 'Level:')}
              </span>
              {(['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((diff) => {
                const active = difficultyFilter === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficultyFilter(diff)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'text-white'
                        : 'bg-[#F3F5F8] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2]'
                    }`}
                    style={active ? { backgroundColor: genderTheme.primaryColor } : undefined}
                  >
                    {diff === 'ALL' ? tr('جميع المستويات', 'All Levels') : getDifficultyLabel(diff, lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Library Info Card */}
          {selectedLibrary && (() => {
            const selectedLibMeta = getWorkoutLibraryMeta(selectedLibrary, lang);
            return (
              <div
                className="rounded-3xl p-4 sm:p-5 border flex items-center justify-between gap-4"
                style={{
                  backgroundColor: `${genderTheme.primaryColor}10`,
                  borderColor: `${genderTheme.primaryColor}35`,
                }}
              >
                <div className="flex items-center gap-4">
                  <WorkoutMotionIllustration
                    library={selectedLibrary}
                    color={genderTheme.primaryColor}
                    size="banner"
                  />
                  <div>
                    <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                      {selectedLibMeta.label}
                    </h3>
                    <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] mt-0.5">
                      {selectedLibMeta.subtitle}
                    </p>
                  </div>
                </div>
                <span
                  className="text-xs font-bold px-3.5 py-1.5 rounded-xl text-white shrink-0"
                  style={{ backgroundColor: genderTheme.primaryColor }}
                >
                  {isEn ? `${filteredExercises.length} exercises` : `${filteredExercises.length} تمرين متاح`}
                </span>
              </div>
            );
          })()}

          {filteredExercises.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-12 text-center space-y-3">
              <Sparkles className="h-8 w-8 mx-auto text-[#7E8796]" />
              <p className="text-sm font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('لا توجد تمارين مطابقة لهذه الفلاتر', 'No exercises match these filters')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedLibrary(null);
                  setMuscleFilter('ALL');
                  setDifficultyFilter('ALL');
                }}
                className="text-xs font-bold underline"
                style={{ color: genderTheme.primaryColor }}
              >
                {tr('إعادة ضبط الفلاتر', 'Reset filters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredExercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  primaryColor={genderTheme.primaryColor}
                  isCompletedToday={completedTodayIds.has(exercise.id)}
                  onStart={() => setActiveExercise(exercise)}
                  onQuickComplete={() => handleCompleteExercise(exercise)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: WORKOUT LOGS */}
      {subTab === 'logs' && (
        <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#EEF0F3] dark:border-[#242A33]">
            <div>
              <h2 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('سجل التمارين المنجزة', 'Completed Workouts Log')}
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {isEn
                  ? `Total ${workoutLogs.length} workouts • ${workoutLogs.reduce((s, l) => s + l.calories, 0)} kcal burned`
                  : `إجمالي ${workoutLogs.length} تمرين • ${workoutLogs.reduce((s, l) => s + l.calories, 0)} سعرة حرارية محروقة`}
              </p>
            </div>
          </div>

          {workoutLogs.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Trophy className="h-10 w-10 mx-auto text-[#CBD2DC] dark:text-[#38414E]" />
              <p className="text-sm font-medium text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('لم تسجل أي تمارين بعد — ابدأ أول تمرين الآن!', 'No workouts logged yet — start your first one now!')}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {workoutLogs.map((log) => {
                const groupMeta = MUSCLE_GROUP_META[log.muscleGroup];
                const libMeta = log.library ? getWorkoutLibraryMeta(log.library as WorkoutLibrary, lang) : null;
                return (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] p-4"
                  >
                    <div className="flex items-center gap-3.5">
                      {log.library ? (
                        <WorkoutMotionIllustration
                          library={log.library as WorkoutLibrary}
                          muscleGroup={log.muscleGroup}
                          color={groupMeta?.colorHex ?? '#6B46C1'}
                          size="sm"
                        />
                      ) : (
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
                          style={{ backgroundColor: `${groupMeta?.colorHex ?? '#6B46C1'}20` }}
                        >
                          {groupMeta?.emoji ?? '💪'}
                        </div>
                      )}
                      <div>
                        <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                          {log.exerciseName}
                        </h3>
                        <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] flex flex-wrap items-center gap-2 mt-0.5">
                          {libMeta && (
                            <>
                              <span>{libMeta.emoji} {libMeta.label}</span>
                              <span>•</span>
                            </>
                          )}
                          <span>{getMuscleGroupLabel(log.muscleGroup, lang)}</span>
                          <span>•</span>
                          <span className="font-mono">{log.calories} {tr('سعرة', 'kcal')}</span>
                          <span>•</span>
                          <span className="font-mono">{Math.max(1, Math.round(log.durationSec / 60))} {tr('د', 'm')}</span>
                          <span>•</span>
                          <span className="font-mono">{log.date}</span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteWorkoutLog(log.id)}
                      aria-label={tr('حذف السجل', 'Delete log')}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Advanced Workout Timer & Session Modal */}
      {activeExercise && (
        <WorkoutSessionModal
          exercise={activeExercise}
          primaryColor={genderTheme.primaryColor}
          secondaryColor={genderTheme.secondaryColor}
          onComplete={(elapsedSec) => handleCompleteExercise(activeExercise, elapsedSec)}
          onClose={() => setActiveExercise(null)}
        />
      )}
    </div>
  );
}

interface ExerciseCardProps {
  exercise: FitnessExercise;
  primaryColor: string;
  isCompletedToday: boolean;
  onStart: () => void;
  onQuickComplete: () => void;
}

function ExerciseCard({
  exercise,
  primaryColor,
  isCompletedToday,
  onStart,
  onQuickComplete,
}: ExerciseCardProps) {
  const { lang, isEn, tr } = useLanguage();
  const localized = getLocalizedExercise(exercise, lang);
  const muscle = MUSCLE_GROUP_META[exercise.muscleGroup];
  const diff = DIFFICULTY_META[exercise.difficulty];
  const libMeta = getWorkoutLibraryMeta(exercise.library, lang);

  const volumeLabel =
    exercise.sets > 0 && exercise.reps > 0
      ? isEn
        ? `${exercise.sets} sets × ${exercise.reps} reps`
        : `${exercise.sets} مجموعات × ${exercise.reps} تكرار`
      : exercise.durationSec >= 60
        ? isEn
          ? `${Math.round(exercise.durationSec / 60)} min${exercise.sets > 1 ? ` (${exercise.sets} rounds)` : ''}`
          : `${Math.round(exercise.durationSec / 60)} دقائق${exercise.sets > 1 ? ` (${exercise.sets} جولات)` : ''}`
        : isEn
          ? `${exercise.durationSec} sec`
          : `${exercise.durationSec} ثانية`;

  return (
    <div className="flex flex-col justify-between rounded-2xl bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] p-4 space-y-3.5 hover:shadow-md transition-all">
      <div className="space-y-3">
        <WorkoutMotionIllustration
          library={exercise.library}
          muscleGroup={exercise.muscleGroup}
          color={muscle.colorHex}
          size="card"
        />

        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl text-lg"
              style={{ backgroundColor: `${muscle.colorHex}20` }}
            >
              {muscle.emoji}
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold" style={{ color: muscle.colorHex }}>
                  {getMuscleGroupLabel(exercise.muscleGroup, lang)}
                </span>
                {libMeta && (
                  <span className="text-[10px] font-semibold text-[#5B6472] dark:text-[#9BA4B2]">
                    • {libMeta.emoji} {libMeta.label}
                  </span>
                )}
              </div>
              <span className={`mt-0.5 inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${diff.badgeClass}`}>
                {getDifficultyLabel(exercise.difficulty, lang)}
              </span>
            </div>
          </div>

          {isCompletedToday && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              <Check className="h-3 w-3" />
              {tr('منجز', 'Done')}
            </span>
          )}
        </div>

        <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8] leading-snug">
          {localized.name}
        </h3>

        <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2] line-clamp-2 leading-relaxed">
          {localized.instructions}
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
          <span className="rounded-lg bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] px-2.5 py-1 font-medium">
            {volumeLabel}
          </span>
          <span className="rounded-lg bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] px-2.5 py-1 font-mono">
            🔥 {exercise.calories} {tr('سعرة', 'kcal')}
          </span>
          <span className="rounded-lg bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] px-2.5 py-1">
            {localized.equipment}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-[#E6E8EC] dark:border-[#242A33]">
        <button
          type="button"
          onClick={onStart}
          className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl text-white text-xs font-bold shadow-xs transition-transform active:scale-95"
          style={{ backgroundColor: primaryColor }}
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>{tr('ابدأ التمرين بالمؤقت', 'Start with Timer')}</span>
        </button>
        <button
          type="button"
          onClick={onQuickComplete}
          title={tr('تسجيل سريع كمكتمل', 'Quick mark complete')}
          className="inline-flex items-center justify-center min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#171B20] border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] hover:bg-black/5 transition-colors"
        >
          <Check className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// Advanced Workout Timer & Session Modal (Pomodoro / HIIT / Tabata)
// ══════════════════════════════════════════════════════════

type TimerPresetKey = 'POMODORO' | 'HIIT' | 'TABATA' | 'CUSTOM';

interface TimerPresetConfig {
  label: string;
  enLabel: string;
  emoji: string;
  workSec: number;
  restSec: number;
  rounds: number;
  description: string;
  enDescription: string;
}

const TIMER_PRESETS: Record<TimerPresetKey, TimerPresetConfig> = {
  POMODORO: {
    label: 'بومودورو',
    enLabel: 'Pomodoro',
    emoji: '🍅',
    workSec: 25 * 60,
    restSec: 5 * 60,
    rounds: 4,
    description: '25 دقيقة عمل + 5 راحة',
    enDescription: '25m work + 5m rest',
  },
  HIIT: {
    label: 'HIIT',
    enLabel: 'HIIT',
    emoji: '⚡',
    workSec: 40,
    restSec: 20,
    rounds: 8,
    description: '40 ثانية عمل + 20 راحة',
    enDescription: '40s work + 20s rest',
  },
  TABATA: {
    label: 'تاباتا',
    enLabel: 'Tabata',
    emoji: '💥',
    workSec: 20,
    restSec: 10,
    rounds: 8,
    description: '20 ثانية عمل + 10 راحة',
    enDescription: '20s work + 10s rest',
  },
  CUSTOM: {
    label: 'مخصص',
    enLabel: 'Custom',
    emoji: '⚙️',
    workSec: 45,
    restSec: 15,
    rounds: 5,
    description: 'إعدادات يدوية',
    enDescription: 'Manual settings',
  },
};

type TimerPhase = 'IDLE' | 'PREPARE' | 'WORK' | 'REST' | 'FINISHED';

interface WorkoutSessionModalProps {
  exercise: FitnessExercise;
  primaryColor: string;
  secondaryColor: string;
  onComplete: (elapsedSec: number) => void;
  onClose: () => void;
}

function WorkoutSessionModal({
  exercise,
  primaryColor,
  secondaryColor,
  onComplete,
  onClose,
}: WorkoutSessionModalProps) {
  const { lang, isEn, tr } = useLanguage();
  const localized = getLocalizedExercise(exercise, lang);
  const [presetKey, setPresetKey] = useState<TimerPresetKey>('HIIT');
  const [phase, setPhase] = useState<TimerPhase>('IDLE');
  const [remainingSec, setRemainingSec] = useState<number>(0);
  const [currentRound, setCurrentRound] = useState<number>(0);
  const [elapsedTotalSec, setElapsedTotalSec] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [showCustomDialog, setShowCustomDialog] = useState<boolean>(false);

  // Custom preset settings
  const [customWork, setCustomWork] = useState<number>(45);
  const [customRest, setCustomRest] = useState<number>(15);
  const [customRounds, setCustomRounds] = useState<number>(5);

  const activeConfig = useMemo(() => {
    if (presetKey === 'CUSTOM') {
      return {
        label: 'مخصص',
        enLabel: 'Custom',
        emoji: '⚙️',
        workSec: customWork,
        restSec: customRest,
        rounds: customRounds,
        description: `${customWork}ث عمل + ${customRest}ث راحة`,
        enDescription: `${customWork}s work + ${customRest}s rest`,
      };
    }
    return TIMER_PRESETS[presetKey];
  }, [presetKey, customWork, customRest, customRounds]);

  // Audio beep helper using Web Audio API
  const playBeep = (freq = 440, durationMs = 200) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationMs / 1000);
    } catch {
      // AudioContext restricted or unavailable
    }
  };

  const triggerFeedback = (type: 'work' | 'rest' | 'finish') => {
    if (type === 'work') {
      playBeep(587, 250); // D5
      if (navigator.vibrate) navigator.vibrate(150);
    } else if (type === 'rest') {
      playBeep(440, 300); // A4
      if (navigator.vibrate) navigator.vibrate(80);
    } else if (type === 'finish') {
      playBeep(880, 500);
      if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 200]);
    }
  };

  // Timer ticker loop
  useEffect(() => {
    if (!isRunning || phase === 'IDLE' || phase === 'FINISHED') return;

    const intervalId = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev > 1) {
          setElapsedTotalSec((e) => e + 1);
          return prev - 1;
        }
        // Phase finished, transition
        advancePhase();
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning, phase, currentRound, activeConfig]);

  const advancePhase = () => {
    if (phase === 'PREPARE') {
      setPhase('WORK');
      setRemainingSec(activeConfig.workSec);
      setCurrentRound(1);
      triggerFeedback('work');
    } else if (phase === 'WORK') {
      if (currentRound >= activeConfig.rounds) {
        finishTimer();
      } else {
        setPhase('REST');
        setRemainingSec(activeConfig.restSec);
        triggerFeedback('rest');
      }
    } else if (phase === 'REST') {
      const nextRound = currentRound + 1;
      if (nextRound > activeConfig.rounds) {
        finishTimer();
      } else {
        setCurrentRound(nextRound);
        setPhase('WORK');
        setRemainingSec(activeConfig.workSec);
        triggerFeedback('work');
      }
    }
  };

  const startTimer = () => {
    if (phase === 'IDLE' || phase === 'FINISHED') {
      setPhase('PREPARE');
      setRemainingSec(3); // 3 seconds prepare countdown
      setCurrentRound(0);
      setElapsedTotalSec(0);
      setIsRunning(true);
    } else {
      setIsRunning(true);
    }
  };

  const pauseTimer = () => setIsRunning(false);

  const stopTimer = () => {
    setIsRunning(false);
    setPhase('IDLE');
    setRemainingSec(0);
    setCurrentRound(0);
  };

  const skipPhase = () => {
    advancePhase();
  };

  const finishTimer = () => {
    setIsRunning(false);
    setPhase('FINISHED');
    triggerFeedback('finish');
  };

  const phaseColor =
    phase === 'WORK'
      ? '#EF5350'
      : phase === 'REST'
        ? '#66BB6A'
        : phase === 'PREPARE'
          ? '#FFA726'
          : phase === 'FINISHED'
            ? '#9F7AEA'
            : primaryColor;

  const currentPhaseTotalSec =
    phase === 'WORK'
      ? activeConfig.workSec
      : phase === 'REST'
        ? activeConfig.restSec
        : phase === 'PREPARE'
          ? 3
          : 1;

  const progress =
    currentPhaseTotalSec === 0 ? 0 : 1 - remainingSec / currentPhaseTotalSec;

  const displayMinutes = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const displaySeconds = String(remainingSec % 60).padStart(2, '0');
  const estimatedCalories = Math.max(exercise.calories, Math.round((elapsedTotalSec / 60) * (exercise.calories / 15)));

  const muscle = MUSCLE_GROUP_META[exercise.muscleGroup];
  const libMeta = getWorkoutLibraryMeta(exercise.library, lang);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] shadow-2xl overflow-hidden my-auto"
      >
        {/* Header */}
        <div
          className="p-5 text-white relative"
          style={{
            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('إغلاق', 'Close')}
            className={`absolute top-4 ${isEn ? 'right-4' : 'left-4'} flex h-8 w-8 items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors`}
          >
            <X className="h-4 w-4" />
          </button>
          <span className="text-xs font-bold opacity-95">
            {libMeta?.emoji} {libMeta?.label} • {muscle.emoji} {getMuscleGroupLabel(exercise.muscleGroup, lang)}
          </span>
          <h2 className="font-display text-lg font-bold mt-0.5">{localized.name}</h2>
        </div>

        <div className="p-6 space-y-6">
          {/* Preset Selector (Only when Idle or Finished) */}
          {(phase === 'IDLE' || phase === 'FINISHED') && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#5B6472] dark:text-[#9BA4B2]">
                  {tr('اختر نمط المؤقت', 'Choose timer mode')}
                </span>
                <button
                  type="button"
                  onClick={() => setShowCustomDialog(true)}
                  className="inline-flex items-center gap-1 text-xs font-bold"
                  style={{ color: primaryColor }}
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>{tr('تخصيص الوقت', 'Customize')}</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['HIIT', 'TABATA', 'POMODORO'] as const).map((key) => {
                  const cfg = TIMER_PRESETS[key];
                  const selected = presetKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setPresetKey(key);
                        stopTimer();
                      }}
                      className={`rounded-2xl p-3 text-center border transition-all ${
                        selected
                          ? 'border-transparent shadow-sm text-white'
                          : 'bg-[#F7F8FA] dark:bg-[#12161A] border-[#DCE0E6] dark:border-[#2F3742] text-[#181D24] dark:text-[#F1F4F8]'
                      }`}
                      style={selected ? { backgroundColor: primaryColor } : undefined}
                    >
                      <span className="text-xl block mb-1">{cfg.emoji}</span>
                      <span className="font-display text-xs font-bold block">
                        {isEn ? cfg.enLabel : cfg.label}
                      </span>
                      <span className={`text-[10px] ${selected ? 'text-white/90' : 'text-[#5B6472] dark:text-[#9BA4B2]'}`}>
                        {isEn ? cfg.enDescription : cfg.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Phase Badge */}
          <div className="flex justify-center">
            <div
              className="inline-flex items-center gap-2 rounded-2xl px-5 py-2 text-sm font-bold shadow-xs"
              style={{
                backgroundColor: `${phaseColor}20`,
                color: phaseColor,
              }}
            >
              <span>
                {phase === 'IDLE' && tr('⏸️ جاهز للبدء', '⏸️ Ready to Start')}
                {phase === 'PREPARE' && tr('🧘 استعد...', '🧘 Get Ready...')}
                {phase === 'WORK' && tr('💪 وقت التمرين!', '💪 Work Time!')}
                {phase === 'REST' && tr('😮‍💨 فترة راحة', '😮‍💨 Rest')}
                {phase === 'FINISHED' && tr('🎉 انتهى التمرين بنجاح!', '🎉 Workout Complete!')}
              </span>
            </div>
          </div>

          {/* Animated Exercise Visual & Circular Countdown Display */}
          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
            <div className="space-y-2">
              <WorkoutMotionIllustration
                library={exercise.library}
                muscleGroup={exercise.muscleGroup}
                color={phaseColor}
                size="hero"
                paused={phase === 'REST' || phase === 'FINISHED' || (phase !== 'IDLE' && !isRunning)}
              />
              <p className="text-[11px] text-center text-[#5B6472] dark:text-[#9BA4B2] leading-relaxed line-clamp-2 px-1">
                {localized.instructions}
              </p>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="relative flex items-center justify-center w-44 h-44 sm:w-48 sm:h-48">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    className="stroke-[#E6E8EC] dark:stroke-[#262C34]"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    stroke={phaseColor}
                    strokeWidth="8"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={264}
                    strokeDashoffset={264 * (1 - progress)}
                    style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.3s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span
                    className="font-mono text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums"
                    style={{ color: phaseColor }}
                    dir="ltr"
                  >
                    {displayMinutes}:{displaySeconds}
                  </span>
                  {currentRound > 0 && (
                    <span className="text-xs font-semibold text-[#5B6472] dark:text-[#9BA4B2] mt-1">
                      {isEn
                        ? `Round ${currentRound} of ${activeConfig.rounds}`
                        : `الجولة ${currentRound} من ${activeConfig.rounds}`}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={stopTimer}
              disabled={phase === 'IDLE'}
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7F8FA] dark:bg-[#12161A] border border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2] disabled:opacity-40 hover:bg-black/5"
              title={tr('إعادة تعيين', 'Reset')}
            >
              <RotateCcw className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (phase === 'FINISHED') {
                  startTimer();
                } else if (isRunning) {
                  pauseTimer();
                } else {
                  startTimer();
                }
              }}
              className="flex-1 max-w-[200px] inline-flex items-center justify-center gap-2 min-h-[52px] rounded-2xl text-white font-display text-base font-bold shadow-lg transition-transform active:scale-[0.98]"
              style={{ backgroundColor: phaseColor }}
            >
              {phase === 'FINISHED' ? (
                <>
                  <RefreshCw className="h-5 w-5" />
                  <span>{tr('إعادة التمرين', 'Restart')}</span>
                </>
              ) : isRunning ? (
                <>
                  <Pause className="h-5 w-5" />
                  <span>{tr('إيقاف مؤقت', 'Pause')}</span>
                </>
              ) : (
                <>
                  <Play className="h-5 w-5 fill-current" />
                  <span>{phase === 'IDLE' ? tr('ابدأ الآن', 'Start Now') : tr('استئناف', 'Resume')}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={skipPhase}
              disabled={phase === 'IDLE' || phase === 'FINISHED'}
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7F8FA] dark:bg-[#12161A] border border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2] disabled:opacity-40 hover:bg-black/5"
              title={tr('تخطي المرحلة', 'Skip phase')}
            >
              <SkipForward className="h-5 w-5" />
            </button>
          </div>

          {/* Live Stats Bar */}
          <div className="grid grid-cols-3 gap-2.5 pt-2">
            <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161A] p-3 text-center border border-[#E6E8EC] dark:border-[#262C34]">
              <span className="block font-mono text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {Math.floor(elapsedTotalSec / 60)}:{String(elapsedTotalSec % 60).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('الوقت المنقضي', 'Elapsed')}
              </span>
            </div>
            <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161A] p-3 text-center border border-[#E6E8EC] dark:border-[#262C34]">
              <span className="block font-mono text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {currentRound}/{activeConfig.rounds}
              </span>
              <span className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('الجولات', 'Rounds')}
              </span>
            </div>
            <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161A] p-3 text-center border border-[#E6E8EC] dark:border-[#262C34]">
              <span className="block font-mono text-sm font-bold text-orange-500">
                {estimatedCalories}
              </span>
              <span className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2]">
                {tr('سعرة محروقة', 'Calories')}
              </span>
            </div>
          </div>

          {/* Finish & Log Workout Button */}
          <button
            type="button"
            onClick={() => onComplete(Math.max(30, elapsedTotalSec || exercise.durationSec || 60))}
            className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl text-white font-display text-sm font-bold shadow-md transition-transform active:scale-[0.98]"
            style={{
              background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
            }}
          >
            <CheckCircle2 className="h-5 w-5" />
            <span>{tr('تسجيل إتمام التمرين وحفظ السجل', 'Complete & Save Workout')}</span>
          </button>
        </div>
      </motion.div>

      {/* Custom Timer Dialog */}
      {showCustomDialog && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#171B20] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
              {tr('⚙️ إعدادات المؤقت المخصص', '⚙️ Custom Timer Settings')}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-[#5B6472] dark:text-[#9BA4B2] block mb-1">
                  {isEn ? `Work duration: ${customWork} sec` : `وقت التمرين: ${customWork} ثانية`}
                </label>
                <input
                  type="range"
                  min={10}
                  max={300}
                  step={5}
                  value={customWork}
                  onChange={(e) => setCustomWork(Number(e.target.value))}
                  className="w-full accent-[#6B46C1]"
                />
              </div>
              <div>
                <label className="text-xs text-[#5B6472] dark:text-[#9BA4B2] block mb-1">
                  {isEn ? `Rest duration: ${customRest} sec` : `وقت الراحة: ${customRest} ثانية`}
                </label>
                <input
                  type="range"
                  min={5}
                  max={120}
                  step={5}
                  value={customRest}
                  onChange={(e) => setCustomRest(Number(e.target.value))}
                  className="w-full accent-[#6B46C1]"
                />
              </div>
              <div>
                <label className="text-xs text-[#5B6472] dark:text-[#9BA4B2] block mb-1">
                  {isEn ? `Rounds: ${customRounds} rounds` : `عدد الجولات: ${customRounds} جولات`}
                </label>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={customRounds}
                  onChange={(e) => setCustomRounds(Number(e.target.value))}
                  className="w-full accent-[#6B46C1]"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setPresetKey('CUSTOM');
                  setShowCustomDialog(false);
                  stopTimer();
                }}
                className="flex-1 min-h-[42px] rounded-xl text-white text-xs font-bold shadow-xs"
                style={{ backgroundColor: primaryColor }}
              >
                {tr('تطبيق وحفظ', 'Apply & Save')}
              </button>
              <button
                type="button"
                onClick={() => setShowCustomDialog(false)}
                className="flex-1 min-h-[42px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] text-xs font-medium"
              >
                {tr('إلغاء', 'Cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
