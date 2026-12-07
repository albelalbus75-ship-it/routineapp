import React, { useState } from 'react';
import {
  X,
  PhoneCall,
  MessageCircle,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Receipt,
  Award,
  Fuel,
  BookOpen,
  Layers,
  ShieldCheck,
  Globe,
  Share2,
} from 'lucide-react';

export interface DeveloperContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeveloperContactModal: React.FC<DeveloperContactModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleCopy = (text: string, id: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    showToast(`تم نسخ الرقم بنجاح: ${text}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const phones = [
    {
      id: 'phone_1',
      number: '775526937',
      display: '775 526 937',
      carrier: 'يمن موبايل (Yemen Mobile)',
      whatsappUrl:
        'https://wa.me/967775526937?text=' +
        encodeURIComponent('السلام عليكم مهندس بلال، أود الاستفسار والتواصل بخصوص التطبيق.'),
      callUrl: 'tel:00967775526937',
      isPrimary: true,
    },
    {
      id: 'phone_2',
      number: '718093309',
      display: '718 093 309',
      carrier: 'سبأفون / يو (SabaFon / YOU)',
      whatsappUrl:
        'https://wa.me/967718093309?text=' +
        encodeURIComponent('السلام عليكم مهندس بلال، أود الاستفسار والتواصل بخصوص التطبيق.'),
      callUrl: 'tel:00967718093309',
    },
  ];

  const systems = [
    {
      id: 'matjar_pro',
      title: 'متجر برو (Matjar Pro POS)',
      subtitle: 'نظام إدارة المبيعات ونقاط البيع السريعة والمخزون',
      badge: 'الأكثر طلباً للمحلات والمطاعم',
      icon: Receipt,
      features: ['طباعة حرارية 72/80 مم', 'باركود سريع', 'جرد مخزني فوري', 'عمل بدون إنترنت'],
    },
    {
      id: 'alostaz_accounting',
      title: 'الأستاذ المحاسبي الشامل',
      subtitle: 'نظام محاسبي وإداري متكامل للشركات والمؤسسات',
      badge: 'إصدار الشركات والمؤسسات',
      icon: Award,
      features: ['شجرة حسابات متعددة المستويات', 'تقارير مالية تفصيلية', 'أصول ثابتة وإهلاك'],
    },
    {
      id: 'fuel_station_pro',
      title: 'نظام إدارة محطات الوقود والنفط',
      subtitle: 'حسابات طرمبات البترول والديزل والخزانات والورديات',
      badge: 'متخصص للمحطات والمشتقات',
      icon: Fuel,
      features: ['معايرة الطرمبات اليومية', 'جرد الخزانات', 'حسابات الوكلاء وتصفية الكاش'],
    },
    {
      id: 'payroll_hr',
      title: 'نظام المرتبات والأجور والموظفين',
      subtitle: 'مسير الرواتب، السلف، المكافآت، والخصومات والغياب',
      badge: 'إدارة شؤون الموظفين',
      icon: BookOpen,
      features: ['مسير رواتب آلي', 'سلف وقروض نقدية', 'بدلات ومكافآت', 'ربط مع الصناديق'],
    },
  ];

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto font-sans"
    >
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-60 bg-slate-900 text-white px-4 py-2 rounded-xl border border-amber-400 shadow-2xl text-xs font-bold flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="relative w-full max-w-2xl bg-slate-950 text-slate-100 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl my-auto max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 left-4 w-8 h-8 rounded-xl bg-slate-900 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white border border-slate-800 cursor-pointer transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Profile */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 pb-5 border-b border-slate-800">
          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-200 to-amber-600 p-1 shadow-lg">
              <div className="w-full h-full rounded-[14px] bg-slate-900 flex items-center justify-center text-amber-300 font-black text-2xl font-mono">
                BB
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-md border-2 border-slate-950">
              <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
            </div>
          </div>

          <div className="text-center sm:text-right flex-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-bold mb-1">
              <span>مهندس برمجيات ومحاسب مالي</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white">
              المهندس والمحاسب بلال البحري
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              مصمم ومطور الأنظمة المحاسبية والإدارية، حلول نقاط البيع السريعة (POS)، وأنظمة محطات
              الوقود والنفط، مع التركيز على الأداء الفائق والسهولة والعمل دون إنترنت (Offline-First).
            </p>
          </div>
        </div>

        {/* Direct Contact Phone & WhatsApp Cards */}
        <div className="mt-5 space-y-3">
          <h3 className="text-xs font-black text-slate-300 flex items-center gap-1.5">
            <PhoneCall className="w-4 h-4 text-amber-400" />
            <span>أرقام التواصل والدعم الفني المباشر</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {phones.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between gap-3 shadow-md hover:border-slate-700 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-400">{p.carrier}</span>
                    {p.isPrimary && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 text-[10px] font-black border border-amber-500/30">
                        الرئيسي
                      </span>
                    )}
                  </div>
                  <div className="text-base font-black text-white font-mono mt-1 tracking-wider">
                    {p.display}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-800/80">
                  <a
                    href={p.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-1.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 shadow-xs transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>واتساب</span>
                  </a>

                  <a
                    href={p.callUrl}
                    className="py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1 border border-slate-700 transition-all"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
                    <span>اتصال</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopy(p.number, p.id)}
                    className="py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold flex items-center justify-center gap-1 border border-slate-700 transition-all cursor-pointer"
                  >
                    {copiedId === p.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>نسخ</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Systems & Products Showcase */}
        <div className="mt-6">
          <h3 className="text-xs font-black text-slate-300 flex items-center gap-1.5 mb-3">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>الأنظمة والحلول البرمجية المتوفرة</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {systems.map((sys) => {
              const Icon = sys.icon;
              return (
                <div
                  key={sys.id}
                  className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-400/10 text-amber-400 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-black text-white">{sys.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">{sys.subtitle}</p>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {sys.features.map((f, i) => (
                      <span
                        key={i}
                        className="text-[9px] px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300 font-medium"
                      >
                        ✓ {f}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Website & Direct Links */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <a
            href="https://matjarproye.netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1.5"
          >
            <Globe className="w-4 h-4" />
            <span>زيارة موقع متجر برو الرسمي (matjarproye.netlify.app)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all shadow-md cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeveloperContactModal;
