import { Gender } from '../types/routine';
import type { AppLanguage } from '../i18n/translations';

export interface GenderMeta {
  code: Gender;
  label: string;
  emoji: string;
  summary: string;
}

export const GENDER_OPTIONS: GenderMeta[] = [
  {
    code: 'female',
    label: 'أنثى',
    emoji: '🌸',
    summary: 'بشرة • جمال • دورة • لياقة لطيفة',
  },
  {
    code: 'male',
    label: 'ذكر',
    emoji: '🌿',
    summary: 'رياضة • بناء عضلي • قوة • عناية',
  },
];

export const GENDER_OPTIONS_EN: GenderMeta[] = [
  {
    code: 'female',
    label: 'Female',
    emoji: '🌸',
    summary: 'Skincare • Beauty • Cycle • Gentle Fitness',
  },
  {
    code: 'male',
    label: 'Male',
    emoji: '🌿',
    summary: 'Fitness • Strength • Focus • Grooming',
  },
];

export function getGenderOptions(lang: AppLanguage = 'ar'): GenderMeta[] {
  return lang === 'en' ? GENDER_OPTIONS_EN : GENDER_OPTIONS;
}

export interface GenderTheme {
  gender: Gender;
  appName: string;
  tagline: string;
  emoji: string;
  primaryColor: string;
  primaryHoverColor: string;
  secondaryColor: string;
  skincareTitle: string;
  skincareSubtitle: string;
  selfCareTitle: string;
  fitnessTitle: string;
  fitnessSubtitle: string;
  nutritionTitle: string;
  nutritionSubtitle: string;
  greetingText: string;
  showCycleTracking: boolean;
  showBeautyRoutine: boolean;
  showGroomingRoutine: boolean;
  showIntenseFitness: boolean;
  motivationalQuotes: string[];
}

export const GENDER_THEMES: Record<Gender, GenderTheme> = {
  female: {
    gender: 'female',
    appName: 'Routine Her',
    tagline: 'روتينكِ اليومي المتناغم',
    emoji: '🌸',
    primaryColor: '#F06292',
    primaryHoverColor: '#D84B7A',
    secondaryColor: '#9F7AEA',
    skincareTitle: 'البشرة والجمال',
    skincareSubtitle: 'روتين صباحي ومسائي وأسبوعي',
    selfCareTitle: 'العناية الذاتية',
    fitnessTitle: 'الرياضة واللياقة',
    fitnessSubtitle: 'يوغا، بيلاتس، كارديو خفيف وتنسيق القوام',
    nutritionTitle: 'التغذية الصحية',
    nutritionSubtitle: 'توازن ووجبات خفيفة',
    greetingText: 'مرحبًا بعودتكِ 🌸',
    showCycleTracking: true,
    showBeautyRoutine: true,
    showGroomingRoutine: false,
    showIntenseFitness: false,
    motivationalQuotes: [
      'أنتِ أقوى مما تظنين 💪',
      'كل خطوة صغيرة تصنع فرقًا 🌸',
      'توازنكِ اليومي هو سر إشراقتكِ ✨',
    ],
  },
  male: {
    gender: 'male',
    appName: 'Routine Pro',
    tagline: 'نظامك اليومي المتكامل',
    emoji: '🌿',
    primaryColor: '#42A5F5',
    primaryHoverColor: '#1E88E5',
    secondaryColor: '#26A69A',
    skincareTitle: 'العناية الشخصية',
    skincareSubtitle: 'حلاقة، شعر، ترطيب، عناية بالبشرة',
    selfCareTitle: 'التطوير الذاتي',
    fitnessTitle: 'الرياضة',
    fitnessSubtitle: 'مكتبة رياضية متكاملة',
    nutritionTitle: 'التغذية والبروتين',
    nutritionSubtitle: 'تغذية متوازنة وطاقة عالية',
    greetingText: 'مرحبًا بعودتك 🌿',
    showCycleTracking: false,
    showBeautyRoutine: false,
    showGroomingRoutine: true,
    showIntenseFitness: true,
    motivationalQuotes: [
      'الاستمرارية تصنع الفارق الحقيقي 🌿',
      'كل تمرين يبني نسخة أفضل منك 💪',
      'خطوة يومية ثابتة نحو الأفضل ✨',
    ],
  },
};

export const GENDER_THEMES_EN: Record<Gender, GenderTheme> = {
  female: {
    ...GENDER_THEMES.female,
    tagline: 'Your Harmonious Daily Ritual',
    skincareTitle: 'Skincare & Beauty',
    skincareSubtitle: 'Morning, evening & weekly care rituals',
    selfCareTitle: 'Self-Care',
    fitnessTitle: 'Fitness & Wellness',
    fitnessSubtitle: 'Yoga, pilates, gentle cardio & toning',
    nutritionTitle: 'Healthy Nutrition',
    nutritionSubtitle: 'Balanced meals & nourishing snacks',
    greetingText: 'Welcome back 🌸',
    motivationalQuotes: [
      'You are stronger than you think 💪',
      'Every small step creates lasting glow 🌸',
      'Daily balance is the secret to your radiance ✨',
    ],
  },
  male: {
    ...GENDER_THEMES.male,
    tagline: 'Your Complete Daily System',
    skincareTitle: 'Personal Grooming',
    skincareSubtitle: 'Grooming, hair, hydration & skincare',
    selfCareTitle: 'Self-Growth',
    fitnessTitle: 'Fitness',
    fitnessSubtitle: 'Complete workout & training library',
    nutritionTitle: 'Nutrition & Protein',
    nutritionSubtitle: 'Balanced fuel & steady energy',
    greetingText: 'Welcome back 🌿',
    motivationalQuotes: [
      'Consistency creates the real difference 🌿',
      'Every workout builds a stronger you 💪',
      'One focused step daily toward excellence ✨',
    ],
  },
};

export function getGenderTheme(
  gender?: Gender | string,
  lang: AppLanguage = 'ar'
): GenderTheme {
  const dict = lang === 'en' ? GENDER_THEMES_EN : GENDER_THEMES;
  return gender === 'female' ? dict.female : dict.male;
}
