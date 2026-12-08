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
  {
    title: 'رأس السنة الهجرية',
    hijriDate: '1 محرم',
    description: 'بداية العام الهجري الجديد واستحضار العِبر من الهجرة النبوية الشريفة.',
    definition: 'أول أيام شهر الله المحرم وبداية التقويم الإسلامي القمري.',
    details:
      'يرتبط التقويم الهجري بحدث هجرة النبي محمد ﷺ وصحابته الكرام من مكة المكرمة إلى المدينة المنورة، وقد اعتمد الخليفة عمر بن الخطاب رضي الله عنه الهجرة مبدأً للتأريخ الإسلامي. شهر محرم من الأشهر الحرم الأربعة التي يُعظّم فيها الأجر.',
    recommendedDeeds: ['محاسبة النفس وتجديد النية', 'الإكثار من الصيام في شهر الله المحرم', 'قراءة سيرة الهجرة النبوية'],
    emoji: '🌙',
    type: 'HOLIDAY',
  },
  {
    title: 'يوم عاشوراء',
    hijriDate: '10 محرم',
    description: 'يوم عظيم نجّى الله فيه موسى عليه السلام وقومه، وصيامه يكفّر السنة الماضية.',
    definition: 'اليوم العاشر من شهر محرم، وهو من أعظم أيام الصيام المستحب بعد رمضان.',
    details:
      'صام النبي ﷺ يوم عاشوراء شكراً لله تعالى على نجاة نبي الله موسى عليه السلام وبني إسرائيل من فرعون، وقال ﷺ: «صيام يوم عاشوراء أحتسب على الله أن يكفّر السنة التي قبله»، ويُستحب صيام يوم تاسوعاء (9 محرم) معه.',
    recommendedDeeds: ['صيام يوم عاشوراء وتاسوعاء', 'التوسعة على الأهل والصدقة', 'الإكثار من الذكر والشكر لله'],
    emoji: '🤲',
    type: 'BLESSED',
  },
  {
    title: 'المولد النبوي الشريف',
    hijriDate: '12 ربيع الأول',
    description: 'ذكرى مولد خاتم الأنبياء والمرسلين سيدنا محمد ﷺ رحمةً للعالمين.',
    definition: 'ذكرى ميلاد النبي محمد بن عبد الله ﷺ في مكة المكرمة عام الفيل.',
    details:
      'وُلد النبي ﷺ في شهر ربيع الأول وكان مولده إيذاناً بنور الهداية والرحمة للبشرية جمعاء، كما قال تعالى: ﴿وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّلْعَالَمِينَ﴾. وهي محطة لتجديد محبته ﷺ واتباع سنته وأخلاقه.',
    recommendedDeeds: ['الإكثار من الصلاة والسلام على النبي ﷺ', 'مدارسة السيرة النبوية والشمائل المحمدية', 'الاقتداء بأخلاقه ﷺ في الرحمة والصدق'],
    emoji: '🕌',
    type: 'HISTORIC',
  },
  {
    title: 'ذكرى الإسراء والمعراج',
    hijriDate: '27 رجب',
    description: 'معجزة رحلة النبي ﷺ من المسجد الحرام إلى المسجد الأقصى ثم العروج إلى السماوات العُلا.',
    definition: 'المعجزة الربانية الكبرى التي فُرضت فيها الصلوات الخمس على الأمة الإسلامية.',
    details:
      'أُسرِي بالنبي ﷺ ليلاً من المسجد الحرام بمكة إلى المسجد الأقصى بالقدس، ثم عُرج به إلى سدرة المنتهى، وفيها فُرضت الصلاة لتكون معراج المؤمن وصلته اليومية المباشرة بربه عز وجل.',
    recommendedDeeds: ['تعظيم شأن الصلوات الخمس والمحافظة عليها', 'تلاوة مطلع سورة الإسراء والتفكر في آياتها', 'الدعاء لأهل المسجد الأقصى المبارك'],
    emoji: '✨',
    type: 'HISTORIC',
  },
  {
    title: 'ليلة النصف من شعبان',
    hijriDate: '15 شعبان',
    description: 'محطة إيمانية في شهر شعبان الذي تُرفع فيه الأعمال إلى الله عز وجل.',
    definition: 'ليلة الخامس عشر من شهر شعبان، شهر التهيئة القلبية والعبادية لاستقبال رمضان.',
    details:
      'كان النبي ﷺ يُكثر من الصيام في شهر شعبان لأنه شهر يغفل الناس عنه بين رجب ورمضان، وتُرفع فيه الأعمال إلى رب العالمين، وفي ليلة النصف منه يطّلع الله على خلقه فيغفر للمؤمنين إلا لمشاحن.',
    recommendedDeeds: ['إصلاح ذات البين وتصفية القلب من الشحناء', 'صيام الأيام البيض من شعبان', 'الإكثار من الاستغفار والدعاء'],
    emoji: '🕊️',
    type: 'BLESSED',
  },
  {
    title: 'بداية شهر رمضان المبارك',
    hijriDate: '1 رمضان',
    description: 'شهر الصيام والقيام ونزول القرآن، تُفتح فيه أبواب الجنة وتُصفّد الشياطين.',
    definition: 'الشهر التاسع في التقويم الهجري، وصيامه هو الركن الرابع من أركان الإسلام.',
    details:
      'شهر رمضان هو الشهر الذي أُنزل فيه القرآن هدىً للناس، جعله الله موسم الخيرات والعتق من النيران، يتنافس فيه المسلمون في الصيام وصلاة التراويح وختم القرآن وإطعام الطعام.',
    recommendedDeeds: ['الصيام إيماناً واحتساباً', 'صلاة التراويح وقيام الليل', 'تلاوة القرآن الكريم وتفطير الصائمين'],
    emoji: '🌙',
    type: 'WORSHIP',
  },
  {
    title: 'ذكرى غزوة بدر الكبرى',
    hijriDate: '17 رمضان',
    description: 'يوم الفرقان الذي أعزّ الله فيه الإسلام ونصر نبيه ﷺ والمؤمنين.',
    definition: 'أول معركة فاصلة في تاريخ الإسلام ووقعت في السابع عشر من رمضان للسنة الثانية للهجرة.',
    details:
      'سمّاها القرآن الكريم «يوم الفرقان» لأن الله فرّق فيها بين الحق والباطل، حيث نصر الله الفئة المؤمنة القليلة بقيادة النبي ﷺ على قريش، وتجلّت فيها معاني التوكل والدعاء والثبات.',
    recommendedDeeds: ['استحضار التوكل على الله واليقين بنصره', 'الإكثار من الدعاء في شهر رمضان', 'قراءة أحداث غزوة بدر من سورة الأنفال'],
    emoji: '⚔️',
    type: 'HISTORIC',
  },
  {
    title: 'ليلة القدر (العشر الأواخر)',
    hijriDate: '27 رمضان',
    description: 'ليلة مباركة خيرٌ من ألف شهر، تتنزل فيها الملائكة والروح بالسلام والبركة.',
    definition: 'أعظم ليالي العام وتُلتمس في الليالي الوترية من العشر الأواخر من شهر رمضان.',
    details:
      'قال الله تعالى: ﴿لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ﴾، أي أن العمل الصالح فيها خير من العمل في أكثر من ثلاث وثمانين سنة. وكان النبي ﷺ يشد المئزر ويحيي ليله ويوقظ أهله في العشر الأواخر التماساً لها.',
    recommendedDeeds: ['قيام الليل والاعتكاف', 'الإكثار من دعاء: اللهم إنك عفو تحب العفو فاعف عني', 'الصدقة وتلاوة القرآن في الليالي الوترية'],
    emoji: '🌟',
    type: 'WORSHIP',
  },
  {
    title: 'عيد الفطر المبارك',
    hijriDate: '1 شوال',
    description: 'يوم الجائزة والفرح والسرور بعد إتمام صيام شهر رمضان المبارك.',
    definition: 'العيد الأول للمسلمين في الأول من شهر شوال عقب إتمام فريضة صيام رمضان.',
    details:
      'شرع الله عيد الفطر فرحاً بفضله وشكرًا على التوفيق للصيام والقيام، وتجب قبله زكاة الفطر طُهرةً للصائم من اللغو والرفث وطُعمةً للمساكين، followed بصلاة العيد وصلة الأرحام.',
    recommendedDeeds: ['إخراج زكاة الفطر قبل صلاة العيد', 'التكبير وأداء صلاة العيد', 'صلة الأرحام وإدخال السرور على الأهل والأطفال'],
    emoji: '🎉',
    type: 'HOLIDAY',
  },
  {
    title: 'صيام الست من شوال',
    hijriDate: '2–7 شوال',
    description: 'من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر كله.',
    definition: 'سنة نبوية عظيمة بصيام ستة أيام متفرقة أو متتابعة خلال شهر شوال.',
    details:
      'قال النبي ﷺ: «من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر»، لأن الحسنة بعشر أمثالها فشهر رمضان بعشرة أشهر والستة أيام بشهرين، وهي علامة على قبول الطاعة والاستمرار عليها.',
    recommendedDeeds: ['صيام ستة أيام من شهر شوال', 'المواظبة على أوراد القرآن بعد رمضان', 'المداومة على النوافل'],
    emoji: '🌿',
    type: 'WORSHIP',
  },
  {
    title: 'عشر ذي الحجة المباركة',
    hijriDate: '1–9 ذو الحجة',
    description: 'أفضل أيام الدنيا التي أقسم الله بها في القرآن، والعمل الصالح فيها أحب إلى الله.',
    definition: 'الأيام العشرة الأولى من شهر ذي الحجة، موسم الحج والذكر والتكبير والعمل الصالح.',
    details:
      'قال النبي ﷺ: «ما من أيام العمل الصالح فيهن أحب إلى الله من هذه الأيام العشر»، وتجتمع فيها أمهات العبادات من صلاة وصيام وصدقة وحج وذكر لا تجتمع في غيرها.',
    recommendedDeeds: ['الإكثار من التكبير والتحميد والتهليل', 'صيام التسع الأُوَل ولا سيما يوم عرفة', 'الإكثار من الصدقة وبر الوالدين'],
    emoji: '🕋',
    type: 'BLESSED',
  },
  {
    title: 'يوم عرفة',
    hijriDate: '9 ذو الحجة',
    description: 'ركن الحج الأعظم ويوم العتق من النيران، وصيامه لغير الحاج يكفّر سنتين.',
    definition: 'اليوم التاسع من ذي الحجة حيث يقف الحجاج على صعيد عرفات، وهو أعظم أيام الدعاء.',
    details:
      'قال النبي ﷺ: «الحج عرفة»، وقال في فضل صيامه لغير الحاج: «صيام يوم عرفة أحتسب على الله أن يكفّر السنة التي قبله والسنة التي بعده»، وخير الدعاء دعاء يوم عرفة.',
    recommendedDeeds: ['صيام يوم عرفة لغير الحاج', 'التفرغ للدعاء والذكر عشية عرفة', 'الإكثار من قول: لا إله إلا الله وحده لا شريك له'],
    emoji: '🕋',
    type: 'WORSHIP',
  },
  {
    title: 'عيد الأضحى المبارك',
    hijriDate: '10 ذو الحجة',
    description: 'يوم النحر الأكبر وأيام التشريق، وذكرى فداء إسماعيل عليه السلام والتقرب إلى الله.',
    definition: 'العيد الكبير للمسلمين في العاشر من ذي الحجة ويستمر مع أيام التشريق الثلاثة.',
    details:
      'يحيي المسلمون في عيد الأضحى سنة أبينا إبراهيم عليه السلام بالتقرب إلى الله بذبح الأضاحي وتوزيعها على الفقراء والأهل، مع أداء صلاة العيد والتكبير في أيام التشريق التي هي أيام أكل وشرب وذكر لله.',
    recommendedDeeds: ['صلاة عيد الأضحى والتكبير في أيام التشريق', 'ذبح الأضحية وتوزيعها على الفقراء والأقارب', 'صلة الأرحام وتبادل التهاني'],
    emoji: '🐑',
    type: 'HOLIDAY',
  },
];

