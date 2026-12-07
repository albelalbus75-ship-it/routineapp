import { AllahName, Hadith, IslamicEvent, KnowledgeArticle, SpiritualSectionType } from '../types/spiritual';

export interface SpiritualSectionMeta {
  id: SpiritualSectionType;
  title: string;
  subtitle: string;
  emoji: string;
  colorHex: string;
}

export const SPIRITUAL_SECTIONS: SpiritualSectionMeta[] = [
  { id: 'quran', title: 'المصحف الشريف', subtitle: '114 سورة كاملة بالرسم العثماني', emoji: '📖', colorHex: '#26A69A' },
  { id: 'adhkar', title: 'الأذكار اليومية', subtitle: 'أذكار الصباح والمساء بالعداد', emoji: '📿', colorHex: '#9F7AEA' },
  { id: 'hisn', title: 'حصن المسلم', subtitle: 'أذكار الكتاب والسنة مصنفة وبالبحث', emoji: '🛡️', colorHex: '#0D9488' },
  { id: 'prayer', title: 'الصلاة والمواقيت', subtitle: 'مواقيت وأذان وقبلة', emoji: '🕌', colorHex: '#5C6BC0' },
  { id: 'calendar', title: 'التقويم الهجري', subtitle: 'التاريخ الهجري والمناسبات', emoji: '📅', colorHex: '#AB47BC' },
  { id: 'goals', title: 'أهدافي الإيمانية', subtitle: 'تتبع الصلوات والختم والأذكار', emoji: '🎯', colorHex: '#EC407A' },
  { id: 'hadith', title: 'الحديث النبوي', subtitle: '30 حديثًا في 5 مجموعات', emoji: '📜', colorHex: '#FB8C00' },
  { id: 'asma', title: 'أسماء الله الحسنى', subtitle: '99 اسمًا مع المعاني', emoji: '✨', colorHex: '#FFB74D' },
  { id: 'knowledge', title: 'العلم الشرعي', subtitle: 'فقه وسيرة وعقيدة', emoji: '📚', colorHex: '#66BB6A' },
  { id: 'events', title: 'المناسبات الإسلامية', subtitle: 'تقويم هجري وأيام مباركة', emoji: '🌙', colorHex: '#42A5F5' },
];

export const HADITH_DATA: Hadith[] = [
  {
    id: 'f1',
    text: 'بُنِيَ الإِسْلاَمُ عَلَى خَمْسٍ: شَهَادَةِ أَنْ لاَ إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامِ الصَّلاَةِ، وَإِيتَاءِ الزَّكَاةِ، وَالْحَجِّ، وَصَوْمِ رَمَضَانَ.',
    narrator: 'عبد الله بن عمر',
    source: 'صحيح البخاري - 8',
    category: 'FAITH',
    explanation: 'أركان الإسلام الخمسة هي أساس الدين وبناؤه العظيم.',
  },
  {
    id: 'f2',
    text: 'الإِيمَانُ بِضْعٌ وَسِتُّونَ شُعْبَةً، فَأَفْضَلُهَا قَوْلُ لاَ إِلَهَ إِلَّا اللَّهُ، وَأَدْنَاهَا إِمَاطَةُ الأَذَى عَنِ الطَّرِيقِ، وَالْحَيَاءُ شُعْبَةٌ مِنَ الإِيمَانِ.',
    narrator: 'أبو هريرة',
    source: 'صحيح مسلم - 35',
    category: 'FAITH',
  },
  {
    id: 'f3',
    text: 'لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ.',
    narrator: 'أنس بن مالك',
    source: 'صحيح البخاري - 13',
    category: 'FAITH',
    explanation: 'الإيمان الكامل يقتضي محبة الخير للمؤمنين كما يحبه المرء لنفسه.',
  },
  {
    id: 'm1',
    text: 'إِنَّمَا بُعِثْتُ لِأُتَمِّمَ صَالِحَ الأَخْلاَقِ.',
    narrator: 'أبو هريرة',
    source: 'مسند أحمد - 8952',
    category: 'MANNERS',
    explanation: 'الغاية الأساسية من البعثة النبوية هي إتمام مكارم الأخلاق.',
  },
  {
    id: 'm2',
    text: 'أَكْمَلُ الْمُؤْمِنِينَ إِيمَانًا أَحْسَنُهُمْ خُلُقًا.',
    narrator: 'أبو هريرة',
    source: 'سنن الترمذي - 1162',
    category: 'MANNERS',
  },
  {
    id: 'w1',
    text: 'الصَّلَوَاتُ الْخَمْسُ، وَالْجُمُعَةُ إِلَى الْجُمُعَةِ، وَرَمَضَانُ إِلَى رَمَضَانَ، مُكَفِّرَاتٌ مَا بَيْنَهُنَّ إِذَا اجْتُنِبَتِ الْكَبَائِرُ.',
    narrator: 'أبو هريرة',
    source: 'صحيح مسلم - 233',
    category: 'WORSHIP',
  },
  {
    id: 'w2',
    text: 'أَقْرَبُ مَا يَكُونُ الْعَبْدُ مِنْ رَبِّهِ وَهُوَ سَاجِدٌ، فَأَكْثِرُوا الدُّعَاءَ.',
    narrator: 'أبو هريرة',
    source: 'صحيح مسلم - 482',
    category: 'WORSHIP',
  },
  {
    id: 's1',
    text: 'الْمُسْلِمُ أَخُو الْمُسْلِمِ، لاَ يَظْلِمُهُ وَلاَ يَخْذُلُهُ.',
    narrator: 'عبد الله بن عمر',
    source: 'صحيح البخاري - 2442',
    category: 'SOCIAL',
  },
  {
    id: 'h1',
    text: 'إِنَّ اللَّهَ جَمِيلٌ يُحِبُّ الْجَمَالَ، وَيُحِبُّ مَعَالِيَ الأَخْلاَقِ، وَيَكْرَهُ سَفْسَافَهَا.',
    narrator: 'عبد الله بن مسعود',
    source: 'صحيح مسلم - 91',
    category: 'HEART',
  },
];

