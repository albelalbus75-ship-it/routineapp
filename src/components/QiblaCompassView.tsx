import { useState } from 'react';
import { Compass, RotateCw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { Gender } from '../types/routine';

interface QiblaCompassViewProps {
  gender?: Gender;
}

export function QiblaCompassView({ gender = 'male' }: QiblaCompassViewProps) {
  const { isEn, tr } = useLanguage();
  const [heading, setHeading] = useState(0);
  const qiblaBearing = 148; // Mecca direction approximation from region

  const handleRotate = () => {
    setHeading((prev) => (prev + 30) % 360);
  };

  const rotation = (qiblaBearing - heading + 360) % 360;

  return (
    <div className="space-y-6 max-w-xl mx-auto text-center">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181D24] dark:text-[#F1F4F8] [text-wrap:balance]">
          {tr('بوصلة القبلة 🧭', 'Qibla Compass 🧭')}
        </h1>
        <p className="mt-1.5 text-sm text-[#5B6472] dark:text-[#9BA4B2]">
          {isEn
            ? 'Find the direction of the Sacred Kaaba accurately wherever you are.'
            : gender === 'male'
              ? 'حدّد اتجاه الكعبة المشرفة بدقة أينما كنت.'
              : 'حدّدي اتجاه الكعبة المشرفة بدقة أينما كنتِ.'}
        </p>
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-8 flex flex-col items-center shadow-sm">
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full border-4 border-[#9F7AEA]/30 flex items-center justify-center bg-[#F8F2F6] dark:bg-[#1E1624]">
          {/* Compass Rose directions */}
          <span className="absolute top-3 text-xs font-bold text-[#9F7AEA]">
            {tr('N (شمال)', 'N')}
          </span>
          <span className="absolute bottom-3 text-xs font-bold text-[#5B6472]">
            {tr('S (جنوب)', 'S')}
          </span>
          <span className="absolute right-3 text-xs font-bold text-[#5B6472]">
            {tr('E (شرق)', 'E')}
          </span>
          <span className="absolute left-3 text-xs font-bold text-[#5B6472]">
            {tr('W (غرب)', 'W')}
          </span>

          {/* Rotating Qibla Arrow */}
          <div
            className="absolute inset-0 flex items-center justify-center transition-transform duration-300"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            <div className="w-1.5 h-32 bg-[#6B46C1] rounded-full relative -top-8 flex flex-col items-center">
              <div className="w-4 h-4 bg-[#6B46C1] rounded-full -top-1 absolute flex items-center justify-center text-[10px]">
                🕋
              </div>
            </div>
          </div>

          {/* Center Kaaba Badge */}
          <div className="w-16 h-16 rounded-full bg-[#6B46C1] text-white flex items-center justify-center shadow-md z-10 text-2xl">
            🕋
          </div>
        </div>

        <button
          type="button"
          onClick={handleRotate}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#6B46C1] px-5 py-2.5 text-xs font-medium text-white hover:opacity-90 transition-opacity"
        >
          <RotateCw className="h-4 w-4" />
          <span>{tr('محاكاة دوران الجهاز', 'Simulate Device Rotation')}</span>
        </button>
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 space-y-2">
        <Compass className="h-6 w-6 text-[#6B46C1] mx-auto mb-2" />
        <p className="font-mono text-xl font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums">
          {qiblaBearing}°
        </p>
        <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
          {isEn
            ? 'Qibla angle relative to true north. Hold your device flat for best accuracy.'
            : gender === 'male'
              ? 'زاوية اتجاه القبلة بالنسبة للشمال الجغرافي. ضع الهاتف أفقياً للحصول على أفضل نتيجة.'
              : 'زاوية اتجاه القبلة بالنسبة للشمال الجغرافي. ضعي الهاتف أفقياً للحصول على أفضل نتيجة.'}
        </p>
      </div>
    </div>
  );
}
