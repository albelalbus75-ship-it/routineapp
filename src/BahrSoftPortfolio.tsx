import React, { useState, useMemo, useRef } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Award,
  BookMarked,
  Building2,
  Calculator,
  Code2,
  Fuel,
  Globe,
  ListChecks,
  Lock,
  Mail,
  Menu,
  MessageCircle,
  PhoneCall,
  Receipt,
  Scale,
  Send,
  Store,
  WalletCards,
  Waves,
  X,
} from 'lucide-react';

export interface BahrSoftPortfolioProps {
  /** دالة اختيارية للعودة إلى الشاشة الرئيسية للتطبيق */
  onBack?: () => void;
  /** دالة اختيارية لفتح شاشة القفل أو تسجيل الدخول */
  onOpenLockScreen?: () => void;
  /** نص زر العودة (اختياري) */
  backButtonLabel?: string;
}

export type BahrSoftCategory = 'all' | 'accounting' | 'sales' | 'admin';

export interface BahrSoftSystemItem {
  id: string;
  category: Exclude<BahrSoftCategory, 'all'>;
  categoryLabel: string;
  icon: 'debt' | 'calc' | 'scale' | 'store' | 'pos' | 'fuel' | 'salary' | 'tasks' | 'awards';
  title: string;
  description: string;
  features: string[];
}

export const BAHR_SOFT_SYSTEMS_LIST: BahrSoftSystemItem[] = [
  {
    id: 'debt_ledger',
    category: 'accounting',
    categoryLabel: 'أنظمة محاسبية',
    icon: 'debt',
    title: 'نظام دفتر الديون',
    description:
      'إدارة احترافية لديون العملاء والموردين بعدة عملات، يعمل دون إنترنت مع طباعة الإيصالات الحرارية ومشاركتها مباشرة عبر واتساب.',
    features: ['متعدد العملات', 'عمل دون إنترنت', 'طباعة حرارية'],
  },
  {
    id: 'accounts_ledger',
    category: 'accounting',
    categoryLabel: 'أنظمة محاسبية',
    icon: 'calc',
    title: 'دفتر الحسابات',
    description:
      'نظام محاسبي مرن يضم دليل حسابات متكامل، سندات قبض وصرف وقيد يومي، واستخراج كشوفات الحساب والأرصدة الختامية بسهولة.',
    features: ['دليل حسابات', 'سندات مالية', 'كشوفات فورية'],
  },
  {
    id: 'meezan_audit',
    category: 'accounting',
    categoryLabel: 'أنظمة محاسبية',
    icon: 'scale',
    title: 'نظام ميزان للمراجعة والمطابقة',
    description:
      'منصة ذكية لأتمتة المراجعة المالية ومطابقة حسابات الفروع، مع توليد موازين المراجعة وقوائم الدخل والنسب المالية بدقة عالية.',
    features: ['مراجعة الفروع', 'تحليل مالي', 'مطابقة آلية'],
  },
  {
    id: 'matjar_pro_pos',
    category: 'sales',
    categoryLabel: 'المبيعات والمحطات',
    icon: 'store',
    title: 'متجر برو (Matjar Pro POS)',
    description:
      'نظام متكامل لإدارة المتاجر والمخازن مع قراءة الباركود بالكاميرا، استيراد وتصدير Excel، وتسعير فوري وفق تقلبات الصرف.',
    features: ['قراءة الباركود', 'إدارة المخازن', 'تسعير بالصرف'],
  },
  {
    id: 'pos_cashier',
    category: 'sales',
    categoryLabel: 'المبيعات والمحطات',
    icon: 'pos',
    title: 'نظام نقطة البيع',
    description:
      'واجهة كاشير سريعة وسهلة الاستخدام لإصدار فواتير المبيعات النقدية والآجلة، إدارة المرتجعات، وإغلاق الورديات اليومية بدقة.',
    features: ['فواتير سريعة', 'إغلاق الورديات', 'تقارير يومية'],
  },
  {
    id: 'fuel_stations',
    category: 'sales',
    categoryLabel: 'المبيعات والمحطات',
    icon: 'fuel',
    title: 'نظام محطات الوقود',
    description:
      'إدارة شاملة لمحطات المحروقات تشمل قراءات العدادات والطرومبات، جرد الخزانات، مبيعات الورديات، وحسابات العملاء الآجلين.',
    features: ['قراءة العدادات', 'جرد الخزانات', 'حساب الورديات'],
  },
  {
    id: 'smart_salary_hr',
    category: 'admin',
    categoryLabel: 'أنظمة إدارية',
    icon: 'salary',
    title: 'نظام إدارة الراتب الذكي',
    description:
      'أتمتة كاملة لمسيرات الرواتب الشهرية، احتساب السلف والاستقطاعات والبدلات، وإصدار قسائم الرواتب والتقارير المالية للموظفين.',
    features: ['مسيرات الرواتب', 'السلف والبدلات', 'قسائم رواتب'],
  },
  {
    id: 'task_management',
    category: 'admin',
    categoryLabel: 'أنظمة إدارية',
    icon: 'tasks',
    title: 'نظام إدارة المهام',
    description:
      'منصة عملية لتوزيع المهام بين فرق العمل والفروع، متابعة نسب الإنجاز، تحديد الأولويات، وتوثيق المواعيد النهائية لضمان سير العمل.',
    features: ['توزيع المهام', 'متابعة الإنجاز', 'تنبيهات المواعيد'],
  },
  {
    id: 'incentives_rewards',
    category: 'admin',
    categoryLabel: 'أنظمة إدارية',
    icon: 'awards',
    title: 'نظام الحوافز والمكافآت',
    description:
      'أداة إدارية مرنة لربط أداء الموظفين والمبيعات بخطط الحوافز والعمولات، مع احتساب آلي يرفع الإنتاجية ويضمن العدالة والشفافية.',
    features: ['عمولات المبيعات', 'تقييم الأداء', 'احتساب آلي'],
  },
];

