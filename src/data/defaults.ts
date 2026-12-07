import {
  CategoryConfig,
  CyclePhase,
  DailyLog,
  Gender,
  MoodOption,
  RoutineCategory,
  RoutineItem,
  RoutineStoreState,
  RoutineTemplate,
  SkinType,
  TimeBlock,
  UserGoal,
  SelfCareActivityItem,
  JournalEntryItem,
} from '../types/routine';

export const EDITORIAL_IMAGES = {
  morning: '/src/assets/images/morning_ritual_banner_1796244238838.jpg',
  evening: '/src/assets/images/evening_unwind_banner_1796244240200.jpg',
  movement: '/src/assets/images/wellness_movement_banner_1796244240442.jpg',
} as const;

export const CATEGORY_META: Record<
  RoutineCategory,
  {
    label: string;
    colorHex: string;
    textClass: string;
    softBgClass: string;
  }
> = {
  RELIGIOUS: {
    label: 'عبادات وأذكار',
    colorHex: '#7C5CC4',
    textClass: 'text-[#6948B3] dark:text-[#C5B0F2]',
    softBgClass: 'bg-[#F4F0FC] dark:bg-[#231B33]',
  },
  SKINCARE: {
    label: 'العناية الشخصية',
    colorHex: '#C94B7C',
    textClass: 'text-[#B3396A] dark:text-[#F29CBE]',
    softBgClass: 'bg-[#FCF1F5] dark:bg-[#2F1922]',
  },
  NUTRITION: {
    label: 'التغذية',
    colorHex: '#3B8A5E',
    textClass: 'text-[#2D6E49] dark:text-[#8AD4AA]',
    softBgClass: 'bg-[#EFF8F3] dark:bg-[#17281F]',
  },
  FITNESS: {
    label: 'اللياقة والحركة',
    colorHex: '#2F79B8',
    textClass: 'text-[#246399] dark:text-[#8BC2F0]',
    softBgClass: 'bg-[#EEF5FB] dark:bg-[#162431]',
  },
  WORK: {
    label: 'العمل والتركيز',
    colorHex: '#C26D1F',
    textClass: 'text-[#A35814] dark:text-[#F0B478]',
    softBgClass: 'bg-[#FCF4EC] dark:bg-[#2E2114]',
  },
  SLEEP: {
    label: 'النوم والراحة',
    colorHex: '#4F5AA8',
    textClass: 'text-[#424C94] dark:text-[#A5AFE8]',
    softBgClass: 'bg-[#F1F2FA] dark:bg-[#1B1E30]',
  },
  SELF_CARE: {
    label: 'العناية الذاتية',
    colorHex: '#258277',
    textClass: 'text-[#1D6B62] dark:text-[#84D4CA]',
    softBgClass: 'bg-[#EEF8F6] dark:bg-[#142725]',
  },
};

export const SKIN_TYPE_LABELS: Record<SkinType, string> = {
  normal: 'بشرة عادية',
  dry: 'بشرة جافة',
  oily: 'بشرة دهنية',
  combination: 'بشرة مختلطة',
  sensitive: 'بشرة حساسة',
};

export const USER_GOAL_LABELS: Record<UserGoal, string> = {
  maintain: 'الحفاظ على التوازن اليومي',
  glow: 'نضارة البشرة والعناية',
  fitness: 'النشاط واللياقة البدنية',
  focus: 'رفع الإنتاجية والتركيز',
  balance: 'السكينة وجودة النوم',
};

export const MOOD_LABELS_BY_GENDER: Record<Gender, Record<MoodOption, string>> = {
  female: {
    'هادئة': 'هادئة',
    'مركّزة': 'مركّزة',
    'نشيطة': 'نشيطة',
    'متأمّلة': 'متأمّلة',
    'متعبة': 'متعبة',
  },
  male: {
    'هادئة': 'هادئ',
    'مركّزة': 'مركّز',
    'نشيطة': 'نشيط',
    'متأمّلة': 'متأمّل',
    'متعبة': 'متعب',
  },
};

export function getMoodLabel(mood: MoodOption, gender?: Gender): string {
  const g: Gender = gender === 'female' ? 'female' : 'male';
  return MOOD_LABELS_BY_GENDER[g][mood] ?? mood;
}