export const ASMA_ALLAH_DATA: AllahName[] = [
  { number: 1, arabic: 'الرَّحْمَنُ', transliteration: 'Ar-Rahman', meaning: 'الرحمن بجميع خلقه في الدنيا وبالمؤمنين في الآخرة' },
  { number: 2, arabic: 'الرَّحِيمُ', transliteration: 'Ar-Raheem', meaning: 'الرحيم بالمؤمنين رحمة خاصّة' },
  { number: 3, arabic: 'الْمَلِكُ', transliteration: 'Al-Malik', meaning: 'الملك الحق المسيطر على الملكوت' },
  { number: 4, arabic: 'الْقُدُّوسُ', transliteration: 'Al-Quddus', meaning: 'المنزه عن كل نقص وعيب' },
  { number: 5, arabic: 'السَّلَامُ', transliteration: 'As-Salam', meaning: 'الذي سلم من كل عيب وسلامة عباده منه' },
  { number: 6, arabic: 'الْمُؤْمِنُ', transliteration: "Al-Mu'min", meaning: 'المنزه عن الظلم والمصدق لرسله' },
  { number: 7, arabic: 'الْمُهَيْمِنُ', transliteration: 'Al-Muhaymin', meaning: 'الرقيب الحافظ لكل شيء' },
  { number: 8, arabic: 'الْعَزِيزُ', transliteration: 'Al-Aziz', meaning: 'القوي المنيع الذي لا يُغلب' },
  { number: 9, arabic: 'الْجَبَّارُ', transliteration: 'Al-Jabbar', meaning: 'الذي يجبر الكسير ويُنفذ مشيئته' },
  { number: 10, arabic: 'الْمُتَكَبِّرُ', transliteration: 'Al-Mutakabbir', meaning: 'المتعالي عن صفات الخلق' },
  { number: 11, arabic: 'الْخَالِقُ', transliteration: 'Al-Khaliq', meaning: 'المقدر والموجد للأشياء من العدم' },
  { number: 12, arabic: 'الْبَارِئُ', transliteration: "Al-Bari'", meaning: 'المنشئ المخترع للخلائق بلا مثال سابق' },
  { number: 13, arabic: 'الْمُصَوِّرُ', transliteration: 'Al-Musawwir', meaning: 'المصور للخلائق كيف شاء' },
  { number: 14, arabic: 'الْغَفَّارُ', transliteration: 'Al-Ghaffar', meaning: 'الكثير المغفرة لذنوب عباده سترًا وتجاوزًا' },
  { number: 15, arabic: 'الْقَهَّارُ', transliteration: 'Al-Qahhar', meaning: 'الذي قهر كل شيء ودان له الخلائق' },
  { number: 68, arabic: 'الصَّمَدُ', transliteration: 'As-Samad', meaning: 'الذي تصمد إليه الخلائق في حاجاتها' },
  { number: 112, arabic: 'الْوَاحِدُ', transliteration: 'Al-Wahid', meaning: 'الفرد الذي لا شريك له' },
];

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'k1',
    title: 'أركان الإسلام الخمسة',
    summary: 'الشهادتان، الصلاة، الزكاة، الصوم، الحج',
    content: 'بُني الإسلام على خمسة أركان عظيمة:\n\n1. شهادة أن لا إله إلا الله وأن محمدًا رسول الله\n2. إقامة الصلاة في أوقاتها\n3. إيتاء الزكاة لمستحقيها\n4. صوم شهر رمضان\n5. حج البيت الحرام لمن استطاع إليه سبيلًا',
    category: 'FIQH',
    emoji: '🕌',
  },
  {
    id: 'k2',
    title: 'أركان الإيمان الستة',
    summary: 'الإيمان بالله وملائكته وكتبه ورسله واليوم الآخر والقدر',
    content: 'الإيمان هو التصديق الجازم بأصول الإيمان الستة:\n\n1. الإيمان بالله تعالى\n2. الإيمان بملائكته الكرام\n3. الإيمان بكتبه السماوية المنزلة\n4. الإيمان برسله أجمعين\n5. الإيمان باليوم الآخر والحساب\n6. الإيمان بالقدر خيره وشره',
    category: 'AQEEDAH',
    emoji: '🕋',
  },
  {
    id: 'k3',
    title: 'الوضوء: فرائضه وسننه',
    summary: 'تعلم صفة الوضوء الصحيحة وشروط صحته',
    content: 'فرائض الوضوء الستة:\n1. غسل الوجه (مع المضمضة والاستنشاق)\n2. غسل اليدين إلى المرفقين\n3. مسح الرأس (مع الأذنين)\n4. غسل الرجلين إلى الكعبين\n5. الترتيب\n6. الموالاة (التتابع في الغسل)',
    category: 'FIQH',
    emoji: '💧',
  },
  {
    id: 'k4',
    title: 'مولد النبي ﷺ ونشأته',
    summary: 'وُلِد بمكة في عام الفيل وتوفي بالمدينة',
    content: 'وُلد النبي محمد ﷺ في مكة المكرمة يوم الإثنين 12 ربيع الأول عام الفيل (570م). تُوفي أبوه عبد الله قبل ولادته، وتوفيت أمه آمنة وهو ابن ست سنين، فكفله جده عبد المطلب ثم عمه أبو طالب. عُرف بالصادق الأمين قبل البعثة.',
    category: 'SEERAH',
    emoji: '🌙',
  },
  {
    id: 'k5',
    title: 'أهمية الذكر وطمأنينة القلب',
    summary: 'كيف يغذي الذكر الروح ويجلب السكينة',
    content: 'الذكر هو غذاء الروح وسبيل الطمأنينة الكبرى. قال الله تعالى: ﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾. وأفضل الأوقات لأذكار الصباح والمساء هي بعد صلاة الفجر وبعد صلاة العصر.',
    category: 'TAZKIYAH',
    emoji: '📿',
  },
];