const SPIRITUAL_SECTIONS_EN: Record<SpiritualSectionType, { title: string; subtitle: string }> = {
  quran: { title: 'Holy Quran', subtitle: 'All 114 surahs in Uthmani script' },
  adhkar: { title: 'Daily Adhkar', subtitle: 'Morning & evening dhikr counter' },
  hisn: { title: 'Hisn Al-Muslim', subtitle: 'Classified supplications & search' },
  prayer: { title: 'Prayer Times', subtitle: 'Prayer schedule, Adhan & Qibla' },
  calendar: { title: 'Hijri Calendar', subtitle: 'Hijri dates & occasions' },
  goals: { title: 'Spiritual Goals', subtitle: 'Track prayers, khatmah & dhikr' },
  hadith: { title: 'Prophetic Hadith', subtitle: 'Curated hadiths across 5 topics' },
  asma: { title: 'Names of Allah', subtitle: '99 Beautiful Names & meanings' },
  knowledge: { title: 'Islamic Knowledge', subtitle: 'Fiqh, Seerah & Creed articles' },
  events: { title: 'Islamic Events', subtitle: 'Hijri calendar & blessed days' },
};

export function getLocalizedSpiritualSection(
  section: SpiritualSectionMeta,
  lang: 'ar' | 'en' = 'ar'
): SpiritualSectionMeta {
  if (lang !== 'en') return section;
  const en = SPIRITUAL_SECTIONS_EN[section.id];
  return en ? { ...section, ...en } : section;
}