/** إرجاع بيانات التصنيف بأمان سواء كان أساسياً أو مخصصاً */
export function resolveCategoryMeta(
  category: RoutineCategory,
  categories?: Record<string, CategoryConfig>
): CategoryConfig {
  if (categories && categories[category]) {
    return categories[category];
  }
  if (CATEGORY_META[category]) {
    return CATEGORY_META[category];
  }
  return CATEGORY_META.SELF_CARE;
}

export function getCategoryLabel(
  category: RoutineCategory,
  gender?: Gender,
  categories?: Record<string, CategoryConfig>
): string {
  if (categories && categories[category] && !CATEGORY_META[category]) {
    return categories[category].label;
  }
  if (gender === 'female') {
    if (category === 'SKINCARE') return 'العناية بالبشرة';
    if (category === 'SELF_CARE') return 'العناية الذاتية';
  }
  if (category === 'SKINCARE') return 'العناية الشخصية';
  if (category === 'SELF_CARE') return 'التطوير الذاتي';
  return resolveCategoryMeta(category, categories).label;
}

export function getUserGoalLabel(goal: UserGoal, gender?: Gender): string {
  if (goal === 'glow') {
    return gender === 'female' ? 'نضارة البشرة والعناية' : 'العناية الشخصية والمظهر';
  }
  return USER_GOAL_LABELS[goal] ?? goal;
}

export const DAY_LABELS_SHORT = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'] as const;
export const DAY_NAMES = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
] as const;

export function inferTimeBlock(time24: string): TimeBlock {
  const hour = Number(time24.split(':')[0] ?? 8);
  if (hour < 12) return 'morning';
  if (hour < 17) return 'midday';
  return 'evening';
}

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, delta: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + delta);
  return copy;
}

