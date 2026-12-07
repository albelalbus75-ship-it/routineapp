import { Gender } from '../types/routine';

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

export function getGenderTheme(gender?: Gender | string): GenderTheme {
  return gender === 'female' ? GENDER_THEMES.female : GENDER_THEMES.male;
}