const ISLAMIC_EVENTS_EN: Record<
  string,
  {
    title: string;
    hijriDate: string;
    description: string;
    definition: string;
    details: string;
    recommendedDeeds: string[];
  }
> = {
  'رأس السنة الهجرية': {
    title: 'Islamic New Year',
    hijriDate: '1 Muharram',
    description: 'Start of the new Hijri year and reflection on the Prophetic Hijrah.',
    definition: 'The first day of Muharram, marking the start of the Islamic lunar calendar.',
    details:
      'The Hijri calendar commemorates the migration (Hijrah) of Prophet Muhammad ﷺ and his companions from Makkah to Madinah. Muharram is one of the four sacred months in Islam in which good deeds carry multiplied reward.',
    recommendedDeeds: ['Self-reflection and renewing sincere intentions', 'Voluntary fasting during Allah’s month of Muharram', 'Reading the biography of the Hijrah'],
  },
  'يوم عاشوراء': {
    title: 'Day of Ashura',
    hijriDate: '10 Muharram',
    description: 'A blessed day on which Allah saved Prophet Musa (Moses); fasting expiates the past year.',
    definition: 'The 10th day of Muharram, one of the most virtuous voluntary fasting days after Ramadan.',
    details:
      'Prophet Muhammad ﷺ fasted on Ashura out of gratitude to Allah for saving Musa (AS) and his people, saying: "Fasting the Day of Ashura, I hope from Allah that it expiates the sins of the year before it." It is recommended to also fast the 9th (Tasu’a).',
    recommendedDeeds: ['Fasting the 9th and 10th of Muharram', 'Generosity to family and charity', 'Abundant dhikr and gratitude to Allah'],
  },
  'المولد النبوي الشريف': {
    title: 'Mawlid Al-Nabi',
    hijriDate: '12 Rabi Al-Awwal',
    description: 'Commemoration of the birth of the final Messenger, Prophet Muhammad ﷺ.',
    definition: 'Remembrance of the birth of Prophet Muhammad ﷺ in Makkah in the Year of the Elephant.',
    details:
      'Sent as a mercy to all worlds, the Prophet’s life and character represent the living example of the Quran. This occasion inspires believers to study his Seerah, revive his Sunnah, and embody his mercy and truthfulness.',
    recommendedDeeds: ['Sending abundant Salawat upon the Prophet ﷺ', 'Studying the Prophetic Seerah and character', 'Practicing mercy, honesty, and kindness'],
  },
  'ذكرى الإسراء والمعراج': {
    title: 'Isra and Mi’raj',
    hijriDate: '27 Rajab',
    description: 'The miraculous night journey from Makkah to Al-Aqsa and ascension to the heavens.',
    definition: 'The great miracle during which the five daily prayers were ordained.',
    details:
      'Prophet Muhammad ﷺ was taken by night from Al-Masjid Al-Haram to Al-Masjid Al-Aqsa and ascended through the heavens, where Allah prescribed the five daily prayers as the believer’s spiritual connection.',
    recommendedDeeds: ['Guarding the five daily prayers on time', 'Reflecting on Surah Al-Isra', 'Making dua for Al-Masjid Al-Aqsa'],
  },
  'ليلة النصف من شعبان': {
    title: 'Mid-Sha’ban',
    hijriDate: '15 Sha’ban',
    description: 'A spiritual milestone in Sha’ban, the month in which deeds are raised to Allah.',
    definition: 'The 15th of Sha’ban, a time of heart purification and preparation before Ramadan.',
    details:
      'The Prophet ﷺ fasted frequently in Sha’ban as annual deeds are raised to Allah during this month, and urged believers to forgive one another and purify their hearts.',
    recommendedDeeds: ['Reconciling relationships and clearing grudges', 'Fasting the White Days of Sha’ban', 'Abundant Istighfar and supplication'],
  },
  'بداية شهر رمضان المبارك': {
    title: 'Start of Ramadan',
    hijriDate: '1 Ramadan',
    description: 'The blessed month of fasting, night prayer, and the revelation of the Holy Quran.',
    definition: 'The 9th month of the Hijri calendar; fasting Ramadan is the fourth pillar of Islam.',
    details:
      'Ramadan is the month in which the Quran was revealed as guidance for humanity. The gates of Paradise are opened, and believers strive in fasting, Taraweeh prayers, charity, and Quran recitation.',
    recommendedDeeds: ['Fasting with faith and seeking reward', 'Praying Taraweeh and Qiyam al-Layl', 'Reciting Quran and feeding those who fast'],
  },
  'ذكرى غزوة بدر الكبرى': {
    title: 'Battle of Badr',
    hijriDate: '17 Ramadan',
    description: 'The Day of Criterion (Yawm Al-Furqan) when Allah granted victory to the believers.',
    definition: 'The first decisive battle in Islamic history, occurring on 17 Ramadan in 2 AH.',
    details:
      'Named Yawm Al-Furqan in the Quran, Badr demonstrated that sincere faith, supplication, and reliance on Allah bring victory even against overwhelming odds.',
    recommendedDeeds: ['Strengthening reliance (Tawakkul) on Allah', 'Earnest supplication during Ramadan', 'Reflecting on Surah Al-Anfal'],
  },
  'ليلة القدر (العشر الأواخر)': {
    title: 'Laylat Al-Qadr',
    hijriDate: '27 Ramadan',
    description: 'A blessed night better than a thousand months, sought in the last ten nights of Ramadan.',
    definition: 'The greatest night of the year, sought in the odd nights of the last ten days of Ramadan.',
    details:
      'Allah states in the Quran that Laylat Al-Qadr is better than a thousand months (over 83 years of worship). Angels descend with peace and blessings until dawn.',
    recommendedDeeds: ['Night prayer (Qiyam) and I’tikaf', 'Repeating: Allahumma innaka Afuwwun tuhibbul-afwa fa’fu anni', 'Charity and Quran recitation on odd nights'],
  },
  'عيد الفطر المبارك': {
    title: 'Eid Al-Fitr',
    hijriDate: '1 Shawwal',
    description: 'The day of reward, gratitude, and joy celebrating the completion of Ramadan.',
    definition: 'The first major Islamic festival on 1 Shawwal following the month of Ramadan.',
    details:
      'Muslims celebrate Allah’s blessing of completing the fast by giving Zakat Al-Fitr before the Eid prayer, gathering in Takbeer, and visiting family and neighbors.',
    recommendedDeeds: ['Paying Zakat Al-Fitr before Eid prayer', 'Chanting Takbeer and attending Eid prayer', 'Visiting family and spreading joy'],
  },
  'صيام الست من شوال': {
    title: 'Six Days of Shawwal',
    hijriDate: '2–7 Shawwal',
    description: 'Fasting Ramadan followed by six days of Shawwal equals the reward of fasting a full year.',
    definition: 'A recommended Sunnah of fasting any six days during the month of Shawwal.',
    details:
      'The Prophet ﷺ taught that whoever fasts Ramadan and follows it with six days of Shawwal receives the reward of fasting the entire year, as each good deed is multiplied by ten.',
    recommendedDeeds: ['Fasting six days in Shawwal', 'Maintaining daily Quran recitation after Ramadan', 'Continuing voluntary acts of worship'],
  },
  'عشر ذي الحجة المباركة': {
    title: 'First Ten Days of Dhul-Hijjah',
    hijriDate: '1–9 Dhul-Hijjah',
    description: 'The most virtuous days of the year in which righteous deeds are most beloved to Allah.',
    definition: 'The first ten days of Dhul-Hijjah, combining Hajj, fasting, charity, and Takbeer.',
    details:
      'The Prophet ﷺ said: "There are no days in which righteous deeds are more beloved to Allah than these ten days." All major acts of worship gather in this blessed season.',
    recommendedDeeds: ['Abundant Takbeer, Tahmeed, and Tahleel', 'Fasting the first nine days, especially Arafah', 'Giving charity and honoring parents'],
  },
  'يوم عرفة': {
    title: 'Day of Arafah',
    hijriDate: '9 Dhul-Hijjah',
    description: 'The pinnacle of Hajj and day of forgiveness; fasting expiates two years of sins.',
    definition: 'The 9th of Dhul-Hijjah when pilgrims stand at Arafat, and the best day of the year for dua.',
    details:
      'The Prophet ﷺ said: "Hajj is Arafah," and for those not performing Hajj, fasting the Day of Arafah expiates the sins of the previous year and the coming year.',
    recommendedDeeds: ['Fasting the Day of Arafah (for non-pilgrims)', 'Devoting the afternoon to earnest dua', 'Repeating: La ilaha illallahu wahdahu la sharika lah'],
  },
  'عيد الأضحى المبارك': {
    title: 'Eid Al-Adha',
    hijriDate: '10 Dhul-Hijjah',
    description: 'The Festival of Sacrifice and Days of Tashreeq honoring Prophet Ibrahim’s devotion.',
    definition: 'The Greater Eid on 10 Dhul-Hijjah, followed by the three Days of Tashreeq.',
    details:
      'Eid Al-Adha commemorates the devotion of Prophet Ibrahim (AS) through the Eid prayer, Takbeer, and offering the Udhiyah (sacrifice) shared with family, neighbors, and those in need.',
    recommendedDeeds: ['Performing Eid prayer and Takbeer during Tashreeq', 'Offering Udhiyah and sharing with the needy', 'Strengthening family ties and gratitude'],
  },
};