export function formatTimeArabic(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const suffix = h >= 12 ? 'م' : 'ص';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatDurationArabic(minutes: number): string {
  if (minutes >= 60 && minutes % 60 === 0) {
    const hrs = minutes / 60;
    return hrs === 1 ? 'ساعة' : `${hrs} ساعات`;
  }
  return `${minutes} د`;
}

export const DEFAULT_ROUTINES: RoutineItem[] = [
  {
    id: 'rt-fajr',
    title: 'صلاة الفجر',
    category: 'RELIGIOUS',
    block: 'morning',
    scheduledTime: '04:30',
    durationMinutes: 15,
    iconName: 'mosque',
    enabled: true,
    order: 1,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    steps: [
      { id: 'st-1', label: 'الوضوء بهدوء واستشعار بداية اليوم' },
      { id: 'st-2', label: 'سنة الفجر ركعتان ثم صلاة الفجر' },
    ],
    notes: 'بداية هادئة ومباركة ليومك قبل صخب الصباح.',
    createdAt: '2026-01-01T04:30:00.000Z',
  },
  {
    id: 'rt-morning-adhkar',
    title: 'أذكار الصباح',
    category: 'RELIGIOUS',
    block: 'morning',
    scheduledTime: '04:50',
    durationMinutes: 10,
    iconName: 'book',
    enabled: true,
    order: 2,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    steps: [
      { id: 'st-3', label: 'آية الكرسي والمعوذات ثلاثاً' },
      { id: 'st-4', label: 'سيد الاستغفار وأذكار التحصين والتوكل' },
    ],
    notes: 'سكينة للقلب وحفظ طوال اليوم.',
    createdAt: '2026-01-01T04:50:00.000Z',
  },
  {
    id: 'rt-quran',
    title: 'ورد القرآن',
    category: 'RELIGIOUS',
    block: 'morning',
    scheduledTime: '05:00',
    durationMinutes: 20,
    iconName: 'menu_book',
    enabled: true,
    order: 3,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    steps: [
      { id: 'st-5', label: 'تلاوة الورد اليومي بتمعّن وتدبّر' },
      { id: 'st-6', label: 'تدوين آية أو فائدة قريبة لقلبك' },
    ],
    notes: 'قليل دائم خير من كثير منقطع.',
    createdAt: '2026-01-01T05:00:00.000Z',
  },
  {
    id: 'rt-stretching',
    title: 'تمارين إطالة',
    category: 'FITNESS',
    block: 'morning',
    scheduledTime: '05:20',
    durationMinutes: 10,
    iconName: 'fitness',
    enabled: true,
    order: 4,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    steps: [
      { id: 'st-7', label: 'إطالة الرقبة والكتفين والظهر العلوي' },
      { id: 'st-8', label: 'تمارين مرونة الحوض والتنفس العميق' },
    ],
    notes: 'تنشّط الدورة الدموية وتخفف تيبّس النوم.',
    createdAt: '2026-01-01T05:20:00.000Z',
  },
  {
    id: 'rt-morning-skincare',
    title: 'روتين العناية الصباحي',
    category: 'SKINCARE',
    block: 'morning',
    scheduledTime: '06:00',
    durationMinutes: 15,
    iconName: 'face',
    enabled: true,
    order: 5,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    steps: [
      { id: 'st-9', label: 'غسول لطيف للوجه والانتعاش الصباحي' },
      { id: 'st-10', label: 'ترطيب مناسب والعناية اليومية' },
      { id: 'st-11', label: 'واقي شمس SPF 50 قبل الخروج' },
    ],
    notes: 'يُفضّل الانتظار دقيقة بين الخطوات لضمان امتصاص متجانس.',
    createdAt: '2026-01-01T06:00:00.000Z',
  },
  {
    id: 'rt-healthy-breakfast',
    title: 'فطور صحي',
    category: 'NUTRITION',
    block: 'morning',
    scheduledTime: '06:30',
    durationMinutes: 20,
    iconName: 'breakfast',
    enabled: true,
    order: 6,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    steps: [
      { id: 'st-12', label: 'كوب ماء فاتر قبل الوجبة' },
      { id: 'st-13', label: 'وجبة متوازنة من البروتين والألياف والدهون الصحية' },
    ],
    notes: 'يدعم استقرار الطاقة والتركيز طوال فترة الصباح.',
    createdAt: '2026-01-01T06:30:00.000Z',
  },
  {
    id: 'rt-work-pomodoro',
    title: 'عمل (بومودورو)',
    category: 'WORK',
    block: 'morning',
    scheduledTime: '08:00',
    durationMinutes: 240,
    iconName: 'work',
    enabled: true,
    order: 7,
    daysOfWeek: [0, 1, 2, 3, 4],
    steps: [
      { id: 'st-14', label: 'تحديد أهم 3 مهام ذات أولوية لليوم' },
      { id: 'st-15', label: 'جلسات تركيز 25 دقيقة + راحة 5 دقائق بدون هاتف' },
      { id: 'st-16', label: 'استراحة قصيرة وتجديد الماء كل ساعتين' },
    ],
    notes: 'يمكن استخدام مؤقّت بومودورو المدمج داخل نافذة المؤقّت لإنجاز عميق دون إرهاق.',
    createdAt: '2026-01-01T08:00:00.000Z',
  },
  {
    id: 'rt-evening-skincare',
    title: 'روتين العناية المسائي',
    category: 'SKINCARE',
    block: 'evening',
    scheduledTime: '20:00',
    durationMinutes: 15,
    iconName: 'face',
    enabled: true,
    order: 8,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    steps: [
      { id: 'st-17', label: 'تنظيف الوجه بلطف لإزالة شوائب اليوم' },
      { id: 'st-18', label: 'ترطيب مسائي مناسب قبل النوم' },
      { id: 'st-19', label: 'العناية المسائية بالوجه واليدين' },
    ],
    notes: 'تجفيف الوجه بمنشفة قطنية نظيفة بلطف.',
    createdAt: '2026-01-01T20:00:00.000Z',
  },
  {
    id: 'rt-evening-adhkar',
    title: 'أذكار المساء',
    category: 'RELIGIOUS',
    block: 'evening',
    scheduledTime: '20:30',
    durationMinutes: 10,
    iconName: 'book',
    enabled: true,
    order: 9,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    steps: [
      { id: 'st-20', label: 'تلاوة أذكار المساء بقلب حاضر' },
      { id: 'st-21', label: 'الاستغفار وحمد الله على نعم اليوم' },
    ],
    notes: 'ختام هادئ يبعث الطمأنينة قبل ساعات المساء.',
    createdAt: '2026-01-01T20:30:00.000Z',
  },
  {
    id: 'rt-bedtime',
    title: 'روتين ما قبل النوم',
    category: 'SLEEP',
    block: 'evening',
    scheduledTime: '21:30',
    durationMinutes: 30,
    iconName: 'bedtime',
    enabled: true,
    order: 10,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    steps: [
      { id: 'st-22', label: 'إبعاد الشاشات وتخفيف إضاءة الغرفة' },
      { id: 'st-23', label: 'كوب بابونج دافئ وتدوين 3 نقاط امتنان' },
      { id: 'st-24', label: 'تلاوة سورة الملك وأذكار النوم' },
    ],
    notes: 'يهيّئ الجهاز العصبي لنوم عميق واستيقاظ مريح لصلاة الفجر.',
    createdAt: '2026-01-01T21:30:00.000Z',
  },
];

export const ROUTINE_TEMPLATES: RoutineTemplate[] = [
  {
    id: 'tpl-duha-pause',
    title: 'صلاة الضحى واستراحة منتصف الصباح',
    block: 'morning',
    category: 'RELIGIOUS',
    scheduledTime: '10:30',
    durationMinutes: 10,
    iconName: 'mosque',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    steps: [
      'أداء ركعتين أو أربع ركعات ضحى بهدوء',
      'إراحة العينين عن الشاشات وشرب كوب ماء',
    ],
    notes: 'تجدد البركة والنشاط في منتصف ساعات الصباح.',
    summary: 'استراحة روحانية قصيرة تعيد التوازن بين جلسات العمل.',
  },
  {
    id: 'tpl-hair-oiling',
    title: 'عناية أسبوعية بالشعر والماسك',
    block: 'evening',
    category: 'SELF_CARE',
    scheduledTime: '18:30',
    durationMinutes: 40,
    iconName: 'self_care',
    daysOfWeek: [5],
    steps: [
      'تدليك فروة الرأس بلطف لمدة 5 دقائق',
      'توزيع زيت أو ماسك مغذّي للأطراف لمدة 30 دقيقة',
      'غسل لطيف وتجفيف بمنشفة مايكروفايبر',
    ],
    notes: 'طقس أسبوعي مريح يوم الجمعة لاستعادة حيوية الشعر.',
    summary: 'جلسة أسبوعية لتغذية الشعر والاسترخاء في نهاية الأسبوع.',
  },
  {
    id: 'tpl-afternoon-walk',
    title: 'مشي خفيف بعد العصر',
    block: 'midday',
    category: 'FITNESS',
    scheduledTime: '16:30',
    durationMinutes: 25,
    iconName: 'fitness',
    daysOfWeek: [0, 2, 4, 6],
    steps: [
      'ارتداء حذاء مريح وحمل زجاجة ماء',
      'مشي متواصل لمدة 25 دقيقة في الهواء الطلق',
    ],
    notes: 'يحسّن المزاج ويساعد على جودة النوم ليلاً.',
    summary: 'نشاط بدني لطيف يكسر خمول ما بعد الظهيرة.',
  },
  {
    id: 'tpl-weekly-plan',
    title: 'تخطيط الأسبوع وتجهيز المساحة',
    block: 'evening',
    category: 'SELF_CARE',
    scheduledTime: '19:00',
    durationMinutes: 30,
    iconName: 'self_care',
    daysOfWeek: [6],
    steps: [
      'ترتيب المكتب وتجهيز ملابس الأحد',
      'مراجعة المواعيد والأولويات للأسبوع القادم',
      'تجهيز قائمة التسوق الصحية',
    ],
    notes: 'نصف ساعة يوم السبت تمنحك أسبوعاً مرتباً وخالياً من التوتر.',
    summary: 'مراجعة أسبوعية هادئة لبداية أسبوع منظّمة ومريحة.',
  },
];

export interface PhaseGuidance {
  phase: CyclePhase;
  label: string;
  dayRange: string;
  energyNote: string;
  movementTip: string;
  skincareTip: string;
  nourishmentTip: string;
  accentTextClass: string;
  surfaceTintClass: string;
}

export const PHASE_GUIDANCE: Record<CyclePhase, PhaseGuidance> = {
  menstrual: {
    phase: 'menstrual',
    label: 'مرحلة الحيض',
    dayRange: 'الأيام 1–5',
    energyNote: 'طاقة منخفضة بشكل طبيعي — امنحي نفسك الدفء والنوم المبكر وروتيناً لطيفاً.',
    movementTip: 'إطالات أرضية خفيفة، مشي هادئ، وتنفس عميق دون مجهود شاق.',
    skincareTip: 'ركّزي على الترطيب العميق ودعم حاجز البشرة وتجنّبي المقشّرات القوية.',
    nourishmentTip: 'وجبات دافئة غنية بالحديد، شاي الزنجبيل أو القرفة، وتعويض السوائل.',
    accentTextClass: 'text-[#8F2443] dark:text-[#F09BB4]',
    surfaceTintClass: 'bg-[#FDF4F6] dark:bg-[#2A171D]',
  },
  follicular: {
    phase: 'follicular',
    label: 'المرحلة الجريبية',
    dayRange: 'الأيام 6–13',
    energyNote: 'طاقة متصاعدة وذهن صافٍ — وقت مثالي للبدء بعادات جديدة وإنجاز المهام الإبداعية.',
    movementTip: 'ارفعِي وتيرة الحركة تدريجياً بتمارين المقاومة أو البيلاتس أو المشي السريع.',
    skincareTip: 'تستجيب البشرة جيداً لفيتامين سي والتقشير اللطيف والترطيب المتوازن.',
    nourishmentTip: 'خضروات ورقية طازجة، بروتينات خفيفة، وأطعمة مخمّرة لدعم النشاط.',
    accentTextClass: 'text-[#2B644D] dark:text-[#8CD2B3]',
    surfaceTintClass: 'bg-[#F2F8F5] dark:bg-[#15251E]',
  },
  ovulatory: {
    phase: 'ovulatory',
    label: 'مرحلة الإباضة',
    dayRange: 'الأيام 14–16',
    energyNote: 'ذروة الحيوية والتواصل — مناسبة للاجتماعات المهمة والمهام التي تتطلب طاقة عالية.',
    movementTip: 'تمارين نشيطة متوسطة إلى عالية الشدة مع شرب كمية كافية من الماء.',
    skincareTip: 'حافظي على نقاء المسام بالتنظيف المسائي المزدوج وواقي الشمس الخفيف.',
    nourishmentTip: 'توتيات ومضادات أكسدة، ألياف طبيعية، ووجبات منعشة خفيفة.',
    accentTextClass: 'text-[#6B2D5C] dark:text-[#DBA3CE]',
    surfaceTintClass: 'bg-[#F8F2F6] dark:bg-[#271824]',
  },
  luteal: {
    phase: 'luteal',
    label: 'المرحلة الأصفرية',
    dayRange: 'الأيام 17–28',
    energyNote: 'تركيز هادئ يتجه تدريجياً نحو الراحة — حافظي على حدود المساء وبسّطي جدولك.',
    movementTip: 'تحوّلي تدريجياً إلى تمارين قوة معتدلة، إطالة، أو مشي مسائي مريح.',
    skincareTip: 'هدّئي إفراز الدهون بالنياسيناميد واحرصي على نظافة غطاء الوسادة.',
    nourishmentTip: 'كربوهيدرات معقّدة، مصادر المغنيسيوم، وبابونج دافئ قبل النوم.',
    accentTextClass: 'text-[#8A5114] dark:text-[#E6B87A]',
    surfaceTintClass: 'bg-[#FBF6EE] dark:bg-[#272015]',
  },
};

export function calculateCycleDay(
  lastPeriodStart: string,
  cycleLength: number,
  targetDate: Date
): {
  cycleDay: number;
  phase: CyclePhase;
  daysUntilNext: number;
} {
  const start = new Date(`${lastPeriodStart}T00:00:00`);
  const target = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    targetDate.getDate()
  );
  const diffMs = target.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const safeLen = Math.max(21, Math.min(40, cycleLength || 28));
  const mod = ((diffDays % safeLen) + safeLen) % safeLen;
  const cycleDay = mod + 1;
  const daysUntilNext = safeLen - mod;

  let phase: CyclePhase = 'luteal';
  if (cycleDay <= 5) {
    phase = 'menstrual';
  } else if (cycleDay <= Math.round(safeLen * 0.46)) {
    phase = 'follicular';
  } else if (cycleDay <= Math.round(safeLen * 0.57)) {
    phase = 'ovulatory';
  } else {
    phase = 'luteal';
  }

  return { cycleDay, phase, daysUntilNext };
}

