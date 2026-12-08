import {
  DailyWorkoutPlan,
  Difficulty,
  FitnessExercise,
  FitnessGenderScope,
  Gender,
  MuscleGroup,
  WorkoutLibrary,
} from '../types/routine';

export const MUSCLE_GROUP_META: Record<
  MuscleGroup,
  { label: string; emoji: string; colorHex: string }
> = {
  CHEST: { label: 'الصدر', emoji: '🫁', colorHex: '#EF5350' },
  BACK: { label: 'الظهر', emoji: '🔙', colorHex: '#5C6BC0' },
  LEGS: { label: 'الأرجل', emoji: '🦵', colorHex: '#AB47BC' },
  ARMS: { label: 'الذراعين', emoji: '💪', colorHex: '#FFA726' },
  CORE: { label: 'البطن', emoji: '🎯', colorHex: '#26A69A' },
  CARDIO: { label: 'كارديو', emoji: '🏃', colorHex: '#EC407A' },
  FLEXIBILITY: { label: 'مرونة', emoji: '🧘', colorHex: '#66BB6A' },
  FULL_BODY: { label: 'الجسم كامل', emoji: '🌟', colorHex: '#7E57C2' },
};

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; badgeClass: string }
> = {
  BEGINNER: {
    label: 'مبتدئ',
    badgeClass: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
  INTERMEDIATE: {
    label: 'متوسط',
    badgeClass: 'bg-amber-500/12 text-amber-700 dark:text-amber-300',
  },
  ADVANCED: {
    label: 'متقدم',
    badgeClass: 'bg-rose-500/12 text-rose-700 dark:text-rose-300',
  },
};

export const WORKOUT_LIBRARY_META: Record<
  WorkoutLibrary,
  { label: string; emoji: string; subtitle: string }
> = {
  YOGA: { label: 'يوغا', emoji: '🧘', subtitle: 'مرونة وتوازن' },
  PILATES: { label: 'بيلاتس', emoji: '🩰', subtitle: 'بطن ووضعية' },
  HIIT: { label: 'HIIT', emoji: '⚡', subtitle: 'حرق سريع' },
  STRENGTH: { label: 'أثقال', emoji: '🏋️', subtitle: 'قوة عضلية' },
  CARDIO: { label: 'كارديو', emoji: '🏃', subtitle: 'قلب وتنفس' },
  CALISTHENICS: { label: 'وزن الجسم', emoji: '💪', subtitle: 'بدون أدوات' },
  STRETCHING: { label: 'إطالة', emoji: '🤸', subtitle: 'مرونة واستشفاء' },
  HOME: { label: 'منزلي', emoji: '🏠', subtitle: 'سهل وسريع' },
  DUMBBELL: { label: 'دمبل', emoji: '🏋️‍♂️', subtitle: 'مقاومة' },
  KETTLEBELL: { label: 'كيتل بيل', emoji: '🔔', subtitle: 'قوة وانفجار' },
  BANDS: { label: 'أشرطة مقاومة', emoji: '🎗️', subtitle: 'تأهيل وقوة' },
  WALKING_PROGRAM: { label: 'برنامج مشي', emoji: '👟', subtitle: 'بداية سهلة' },
  PRENATAL: { label: 'تمارين الحمل', emoji: '🤰', subtitle: 'مناسبة للحامل' },
  POSTNATAL: { label: 'ما بعد الولادة', emoji: '👶', subtitle: 'تعافي لطيف' },
  DANCE_AEROBICS: { label: 'زومبا ورقص هوائي', emoji: '💃', subtitle: 'حرق ممتع للإناث' },
  BARRE_TONING: { label: 'البار ونحت القوام', emoji: '🩰', subtitle: 'رشاقة وتناسق' },
  PELVIC_POSTURE: { label: 'صحة الحوض والقوام', emoji: '🌸', subtitle: 'ثبات واستقامة' },
  SWIMMING: { label: 'السباحة والمائية', emoji: '🏊', subtitle: 'لياقة بدون ضغط' },
  RUNNING: { label: 'الجري والماراثون', emoji: '🏃‍♂️', subtitle: 'سرعة وتحمل' },
  CYCLING: { label: 'الدراجات والسبيننج', emoji: '🚴', subtitle: 'قوة الأرجل والقلب' },
  BOXING_MARTIAL: { label: 'ملاكمة وقتال', emoji: '🥊', subtitle: 'دفاع عن النفس وحرق' },
  CROSSFIT: { label: 'كروس فيت', emoji: '🔥', subtitle: 'قوة وظيفية عالية' },
  FOOTBALL_AGILITY: { label: 'رشاقة وكرة قدم', emoji: '⚽', subtitle: 'سرعة وتغيير اتجاه' },
  RACQUET_SPORTS: { label: 'تنس وبادل وريشة', emoji: '🎾', subtitle: 'مرونة ورد فعل' },
};

// ═══════════════════════════════════════════
// المكتبات الرياضية الشاملة
// ═══════════════════════════════════════════

export const YOGA_EXERCISES: FitnessExercise[] = [
  {
    id: 'yoga_mountain',
    name: 'وضعية الجبل',
    library: 'YOGA',
    muscleGroup: 'FLEXIBILITY',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 60,
    sets: 1,
    reps: 0,
    calories: 5,
    instructions: 'قف مستقيمًا، قدمان معًا، ذراعان بجانب الجسم، تنفس بعمق.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'yoga_tree',
    name: 'وضعية الشجرة',
    library: 'YOGA',
    muscleGroup: 'FLEXIBILITY',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 45,
    sets: 1,
    reps: 0,
    calories: 8,
    instructions: 'قف على قدم واحدة، ضع القدم الأخرى على الفخذ الداخلي، ارفع يديك للأعلى.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'yoga_warrior1',
    name: 'المحارب ١',
    library: 'YOGA',
    muscleGroup: 'LEGS',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 60,
    sets: 1,
    reps: 0,
    calories: 10,
    instructions: 'افتح ساقيك، لف الجذع للجانب، ارفع ذراعيك للأعلى، انظر للأمام.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'yoga_down_dog',
    name: 'الكلب المتجه للأسفل',
    library: 'YOGA',
    muscleGroup: 'FLEXIBILITY',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 60,
    sets: 1,
    reps: 0,
    calories: 8,
    instructions: 'من وضع الأيدي والأقدام، ارفع الحوض للأعلى، اجعل الجسم مثلثة مقلوبة.',
    equipment: 'سجادة تمرين',
  },
  {
    id: 'yoga_child',
    name: 'وضعية الطفل',
    library: 'YOGA',
    muscleGroup: 'FLEXIBILITY',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 90,
    sets: 1,
    reps: 0,
    calories: 5,
    instructions: 'اجلس على ركبتيك، انحن للأمام، مد ذراعيك أمامك، استرخِ.',
    equipment: 'سجادة تمرين',
  },
  {
    id: 'yoga_cobra',
    name: 'وضعية الكوبرا',
    library: 'YOGA',
    muscleGroup: 'BACK',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 45,
    sets: 1,
    reps: 0,
    calories: 7,
    instructions: 'استلقِ على بطنك، ارفع صدرك بيديك، حافظ على استرخاء الساقين.',
    equipment: 'سجادة تمرين',
  },
];

export const PILATES_EXERCISES: FitnessExercise[] = [
  {
    id: 'pilates_hundred',
    name: 'المئة (Pilates Hundred)',
    library: 'PILATES',
    muscleGroup: 'CORE',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 60,
    sets: 1,
    reps: 0,
    calories: 15,
    instructions: 'استلقِ، ارفع ساقيك بزاوية 45°، ارفع رأسك وكتفيك، حرك ذراعيك صعودًا ونزولًا.',
    equipment: 'سجادة تمرين',
  },
  {
    id: 'pilates_rollup',
    name: 'رول أب',
    library: 'PILATES',
    muscleGroup: 'CORE',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 2,
    reps: 10,
    calories: 20,
    instructions: 'استلقِ بذراعين ممدودتين فوق رأسك، دحرج جسمك لأعلى ببطء وصولًا لمس القدمين.',
    equipment: 'سجادة تمرين',
  },
  {
    id: 'pilates_scissors',
    name: 'المقص',
    library: 'PILATES',
    muscleGroup: 'CORE',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 45,
    sets: 1,
    reps: 0,
    calories: 12,
    instructions: 'استلقِ، ارفع ساقيك، حركهما كالمقص بالتناوب مع الحفاظ على أسفل الظهر.',
    equipment: 'سجادة تمرين',
  },
  {
    id: 'pilates_side_kick',
    name: 'الركل الجانبي',
    library: 'PILATES',
    muscleGroup: 'LEGS',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 2,
    reps: 12,
    calories: 18,
    instructions: 'استلقِ على جانبك، ارفع الساق العلوية وحركها للأمام والخلف.',
    equipment: 'سجادة تمرين',
  },
];

export const STRETCHING_EXERCISES: FitnessExercise[] = [
  {
    id: 'stretch_neck',
    name: 'إطالة الرقبة',
    library: 'STRETCHING',
    muscleGroup: 'FLEXIBILITY',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 60,
    sets: 1,
    reps: 0,
    calories: 3,
    instructions: 'أمل رأسك يمينًا ثم يسارًا ببطء، ابقَ 15 ثانية على كل جانب.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'stretch_shoulders',
    name: 'إطالة الكتفين',
    library: 'STRETCHING',
    muscleGroup: 'FLEXIBILITY',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 60,
    sets: 1,
    reps: 0,
    calories: 3,
    instructions: 'مرر ذراعك عبر صدرك واسحبها باليد الأخرى، كرر للجانبين.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'stretch_cat_cow',
    name: 'إطالة القطة والبقرة',
    library: 'STRETCHING',
    muscleGroup: 'BACK',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 90,
    sets: 1,
    reps: 0,
    calories: 5,
    instructions: 'على الأربع، قوس ظهرك لأعلى (قطة) ثم أنزله (بقرة) بالتناوب.',
    equipment: 'سجادة تمرين',
  },
];

export const STRENGTH_EXERCISES: FitnessExercise[] = [
  {
    id: 'str_bench',
    name: 'بنش برس',
    library: 'STRENGTH',
    muscleGroup: 'CHEST',
    difficulty: 'ADVANCED',
    genderScope: 'MALE',
    durationSec: 0,
    sets: 4,
    reps: 10,
    calories: 50,
    instructions: 'استلقِ على المقعد، ارفع البار ببطء ثم أنزله للصدر.',
    equipment: 'بار + مقعد',
  },
  {
    id: 'str_squat',
    name: 'سكوات بالبار',
    library: 'STRENGTH',
    muscleGroup: 'LEGS',
    difficulty: 'ADVANCED',
    genderScope: 'MALE',
    durationSec: 0,
    sets: 4,
    reps: 10,
    calories: 60,
    instructions: 'ضع البار على كتفيك، انزل حتى الفخذ موازٍ للأرض، ثم ارفع.',
    equipment: 'بار حديد',
  },
  {
    id: 'str_deadlift',
    name: 'الرفعة الميتة',
    library: 'STRENGTH',
    muscleGroup: 'BACK',
    difficulty: 'ADVANCED',
    genderScope: 'MALE',
    durationSec: 0,
    sets: 4,
    reps: 8,
    calories: 55,
    instructions: 'امسك البار على الأرض، ارفعه مع استقامة الظهر.',
    equipment: 'بار حديد',
  },
  {
    id: 'str_pullup',
    name: 'العقلة',
    library: 'STRENGTH',
    muscleGroup: 'BACK',
    difficulty: 'ADVANCED',
    genderScope: 'MALE',
    durationSec: 0,
    sets: 3,
    reps: 8,
    calories: 40,
    instructions: 'علّق بذراعيك ممتدتين، اسحب جسمك حتى يصل ذقنك للبار.',
    equipment: 'بار عقلة',
  },
];

export const DUMBBELL_EXERCISES: FitnessExercise[] = [
  {
    id: 'db_curl',
    name: 'بايسبس دمبل',
    library: 'DUMBBELL',
    muscleGroup: 'ARMS',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 12,
    calories: 20,
    instructions: 'امسك دمبل بكل يد، ارفع بالتناوب مع ثني الكوع.',
    equipment: 'دمبل',
  },
  {
    id: 'db_shoulder_press',
    name: 'ضغط كتف بالدمبل',
    library: 'DUMBBELL',
    muscleGroup: 'ARMS',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 10,
    calories: 25,
    instructions: 'اجلس أو قف، ارفع الدمبل من مستوى الكتف للأعلى.',
    equipment: 'دمبل',
  },
  {
    id: 'db_row',
    name: 'تجديف بالدمبل',
    library: 'DUMBBELL',
    muscleGroup: 'BACK',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 12,
    calories: 25,
    instructions: 'استند بيد على مقعد، اسحب الدمبل للجانب بحركة تجديف.',
    equipment: 'دمبل',
  },
  {
    id: 'db_squat',
    name: 'سكوات بالدمبل',
    library: 'DUMBBELL',
    muscleGroup: 'LEGS',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 15,
    calories: 30,
    instructions: 'امسك دمبل أمام صدرك، انزل كأنك تجلس على كرسي.',
    equipment: 'دمبل',
  },
];

export const KETTLEBELL_EXERCISES: FitnessExercise[] = [
  {
    id: 'kb_swing',
    name: 'كيتل بيل سوينغ',
    library: 'KETTLEBELL',
    muscleGroup: 'FULL_BODY',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 15,
    calories: 40,
    instructions: 'امسك الكيتل بيل بيديك، مرجحها بين ساقيك ثم ارفعها لمستوى الصدر.',
    equipment: 'كيتل بيل',
  },
  {
    id: 'kb_goblet',
    name: 'جوبلت سكوات',
    library: 'KETTLEBELL',
    muscleGroup: 'LEGS',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 12,
    calories: 35,
    instructions: 'امسك الكيتل بيل أمام صدرك، انزل في وضع السكوات.',
    equipment: 'كيتل بيل',
  },
];

export const BANDS_EXERCISES: FitnessExercise[] = [
  {
    id: 'band_row',
    name: 'تجديف بالأشرطة',
    library: 'BANDS',
    muscleGroup: 'BACK',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 15,
    calories: 18,
    instructions: 'ثبّت الشريط، اسحب للجانب مع الحفاظ على الكوع.',
    equipment: 'شريط مقاومة',
  },
  {
    id: 'band_glute',
    name: 'جسر المؤخرة بالأشرطة',
    library: 'BANDS',
    muscleGroup: 'LEGS',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 0,
    sets: 3,
    reps: 15,
    calories: 22,
    instructions: 'ضع الشريط حول فخذيك، استلقِ وارفع الحوض.',
    equipment: 'شريط مقاومة',
  },
];

export const CALISTHENICS_EXERCISES: FitnessExercise[] = [
  {
    id: 'cal_pushup',
    name: 'تمرين الضغط',
    library: 'CALISTHENICS',
    muscleGroup: 'CHEST',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 12,
    calories: 25,
    instructions: 'من الاستلقاء، ادفع بيديك حتى تمد ذراعيك.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'cal_pullup',
    name: 'العقلة',
    library: 'CALISTHENICS',
    muscleGroup: 'BACK',
    difficulty: 'ADVANCED',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 6,
    calories: 35,
    instructions: 'علّق واسحب جسمك حتى ذقنك فوق البار.',
    equipment: 'بار عقلة',
  },
  {
    id: 'cal_plank',
    name: 'بلانك',
    library: 'CALISTHENICS',
    muscleGroup: 'CORE',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 60,
    sets: 1,
    reps: 0,
    calories: 15,
    instructions: 'استند على الساعدين، احفظ الجسم مستقيمًا.',
    equipment: 'سجادة تمرين',
  },
];

export const CARDIO_EXERCISES: FitnessExercise[] = [
  {
    id: 'card_run_slow',
    name: 'جري خفيف',
    library: 'CARDIO',
    muscleGroup: 'CARDIO',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 1200,
    sets: 1,
    reps: 0,
    calories: 130,
    instructions: 'اجرِ بسرعة مريحة 20 دقيقة، حافظ على تنفس منتظم.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'card_cycling',
    name: 'دراجة ثابتة',
    library: 'CARDIO',
    muscleGroup: 'CARDIO',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 1800,
    sets: 1,
    reps: 0,
    calories: 220,
    instructions: 'اركب الدراجة الثابتة 30 دقيقة بمقاومة متوسطة.',
    equipment: 'دراجة',
  },
  {
    id: 'card_jump_rope',
    name: 'نط الحبل',
    library: 'CARDIO',
    muscleGroup: 'CARDIO',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 600,
    sets: 1,
    reps: 0,
    calories: 100,
    instructions: 'انط بالحبل 10 دقائق مع فترات راحة 30 ثانية.',
    equipment: 'حبل',
  },
];

export const HIIT_EXERCISES: FitnessExercise[] = [
  {
    id: 'hiit_burpees',
    name: 'بيربي',
    library: 'HIIT',
    muscleGroup: 'FULL_BODY',
    difficulty: 'ADVANCED',
    genderScope: 'ALL',
    durationSec: 40,
    sets: 3,
    reps: 10,
    calories: 15,
    instructions: 'انزل لسجود، ادفع لأعلى واقفز، كرر بسرعة.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'hiit_mountain',
    name: 'متسلق الجبال',
    library: 'HIIT',
    muscleGroup: 'CORE',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 40,
    sets: 3,
    reps: 15,
    calories: 12,
    instructions: 'من البلانك، اجلب ركبتيك لصدرك بالتناوب بسرعة.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'hiit_jacks',
    name: 'جامبينج جاك',
    library: 'HIIT',
    muscleGroup: 'CARDIO',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 40,
    sets: 3,
    reps: 20,
    calories: 10,
    instructions: 'اقفز مع فتح القدمين ورفع اليدين فوق الرأس.',
    equipment: 'بدون أدوات',
  },
];

export const WALKING_PROGRAM_EXERCISES: FitnessExercise[] = [
  {
    id: 'walk_beginner',
    name: 'مشي للمبتدئين',
    library: 'WALKING_PROGRAM',
    muscleGroup: 'CARDIO',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 900,
    sets: 1,
    reps: 0,
    calories: 60,
    instructions: 'امشِ 15 دقيقة بخطوات مريحة — مثالي للبداية.',
    equipment: 'حذاء رياضي',
  },
  {
    id: 'walk_brisk',
    name: 'مشي سريع',
    library: 'WALKING_PROGRAM',
    muscleGroup: 'CARDIO',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 1800,
    sets: 1,
    reps: 0,
    calories: 150,
    instructions: 'امشِ بسرعة 30 دقيقة، اجعل الخطوات منتظمة.',
    equipment: 'حذاء رياضي',
  },
];

export const HOME_EXERCISES: FitnessExercise[] = [
  {
    id: 'home_pushup_knee',
    name: 'ضغط على الركب',
    library: 'HOME',
    muscleGroup: 'CHEST',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 10,
    calories: 15,
    instructions: 'مثل الضغط العادي لكن مع وضع الركب على الأرض.',
    equipment: 'سجادة تمرين',
  },
  {
    id: 'home_squat_chair',
    name: 'سكوات بالكرسي',
    library: 'HOME',
    muscleGroup: 'LEGS',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 12,
    calories: 20,
    instructions: 'استند على كرسي في الخلف، انزل حتى تلمسه بلطف ثم ارفع.',
    equipment: 'كرسي',
  },
];

export const PRENATAL_EXERCISES: FitnessExercise[] = [
  {
    id: 'pre_breathing',
    name: 'تنفس للحمل',
    library: 'PRENATAL',
    muscleGroup: 'FLEXIBILITY',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 300,
    sets: 1,
    reps: 0,
    calories: 5,
    instructions: 'استرخِ، تنفس بعمق (شهيق 4، حبس 4، زفير 6) — 5 دقائق.',
    equipment: 'وسادة مريحة',
  },
  {
    id: 'pre_kegel',
    name: 'تمارين كيجل',
    library: 'PRENATAL',
    muscleGroup: 'CORE',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 0,
    sets: 3,
    reps: 10,
    calories: 8,
    instructions: 'شدّ عضلات الحوض 5 ثواني ثم أرخِ — كرر 10 مرات.',
    equipment: 'بدون أدوات',
  },
];

export const POSTNATAL_EXERCISES: FitnessExercise[] = [
  {
    id: 'post_kegel',
    name: 'كيجل بعد الولادة',
    library: 'POSTNATAL',
    muscleGroup: 'CORE',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 0,
    sets: 3,
    reps: 10,
    calories: 8,
    instructions: 'شد عضلات الحوض 5 ثواني، أرخِ 5 — مهم لتقوية قاع الحوض.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'post_pelvic',
    name: 'إمالة الحوض',
    library: 'POSTNATAL',
    muscleGroup: 'CORE',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 0,
    sets: 3,
    reps: 10,
    calories: 10,
    instructions: 'استلقِ على ظهركِ، اثنِ ركبتيكِ، أميلي الحوض ببطء مع شد البطن.',
    equipment: 'سجادة تمرين',
  },
];

export const DANCE_AEROBICS_EXERCISES: FitnessExercise[] = [
  {
    id: 'dance_zumba_basic',
    name: 'خطوات زومبا إيقاعية',
    library: 'DANCE_AEROBICS',
    muscleGroup: 'CARDIO',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 180,
    sets: 2,
    reps: 0,
    calories: 45,
    instructions: 'تحركي بخطوات جانبية متناسقة مع تحريك الذراعين والوركين بإيقاع مرح ومنتظم.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'dance_step_touch',
    name: 'أيروبيك ستيب تاتش سريع',
    library: 'DANCE_AEROBICS',
    muscleGroup: 'FULL_BODY',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 120,
    sets: 3,
    reps: 0,
    calories: 38,
    instructions: 'اخطي يميناً ويساراً مع ثني خفيف للركبتين ورفع الذراعين بالتناوب.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'dance_cardio_flow',
    name: 'سلسلة رقص هوائي لحرق الدهون',
    library: 'DANCE_AEROBICS',
    muscleGroup: 'CARDIO',
    difficulty: 'INTERMEDIATE',
    genderScope: 'FEMALE',
    durationSec: 240,
    sets: 2,
    reps: 0,
    calories: 65,
    instructions: 'ادمجِي بين الرفع المتبادل للركبتين والخطوات الدائرية للحفاظ على نبض نشط وممتع.',
    equipment: 'بدون أدوات',
  },
];

export const BARRE_TONING_EXERCISES: FitnessExercise[] = [
  {
    id: 'barre_plie',
    name: 'بليه سكوات لنحت الفخذين',
    library: 'BARRE_TONING',
    muscleGroup: 'LEGS',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 0,
    sets: 3,
    reps: 15,
    calories: 28,
    instructions: 'افتح القدمين بزاوية خارجية، انزل باستقامة الظهر مع شد الفخذ الداخلي ثم ارتفع ببطء.',
    equipment: 'كرسي ثابت أو بار',
  },
  {
    id: 'barre_arabesque',
    name: 'رفع الساق الخلفي (أرابيسك)',
    library: 'BARRE_TONING',
    muscleGroup: 'LEGS',
    difficulty: 'INTERMEDIATE',
    genderScope: 'FEMALE',
    durationSec: 0,
    sets: 3,
    reps: 14,
    calories: 25,
    instructions: 'استند بخفة على الكرسي، ارفع ساقاً مستقيمة للخلف بحركات صغيرة مضبوطة.',
    equipment: 'كرسي ثابت أو بار',
  },
  {
    id: 'barre_arm_circles',
    name: 'دوائر الذراعين الدقيقة',
    library: 'BARRE_TONING',
    muscleGroup: 'ARMS',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 60,
    sets: 3,
    reps: 0,
    calories: 18,
    instructions: 'افرد ذراعيك جانباً وارسم دوائر صغيرة للأمام ثم للخلف مع ثبات الكتفين.',
    equipment: 'بدون أدوات أو أوزان خفيفة',
  },
];

export const PELVIC_POSTURE_EXERCISES: FitnessExercise[] = [
  {
    id: 'pelvic_kegel_breath',
    name: 'تنفس الحجاب الحاجز وقاع الحوض',
    library: 'PELVIC_POSTURE',
    muscleGroup: 'CORE',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 90,
    sets: 2,
    reps: 0,
    calories: 10,
    instructions: 'شهيق عميق مع إرخاء البطن، وزفير بطيء مع شد لطيف لعضلات قاع الحوض والبطن العميقة.',
    equipment: 'سجادة تمرين',
  },
  {
    id: 'pelvic_glute_bridge',
    name: 'جسر الحوض لتقوية أسفل الظهر',
    library: 'PELVIC_POSTURE',
    muscleGroup: 'CORE',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 0,
    sets: 3,
    reps: 12,
    calories: 20,
    instructions: 'استلقِ بثني الركبتين، ارفع الحوض ببطء مع شد العضلات ثم انزل فقرة تلو الأخرى.',
    equipment: 'سجادة تمرين',
  },
  {
    id: 'pelvic_wall_angel',
    name: 'ملائكة الحائط لتصحيح القوام',
    library: 'PELVIC_POSTURE',
    muscleGroup: 'BACK',
    difficulty: 'BEGINNER',
    genderScope: 'FEMALE',
    durationSec: 0,
    sets: 3,
    reps: 10,
    calories: 14,
    instructions: 'أسند ظهرك ورأسك للحائط وحرّك ذراعيك صعوداً وهبوطاً لفتح الصدر وتقويم الكتفين.',
    equipment: 'حائط',
  },
];

export const SWIMMING_EXERCISES: FitnessExercise[] = [
  {
    id: 'swim_freestyle',
    name: 'سباحة حرة متواصلة (Freestyle)',
    library: 'SWIMMING',
    muscleGroup: 'FULL_BODY',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 300,
    sets: 3,
    reps: 0,
    calories: 85,
    instructions: 'اسبح بإيقاع ثابت مع تنفس جانبي منتظم وضربات قدمين مرنة من الورك.',
    equipment: 'مسبح',
  },
  {
    id: 'swim_aqua_jog',
    name: 'الجري المائي اللطيف على المفاصل',
    library: 'SWIMMING',
    muscleGroup: 'CARDIO',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 240,
    sets: 2,
    reps: 0,
    calories: 55,
    instructions: 'حركة جري داخل الماء العميق أو المتوسط لاستغلال مقاومة الماء دون إجهاد الركبتين.',
    equipment: 'مسبح',
  },
  {
    id: 'swim_dryland_swimmer',
    name: 'تمرين السباح الأرضي (تقوية الظهر)',
    library: 'SWIMMING',
    muscleGroup: 'BACK',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 45,
    sets: 3,
    reps: 0,
    calories: 22,
    instructions: 'استلقِ على البطن وارفع الذراع اليمنى مع الساق اليسرى بالتناوب ببطء وثبات.',
    equipment: 'سجادة تمرين',
  },
];

export const RUNNING_EXERCISES: FitnessExercise[] = [
  {
    id: 'run_easy_pace',
    name: 'جري إيقاعي مريح (Easy Run)',
    library: 'RUNNING',
    muscleGroup: 'CARDIO',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 600,
    sets: 1,
    reps: 0,
    calories: 110,
    instructions: 'هرولة مريحة بإيقاع يسمح بالتنفس السلس لبناء قاعدة تحمل هوائي قوية.',
    equipment: 'حذاء جري',
  },
  {
    id: 'run_intervals',
    name: 'جري فتري (30 ثانية سريع / 60 بطيء)',
    library: 'RUNNING',
    muscleGroup: 'CARDIO',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 360,
    sets: 2,
    reps: 0,
    calories: 95,
    instructions: 'تناوب بين الجري السريع والمشي السريع لرفع كفاءة القلب وحرق السعرات.',
    equipment: 'حذاء جري',
  },
  {
    id: 'run_high_knees_drill',
    name: 'إحماء العدائين ورفع الركب',
    library: 'RUNNING',
    muscleGroup: 'LEGS',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 60,
    sets: 3,
    reps: 0,
    calories: 32,
    instructions: 'ارفع الركبتين بالتبادل بخطوات خفيفة على مشط القدم لتحسين ميكانيكية الجري.',
    equipment: 'بدون أدوات',
  },
];

export const CYCLING_EXERCISES: FitnessExercise[] = [
  {
    id: 'cycle_steady',
    name: 'دراجة هوائية بإيقاع ثابت',
    library: 'CYCLING',
    muscleGroup: 'LEGS',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 600,
    sets: 1,
    reps: 0,
    calories: 100,
    instructions: 'قيادة دراجة ثابتة أو خارجية بمقاومة متوسطة وسرعة تدوير منتظمة.',
    equipment: 'دراجة هوائية أو ثابتة',
  },
  {
    id: 'cycle_climb',
    name: 'تحدي الصعود (مقاومة مرتفعة)',
    library: 'CYCLING',
    muscleGroup: 'LEGS',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 240,
    sets: 3,
    reps: 0,
    calories: 80,
    instructions: 'ارفع مقاومة الدراجة وادفع بقوة مع الحفاظ على استقامة الظهر وشد الجذع.',
    equipment: 'دراجة ثابتة',
  },
  {
    id: 'cycle_sprint_spin',
    name: 'سبيننج سريع لحرق الدهون',
    library: 'CYCLING',
    muscleGroup: 'CARDIO',
    difficulty: 'ADVANCED',
    genderScope: 'ALL',
    durationSec: 180,
    sets: 3,
    reps: 0,
    calories: 90,
    instructions: '20 ثانية تدوير بأقصى سرعة متبوعة بـ 40 ثانية استشفاء مريح.',
    equipment: 'دراجة سبيننج',
  },
];

export const BOXING_MARTIAL_EXERCISES: FitnessExercise[] = [
  {
    id: 'box_shadow',
    name: 'ملاكمة الظل (Shadow Boxing)',
    library: 'BOXING_MARTIAL',
    muscleGroup: 'FULL_BODY',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 120,
    sets: 3,
    reps: 0,
    calories: 55,
    instructions: 'مجموعات لكمات مستقيمة وخطافية مع حركة قدمين خفيفة وحماية الذقن.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'box_kickboxing',
    name: 'كارديو كيك بوكسينغ (لكمات وركلات)',
    library: 'BOXING_MARTIAL',
    muscleGroup: 'CARDIO',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 120,
    sets: 3,
    reps: 0,
    calories: 65,
    instructions: 'ادمج بين لكمتين أماميتين وركلة أمامية أو جانبية مضبوطة لتنشيط كامل الجسم.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'box_heavy_bag',
    name: 'جولات كيس الملاكمة القتالية',
    library: 'BOXING_MARTIAL',
    muscleGroup: 'ARMS',
    difficulty: 'ADVANCED',
    genderScope: 'MALE',
    durationSec: 180,
    sets: 4,
    reps: 0,
    calories: 110,
    instructions: 'ثلاث دقائق من اللكمات المركبة القوية مع دوران الورك والتنفس الانفجاري.',
    equipment: 'قفازات وكيس ملاكمة',
  },
];

export const CROSSFIT_EXERCISES: FitnessExercise[] = [
  {
    id: 'cf_thrusters',
    name: 'ثراسترز (سكوات مع دفع علوي)',
    library: 'CROSSFIT',
    muscleGroup: 'FULL_BODY',
    difficulty: 'ADVANCED',
    genderScope: 'MALE',
    durationSec: 0,
    sets: 4,
    reps: 12,
    calories: 70,
    instructions: 'انزل لسكوات كامل مع حمل الوزن أمام الكتفين ثم ادفع بقوة للأعلى فوق الرأس.',
    equipment: 'بار أو دمبل',
  },
  {
    id: 'cf_box_jumps',
    name: 'قفز الصندوق الانفجاري (Box Jumps)',
    library: 'CROSSFIT',
    muscleGroup: 'LEGS',
    difficulty: 'INTERMEDIATE',
    genderScope: 'MALE',
    durationSec: 0,
    sets: 4,
    reps: 12,
    calories: 60,
    instructions: 'اقفز بكلتا القدمين فوق الصندوق مع هبوط ناعم وثابت ثم انزل بتحكم.',
    equipment: 'صندوق قفز',
  },
  {
    id: 'cf_amrap_metcon',
    name: 'دائرة كروس فيت (ضغط + سكوات + بيربي)',
    library: 'CROSSFIT',
    muscleGroup: 'FULL_BODY',
    difficulty: 'ADVANCED',
    genderScope: 'MALE',
    durationSec: 300,
    sets: 2,
    reps: 0,
    calories: 115,
    instructions: 'أكمل أكبر عدد ممكن من الجولات خلال 5 دقائق بأداء نظيف وسرعة عالية.',
    equipment: 'بدون أدوات',
  },
];

export const FOOTBALL_AGILITY_EXERCISES: FitnessExercise[] = [
  {
    id: 'foot_ladder',
    name: 'رشاقة السلم وتغيير الاتجاه',
    library: 'FOOTBALL_AGILITY',
    muscleGroup: 'LEGS',
    difficulty: 'INTERMEDIATE',
    genderScope: 'MALE',
    durationSec: 60,
    sets: 4,
    reps: 0,
    calories: 48,
    instructions: 'خطوات سريعة متتالية داخل وخارج مربعات الرشاقة لرفع سرعة الاستجابة.',
    equipment: 'سلم رشاقة أو خطوط أرضية',
  },
  {
    id: 'foot_shuttle_sprint',
    name: 'سباق مكوكي (Shuttle Sprints)',
    library: 'FOOTBALL_AGILITY',
    muscleGroup: 'CARDIO',
    difficulty: 'ADVANCED',
    genderScope: 'MALE',
    durationSec: 90,
    sets: 4,
    reps: 0,
    calories: 75,
    instructions: 'انطلق بأقصى سرعة لمسافة 15 متراً ثم استدر بسرعة وعُد لنقطة البداية.',
    equipment: 'مساحة مفتوحة',
  },
  {
    id: 'foot_lateral_bounds',
    name: 'قفزات جانبية متفجرة (Skater Bounds)',
    library: 'FOOTBALL_AGILITY',
    muscleGroup: 'LEGS',
    difficulty: 'INTERMEDIATE',
    genderScope: 'MALE',
    durationSec: 45,
    sets: 3,
    reps: 0,
    calories: 42,
    instructions: 'اقفز جانباً من قدم لأخرى بثبات في الهبوط لتقوية الكاحل والركبة والانطلاق.',
    equipment: 'بدون أدوات',
  },
];

export const RACQUET_SPORTS_EXERCISES: FitnessExercise[] = [
  {
    id: 'racq_split_step',
    name: 'خطوة التنس والبادل الجانبية (Split Step)',
    library: 'RACQUET_SPORTS',
    muscleGroup: 'LEGS',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 60,
    sets: 3,
    reps: 0,
    calories: 35,
    instructions: 'قفزة خفيفة للاستعداد متبوعة بحركة جانبية سريعة يميناً ويساراً بوضعية منخفضة.',
    equipment: 'بدون أدوات',
  },
  {
    id: 'racq_rotational_core',
    name: 'لف الجذع لقوة الضربة الأمامية',
    library: 'RACQUET_SPORTS',
    muscleGroup: 'CORE',
    difficulty: 'INTERMEDIATE',
    genderScope: 'ALL',
    durationSec: 0,
    sets: 3,
    reps: 14,
    calories: 30,
    instructions: 'ثبت القدمين ولف الجذع بتحكم باستخدام شريط مقاومة أو وزن خفيف لمحاكاة ضربة المضرب.',
    equipment: 'شريط مقاومة أو وزن خفيف',
  },
  {
    id: 'racq_shoulder_mobility',
    name: 'مرونة الكتف والمعصم للاعبي المضرب',
    library: 'RACQUET_SPORTS',
    muscleGroup: 'FLEXIBILITY',
    difficulty: 'BEGINNER',
    genderScope: 'ALL',
    durationSec: 60,
    sets: 2,
    reps: 0,
    calories: 15,
    instructions: 'دوائر كتف واسعة وتمديد لطيف للساعد والمعصم لحماية المفاصل قبل وبعد اللعب.',
    equipment: 'بدون أدوات',
  },
];

// ═══════════════════════════════════════════
// FitnessData Helper Object
// ═══════════════════════════════════════════

export interface LibraryInfo {
  library: WorkoutLibrary;
  exerciseCount: number;
  suggestedMuscle?: MuscleGroup;
}

const libraryMap: Record<WorkoutLibrary, FitnessExercise[]> = {
  YOGA: YOGA_EXERCISES,
  PILATES: PILATES_EXERCISES,
  DANCE_AEROBICS: DANCE_AEROBICS_EXERCISES,
  BARRE_TONING: BARRE_TONING_EXERCISES,
  PELVIC_POSTURE: PELVIC_POSTURE_EXERCISES,
  HIIT: HIIT_EXERCISES,
  STRENGTH: STRENGTH_EXERCISES,
  CARDIO: CARDIO_EXERCISES,
  CALISTHENICS: CALISTHENICS_EXERCISES,
  STRETCHING: STRETCHING_EXERCISES,
  HOME: HOME_EXERCISES,
  DUMBBELL: DUMBBELL_EXERCISES,
  KETTLEBELL: KETTLEBELL_EXERCISES,
  BANDS: BANDS_EXERCISES,
  WALKING_PROGRAM: WALKING_PROGRAM_EXERCISES,
  SWIMMING: SWIMMING_EXERCISES,
  RUNNING: RUNNING_EXERCISES,
  CYCLING: CYCLING_EXERCISES,
  BOXING_MARTIAL: BOXING_MARTIAL_EXERCISES,
  CROSSFIT: CROSSFIT_EXERCISES,
  FOOTBALL_AGILITY: FOOTBALL_AGILITY_EXERCISES,
  RACQUET_SPORTS: RACQUET_SPORTS_EXERCISES,
  PRENATAL: PRENATAL_EXERCISES,
  POSTNATAL: POSTNATAL_EXERCISES,
};

export const FITNESS_EXERCISES: FitnessExercise[] = Object.values(libraryMap).flat();

export function exercisesInLibrary(library: WorkoutLibrary, gender: Gender): FitnessExercise[] {
  const scope: FitnessGenderScope = gender === 'female' ? 'FEMALE' : 'MALE';
  return (libraryMap[library] ?? []).filter(
    (ex) => ex.genderScope === 'ALL' || ex.genderScope === scope
  );
}

export function exercisesFor(gender: Gender): FitnessExercise[] {
  const scope: FitnessGenderScope = gender === 'female' ? 'FEMALE' : 'MALE';
  return FITNESS_EXERCISES.filter(
    (ex) => ex.genderScope === 'ALL' || ex.genderScope === scope
  );
}

export function librariesFor(gender: Gender): LibraryInfo[] {
  return (Object.keys(libraryMap) as WorkoutLibrary[])
    .map((lib) => {
      const list = exercisesInLibrary(lib, gender);
      if (list.length === 0) return null;
      return {
        library: lib,
        exerciseCount: list.length,
        suggestedMuscle: list[0]?.muscleGroup,
      };
    })
    .filter(Boolean) as LibraryInfo[];
}

export function filterExercises(
  gender: Gender,
  library: WorkoutLibrary | null,
  muscle: MuscleGroup | null
): FitnessExercise[] {
  let list = library === null ? exercisesFor(gender) : exercisesInLibrary(library, gender);
  if (muscle !== null) {
    list = list.filter((ex) => ex.muscleGroup === muscle);
  }
  return list.sort((a, b) => a.difficulty.localeCompare(b.difficulty));
}

const dayNames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export const WEEKLY_WORKOUT_PLANS: Record<Gender, DailyWorkoutPlan[]> = {
  female: [
    createPlan(0, 'الأحد', 'تنشيط الصباح ومرونة الجسم 🌸', [
      { lib: 'YOGA', id: 'yoga_mountain' },
      { lib: 'PILATES', id: 'pilates_hundred' },
      { lib: 'STRETCHING', id: 'stretch_neck' },
    ]),
    createPlan(1, 'الاثنين', 'تنسيق الجزء السفلي والأرداف', [
      { lib: 'BANDS', id: 'band_glute' },
      { lib: 'HOME', id: 'home_squat_chair' },
      { lib: 'PILATES', id: 'pilates_side_kick' },
    ]),
    createPlan(2, 'الثلاثاء', 'كارديو لطيف وحيوية', [
      { lib: 'CARDIO', id: 'card_run_slow' },
      { lib: 'HIIT', id: 'hiit_jacks' },
      { lib: 'STRETCHING', id: 'stretch_shoulders' },
    ]),
    createPlan(3, 'الأربعاء', 'شد الذراعين والظهر العلوي', [
      { lib: 'DUMBBELL', id: 'db_curl' },
      { lib: 'HOME', id: 'home_pushup_knee' },
      { lib: 'YOGA', id: 'yoga_cobra' },
    ]),
    createPlan(4, 'الخميس', 'بيلاتس كامل ونحت الجذع', [
      { lib: 'PILATES', id: 'pilates_rollup' },
      { lib: 'PILATES', id: 'pilates_scissors' },
      { lib: 'YOGA', id: 'yoga_child' },
    ]),
    createPlan(5, 'الجمعة', 'راحة واستشفاء نشط 🌿', [{ lib: 'STRETCHING', id: 'stretch_cat_cow' }], true),
    createPlan(6, 'السبت', 'مشي نشط ويوغا استرخاء', [
      { lib: 'WALKING_PROGRAM', id: 'walk_brisk' },
      { lib: 'YOGA', id: 'yoga_tree' },
    ]),
  ],
  male: [
    createPlan(0, 'الأحد', 'الصدر والترايسبس (Push Day) 💪', [
      { lib: 'CALISTHENICS', id: 'cal_pushup' },
      { lib: 'DUMBBELL', id: 'db_shoulder_press' },
      { lib: 'STRENGTH', id: 'str_bench' },
    ]),
    createPlan(1, 'الاثنين', 'الظهر والبايسبس (Pull Day)', [
      { lib: 'STRENGTH', id: 'str_deadlift' },
      { lib: 'STRENGTH', id: 'str_pullup' },
      { lib: 'DUMBBELL', id: 'db_row' },
    ]),
    createPlan(2, 'الثلاثاء', 'الأرجل وقوة الجذع (Legs & Core)', [
      { lib: 'STRENGTH', id: 'str_squat' },
      { lib: 'KETTLEBELL', id: 'kb_goblet' },
      { lib: 'CALISTHENICS', id: 'cal_plank' },
    ]),
    createPlan(3, 'الأربعاء', 'HIIT وحرق الدهون العالي 🔥', [
      { lib: 'HIIT', id: 'hiit_burpees' },
      { lib: 'HIIT', id: 'hiit_mountain' },
      { lib: 'CARDIO', id: 'card_jump_rope' },
    ]),
    createPlan(4, 'الخميس', 'الجزء العلوي الشامل (Upper Power)', [
      { lib: 'DUMBBELL', id: 'db_curl' },
      { lib: 'CALISTHENICS', id: 'cal_pullup' },
      { lib: 'DUMBBELL', id: 'db_shoulder_press' },
    ]),
    createPlan(5, 'الجمعة', 'راحة وبناء عضلي (Recovery) 🌿', [{ lib: 'STRETCHING', id: 'stretch_neck' }], true),
    createPlan(6, 'السبت', 'كارديو ولياقة شاملة', [
      { lib: 'CARDIO', id: 'card_cycling' },
      { lib: 'HIIT', id: 'hiit_burpees' },
      { lib: 'WALKING_PROGRAM', id: 'walk_brisk' },
    ]),
  ],
};

function createPlan(
  dayIndex: number,
  dayName: string,
  focus: string,
  pairs: { lib: WorkoutLibrary; id: string }[],
  restDay = false
): DailyWorkoutPlan {
  const exercises = pairs
    .map((p) => libraryMap[p.lib]?.find((e) => e.id === p.id))
    .filter(Boolean) as FitnessExercise[];

  const totalCalories = exercises.reduce((sum, e) => sum + e.calories, 0);
  const estimatedMinutes = restDay
    ? 0
    : Math.max(
        15,
        Math.round(
          exercises.reduce(
            (sum, e) => sum + (e.durationSec > 0 ? e.durationSec / 60 : Math.max(4, e.sets * 2)),
            0
          )
        )
      );

  return {
    dayIndex,
    dayName,
    focus,
    exercises,
    restDay,
    totalCalories,
    estimatedMinutes,
  };
}

export function getExercisesForGender(gender: Gender): FitnessExercise[] {
  return exercisesFor(gender);
}

export const MUSCLE_GROUP_LABELS_EN: Record<MuscleGroup, string> = {
  CHEST: 'Chest',
  BACK: 'Back',
  LEGS: 'Legs',
  ARMS: 'Arms',
  CORE: 'Core',
  CARDIO: 'Cardio',
  FLEXIBILITY: 'Flexibility',
  FULL_BODY: 'Full Body',
};

export function getMuscleGroupLabel(
  group: MuscleGroup,
  lang: 'ar' | 'en' = 'ar'
): string {
  return lang === 'en'
    ? MUSCLE_GROUP_LABELS_EN[group] ?? group
    : MUSCLE_GROUP_META[group]?.label ?? group;
}

export const DIFFICULTY_LABELS_EN: Record<Difficulty, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

export function getDifficultyLabel(
  difficulty: Difficulty,
  lang: 'ar' | 'en' = 'ar'
): string {
  return lang === 'en'
    ? DIFFICULTY_LABELS_EN[difficulty] ?? difficulty
    : DIFFICULTY_META[difficulty]?.label ?? difficulty;
}

export const WORKOUT_LIBRARY_META_EN: Record<
  WorkoutLibrary,
  { label: string; subtitle: string }
> = {
  YOGA: { label: 'Yoga', subtitle: 'Flexibility & balance' },
  PILATES: { label: 'Pilates', subtitle: 'Core & posture' },
  HIIT: { label: 'HIIT', subtitle: 'Fast fat burn' },
  STRENGTH: { label: 'Strength', subtitle: 'Muscle power' },
  CARDIO: { label: 'Cardio', subtitle: 'Heart & endurance' },
  CALISTHENICS: { label: 'Bodyweight', subtitle: 'No equipment' },
  STRETCHING: { label: 'Stretching', subtitle: 'Mobility & recovery' },
  HOME: { label: 'Home', subtitle: 'Quick & easy' },
  DUMBBELL: { label: 'Dumbbells', subtitle: 'Resistance training' },
  KETTLEBELL: { label: 'Kettlebell', subtitle: 'Power & explosiveness' },
  BANDS: { label: 'Resistance Bands', subtitle: 'Rehab & toning' },
  WALKING_PROGRAM: { label: 'Walking Program', subtitle: 'Gentle start' },
  PRENATAL: { label: 'Prenatal', subtitle: 'Pregnancy-safe' },
  POSTNATAL: { label: 'Postnatal', subtitle: 'Gentle recovery' },
  DANCE_AEROBICS: { label: 'Zumba & Dance', subtitle: 'Fun cardio burn' },
  BARRE_TONING: { label: 'Barre Toning', subtitle: 'Grace & sculpting' },
  PELVIC_POSTURE: { label: 'Pelvic & Posture', subtitle: 'Alignment & stability' },
  SWIMMING: { label: 'Swimming & Aqua', subtitle: 'Low-impact fitness' },
  RUNNING: { label: 'Running & Marathon', subtitle: 'Speed & stamina' },
  CYCLING: { label: 'Cycling & Spin', subtitle: 'Legs & cardio' },
  BOXING_MARTIAL: { label: 'Boxing & Martial Arts', subtitle: 'Self-defense & burn' },
  CROSSFIT: { label: 'CrossFit', subtitle: 'Functional conditioning' },
  FOOTBALL_AGILITY: { label: 'Football Agility', subtitle: 'Speed & footwork' },
  RACQUET_SPORTS: { label: 'Racquet Sports', subtitle: 'Agility & reflexes' },
};

export function getWorkoutLibraryMeta(
  library: WorkoutLibrary,
  lang: 'ar' | 'en' = 'ar'
): { label: string; emoji: string; subtitle: string } {
  const base = WORKOUT_LIBRARY_META[library];
  if (lang === 'en' && WORKOUT_LIBRARY_META_EN[library]) {
    return {
      emoji: base?.emoji ?? '💪',
      ...WORKOUT_LIBRARY_META_EN[library],
    };
  }
  return base;
}

const WEEKLY_FOCUS_EN: Record<Gender, Record<number, string>> = {
  female: {
    0: 'Morning Energy & Flexibility 🌸',
    1: 'Lower Body & Glutes Sculpt',
    2: 'Light Cardio & Vitality',
    3: 'Arms & Upper Back Toning',
    4: 'Full Pilates & Core Sculpt',
    5: 'Rest & Active Recovery 🌿',
    6: 'Brisk Walk & Relaxing Yoga',
  },
  male: {
    0: 'Chest & Triceps (Push Day) 💪',
    1: 'Back & Biceps (Pull Day)',
    2: 'Legs & Core Strength',
    3: 'HIIT & Fat Burn 🔥',
    4: 'Upper Body Power',
    5: 'Recovery & Muscle Growth 🌿',
    6: 'Cardio & Full Conditioning',
  },
};

export function getLocalizedDayPlanFocus(
  gender: Gender,
  dayIndex: number,
  fallbackFocus: string,
  lang: 'ar' | 'en' = 'ar'
): string {
  if (lang === 'en') {
    return WEEKLY_FOCUS_EN[gender]?.[dayIndex] ?? fallbackFocus;
  }
  return fallbackFocus;
}

const EQUIPMENT_EN_MAP: Record<string, string> = {
  'بدون أدوات': 'No equipment',
  'سجادة تمرين': 'Exercise mat',
  'بار + مقعد': 'Barbell & bench',
  'بار حديد': 'Barbell',
  'بار عقلة': 'Pull-up bar',
  'دمبل': 'Dumbbells',
  'كيتل بيل': 'Kettlebell',
  'شريط مقاومة': 'Resistance band',
  'دراجة': 'Stationary bike',
  'حبل': 'Jump rope',
  'حذاء رياضي': 'Sneakers',
  'كرسي': 'Chair',
  'وسادة مريحة': 'Cushion',
  'كرسي ثابت أو بار': 'Sturdy chair or barre',
  'بدون أدوات أو أوزان خفيفة': 'No equipment or light weights',
  'حائط': 'Wall',
  'مسبح': 'Swimming pool',
  'حذاء جري': 'Running shoes',
  'دراجة هوائية أو ثابتة': 'Bike or stationary bike',
  'دراجة ثابتة': 'Stationary bike',
  'دراجة سبيننج': 'Spin bike',
  'قفازات وكيس ملاكمة': 'Gloves & heavy bag',
  'بار أو دمبل': 'Barbell or dumbbells',
  'صندوق قفز': 'Plyo box',
  'سلم رشاقة أو خطوط أرضية': 'Agility ladder or cones',
  'مساحة مفتوحة': 'Open space',
  'شريط مقاومة أو وزن خفيف': 'Resistance band or light weight',
};

const EXERCISE_EN_MAP: Record<string, { name: string; instructions: string }> = {
  yoga_mountain: { name: 'Mountain Pose', instructions: 'Stand tall with feet together, arms by your sides, and breathe deeply.' },
  yoga_tree: { name: 'Tree Pose', instructions: 'Balance on one foot, place the other foot on your inner thigh, and raise arms overhead.' },
  yoga_warrior1: { name: 'Warrior I', instructions: 'Step wide, bend the front knee, raise both arms overhead, and gaze forward.' },
  yoga_down_dog: { name: 'Downward-Facing Dog', instructions: 'From hands and feet, lift hips toward the ceiling forming an inverted V.' },
  yoga_child: { name: "Child's Pose", instructions: 'Kneel, fold forward resting your torso over thighs, extend arms, and relax.' },
  yoga_cobra: { name: 'Cobra Pose', instructions: 'Lie face down, press hands gently to lift chest while keeping legs relaxed.' },
  pilates_hundred: { name: 'Pilates Hundred', instructions: 'Lift legs at 45°, curl head and shoulders up, and pump arms rhythmically.' },
  pilates_rollup: { name: 'Pilates Roll-Up', instructions: 'Lie with arms overhead and slowly curl spine up to reach toward your toes.' },
  pilates_scissors: { name: 'Scissors', instructions: 'Lie back, raise legs, and alternate scissor kicks while stabilizing your lower back.' },
  pilates_side_kick: { name: 'Side Kick', instructions: 'Lie on your side, lift the top leg, and sweep it forward and back with control.' },
  stretch_neck: { name: 'Neck Stretch', instructions: 'Tilt head slowly side to side, holding for 15 seconds per side.' },
  stretch_shoulders: { name: 'Shoulder Stretch', instructions: 'Draw one arm across your chest and gently pull with the opposite hand.' },
  stretch_cat_cow: { name: 'Cat-Cow Stretch', instructions: 'On all fours, alternate arching your spine upward and dipping downward.' },
  str_bench: { name: 'Bench Press', instructions: 'Lie on a bench, lower barbell steadily to mid-chest, then press back up.' },
  str_squat: { name: 'Barbell Squat', instructions: 'Rest barbell on upper back, squat until thighs are parallel, then drive up.' },
  str_deadlift: { name: 'Deadlift', instructions: 'Grip the barbell from the floor and lift smoothly with a flat back.' },
  str_pullup: { name: 'Pull-Ups', instructions: 'Hang with straight arms and pull your body up until chin clears the bar.' },
  db_curl: { name: 'Dumbbell Bicep Curl', instructions: 'Hold dumbbells at your sides and curl alternating arms with elbows tucked.' },
  db_shoulder_press: { name: 'Dumbbell Shoulder Press', instructions: 'Press dumbbells from shoulder level smoothly overhead.' },
  db_row: { name: 'Dumbbell Row', instructions: 'Brace on a bench and pull dumbbell toward your hip in a rowing motion.' },
  db_squat: { name: 'Dumbbell Squat', instructions: 'Hold dumbbells at chest or sides and squat down with control.' },
  kb_swing: { name: 'Kettlebell Swing', instructions: 'Hinge at the hips and swing kettlebell to chest height using hip drive.' },
  kb_goblet: { name: 'Goblet Squat', instructions: 'Hold kettlebell close to chest and drop into a deep controlled squat.' },
  band_row: { name: 'Band Row', instructions: 'Anchor the band and pull handles back while squeezing shoulder blades.' },
  band_glute: { name: 'Banded Glute Bridge', instructions: 'Place band above knees, lie back, and lift hips while pressing knees outward.' },
  cal_pushup: { name: 'Push-Ups', instructions: 'Keep body straight in plank and lower chest before pushing back up.' },
  cal_pullup: { name: 'Bodyweight Pull-Ups', instructions: 'Pull chest toward the bar smoothly and lower under control.' },
  cal_plank: { name: 'Plank Hold', instructions: 'Support weight on forearms and toes while keeping your core braced.' },
  card_run_slow: { name: 'Light Jog', instructions: 'Jog at a conversational pace for 20 minutes with steady breathing.' },
  card_cycling: { name: 'Stationary Cycling', instructions: 'Ride for 30 minutes at moderate resistance and steady cadence.' },
  card_jump_rope: { name: 'Jump Rope', instructions: 'Jump rope for 10 minutes with 30-second rest intervals.' },
  hiit_burpees: { name: 'Burpees', instructions: 'Drop to plank, push up, jump feet forward, and leap upward.' },
  hiit_mountain: { name: 'Mountain Climbers', instructions: 'From plank position, drive knees rapidly toward chest alternately.' },
  hiit_jacks: { name: 'Jumping Jacks', instructions: 'Jump feet wide while raising arms overhead and return rhythmically.' },
  walk_beginner: { name: 'Beginner Walk', instructions: 'Walk for 15 minutes at a comfortable pace — ideal for starting out.' },
  walk_brisk: { name: 'Brisk Walk', instructions: 'Walk briskly for 30 minutes maintaining a steady stride.' },
  home_pushup_knee: { name: 'Knee Push-Ups', instructions: 'Perform push-ups with knees resting softly on the mat.' },
  home_squat_chair: { name: 'Chair Squats', instructions: 'Stand before a chair, lower until lightly tapping the seat, then rise.' },
  pre_breathing: { name: 'Prenatal Breathing', instructions: 'Relax and practice deep breathing (inhale 4s, hold 4s, exhale 6s) for 5 minutes.' },
  pre_kegel: { name: 'Prenatal Kegels', instructions: 'Contract pelvic floor gently for 5 seconds, then release for 10 reps.' },
  post_kegel: { name: 'Postnatal Kegels', instructions: 'Engage pelvic floor muscles for 5 seconds and release — restores core support.' },
  post_pelvic: { name: 'Pelvic Tilts', instructions: 'Lie on your back with knees bent and gently tilt pelvis while engaging core.' },
  dance_zumba_basic: { name: 'Rhythmic Zumba Steps', instructions: 'Move with upbeat side steps, swinging arms and hips in rhythm.' },
  dance_step_touch: { name: 'Fast Step-Touch Aerobics', instructions: 'Step side to side with soft knees and alternating arm lifts.' },
  dance_cardio_flow: { name: 'Fat-Burn Dance Flow', instructions: 'Blend knee lifts and circular steps to keep heart rate energized.' },
  barre_plie: { name: 'Plie Squat', instructions: 'Turn toes outward, keep spine tall, lower smoothly, and squeeze inner thighs.' },
  barre_arabesque: { name: 'Arabesque Leg Lift', instructions: 'Rest lightly on a chair and pulse straight leg backward with control.' },
  barre_arm_circles: { name: 'Precision Arm Circles', instructions: 'Extend arms to the sides and draw small controlled circles forward and back.' },
  pelvic_kegel_breath: { name: 'Diaphragmatic & Pelvic Breathing', instructions: 'Inhale deeply relaxing the belly, exhale while gently engaging pelvic floor.' },
  pelvic_glute_bridge: { name: 'Pelvic Glute Bridge', instructions: 'Lie with knees bent, lift hips slowly squeezing glutes, and lower vertebra by vertebra.' },
  pelvic_wall_angel: { name: 'Wall Angels for Posture', instructions: 'Press back and head against a wall and slide arms up and down to open chest.' },
  swim_freestyle: { name: 'Continuous Freestyle Swim', instructions: 'Swim at a steady pace with rhythmic side breathing and relaxed flutter kicks.' },
  swim_aqua_jog: { name: 'Joint-Friendly Aqua Jog', instructions: 'Jog in waist-to-chest deep water using natural water resistance.' },
  swim_dryland_swimmer: { name: 'Dryland Swimmers', instructions: 'Lie face down and alternate lifting opposite arm and leg smoothly.' },
  run_easy_pace: { name: 'Easy Pace Run', instructions: 'Run comfortably at a conversational pace to build aerobic endurance.' },
  run_intervals: { name: 'Run Intervals (30s / 60s)', instructions: 'Alternate 30 seconds fast running with 60 seconds recovery walking.' },
  run_high_knees_drill: { name: 'Runner High Knees Warmup', instructions: 'Drive knees up briskly on balls of feet to refine running mechanics.' },
  cycle_steady: { name: 'Steady-State Cycling', instructions: 'Pedal indoors or outdoors at moderate resistance and even cadence.' },
  cycle_climb: { name: 'Hill Climb Challenge', instructions: 'Increase bike resistance and power through seated or standing climbs.' },
  cycle_sprint_spin: { name: 'Sprint Spin Intervals', instructions: '20 seconds all-out sprint followed by 40 seconds easy spin recovery.' },
  box_shadow: { name: 'Shadow Boxing', instructions: 'Throw jabs, crosses, and hooks with light footwork and high guard.' },
  box_kickboxing: { name: 'Cardio Kickboxing', instructions: 'Combine two punches with a controlled front or side kick.' },
  box_heavy_bag: { name: 'Heavy Bag Rounds', instructions: '3-minute combinations focusing on hip rotation and explosive breathing.' },
  cf_thrusters: { name: 'Barbell Thrusters', instructions: 'Squat deeply with weight at shoulders, then drive forcefully overhead.' },
  cf_box_jumps: { name: 'Explosive Box Jumps', instructions: 'Jump onto the box landing softly with both feet, then step down.' },
  cf_amrap_metcon: { name: 'CrossFit Metcon Circuit', instructions: 'Complete as many clean rounds of push-ups, squats, and burpees in 5 minutes.' },
  foot_ladder: { name: 'Agility Ladder Footwork', instructions: 'Quick consecutive steps in and out of ladder squares for rapid reaction.' },
  foot_shuttle_sprint: { name: 'Shuttle Sprints', instructions: 'Sprint 15 meters at top speed, pivot sharply, and sprint back.' },
  foot_lateral_bounds: { name: 'Skater Bounds', instructions: 'Bound laterally from foot to foot sticking each landing cleanly.' },
  racq_split_step: { name: 'Racquet Split Step', instructions: 'Light ready hop followed by quick lateral shuffles in a low athletic stance.' },
  racq_rotational_core: { name: 'Rotational Forehand Core', instructions: 'Plant feet and rotate torso under control using band or light weight.' },
  racq_shoulder_mobility: { name: 'Shoulder & Wrist Mobility', instructions: 'Large shoulder circles and gentle forearm stretches before and after play.' },
};

export function getLocalizedExercise(
  exercise: FitnessExercise,
  lang: 'ar' | 'en' = 'ar'
): FitnessExercise {
  if (lang !== 'en') return exercise;
  const en = EXERCISE_EN_MAP[exercise.id];
  return {
    ...exercise,
    name: en?.name ?? exercise.name,
    instructions: en?.instructions ?? exercise.instructions,
    equipment: EQUIPMENT_EN_MAP[exercise.equipment] ?? exercise.equipment,
  };
}