export function getLocalizedIslamicEvent(
  event: IslamicEvent,
  lang: 'ar' | 'en' = 'ar'
): IslamicEvent {
  if (lang !== 'en') return event;
  const en = ISLAMIC_EVENTS_EN[event.title];
  return en ? { ...event, ...en } : event;
}

const KNOWLEDGE_ARTICLES_EN: Record<string, { title: string; summary: string; content: string }> = {
  k1: {
    title: 'The Five Pillars of Islam',
    summary: 'Shahada, Salah, Zakah, Sawm, Hajj',
    content:
      'Islam is built upon five great pillars:\n\n1. Testimony of faith: There is no deity worthy of worship except Allah and Muhammad is His Messenger\n2. Establishing the five daily prayers on time\n3. Giving Zakah to those eligible\n4. Fasting the month of Ramadan\n5. Pilgrimage (Hajj) to the Sacred House for those able to undertake the journey',
  },
  k2: {
    title: 'The Six Articles of Faith',
    summary: 'Belief in Allah, Angels, Books, Messengers, Last Day & Decree',
    content:
      'Faith (Iman) is firm conviction in six foundational articles:\n\n1. Belief in Allah Almighty\n2. Belief in His noble Angels\n3. Belief in His revealed Scriptures\n4. Belief in all His Messengers\n5. Belief in the Last Day and Accountability\n6. Belief in Divine Decree (Qadar), both good and adverse',
  },
  k3: {
    title: 'Wudu: Obligatory Acts & Sunnahs',
    summary: 'Learn the proper steps and conditions of ablution',
    content:
      'The six obligatory acts of Wudu:\n1. Washing the face (including rinsing mouth and nose)\n2. Washing both arms up to the elbows\n3. Wiping the head (including the ears)\n4. Washing both feet up to the ankles\n5. Maintaining proper sequence\n6. Continuity without long pauses',
  },
  k4: {
    title: 'Birth & Early Life of the Prophet ﷺ',
    summary: 'Born in Makkah in the Year of the Elephant',
    content:
      'Prophet Muhammad ﷺ was born in Makkah on Monday, 12 Rabi al-Awwal in the Year of the Elephant (570 CE). His father Abdullah passed away before his birth, and his mother Aminah when he was six. Raised by his grandfather Abdul-Muttalib and uncle Abu Talib, he was known as As-Sadiq Al-Amin (the Truthful, the Trustworthy).',
  },
  k5: {
    title: 'Importance of Dhikr & Heart Serenity',
    summary: 'How remembrance nourishes the soul and brings peace',
    content:
      'Dhikr is nourishment for the soul and the path to lasting tranquility. Allah says: "Verily, in the remembrance of Allah do hearts find rest." The best times for morning and evening adhkar are after Fajr and after Asr prayers.',
  },
};