export function buildInitialState(initialGender: Gender = 'male'): RoutineStoreState {
  const isFemale = initialGender === 'female';
  const today = new Date();
  const todayKey = toDateKey(today);
  const logs: Record<string, DailyLog> = {};

  const sampleReflections = [
    'صلاة الفجر وأذكار الصباح منحتني هدوءاً جميلاً قبل بدء مهام العمل.',
    'الالتزام بجلسات بومودورو ساعدني على إنهاء التقرير دون تشتت.',
    'تمارين الإطالة الصباحية خفّفت توتر الكتفين بشكل واضح.',
    'حافظت على روتين العناية المسائي ونمت مبكراً بساعة كاملة.',
    'يوم هادئ ومتوازن — ورد القرآن بعد الفجر كان أجمل ما في اليوم.',
    'شرب الماء بانتظام مع الفطور الصحي حافظ على نشاطي حتى المساء.',
  ];
  const sampleMoods: DailyLog['mood'][] = [
    'هادئة',
    'مركّزة',
    'نشيطة',
    'متأمّلة',
    'هادئة',
    'مركّزة',
  ];

  for (let i = 6; i >= 1; i--) {
    const d = addDays(today, -i);
    const key = toDateKey(d);
    const dow = d.getDay();
    const scheduled = DEFAULT_ROUTINES.filter(
      (r) => r.enabled && r.daysOfWeek.includes(dow)
    );
    const completeCount =
      i === 3 ? Math.max(4, scheduled.length - 3) : Math.max(6, scheduled.length - (i % 2));
    const completedIds = scheduled.slice(0, completeCount).map((r) => r.id);

    logs[key] = {
      dateKey: key,
      completedRoutineIds: completedIds,
      skippedRoutineIds: [],
      postponedRoutineIds: [],
      completedTimestamps: {},
      completedStepIds: {},
      waterGlasses: 6 + (i % 3),
      waterGoal: 8,
      mood: sampleMoods[i - 1],
      energyLevel: i === 3 ? 3 : 4,
      reflection: sampleReflections[i - 1],
    };
  }

  // Seed today with Fajr, Morning Adhkar, and Quran completed
  logs[todayKey] = {
    dateKey: todayKey,
    completedRoutineIds: ['rt-fajr', 'rt-morning-adhkar', 'rt-quran'],
    skippedRoutineIds: [],
    postponedRoutineIds: [],
    completedTimestamps: {
      'rt-fajr': Date.now() - 1000 * 60 * 180,
      'rt-morning-adhkar': Date.now() - 1000 * 60 * 160,
      'rt-quran': Date.now() - 1000 * 60 * 135,
    },
    completedStepIds: {
      'rt-fajr': ['st-1', 'st-2'],
      'rt-morning-adhkar': ['st-3', 'st-4'],
      'rt-quran': ['st-5', 'st-6'],
    },
    waterGlasses: 3,
    waterGoal: 8,
    mood: 'هادئة',
    energyLevel: 4,
    reflection: '',
  };

  const selfCareActivities: Record<string, SelfCareActivityItem[]> = {};
  const journalEntries: Record<string, JournalEntryItem> = {};

  selfCareActivities[todayKey] = [
    { id: 1, date: todayKey, title: 'قراءة 10 صفحات', emoji: '📖', category: 'MIND', completed: true, order: 1 },
    { id: 2, date: todayKey, title: 'تنفس عميق 5 دقائق', emoji: '🧘', category: 'SOUL', completed: true, order: 2 },
    { id: 3, date: todayKey, title: 'مشي في الهواء الطلق', emoji: '🌳', category: 'BODY', completed: false, order: 3 },
    { id: 4, date: todayKey, title: 'وقت بدون شاشة (30 د)', emoji: '📵', category: 'MIND', completed: false, order: 4 },
    { id: 5, date: todayKey, title: 'هواية مفضلة', emoji: '🎨', category: 'HOBBY', completed: false, order: 5 },
    { id: 6, date: todayKey, title: 'تواصل مع الأصدقاء والأهل', emoji: '💬', category: 'SOCIAL', completed: false, order: 6 },
  ];

  journalEntries[todayKey] = {
    date: todayKey,
    mood: 'GOOD',
    gratitude1: 'نعمة العافية وصلاة الفجر',
    gratitude2: 'جلسة هادئة مع قهوة الصباح',
    gratitude3: 'إنجاز مهام العمل بتركيز',
    reflection: 'يوم جميل ومبارك، شعرت فيه بالسكينة والحمد لله على نعمته.',
    createdAt: Date.now() - 1000 * 3600,
    updatedAt: Date.now(),
  };

  return {
    user: {
      name: 'المستخدم',
      username: 'admin',
      phone: '',
      pin: '',
      gender: initialGender,
      accountSetupCompleted: false,
      age: 26,
      city: 'الرياض',
      skinType: 'normal',
      goal: 'maintain',
      wakeUpTime: '04:30',
      sleepTime: '22:30',
      cycleTrackingEnabled: isFemale,
    },
    routines: DEFAULT_ROUTINES,
    logs,
    cycle: {
      lastPeriodStart: toDateKey(addDays(today, -10)),
      cycleLengthDays: 28,
      periodLengthDays: 5,
    },
    preferences: {
      theme: 'light',
      language: 'ar',
      dailyWaterGoal: 8,
      notificationsEnabled: false,
      dndFrom: '22:00',
      dndTo: '04:00',
      waterReminderEnabled: true,
      waterReminderIntervalHours: 2,
      routineReminderEnabled: true,
      routineReminderTime: '08:00',
      workoutReminderEnabled: false,
      workoutReminderTime: '17:00',
      tasbeehSoundEnabled: true,
      tasbeehHapticEnabled: true,
    },
    categories: CATEGORY_META,
    selfCareActivities,
    journalEntries,
    workoutLogs: [],
    focusSessions: [],
  };
}