export const ISLAMIC_EVENTS: IslamicEvent[] = [
  { title: 'رأس السنة الهجرية', hijriDate: '1 محرم', description: 'بداية العام الهجري الجديد واستحضار العِبر', emoji: '🌙', type: 'HOLIDAY' },
  { title: 'يوم عاشوراء', hijriDate: '10 محرم', description: 'صيام يوم عاشوراء يكفر السنة الماضية', emoji: '🤲', type: 'BLESSED' },
  { title: 'المولد النبوي', hijriDate: '12 ربيع الأول', description: 'ذكرى مولد خاتم الأنبياء والمرسلين ﷺ', emoji: '🕌', type: 'HISTORIC' },
  { title: 'بداية شهر رمضان المبارك', hijriDate: '1 رمضان', description: 'شهر الصيام والقرآن وليلة القدر', emoji: '🌙', type: 'WORSHIP' },
  { title: 'عيد الفطر المبارك', hijriDate: '1 شوال', description: 'يوم الجائزة والفرح بأداء العبادة', emoji: '🎉', type: 'HOLIDAY' },
  { title: 'يوم عرفة', hijriDate: '9 ذو الحجة', description: 'الحج أكبر الأركان وصيامه يكفر سنتين', emoji: '🕋', type: 'WORSHIP' },
  { title: 'عيد الأضحى المبارك', hijriDate: '10 ذو الحجة', description: 'أيام التشريق والأضحية والتقرب إلى الله', emoji: '🐑', type: 'HOLIDAY' },
];