export function getLocalizedKnowledgeArticle(
  article: KnowledgeArticle,
  lang: 'ar' | 'en' = 'ar'
): KnowledgeArticle {
  if (lang !== 'en') return article;
  const en = KNOWLEDGE_ARTICLES_EN[article.id];
  return en ? { ...article, ...en } : article;
}

const HADITH_EN_MAP: Record<string, { narrator: string; source: string; explanation?: string }> = {
  f1: { narrator: 'Abdullah ibn Umar', source: 'Sahih al-Bukhari 8', explanation: 'The five pillars of Islam form the foundation of the religion.' },
  f2: { narrator: 'Abu Hurayrah', source: 'Sahih Muslim 35' },
  f3: { narrator: 'Anas ibn Malik', source: 'Sahih al-Bukhari 13', explanation: 'Complete faith means wishing for fellow believers the good one wishes for oneself.' },
  m1: { narrator: 'Abu Hurayrah', source: 'Musnad Ahmad 8952', explanation: 'A central purpose of the Prophetic mission is perfecting noble character.' },
  m2: { narrator: 'Abu Hurayrah', source: 'Jami at-Tirmidhi 1162' },
  w1: { narrator: 'Abu Hurayrah', source: 'Sahih Muslim 233' },
  w2: { narrator: 'Abu Hurayrah', source: 'Sahih Muslim 482' },
  s1: { narrator: 'Abdullah ibn Umar', source: 'Sahih al-Bukhari 2442' },
  h1: { narrator: 'Abdullah ibn Masud', source: 'Sahih Muslim 91' },
};