/** حساب سلسلة الأيام المتتالية لإنجاز الروتين من السجلات المحفوظة */
export function calculateRoutineStreak(
  logs: Record<string, DailyLog>,
  routines: RoutineItem[]
): number {
  const enabledRoutines = routines.filter((r) => r.enabled);
  if (enabledRoutines.length === 0) return 0;

  let streak = 0;
  const today = new Date();

  for (let offset = 0; offset < 365; offset++) {
    const d = addDays(today, -offset);
    const key = toDateKey(d);
    const log = logs[key];
    const dow = d.getDay();
    const scheduled = enabledRoutines.filter((r) => r.daysOfWeek.includes(dow));
    const completedCount = log
      ? scheduled.filter((r) => log.completedRoutineIds.includes(r.id)).length
      : 0;

    // اليوم الحالي لا يكسر السلسلة إذا لم ينتهِ بعد ولم تُنجز نصف المهام بعد
    if (offset === 0 && completedCount === 0) {
      continue;
    }

    if (scheduled.length > 0 && completedCount > 0) {
      streak += 1;
    } else if (offset > 0) {
      break;
    }
  }

  return streak;
}

/** حساب سلسلة أيام الامتنان والتدوين المتواصلة */
export function calculateGratitudeStreak(
  journalEntries: Record<string, JournalEntryItem>,
  logs: Record<string, DailyLog>
): number {
  let streak = 0;
  const today = new Date();

  for (let offset = 0; offset < 365; offset++) {
    const d = addDays(today, -offset);
    const key = toDateKey(d);
    const j = journalEntries[key];
    const l = logs[key];
    const hasEntry = Boolean(
      (j && (j.gratitude1?.trim() || j.reflection?.trim())) ||
        (l && l.reflection?.trim())
    );

    if (offset === 0 && !hasEntry) {
      continue;
    }
    if (hasEntry) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
}
