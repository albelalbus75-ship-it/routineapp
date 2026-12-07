import { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  HardDrive,
  Headphones,
  Heart,
  Loader2,
  Pause,
  Play,
  PlayCircle,
  Search,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { ALL_114_SURAHS } from '../data/quranData';
import { QURAN_RECITERS, RECITER_CATEGORIES } from '../data/quranAudioData';
import { SURAHS } from '../data/quranApi';
import { AyahCard } from './AyahCard';
import { GenderTheme } from '../data/genderThemes';
import { QuranAudioController } from '../hooks/useQuranAudio';
import { QuranLastRead, ReciterCategory, SurahMeta } from '../types/quran';
import { formatAudioBytes, makeSurahManifestKey } from '../utils/quranOfflineStorage';
import { QuranAudioPlayer } from './QuranAudioPlayer';

interface QuranViewProps {
  genderTheme: GenderTheme;
  lastRead: QuranLastRead | null;
  audio: QuranAudioController;
  onSelectSurah: (surah: SurahMeta) => void;
}

export function QuranView({
  genderTheme,
  lastRead,
  audio,
  onSelectSurah,
}: QuranViewProps) {
  const [activeSection, setActiveSection] = useState<'mushaf' | 'ayah' | 'audio' | 'favorites'>(
    'mushaf'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'Meccan' | 'Medinan'>('ALL');
  const [reciterCategory, setReciterCategory] = useState<'ALL' | ReciterCategory>('ALL');
  const [onlyOfflineAudio, setOnlyOfflineAudio] = useState(false);

  // Single Ayah & Continuous Recitation State
  const [selectedAyahSurah, setSelectedAyahSurah] = useState<number>(1);
  const [selectedAyahNumber, setSelectedAyahNumber] = useState<number>(1);
  const [isContinuousPlaying, setIsContinuousPlaying] = useState<boolean>(false);

  const currentAyahSurahMeta = useMemo(() => {
    return ALL_114_SURAHS.find((s) => s.number === selectedAyahSurah) || ALL_114_SURAHS[0];
  }, [selectedAyahSurah]);

  const handleAyahAudioEnd = useCallback(() => {
    if (isContinuousPlaying) {
      if (selectedAyahNumber < currentAyahSurahMeta.numberOfAyahs) {
        setSelectedAyahNumber((prev) => prev + 1);
      } else if (selectedAyahSurah < 114) {
        setSelectedAyahSurah((prev) => prev + 1);
        setSelectedAyahNumber(1);
      } else {
        setIsContinuousPlaying(false);
      }
    }
  }, [isContinuousPlaying, selectedAyahNumber, currentAyahSurahMeta.numberOfAyahs, selectedAyahSurah]);

  const reciterOfflineStats = useMemo(() => {
    let count = 0;
    let bytes = 0;
    let totalAllBytes = 0;
    for (const item of audio.offlineSurahs) {
      totalAllBytes += item.totalBytes;
      if (item.reciterId === audio.selectedReciterId) {
        count += 1;
        bytes += item.totalBytes;
      }
    }
    return {
      count,
      bytes,
      totalAllCount: audio.offlineSurahs.length,
      totalAllBytes,
    };
  }, [audio.offlineSurahs, audio.selectedReciterId]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_114_SURAHS.filter((s) => {
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        String(s.number).includes(q);

      if (!matchesSearch) return false;
      if (activeSection === 'mushaf' && filterType !== 'ALL' && s.revelationType !== filterType) {
        return false;
      }
      if (
        activeSection === 'audio' &&
        onlyOfflineAudio &&
        !audio.isSurahOffline(s.number, audio.selectedReciterId)
      ) {
        return false;
      }
      return true;
    });
  }, [
    searchQuery,
    filterType,
    activeSection,
    onlyOfflineAudio,
    audio,
  ]);

  const filteredReciters = useMemo(() => {
    if (reciterCategory === 'ALL') return QURAN_RECITERS;
    return QURAN_RECITERS.filter((r) => r.category === reciterCategory);
  }, [reciterCategory]);

  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;

  return (
    <div className="space-y-4 max-w-4xl mx-auto pb-20">
      {/* Compact Hero Banner */}
      <section
        className="rounded-2xl p-4 sm:p-5 text-white shadow-md relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold">
              القرآن الكريم والمكتبة الصوتية
            </h1>
            <p className="text-xs text-white/90 mt-0.5 tabular-nums">
              114 سورة بالرسم العثماني · {QURAN_RECITERS.length} قارئاً
              {reciterOfflineStats.totalAllCount > 0
                ? ` · ${reciterOfflineStats.totalAllCount} سورة محفوظة بدون إنترنت`
                : ''}
            </p>
          </div>
          {activeSection === 'audio' ? (
            <Headphones className="h-8 w-8 text-white/85 shrink-0" />
          ) : activeSection === 'favorites' ? (
            <Heart className="h-8 w-8 text-white/85 shrink-0" />
          ) : activeSection === 'ayah' ? (
            <Sparkles className="h-8 w-8 text-white/85 shrink-0" />
          ) : (
            <BookOpen className="h-8 w-8 text-white/85 shrink-0" />
          )}
        </div>
      </section>

      {/* Primary Section Switcher: Reading vs Ayah Reflection vs Audio Library vs Favorites */}
      <div
        role="tablist"
        aria-label="أقسام القرآن الكريم"
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-2xl bg-[#EEF1F5] dark:bg-[#171B20] border border-[#E2E6EC] dark:border-[#262C34]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'mushaf'}
          onClick={() => setActiveSection('mushaf')}
          className={`flex items-center justify-center gap-1.5 min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
            activeSection === 'mushaf'
              ? 'bg-white dark:bg-[#232932] shadow-xs'
              : 'text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
          }`}
          style={activeSection === 'mushaf' ? { color: primary } : undefined}
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>المصحف</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'ayah'}
          onClick={() => setActiveSection('ayah')}
          className={`flex items-center justify-center gap-1.5 min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
            activeSection === 'ayah'
              ? 'bg-white dark:bg-[#232932] shadow-xs'
              : 'text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
          }`}
          style={activeSection === 'ayah' ? { color: primary } : undefined}
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>آيات وتدبر</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'audio'}
          onClick={() => setActiveSection('audio')}
          className={`flex items-center justify-center gap-1.5 min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
            activeSection === 'audio'
              ? 'bg-white dark:bg-[#232932] shadow-xs'
              : 'text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
          }`}
          style={activeSection === 'audio' ? { color: primary } : undefined}
        >
          <Headphones className="h-4 w-4 shrink-0" />
          <span>الصوتيات</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'favorites'}
          onClick={() => setActiveSection('favorites')}
          className={`flex items-center justify-center gap-1.5 min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 tabular-nums ${
            activeSection === 'favorites'
              ? 'bg-white dark:bg-[#232932] shadow-xs'
              : 'text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
          }`}
          style={activeSection === 'favorites' ? { color: primary } : undefined}
        >
          <Heart className="h-4 w-4 shrink-0" />
          <span>المفضلة ({audio.favorites.length})</span>
        </button>
      </div>

      {/* Audio Player Bar */}
      {(activeSection === 'audio' ||
        activeSection === 'favorites' ||
        audio.playingSurahNumber !== null) && (
        <QuranAudioPlayer
          audio={audio}
          primaryColor={primary}
          defaultSurahNumber={lastRead?.surahNumber ?? 1}
          onOpenSurah={onSelectSurah}
        />
      )}

      {activeSection === 'ayah' ? (
        /* Single Ayah & Continuous Recitation Section */
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 bg-white dark:bg-[#171B20] p-4 rounded-3xl shadow-xs border border-[#E6E8EC] dark:border-[#262C34]">
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                اختر السورة ({SURAHS.length} سورة)
              </label>
              <select
                value={selectedAyahSurah}
                onChange={(e) => {
                  const s = Number(e.target.value);
                  setSelectedAyahSurah(s);
                  setSelectedAyahNumber(1);
                  setIsContinuousPlaying(false);
                }}
                className="w-full h-11 px-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold focus:outline-hidden"
              >
                {SURAHS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.number}. سورة {s.name} ({s.numberOfAyahs} آية)
                  </option>
                ))}
              </select>
            </div>

            <div className="w-full md:w-32">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                رقم الآية (1 - {currentAyahSurahMeta.numberOfAyahs})
              </label>
              <input
                type="number"
                min={1}
                max={currentAyahSurahMeta.numberOfAyahs}
                value={selectedAyahNumber}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 1 && val <= currentAyahSurahMeta.numberOfAyahs) {
                    setSelectedAyahNumber(val);
                    setIsContinuousPlaying(false);
                  }
                }}
                className="w-full h-11 px-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm font-bold text-center font-mono focus:outline-hidden"
              />
            </div>

            <div className="flex items-end gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (selectedAyahNumber > 1) {
                    setSelectedAyahNumber((prev) => prev - 1);
                    setIsContinuousPlaying(false);
                  } else if (selectedAyahSurah > 1) {
                    const prevSurah = ALL_114_SURAHS.find((s) => s.number === selectedAyahSurah - 1);
                    setSelectedAyahSurah((prev) => prev - 1);
                    setSelectedAyahNumber(prevSurah?.numberOfAyahs || 1);
                    setIsContinuousPlaying(false);
                  }
                }}
                disabled={selectedAyahSurah === 1 && selectedAyahNumber === 1}
                title="الآية السابقة"
                className="h-11 px-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                السابقة
              </button>

              <button
                type="button"
                onClick={() => {
                  if (selectedAyahNumber < currentAyahSurahMeta.numberOfAyahs) {
                    setSelectedAyahNumber((prev) => prev + 1);
                    setIsContinuousPlaying(false);
                  } else if (selectedAyahSurah < 114) {
                    setSelectedAyahSurah((prev) => prev + 1);
                    setSelectedAyahNumber(1);
                    setIsContinuousPlaying(false);
                  }
                }}
                disabled={selectedAyahSurah === 114 && selectedAyahNumber === currentAyahSurahMeta.numberOfAyahs}
                title="الآية التالية"
                className="h-11 px-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                التالية
              </button>

              <button
                type="button"
                onClick={() => setIsContinuousPlaying(!isContinuousPlaying)}
                className={`h-11 px-4 rounded-2xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs shrink-0 cursor-pointer ${
                  isContinuousPlaying
                    ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {isContinuousPlaying ? (
                  <>
                    <Square size={16} />
                    <span>إيقاف التلاوة</span>
                  </>
                ) : (
                  <>
                    <PlayCircle size={16} />
                    <span>تلاوة متواصلة</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <AyahCard
            surah={selectedAyahSurah}
            ayah={selectedAyahNumber}
            onAudioEnd={handleAyahAudioEnd}
            autoPlay={isContinuousPlaying}
            accentColor={primary}
          />

          {isContinuousPlaying && (
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold text-center animate-pulse flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>
                وضع التلاوة المتواصلة مفعّل: سيتم الانتقال تلقائياً للآية {selectedAyahNumber < currentAyahSurahMeta.numberOfAyahs ? selectedAyahNumber + 1 : 1} عند الانتهاء
              </span>
            </div>
          )}
        </div>
      ) : activeSection === 'favorites' ? (
        /* Saved Favorite Recitations Section */
        <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 sm:p-5 space-y-3.5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm sm:text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
              التلاوات المفضلة
            </h2>
            <span className="text-xs text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
              {audio.favorites.length} تلاوة
            </span>
          </div>

          {audio.favorites.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <Heart className="h-10 w-10 mx-auto text-[#9BA4B2]" />
              <p className="text-sm font-semibold text-[#181D24] dark:text-[#F1F4F8]">
                لا توجد تلاوات محفوظة في المفضلة بعد
              </p>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                اضغط على رمز القلب بجانب أي تلاوة لحفظها والوصول إليها بسرعة لاحقاً.
              </p>
              <button
                type="button"
                onClick={() => setActiveSection('audio')}
                className="min-h-[40px] px-4 rounded-xl text-white text-xs font-bold shadow-xs"
                style={{ backgroundColor: primary }}
              >
                تصفح المكتبة الصوتية
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {audio.favorites.map((fav) => {
                const isActiveFav =
                  audio.playingSurahNumber === fav.surahNumber &&
                  audio.selectedReciterId === fav.reciterId;
                const isPlayingFav = isActiveFav && audio.isPlaying;
                const isBufferingFav = isActiveFav && audio.isBuffering;

                return (
                  <div
                    key={fav.id}
                    className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition-all ${
                      isActiveFav
                        ? 'bg-[#F7F8FA] dark:bg-[#1C2128] border-2'
                        : 'bg-[#FAFBFC] dark:bg-[#12161A] border-[#E6E8EC] dark:border-[#262C34]'
                    }`}
                    style={isActiveFav ? { borderColor: primary } : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (isActiveFav) {
                          audio.togglePlayPause(fav.surahNumber, fav.ayahNumber);
                        } else {
                          audio.playAyah(fav.surahNumber, fav.ayahNumber, fav.reciterId);
                        }
                      }}
                      className="flex items-center gap-3 min-w-0 flex-1 text-right"
                    >
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                        style={{ backgroundColor: primary }}
                      >
                        {isBufferingFav ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : isPlayingFav ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8] truncate">
                          سورة {fav.surahName} · آية {fav.ayahNumber}
                        </p>
                        <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] truncate">
                          {fav.reciterName}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          audio.playAyah(fav.surahNumber, fav.ayahNumber, fav.reciterId);
                          const target = ALL_114_SURAHS.find(
                            (s) => s.number === fav.surahNumber
                          );
                          if (target) onSelectSurah(target);
                        }}
                        className="min-h-[36px] px-2.5 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-white dark:bg-[#171B20] text-xs font-semibold text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white transition-colors whitespace-nowrap"
                      >
                        قراءة
                      </button>

                      <button
                        type="button"
                        onClick={() => audio.removeFavoriteRecitation(fav.id)}
                        aria-label={`حذف تلاوة سورة ${fav.surahName} من المفضلة`}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6472] hover:text-rose-500 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : activeSection === 'audio' ? (
        /* Audio Library Section: Reciters + Playable Surah Playlist */
        <div className="space-y-4">
          {/* Reciter Categories & Grid */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 sm:p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm sm:text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                اختر القارئ
              </h2>
              <span className="text-xs text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
                {filteredReciters.length} قارئ
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {RECITER_CATEGORIES.map((cat) => {
                const active = reciterCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setReciterCategory(cat.id)}
                    className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-white shadow-xs'
                        : 'bg-[#F3F5F8] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5'
                    }`}
                    style={active ? { backgroundColor: primary } : undefined}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredReciters.map((rec) => {
                const isSelected = audio.selectedReciterId === rec.id;
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => audio.selectReciter(rec.id)}
                    className={`flex items-center justify-between gap-2 rounded-2xl border p-3.5 text-right transition-all ${
                      isSelected
                        ? 'border-2 shadow-xs bg-[#F7F8FA] dark:bg-[#1C2128]'
                        : 'border-[#E6E8EC] dark:border-[#262C34] bg-[#FAFBFC] dark:bg-[#12161A] hover:border-black/15'
                    }`}
                    style={isSelected ? { borderColor: primary } : undefined}
                  >
                    <div className="min-w-0">
                      <p className="font-display text-xs sm:text-sm font-bold text-[#181D24] dark:text-[#F1F4F8] truncate">
                        {rec.name}
                      </p>
                      <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] truncate mt-0.5">
                        {rec.riwayah}
                      </p>
                    </div>
                    {isSelected && (
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: primary }}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Offline Quran Audio Download Manager */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 sm:p-5 space-y-3 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: primary }}
                >
                  <HardDrive className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-sm sm:text-base font-bold text-[#181D24] dark:text-[#F1F4F8]">
                    التحميل والحفظ بدون إنترنت
                  </h2>
                  <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] tabular-nums truncate">
                    محفوظ بصوت {audio.reciter.name}: {reciterOfflineStats.count} / 114 سورة (
                    {formatAudioBytes(reciterOfflineStats.bytes)})
                    {reciterOfflineStats.totalAllBytes > reciterOfflineStats.bytes
                      ? ` · الإجمالي: ${formatAudioBytes(reciterOfflineStats.totalAllBytes)}`
                      : ''}
                  </p>
                </div>
              </div>

              {reciterOfflineStats.count > 0 && !audio.batchDownload?.active && (
                <button
                  type="button"
                  onClick={() => void audio.removeAllOfflineForReciter(audio.selectedReciterId)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 transition-colors self-start sm:self-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>حذف محفوظات القارئ</span>
                </button>
              )}
            </div>

            {audio.batchDownload?.active ? (
              <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" style={{ color: primary }} />
                    <span className="text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] truncate">
                      {audio.batchDownload.label}: سورة {audio.batchDownload.currentSurahName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono font-bold text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
                      {audio.batchDownload.completed} / {audio.batchDownload.total}
                    </span>
                    <button
                      type="button"
                      onClick={audio.cancelBatchDownload}
                      aria-label="إيقاف التنزيل"
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-bold text-rose-600 dark:text-rose-400"
                    >
                      <X className="h-3 w-3" />
                      <span>إيقاف</span>
                    </button>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(
                        4,
                        Math.round(
                          (audio.batchDownload.completed / Math.max(1, audio.batchDownload.total)) *
                            100
                        )
                      )}%`,
                      backgroundColor: primary,
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const juzAmma = Array.from({ length: 37 }, (_, i) => 78 + i);
                    void audio.downloadSurahBatch(
                      juzAmma,
                      'تنزيل جزء عمّ',
                      audio.selectedReciterId
                    );
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity"
                  style={{ backgroundColor: primary }}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>تنزيل جزء عمّ (37 سورة)</span>
                </button>

                <button
                  type="button"
                  disabled={reciterOfflineStats.count >= 114}
                  onClick={() => {
                    const allSurahs = ALL_114_SURAHS.map((s) => s.number);
                    void audio.downloadSurahBatch(
                      allSurahs,
                      'تنزيل القرآن كاملاً',
                      audio.selectedReciterId
                    );
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#F7F8FA] dark:bg-[#12161A] text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] hover:bg-black/5 disabled:opacity-50 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    {reciterOfflineStats.count >= 114
                      ? 'القرآن محفوظ كاملاً لهذا القارئ'
                      : 'تنزيل القرآن كاملاً (114 سورة)'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Search & 114 Surah Audio List */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 sm:p-5 space-y-3.5 shadow-xs">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-[#7E8796] absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن سورة للاستماع أو التنزيل..."
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] pr-10 pl-4 text-sm focus:outline-none focus:ring-2"
                  style={{ '--tw-ring-color': primary } as React.CSSProperties}
                />
              </div>

              <button
                type="button"
                onClick={() => setOnlyOfflineAudio((prev) => !prev)}
                aria-pressed={onlyOfflineAudio}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  onlyOfflineAudio
                    ? 'border-transparent text-white shadow-xs'
                    : 'border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] text-[#5B6472] dark:text-[#9BA4B2]'
                }`}
                style={onlyOfflineAudio ? { backgroundColor: primary } : undefined}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>المحفوظة فقط ({reciterOfflineStats.count})</span>
              </button>
            </div>

            {filteredSurahs.length === 0 ? (
              <p className="text-xs text-center text-[#5B6472] dark:text-[#9BA4B2] py-6">
                {onlyOfflineAudio
                  ? 'لا توجد سور محفوظة بدون إنترنت لهذا القارئ بعد. أوقف الفلتر واضغط على زر التنزيل لحفظ أي سورة.'
                  : 'لم يتم العثور على سورة مطابقة للبحث.'}
              </p>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredSurahs.map((surah) => {
                const isActiveSurah = audio.playingSurahNumber === surah.number;
                const isPlayingHere = isActiveSurah && audio.isPlaying;
                const isBufferingHere = isActiveSurah && audio.isBuffering;
                const isFav = audio.isFavoriteRecitation(
                  surah.number,
                  audio.selectedReciterId,
                  1
                );
                const dlKey = makeSurahManifestKey(audio.selectedReciterId, surah.number);
                const dlProgress = audio.downloadingProgress[dlKey];
                const isDownloading = dlProgress !== undefined;
                const offlineMeta = audio.getOfflineSurahInfo(
                  surah.number,
                  audio.selectedReciterId
                );

                return (
                  <div
                    key={surah.number}
                    className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition-all ${
                      isActiveSurah
                        ? 'bg-[#F7F8FA] dark:bg-[#1C2128] border-2'
                        : 'bg-[#FAFBFC] dark:bg-[#12161A] border-[#E6E8EC] dark:border-[#262C34]'
                    }`}
                    style={isActiveSurah ? { borderColor: primary } : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => audio.togglePlayPause(surah.number)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-right"
                    >
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                        style={{ backgroundColor: primary }}
                      >
                        {isBufferingHere ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : isPlayingHere ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8] truncate">
                            {surah.number}. سورة {surah.name}
                          </p>
                          {offlineMeta && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                              <CheckCircle2 className="h-2.5 w-2.5" />
                              <span>محفوظة</span>
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] tabular-nums truncate">
                          {surah.numberOfAyahs} آية · {audio.reciter.name}
                          {offlineMeta ? ` · ${formatAudioBytes(offlineMeta.totalBytes)}` : ''}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (isDownloading) {
                            audio.cancelSurahDownload(surah.number, audio.selectedReciterId);
                          } else if (offlineMeta) {
                            void audio.removeOfflineSurah(surah.number, audio.selectedReciterId);
                          } else {
                            void audio.downloadSurah(surah.number, audio.selectedReciterId);
                          }
                        }}
                        aria-label={
                          isDownloading
                            ? `إلغاء تنزيل سورة ${surah.name}`
                            : offlineMeta
                            ? `حذف سورة ${surah.name} من المحفوظات`
                            : `تنزيل سورة ${surah.name} بدون إنترنت`
                        }
                        title={
                          isDownloading
                            ? `جاري التنزيل ${dlProgress}%`
                            : offlineMeta
                            ? 'محفوظة بدون إنترنت (اضغط للحذف)'
                            : 'تنزيل للاستماع بدون إنترنت'
                        }
                        className={`flex h-9 min-w-[36px] px-2 items-center justify-center gap-1 rounded-xl border text-[11px] font-bold transition-colors ${
                          isDownloading
                            ? 'border-amber-400/50 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            : offlineMeta
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-rose-500/10 hover:text-rose-600 hover:border-rose-400/50'
                            : 'bg-white dark:bg-[#171B20] border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
                        }`}
                      >
                        {isDownloading ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span className="font-mono tabular-nums">{dlProgress}%</span>
                          </>
                        ) : offlineMeta ? (
                          <Trash2 className="h-3.5 w-3.5" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          audio.toggleFavoriteRecitation(
                            surah.number,
                            audio.selectedReciterId,
                            1
                          )
                        }
                        aria-label={isFav ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                          isFav
                            ? 'bg-rose-500 text-white border-transparent'
                            : 'bg-white dark:bg-[#171B20] border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2] hover:text-rose-500'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectSurah(surah)}
                        aria-label={`قراءة سورة ${surah.name}`}
                        className="min-h-[36px] px-3 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-white dark:bg-[#171B20] text-xs font-semibold text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white transition-colors whitespace-nowrap"
                      >
                        قراءة
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </div>
        </div>
      ) : (
        /* Mushaf Reading Section */
        <>
          {/* Compact Last Read Quick Resume */}
          {lastRead && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-3.5 shadow-xs flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white text-sm font-mono font-bold tabular-nums"
                  style={{ backgroundColor: primary }}
                >
                  {lastRead.surahNumber}
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-[#5B6472] dark:text-[#9BA4B2]">
                    آخر موضع قراءة
                  </span>
                  <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8] truncate">
                    سورة {lastRead.surahName} — آية {lastRead.ayahNumber}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const target = ALL_114_SURAHS.find(
                    (s) => s.number === lastRead.surahNumber
                  );
                  if (target) onSelectSurah(target);
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 rounded-xl text-white text-xs font-bold shrink-0 whitespace-nowrap"
                style={{ backgroundColor: primary }}
              >
                <span>متابعة</span>
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}

          {/* Search & Filter Bar */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 sm:p-5 space-y-3.5 shadow-xs">
            <div className="relative">
              <Search className="h-5 w-5 text-[#7E8796] absolute right-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم السورة أو رقمها (مثال: البقرة، الكهف، يس، 18)..."
                className="w-full min-h-[46px] rounded-2xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#FAFBFC] dark:bg-[#111418] pr-12 pl-4 text-sm focus:outline-none focus:ring-2"
                style={{ '--tw-ring-color': primary } as React.CSSProperties}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'ALL', label: `كل السور (${ALL_114_SURAHS.length})` },
                  {
                    id: 'Meccan',
                    label: `المكية (${ALL_114_SURAHS.filter((s) => s.revelationType === 'Meccan').length})`,
                  },
                  {
                    id: 'Medinan',
                    label: `المدنية (${ALL_114_SURAHS.filter((s) => s.revelationType === 'Medinan').length})`,
                  },
                ] as const
              ).map((tab) => {
                const active = filterType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterType(tab.id)}
                    className={`min-h-[38px] rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-white shadow-xs'
                        : 'bg-[#F3F5F8] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2] hover:bg-black/5'
                    }`}
                    style={active ? { backgroundColor: primary } : undefined}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Surahs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredSurahs.map((surah) => {
              const isPlayingHere =
                audio.playingSurahNumber === surah.number && audio.isPlaying;
              const isBufferingHere =
                audio.playingSurahNumber === surah.number && audio.isBuffering;
              const isOfflineReady = audio.isSurahOffline(surah.number, audio.selectedReciterId);

              return (
                <div
                  key={surah.number}
                  className="flex items-center justify-between gap-2 rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 transition-all hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onSelectSurah(surah)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-right"
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-mono text-sm font-bold border border-[#E6E8EC] dark:border-[#262C34] tabular-nums"
                      style={{
                        backgroundColor: `${primary}12`,
                        color: primary,
                      }}
                    >
                      {surah.number}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h3 className="font-display text-sm sm:text-base font-bold text-[#181D24] dark:text-[#F1F4F8] truncate">
                          سورة {surah.name}
                        </h3>
                        {isOfflineReady && (
                          <span
                            title="محفوظة صوتياً بدون إنترنت"
                            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] mt-0.5 tabular-nums truncate">
                        {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} ·{' '}
                        {surah.numberOfAyahs} آية
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => audio.togglePlayPause(surah.number)}
                    aria-label={
                      isPlayingHere
                        ? `إيقاف سورة ${surah.name}`
                        : `الاستماع إلى سورة ${surah.name}`
                    }
                    title={`استماع بصوت ${audio.reciter.name}`}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                      isPlayingHere
                        ? 'text-white border-transparent shadow-xs'
                        : 'bg-[#F7F8FA] dark:bg-[#12161A] border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
                    }`}
                    style={isPlayingHere ? { backgroundColor: primary } : undefined}
                  >
                    {isBufferingHere ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isPlayingHere ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