export function getLocalizedHadith(hadith: Hadith, lang: 'ar' | 'en' = 'ar'): Hadith {
  if (lang !== 'en') return hadith;
  const en = HADITH_EN_MAP[hadith.id];
  return en ? { ...hadith, ...en } : hadith;
}

const ASMA_EN_MEANINGS: Record<number, string> = {
  1: 'The Entirely Merciful to all creation in this world and believers in the Hereafter',
  2: 'The Especially Merciful with special mercy for the believers',
  3: 'The Sovereign King and absolute Master of all dominion',
  4: 'The Pure and Perfect, free from every flaw or deficiency',
  5: 'The Source of Peace and safety, free from all imperfection',
  6: 'The Giver of Faith and security who affirms His messengers',
  7: 'The Ever-Watchful Guardian and Protector of all things',
  8: 'The Almighty, Invincible, and Honorably Supreme',
  9: 'The Compeller who mends the broken and fulfills His will',
  10: 'The Supreme in greatness above all attributes of creation',
  11: 'The Creator who brings all things into existence from nothing',
  12: 'The Evolver who originates creation without prior model',
  13: 'The Fashioner who shapes every creation as He wills',
  14: 'The Repeatedly Forgiving who conceals and pardons sins',
  15: 'The All-Prevailing Subduer to whom all creation submits',
  68: 'The Eternal Refuge upon whom all creation depends',
  112: 'The One and Only without partner or equal',
};

export function getLocalizedAsmaMeaning(item: AllahName, lang: 'ar' | 'en' = 'ar'): string {
  if (lang !== 'en') return item.meaning;
  return ASMA_EN_MEANINGS[item.number] ?? item.meaning;
}