export const BahrSoftPortfolio: React.FC<BahrSoftPortfolioProps> = ({
  onBack,
  onOpenLockScreen,
  backButtonLabel = 'العودة للرئيسية',
}) => {
  const [activeFilter, setActiveFilter] = useState<BahrSoftCategory>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [selectedSystem, setSelectedSystem] = useState('استفسار عام');
  const [contactMessage, setContactMessage] = useState('');

  const contactSectionRef = useRef<HTMLElement | null>(null);

  const visibleSystems = useMemo(() => {
    if (activeFilter === 'all') return BAHR_SOFT_SYSTEMS_LIST;
    return BAHR_SOFT_SYSTEMS_LIST.filter((item) => item.category === activeFilter);
  }, [activeFilter]);

  const handleSelectSystemForOrder = (systemTitle: string) => {
    setSelectedSystem(systemTitle);
    contactSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const renderSystemIcon = (iconType: BahrSoftSystemItem['icon']) => {
    switch (iconType) {
      case 'debt':
        return <BookMarked className="w-6 h-6" />;
      case 'calc':
        return <Calculator className="w-6 h-6" />;
      case 'scale':
        return <Scale className="w-6 h-6" />;
      case 'store':
        return <Store className="w-6 h-6" />;
      case 'pos':
        return <Receipt className="w-6 h-6" />;
      case 'fuel':
        return <Fuel className="w-6 h-6" />;
      case 'salary':
        return <WalletCards className="w-6 h-6" />;
      case 'tasks':
        return <ListChecks className="w-6 h-6" />;
      case 'awards':
        return <Award className="w-6 h-6" />;
    }
  };

  const whatsappHref = useMemo(() => {
    const text =
      `مرحباً بحر سوفت،%0A` +
      `*الاسم:* ${encodeURIComponent(contactName.trim() || 'عميل بحر سوفت')}%0A` +
      `*الهاتف:* ${encodeURIComponent(contactPhone.trim() || '-')}%0A` +
      `*النظام المطلوب:* ${encodeURIComponent(selectedSystem)}%0A` +
      `*التفاصيل:* ${encodeURIComponent(contactMessage.trim() || 'أرغب في طلب النسخة ومعرفة التفاصيل')}`;
    return `https://wa.me/9677755269377?text=${text}`;
  }, [contactName, contactPhone, selectedSystem, contactMessage]);

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#f8fafc] text-[#1e293b] leading-[1.7] select-none"
      style={{ fontFamily: "'Cairo', sans-serif" }}
    >
      {/* ================= شريط التنقل العلوي (Navbar) ================= */}
      <nav className="sticky top-0 z-40 bg-[#0f172a]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 py-3">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a
              href="#home"
              className="flex items-center gap-2 text-white font-extrabold text-[1.15rem] sm:text-[1.25rem] no-underline"
            >
              <Waves className="w-6 h-6 text-[#38bdf8]" />
              <span>بحر سوفت</span>
            </a>

            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 border border-slate-700 border-b-[2px] border-b-slate-950 active:border-b active:translate-y-[1px] transition-all cursor-pointer shadow-xs"
              >
                <ArrowRight className="w-3.5 h-3.5 text-[#38bdf8]" />
                <span>{backButtonLabel}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white flex items-center justify-center cursor-pointer"
            aria-label="فتح القائمة"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <ul
            className={`${
              mobileMenuOpen
                ? 'flex flex-col absolute top-[58px] right-0 left-0 bg-[#0f172a] p-5 gap-4 border-b border-white/10 shadow-xl'
                : 'hidden'
            } md:flex md:flex-row md:static md:bg-transparent md:p-0 md:border-none items-center gap-6 list-none m-0`}
          >
            <li>
              <a
                href="#home"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#cbd5e1] hover:text-[#38bdf8] font-semibold text-[0.95rem] transition-colors no-underline"
              >
                الرئيسية
              </a>
            </li>
            <li>
              <a
                href="#systems"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#cbd5e1] hover:text-[#38bdf8] font-semibold text-[0.95rem] transition-colors no-underline"
              >
                أنظمتنا وأعمالنا
              </a>
            </li>
            <li>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#cbd5e1] hover:text-[#38bdf8] font-semibold text-[0.95rem] transition-colors no-underline"
              >
                تواصل معنا
              </a>
            </li>
            {onOpenLockScreen && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenLockScreen();
                  }}
                  className="text-[#cbd5e1] hover:text-[#38bdf8] font-semibold text-[0.9rem] inline-flex items-center gap-1.5 cursor-pointer bg-transparent border-none"
                >
                  <Lock className="w-4 h-4" />
                  <span>شاشة الدخول</span>
                </button>
              </li>
            )}
            <li>
              <a
                href="https://wa.me/9677755269377"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#0284c7] hover:bg-[#0369a1] text-white px-4 py-1.5 rounded-xl font-bold text-[0.92rem] inline-flex items-center gap-1.5 border border-sky-500 border-b-[3px] border-b-sky-900 transition-all no-underline shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>اطلب نسختك</span>
              </a>
            </li>
          </ul>
        </div>
      </nav>

      {/* ================= الترويسة الرئيسية (Hero) ================= */}
      <header
        id="home"
        className="text-white text-center px-5 pt-[65px] pb-[85px]"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #0c4a6e 100%)',
        }}
      >
        <div className="inline-flex items-center gap-2 bg-white/12 border border-white/20 px-[18px] py-1.5 rounded-full text-[0.92rem] sm:text-[0.95rem] font-semibold mb-4">
          <Building2 className="w-4 h-4 text-[#38bdf8]" />
          <span>بحر سوفت للأنظمة المحاسبية والإدارية</span>
        </div>

        <h1 className="text-[1.85rem] sm:text-[2.4rem] font-extrabold mb-3">
          أنظمتنا وأعمالنا البرمجية
        </h1>

        <p className="max-w-[680px] mx-auto mb-6 text-[#cbd5e1] text-[1rem] sm:text-[1.05rem] leading-relaxed">
          حلول برمجية ومحاسبية متكاملة صُممت بدقة لتلبية احتياجات الشركات، المتاجر، ومحطات الوقود،
          مع مرونة عالية في الأداء وتوافق تام مع بيئة العمل المحلية.
        </p>

        <div className="inline-flex items-center gap-2 bg-[#d97706]/20 border border-[#f59e0b]/50 text-[#fde68a] px-4 py-1.5 rounded-xl text-[0.9rem] font-bold">
          <Code2 className="w-4 h-4" />
          <span>تطوير بلال البحري</span>
        </div>
      </header>

      {/* ================= قسم الأنظمة والأعمال ================= */}
      <main id="systems" className="max-w-[1200px] mx-auto px-4 sm:px-5 -mt-[35px] pb-[70px]">
        {/* أزرار التصفية (3D Tactile Filter Buttons) */}
        <div className="flex justify-center flex-wrap gap-2.5 bg-white px-4 sm:px-5 py-3.5 rounded-[16px] shadow-[0_10px_25px_rgba(15,23,42,0.08)] mb-[35px] border border-[#e2e8f0]">
          {[
            { id: 'all' as const, label: 'جميع الأنظمة (9)' },
            { id: 'accounting' as const, label: 'الأنظمة المحاسبية' },
            { id: 'sales' as const, label: 'المبيعات والمحطات' },
            { id: 'admin' as const, label: 'الأنظمة الإدارية' },
          ].map((btn) => {
            const isActive = activeFilter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setActiveFilter(btn.id)}
                className={`px-5 py-2 rounded-xl text-[0.92rem] sm:text-[0.95rem] font-bold cursor-pointer transition-all border border-b-[3px] active:border-b active:translate-y-[1px] ${
                  isActive
                    ? 'bg-[#0284c7] text-white border-[#0284c7] border-b-[#0369a1] shadow-[0_4px_12px_rgba(2,132,199,0.3)]'
                    : 'bg-white text-[#1e293b] border-[#e2e8f0] border-b-[#cbd5e1] hover:border-[#0284c7] hover:text-[#0284c7]'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {/* شبكة الأنظمة الـ 9 */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleSystems.map((sys) => (
            <article
              key={sys.id}
              className="bg-white border border-[#e2e8f0] hover:border-[#0284c7] rounded-[16px] p-6 flex flex-col justify-between transition-all duration-250 hover:-translate-y-1.5 hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)]"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-[52px] h-[52px] rounded-xl bg-[#e0f2fe] text-[#0284c7] flex items-center justify-center">
                    {renderSystemIcon(sys.icon)}
                  </div>
                  <span className="text-[0.8rem] font-bold text-[#0284c7] bg-[#e0f2fe] px-3 py-1 rounded-full">
                    {sys.categoryLabel}
                  </span>
                </div>

                <h3 className="text-[1.2rem] font-extrabold text-[#0f172a] mb-2.5">
                  {sys.title}
                </h3>

                <p className="text-[#64748b] text-[0.93rem] mb-[18px] leading-relaxed">
                  {sys.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-5">
                  {sys.features.map((feat, idx) => (
                    <span
                      key={idx}
                      className="text-[0.78rem] bg-[#f1f5f9] text-[#334155] px-2.5 py-1 rounded-md font-bold"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#e2e8f0] pt-3.5 flex items-center justify-between gap-2.5">
                <span className="text-[0.78rem] font-bold text-[#d97706] bg-[#fef3c7] px-2.5 py-1 rounded-md inline-flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5" />
                  <span>تطوير بلال البحري</span>
                </span>

                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectSystemForOrder(sys.title);
                  }}
                  className="no-underline text-[0.88rem] font-bold text-[#0284c7] inline-flex items-center gap-1.5 hover:gap-2.5 transition-all cursor-pointer"
                >
                  <span>طلب النظام</span>
                  <ArrowLeft className="w-4 h-4" />
                </a>
              </div>
            </article>
          ))}
        </section>
      </main>

      {/* ================= قسم تواصل معنا ================= */}
      <section
        id="contact"
        ref={contactSectionRef}
        className="bg-[#f1f5f9] py-[70px] border-t border-[#e2e8f0]"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-5">
          <div className="text-center mb-[35px]">
            <h2 className="text-[1.85rem] font-extrabold text-[#0f172a] mb-2">
              تواصل معنا
            </h2>
            <p className="text-[#64748b] text-[0.98rem]">
              نسعد باستقبال استفساراتكم وطلبات العروض التجريبية والأنظمة المخصصة
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-7">
            {/* بطاقة بيانات التواصل المباشر */}
            <div className="bg-white border border-[#e2e8f0] rounded-[16px] p-6 sm:p-[30px] shadow-[0_10px_25px_rgba(15,23,42,0.05)]">
              <h3 className="text-[1.25rem] font-extrabold text-[#0f172a] mb-5 flex items-center gap-2.5">
                <PhoneCall className="w-5 h-5 text-[#0284c7]" />
                <span>بيانات التواصل المباشر</span>
              </h3>

              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3.5 p-3.5 rounded-[12px] bg-[#f8fafc] border border-[#e2e8f0] hover:border-[#0284c7] transition-all">
                  <div className="w-11 h-11 rounded-[10px] bg-[#e0f2fe] text-[#0284c7] flex items-center justify-center shrink-0">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[0.82rem] text-[#64748b] font-semibold">
                      أرقام الهاتف والواتساب
                    </span>
                    <div className="flex flex-wrap gap-3 mt-0.5">
                      <a
                        href="tel:7755269377"
                        dir="ltr"
                        className="no-underline text-[#0f172a] hover:text-[#0284c7] font-bold text-[0.98rem]"
                      >
                        7755269377
                      </a>
                      <span className="text-[#64748b]">|</span>
                      <a
                        href="tel:718093309"
                        dir="ltr"
                        className="no-underline text-[#0f172a] hover:text-[#0284c7] font-bold text-[0.98rem]"
                      >
                        718093309
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 p-3.5 rounded-[12px] bg-[#f8fafc] border border-[#e2e8f0] hover:border-[#0284c7] transition-all">
                  <div className="w-11 h-11 rounded-[10px] bg-[#e0f2fe] text-[#0284c7] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[0.82rem] text-[#64748b] font-semibold">
                      البريد الإلكتروني
                    </span>
                    <a
                      href="mailto:albahri7755@gmail.com"
                      dir="ltr"
                      className="no-underline text-[#0f172a] hover:text-[#0284c7] font-bold text-[0.98rem] inline-block"
                    >
                      albahri7755@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 p-3.5 rounded-[12px] bg-[#f8fafc] border border-[#e2e8f0] hover:border-[#0284c7] transition-all">
                  <div className="w-11 h-11 rounded-[10px] bg-[#e0f2fe] text-[#0284c7] flex items-center justify-center shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[0.82rem] text-[#64748b] font-semibold">
                      الموقع الإلكتروني
                    </span>
                    <a
                      href="https://matjarproye.netlify.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="no-underline text-[#0f172a] hover:text-[#0284c7] font-bold text-[0.98rem] inline-block"
                    >
                      matjarproye.netlify.app
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[#e2e8f0]">
                <h4 className="text-[0.92rem] text-[#64748b] mb-3 font-bold">
                  تابعنا وتواصل معنا عبر المنصات:
                </h4>
                <div className="flex gap-2.5 flex-wrap">
                  <a
                    href="https://www.instagram.com/b9e7al_albahri/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[110px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-[10px] no-underline font-bold text-[0.88rem] text-white hover:opacity-90 transition-all shadow-xs"
                    style={{
                      background:
                        'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                    }}
                  >
                    <span>إنستغرام</span>
                  </a>
                  <a
                    href="https://www.facebook.com/share/1bfgBFkbwy/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[110px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-[10px] no-underline font-bold text-[0.88rem] text-white bg-[#1877f2] hover:opacity-90 transition-all shadow-xs"
                  >
                    <span>فيسبوك</span>
                  </a>
                  <a
                    href="https://wa.me/9677755269377"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[110px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-[10px] no-underline font-bold text-[0.88rem] text-white bg-[#16a34a] hover:opacity-90 transition-all shadow-xs"
                  >
                    <span>واتساب</span>
                  </a>
                </div>
              </div>
            </div>

            {/* نموذج إرسال طلب مباشر عبر واتساب */}
            <div className="bg-white border border-[#e2e8f0] rounded-[16px] p-6 sm:p-[30px] shadow-[0_10px_25px_rgba(15,23,42,0.05)]">
              <h3 className="text-[1.25rem] font-extrabold text-[#0f172a] mb-5 flex items-center gap-2.5">
                <Send className="w-5 h-5 text-[#0284c7]" />
                <span>أرسل رسالة سريعة</span>
              </h3>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="bahr-name-input"
                    className="block text-[0.9rem] font-bold text-[#0f172a] mb-1.5"
                  >
                    الاسم الكامل
                  </label>
                  <input
                    type="text"
                    id="bahr-name-input"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="أدخل اسمك أو اسم المنشأة"
                    className="w-full px-3.5 py-2.5 border border-[#e2e8f0] focus:border-[#0284c7] rounded-[10px] text-[0.95rem] bg-[#f8fafc] focus:bg-white text-[#1e293b] outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bahr-phone-input"
                    className="block text-[0.9rem] font-bold text-[#0f172a] mb-1.5"
                  >
                    رقم الهاتف
                  </label>
                  <input
                    type="tel"
                    id="bahr-phone-input"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="مثال: 77xxxxxxx"
                    className="w-full px-3.5 py-2.5 border border-[#e2e8f0] focus:border-[#0284c7] rounded-[10px] text-[0.95rem] bg-[#f8fafc] focus:bg-white text-[#1e293b] outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bahr-system-select"
                    className="block text-[0.9rem] font-bold text-[#0f172a] mb-1.5"
                  >
                    النظام المطلوب
                  </label>
                  <select
                    id="bahr-system-select"
                    value={selectedSystem}
                    onChange={(e) => setSelectedSystem(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#e2e8f0] focus:border-[#0284c7] rounded-[10px] text-[0.95rem] bg-[#f8fafc] focus:bg-white text-[#1e293b] outline-none transition-colors"
                  >
                    <option value="استفسار عام">استفسار عام</option>
                    {BAHR_SOFT_SYSTEMS_LIST.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bahr-msg-input"
                    className="block text-[0.9rem] font-bold text-[#0f172a] mb-1.5"
                  >
                    تفاصيل الطلب أو الاستفسار
                  </label>
                  <textarea
                    id="bahr-msg-input"
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="اكتب رسالتك هنا..."
                    className="w-full px-3.5 py-2.5 border border-[#e2e8f0] focus:border-[#0284c7] rounded-[10px] text-[0.95rem] bg-[#f8fafc] focus:bg-white text-[#1e293b] outline-none transition-colors min-h-[105px] resize-y"
                  />
                </div>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#0284c7] hover:bg-[#0369a1] text-white py-3.5 rounded-[12px] text-[1rem] font-bold cursor-pointer inline-flex items-center justify-center gap-2.5 border border-sky-500 border-b-[3px] border-b-sky-900 active:border-b active:translate-y-[1px] transition-all no-underline shadow-md"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>إرسال عبر واتساب</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= التذييل (Footer) ================= */}
      <footer className="bg-[#0f172a] text-[#cbd5e1] text-center px-5 py-[30px]">
        <p className="text-[0.95rem]">
          جميع الحقوق محفوظة &copy; 2026 |{' '}
          <strong className="text-white">بحر سوفت للأنظمة المحاسبية والإدارية</strong>
        </p>
        <p className="text-[#fbbf24] font-bold mt-1.5 text-[0.95rem] inline-flex items-center justify-center gap-1.5">
          <Code2 className="w-4 h-4" />
          <span>تطوير بلال البحري</span>
        </p>
      </footer>
    </div>
  );
};

export default BahrSoftPortfolio;
