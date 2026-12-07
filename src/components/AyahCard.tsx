import { useEffect, useState, useRef } from 'react';
import { Play, Pause, Loader2, Volume2 } from 'lucide-react';
import { fetchAyah, AyahData } from '../data/quranApi';
import { getOfflineAyahBlob, saveOfflineAyahBlob } from '../utils/quranOfflineStorage';

export interface AyahCardProps {
  surah: number;
  ayah: number;
  onAudioEnd?: () => void;
  autoPlay?: boolean;
  accentColor?: string;
}

export function AyahCard({
  surah,
  ayah,
  onAudioEnd,
  autoPlay = false,
  accentColor = '#0d9488',
}: AyahCardProps) {
  const [data, setData] = useState<AyahData | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let isMounted = true;
    setData(null);
    setIsPlaying(false);
    setAudioError(false);

    // Stop and clean previous audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current = null;
    }

    let activeBlobUrl: string | null = null;

    fetchAyah(surah, ayah).then(async (res) => {
      if (!isMounted) return;
      setData(res);

      try {
        let srcUrl = res.audio;
        const cachedBlob = await getOfflineAyahBlob('alafasy', surah, ayah);
        if (!isMounted) return;

        if (cachedBlob) {
          activeBlobUrl = URL.createObjectURL(cachedBlob);
          srcUrl = activeBlobUrl;
        } else if (typeof navigator === 'undefined' || navigator.onLine) {
          fetch(res.audio, { mode: 'cors' })
            .then((r) => (r.ok ? r.blob() : null))
            .then((b) => {
              if (b && b.size > 0) {
                void saveOfflineAyahBlob('alafasy', surah, ayah, b);
              }
            })
            .catch(() => {});
        }

        const audio = new Audio(srcUrl);

        audio.onended = () => {
          if (!isMounted) return;
          setIsPlaying(false);
          if (onAudioEnd) onAudioEnd();
        };

        audio.onerror = () => {
          if (!isMounted) return;
          setIsPlaying(false);
          setAudioError(true);
        };

        audioRef.current = audio;

        if (autoPlay) {
          audio
            .play()
            .then(() => {
              if (isMounted) setIsPlaying(true);
            })
            .catch(() => {
              if (isMounted) setIsPlaying(false);
            });
        }
      } catch {
        setAudioError(true);
      }
    });

    return () => {
      isMounted = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current = null;
      }
      if (activeBlobUrl) {
        URL.revokeObjectURL(activeBlobUrl);
      }
    };
  }, [surah, ayah, autoPlay, onAudioEnd]);

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  if (!data) {
    return (
      <div className="flex flex-col justify-center items-center h-48 bg-white dark:bg-[#171B20] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <Loader2 className="animate-spin w-8 h-8 text-teal-600 mb-2" style={{ color: accentColor }} />
        <span className="text-xs text-slate-400 font-bold">جاري تحميل الآية المباركة...</span>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="bg-white dark:bg-[#171B20] p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors"
    >
      <div
        className="absolute top-0 right-0 w-2.5 h-full"
        style={{ backgroundColor: accentColor }}
      />

      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <span
            className="text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded-full"
            style={{
              backgroundColor: `${accentColor}18`,
              color: accentColor,
            }}
          >
            سورة {data.surah.name} • الآية {data.numberInSurah}
          </span>
          <span className="text-xs text-slate-400 hidden sm:inline">
            (إجمالي آيات السورة: {data.surah.numberOfAyahs})
          </span>
        </div>

        <button
          type="button"
          onClick={toggleAudio}
          title={isPlaying ? 'إيقاف مؤقت' : 'استماع للتلاوة (الشيخ مشاري العفاسي)'}
          className="p-2.5 rounded-full transition-all active:scale-95 shadow-xs cursor-pointer flex items-center justify-center"
          style={{
            backgroundColor: `${accentColor}25`,
            color: accentColor,
          }}
        >
          {isPlaying ? <Pause size={20} /> : <Play size={20} className="translate-x-[-1px]" />}
        </button>
      </div>

      {audioError && (
        <div className="mb-4 text-xs text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20 text-center">
          تعذر تحميل المقطع الصوتي مؤقتاً، يمكنك القراءة والتدبر.
        </div>
      )}

      <p className="text-2xl sm:text-3xl leading-[2.6] text-slate-800 dark:text-slate-100 font-['Amiri_Quran',_'Amiri',_serif] text-center px-2 py-4 select-text">
        {data.text}
      </p>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1">
          <Volume2 className="w-3.5 h-3.5" style={{ color: accentColor }} />
          <span>تلاوة بصوت الشيخ مشاري العفاسي</span>
        </span>
        <span>رواية حفص عن عاصم</span>
      </div>
    </div>
  );
}

export default AyahCard;
