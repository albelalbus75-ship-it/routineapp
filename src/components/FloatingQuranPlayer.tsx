import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  EyeOff,
  GripHorizontal,
  Headphones,
  ListMusic,
  Move,
  Pause,
  Play,
  Repeat,
  Search,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { ALL_114_SURAHS } from '../data/quranData';
import { getLocalizedReciter, QURAN_RECITERS } from '../data/quranAudioData';
import { GenderTheme } from '../data/genderThemes';
import { formatAudioTime, QuranAudioController } from '../hooks/useQuranAudio';
import { useLanguage } from '../i18n/LanguageContext';
import { SurahMeta } from '../types/quran';

interface FloatingQuranPlayerProps {
  audio: QuranAudioController;
  activeTab: string;
  genderTheme: GenderTheme;
  onSelectSurah: (surah: SurahMeta) => void;
}

const HIDDEN_STORAGE_KEY = 'routineher_floating_quran_hidden_v1';
const PLAYER_POS_STORAGE_KEY = 'routineher_floating_quran_pos_v1';

export function FloatingQuranPlayer({
  audio,
  activeTab,
  genderTheme,
  onSelectSurah,
}: FloatingQuranPlayerProps) {
  const { lang, isEn, tr } = useLanguage();
  const [isHidden, setIsHidden] = useState<boolean>(() => {
    try {
      return localStorage.getItem(HIDDEN_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // إحداثيات الإزاحة القابلة للسحب والنقل للمشغل العائم وقائمة التشغيل
  const [offset, setOffset] = useState<{ x: number; y: number }>(() => {
    try {
      const saved = localStorage.getItem(PLAYER_POS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return parsed;
        }
      }
    } catch {}
    return { x: 0, y: 0 };
  });

  const isDraggingRef = useRef(false);
  const hasMovedRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const startCoordRef = useRef({ x: 0, y: 0 });
  const startOffsetRef = useRef({ x: 0, y: 0 });
  const offsetRef = useRef(offset);

  useEffect(() => {
    offsetRef.current = offset;
  }, [offset]);

  const primary = genderTheme.primaryColor;

  const toggleHidden = (nextHidden: boolean) => {
    setIsHidden(nextHidden);
    if (nextHidden) {
      setPlaylistOpen(false);
    }
    try {
      localStorage.setItem(HIDDEN_STORAGE_KEY, String(nextHidden));
    } catch {}
  };

  const handleDragPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    // لا نبدأ السحب إذا نقر المستخدم على حقل بحث أو قائمة منسدلة أو زر تحكم مباشر
    if (
      target.closest('button:not([data-drag-handle="true"])') ||
      target.closest('input') ||
      target.closest('select') ||
      target.closest('[data-playlist-scroll="true"]')
    ) {
      return;
    }

    isDraggingRef.current = true;
    hasMovedRef.current = false;
    pointerIdRef.current = e.pointerId;
    startCoordRef.current = { x: e.clientX, y: e.clientY };
    startOffsetRef.current = { ...offsetRef.current };
  };

  const handleDragPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!isDraggingRef.current || pointerIdRef.current !== e.pointerId) return;

    const dx = e.clientX - startCoordRef.current.x;
    const dy = e.clientY - startCoordRef.current.y;

    if (!hasMovedRef.current && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
      hasMovedRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
    }

    if (hasMovedRef.current) {
      const maxX = Math.max(120, Math.floor(window.innerWidth / 2) - 40);
      const minY = -(window.innerHeight - 160);
      const maxY = 60;
      const nextX = Math.max(-maxX, Math.min(maxX, startOffsetRef.current.x + dx));
      const nextY = Math.max(minY, Math.min(maxY, startOffsetRef.current.y + dy));
      setOffset({ x: nextX, y: nextY });
    }
  };

  const handleDragPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (!isDraggingRef.current || pointerIdRef.current !== e.pointerId) return;
    isDraggingRef.current = false;
    pointerIdRef.current = null;

    if (hasMovedRef.current) {
      try {
        localStorage.setItem(PLAYER_POS_STORAGE_KEY, JSON.stringify(offsetRef.current));
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {}
    }
  };

  const playingSurah = useMemo(() => {
    if (audio.playingSurahNumber === null) return null;
    return (
      ALL_114_SURAHS.find((s) => s.number === audio.playingSurahNumber) ?? ALL_114_SURAHS[0]
    );
  }, [audio.playingSurahNumber]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_114_SURAHS;
    return ALL_114_SURAHS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [searchQuery]);

  if (!playingSurah) return null;
  if (activeTab === 'quran' && !playlistOpen) return null;

  const localizedReciter = getLocalizedReciter(audio.reciter, lang);

  // الوضع المخفي: زر عائم صغير قابل للسحب والنقل أيضاً لإعادة فتح المشغل العائم
  if (isHidden) {
    return (
      <div
        onPointerDown={handleDragPointerDown}
        onPointerMove={handleDragPointerMove}
        onPointerUp={handleDragPointerUp}
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          touchAction: 'none',
        }}
        className="fixed bottom-24 right-3 z-40 select-none"
      >
        <button
          type="button"
          data-drag-handle="true"
          onClick={() => {
            if (hasMovedRef.current) return;
            toggleHidden(false);
          }}
          aria-label={tr('إظهار مشغل وقائمة تشغيل القرآن العائمة', 'Show floating Quran player & playlist')}
          title={tr('اضغط لإظهار المشغل أو اسحب للنقل', 'Tap to show player or drag to move')}
          className="flex items-center gap-1.5 rounded-2xl px-3 py-2 text-white text-xs font-bold shadow-xl border border-white/25 cursor-grab active:cursor-grabbing transition-transform hover:scale-105"
          style={{ backgroundColor: primary }}
        >
          <Headphones className={`h-4 w-4 ${audio.isPlaying ? 'animate-pulse' : ''}`} />
          <span className="max-w-[110px] truncate">
            {isEn ? playingSurah.englishName : `سورة ${playingSurah.name}`}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      onPointerDown={handleDragPointerDown}
      onPointerMove={handleDragPointerMove}
      onPointerUp={handleDragPointerUp}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        touchAction: 'none',
      }}
      className="fixed bottom-[86px] left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-md select-none"
    >
      {/* نافذة قائمة التشغيل العائمة القابلة للنقل والطي */}
      {playlistOpen && (
        <div className="mb-2 rounded-3xl bg-white/95 dark:bg-[#171B20]/95 backdrop-blur-xl border border-[#E6E8EC] dark:border-[#262C34] p-3.5 shadow-2xl space-y-2.5 max-h-[62vh] flex flex-col">
          {/* مقبض سحب علوي واضح لنقل قائمة التشغيل العائمة */}
          <div
            data-drag-handle="true"
            title={tr('اسحب من هنا لنقل قائمة التشغيل إلى أي مكان', 'Drag here to move playlist anywhere')}
            className="flex items-center justify-center gap-1.5 py-1 -mt-1 rounded-xl bg-[#F3F5F8] dark:bg-[#1E242C] text-[10px] font-bold text-[#5B6472] dark:text-[#9BA4B2] cursor-grab active:cursor-grabbing"
          >
            <Move className="h-3 w-3" style={{ color: primary }} />
            <span>{tr('اسحب لنقل قائمة التشغيل العائمة', 'Drag to move floating playlist')}</span>
          </div>

          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EEF0F3] dark:border-[#242A33] cursor-grab active:cursor-grabbing">
            <div className="flex items-center gap-2">
              <ListMusic className="h-4 w-4" style={{ color: primary }} />
              <h3 className="font-display text-xs sm:text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('قائمة تشغيل القرآن العائمة', 'Floating Quran Playlist')}
              </h3>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onSelectSurah(playingSurah)}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                style={{ backgroundColor: primary }}
              >
                <BookOpen className="h-3 w-3" />
                <span>{tr('فتح المصحف', 'Open Mushaf')}</span>
              </button>
              <button
                type="button"
                onClick={() => setPlaylistOpen(false)}
                aria-label={tr('طي القائمة', 'Collapse playlist')}
                className="flex h-7 w-7 items-center justify-center rounded-xl text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* اختيار القارئ مباشرة من القائمة العائمة */}
          <div className="flex items-center gap-2">
            <label className="text-[11px] font-bold text-[#5B6472] dark:text-[#9BA4B2] shrink-0">
              {tr('القارئ:', 'Reciter:')}
            </label>
            <select
              value={audio.selectedReciterId}
              onChange={(e) => audio.selectReciter(e.target.value)}
              className="flex-1 min-h-[34px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] px-2.5 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] focus:outline-none"
            >
              {QURAN_RECITERS.map((r) => {
                const loc = getLocalizedReciter(r, lang);
                return (
                  <option key={r.id} value={r.id}>
                    {loc.name} — {loc.riwayah}
                  </option>
                );
              })}
            </select>
          </div>

          {/* بحث سريع في قائمة السور */}
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-[#7A8494] absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr('ابحث عن سورة للتشغيل في الخلفية...', 'Search surah to play in background...')}
              className="w-full h-8 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] pr-8 pl-3 text-xs focus:outline-none"
            />
          </div>

          {/* قائمة السور القابلة للتمرير */}
          <div
            data-playlist-scroll="true"
            style={{ touchAction: 'pan-y' }}
            className="overflow-y-auto space-y-1 pr-1 max-h-48"
          >
            {filteredSurahs.map((surah) => {
              const isCurrent = surah.number === playingSurah.number;
              return (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => audio.playSurah(surah.number)}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition-colors cursor-pointer ${
                    isCurrent
                      ? 'text-white font-bold shadow-xs'
                      : 'hover:bg-[#F3F5F8] dark:hover:bg-[#1E242C] text-[#181D24] dark:text-[#F1F4F8]'
                  }`}
                  style={isCurrent ? { backgroundColor: primary } : undefined}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
                        isCurrent
                          ? 'bg-white/20 text-white'
                          : 'bg-[#EEF1F5] dark:bg-[#232931] text-[#5B6472] dark:text-[#9BA4B2]'
                      }`}
                    >
                      {surah.number}
                    </span>
                    <span className="truncate">
                      {isEn ? `Surah ${surah.englishName}` : `سورة ${surah.name}`}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] shrink-0 ${
                      isCurrent ? 'text-white/90' : 'text-[#5B6472] dark:text-[#9BA4B2]'
                    }`}
                  >
                    {isCurrent && audio.isPlaying
                      ? tr('جاري التشغيل 🔊', 'Playing 🔊')
                      : isEn
                        ? `${surah.numberOfAyahs} Ayahs`
                        : `${surah.numberOfAyahs} آية`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* الشريط العائم الرئيسي للمشغل (قابل للسحب والنقل من أي مكان فيه) */}
      <div className="rounded-2xl bg-white/95 dark:bg-[#171B20]/95 backdrop-blur-xl border border-[#E6E8EC] dark:border-[#262C34] px-3 py-2 shadow-xl cursor-grab active:cursor-grabbing">
        {/* مقبض علوي صغير يوضح إمكانية سحب ونقل المشغل */}
        <div
          data-drag-handle="true"
          title={tr('اسحب لنقل المشغل العائم', 'Drag to move floating player')}
          className="flex items-center justify-center pb-1 -mt-0.5 text-[#7A8494] dark:text-[#6C7584]"
        >
          <GripHorizontal className="h-3.5 w-3.5" />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div
            onClick={() => {
              if (hasMovedRef.current) return;
              setPlaylistOpen((o) => !o);
            }}
            className={`min-w-0 flex-1 ${isEn ? 'text-left' : 'text-right'} cursor-pointer`}
          >
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] truncate">
                {isEn ? `Surah ${playingSurah.englishName}` : `سورة ${playingSurah.name}`}
              </span>
              {audio.playingAyahNumber && (
                <span
                  className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold shrink-0"
                  style={{ backgroundColor: `${primary}18`, color: primary }}
                >
                  {tr(`آية ${audio.playingAyahNumber}`, `Ayah ${audio.playingAyahNumber}`)}
                </span>
              )}
            </div>
            <p className="text-[10px] text-[#5B6472] dark:text-[#9BA4B2] truncate">
              {localizedReciter.name} •{' '}
              {audio.duration > 0
                ? `${formatAudioTime(audio.currentTime)} / ${formatAudioTime(audio.duration)}`
                : tr('اسحب للنقل • اضغط للقائمة', 'Drag to move • Tap for playlist')}
            </p>
          </div>

          {/* أزرار التحكم بالتلاوة وقائمة التشغيل والإخفاء */}
          <div className="flex items-center gap-1 shrink-0" dir="ltr">
            <button
              type="button"
              onClick={() => {
                if (playingSurah.number > 1) {
                  audio.playSurah(playingSurah.number - 1);
                } else {
                  audio.prevAyah();
                }
              }}
              title={tr('السورة السابقة', 'Previous Surah')}
              className="flex h-7 w-7 items-center justify-center rounded-xl text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => audio.togglePlayPause(playingSurah.number)}
              aria-label={
                audio.isPlaying
                  ? tr('إيقاف مؤقت', 'Pause')
                  : tr('تشغيل التلاوة', 'Play')
              }
              className="flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-xs cursor-pointer"
              style={{ backgroundColor: primary }}
            >
              {audio.isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (playingSurah.number < 114) {
                  audio.playSurah(playingSurah.number + 1);
                } else {
                  audio.nextAyah();
                }
              }}
              title={tr('السورة التالية', 'Next Surah')}
              className="flex h-7 w-7 items-center justify-center rounded-xl text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={audio.toggleRepeat}
              title={tr('تكرار السورة', 'Repeat Surah')}
              className={`flex h-7 w-7 items-center justify-center rounded-xl cursor-pointer ${
                audio.repeatSurah
                  ? 'text-white'
                  : 'text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={audio.repeatSurah ? { backgroundColor: primary } : undefined}
            >
              <Repeat className="h-3.5 w-3.5" />
            </button>

            {/* زر فتح/إغلاق قائمة التشغيل العائمة */}
            <button
              type="button"
              onClick={() => setPlaylistOpen((o) => !o)}
              title={tr('قائمة التشغيل العائمة', 'Floating Playlist')}
              className={`flex h-7 w-7 items-center justify-center rounded-xl cursor-pointer ${
                playlistOpen
                  ? 'text-white'
                  : 'text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={playlistOpen ? { backgroundColor: primary } : undefined}
            >
              <ListMusic className="h-3.5 w-3.5" />
            </button>

            {/* زر إخفاء المشغل العائم مع استمرار الصوت في الخلفية */}
            <button
              type="button"
              onClick={() => toggleHidden(true)}
              title={tr('إخفاء المشغل (يستمر الصوت في الخلفية)', 'Hide player (audio continues in background)')}
              aria-label={tr('إخفاء المشغل العائم', 'Hide floating player')}
              className="flex h-7 w-7 items-center justify-center rounded-xl text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <EyeOff className="h-3.5 w-3.5" />
            </button>

            {/* زر إيقاف وإغلاق التلاوة نهائياً */}
            <button
              type="button"
              onClick={() => {
                setPlaylistOpen(false);
                audio.stopAudio();
              }}
              title={tr('إيقاف التلاوة وإغلاق المشغل', 'Stop recitation & close player')}
              aria-label={tr('إيقاف التلاوة', 'Stop recitation')}
              className="flex h-7 w-7 items-center justify-center rounded-xl text-rose-500 hover:bg-rose-500/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
