import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  HardDrive,
  Heart,
  Loader2,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { ALL_114_SURAHS } from '../data/quranData';
import { QURAN_RECITERS } from '../data/quranAudioData';
import { QuranAudioController, formatAudioTime } from '../hooks/useQuranAudio';
import { SurahMeta } from '../types/quran';
import { formatAudioBytes, makeSurahManifestKey } from '../utils/quranOfflineStorage';

interface QuranAudioPlayerProps {
  audio: QuranAudioController;
  primaryColor: string;
  defaultSurahNumber?: number;
  compact?: boolean;
  onOpenSurah?: (surah: SurahMeta) => void;
}

export function QuranAudioPlayer({
  audio,
  primaryColor,
  defaultSurahNumber = 1,
  compact = false,
  onOpenSurah,
}: QuranAudioPlayerProps) {
  const [showFavoritesList, setShowFavoritesList] = useState(false);

  const activeSurahNumber = audio.playingSurahNumber ?? defaultSurahNumber;
  const activeSurah =
    ALL_114_SURAHS.find((s) => s.number === activeSurahNumber) ?? ALL_114_SURAHS[0];

  const isThisSurahLoaded = audio.playingSurahNumber === activeSurahNumber;
  const isPlayingCurrent = isThisSurahLoaded && audio.isPlaying;
  const isBufferingCurrent = isThisSurahLoaded && audio.isBuffering;
  const activeAyah = isThisSurahLoaded ? audio.playingAyahNumber ?? 1 : 1;

  const isSavedFavorite = audio.isFavoriteRecitation(
    activeSurahNumber,
    audio.selectedReciterId,
    activeAyah
  );

  const activeDownloadKey = makeSurahManifestKey(audio.selectedReciterId, activeSurahNumber);
  const activeDownloadPercent = audio.downloadingProgress[activeDownloadKey];
  const isDownloadingActive = activeDownloadPercent !== undefined;
  const offlineMeta = audio.getOfflineSurahInfo(activeSurahNumber, audio.selectedReciterId);

  const currentSec = isThisSurahLoaded ? audio.currentTime : 0;
  const totalSec = isThisSurahLoaded ? audio.duration : 0;

  return (
    <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-4 sm:p-5 shadow-xs space-y-3.5">
      {/* Top Row: Surah + Active Ayah + Favorite + Reciter Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
            style={{ backgroundColor: primaryColor }}
          >
            <Volume2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-sm sm:text-base font-bold text-[#181D24] dark:text-[#F1F4F8] truncate tabular-nums">
              سورة {activeSurah.name}
              {isThisSurahLoaded && (
                <span style={{ color: primaryColor }}>
                  {' '}
                  · آية {activeAyah} / {activeSurah.numberOfAyahs}
                </span>
              )}
            </h3>
            <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] truncate">
              {audio.reciter.name} · {audio.reciter.riwayah}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="اختيار القارئ"
            value={audio.selectedReciterId}
            onChange={(e) => audio.selectReciter(e.target.value)}
            className="min-h-[40px] flex-1 sm:flex-initial rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#F7F8FA] dark:bg-[#12161A] px-3 text-xs font-semibold text-[#181D24] dark:text-[#F1F4F8] focus:outline-none max-w-full sm:max-w-[210px]"
          >
            {QURAN_RECITERS.map((rec) => (
              <option key={rec.id} value={rec.id}>
                {rec.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              if (isDownloadingActive) {
                audio.cancelSurahDownload(activeSurahNumber, audio.selectedReciterId);
              } else if (offlineMeta) {
                void audio.removeOfflineSurah(activeSurahNumber, audio.selectedReciterId);
              } else {
                void audio.downloadSurah(activeSurahNumber, audio.selectedReciterId);
              }
            }}
            aria-label={
              isDownloadingActive
                ? 'إلغاء تنزيل السورة'
                : offlineMeta
                ? 'محفوظة بدون إنترنت (اضغط لحذف التنزيل)'
                : 'تنزيل السورة للاستماع بدون إنترنت'
            }
            title={
              isDownloadingActive
                ? `جاري التنزيل ${activeDownloadPercent}% — اضغط للإلغاء`
                : offlineMeta
                ? `محفوظة (${formatAudioBytes(offlineMeta.totalBytes)}) — اضغط للحذف`
                : 'تنزيل السورة للاستماع بدون إنترنت'
            }
            className={`flex h-10 min-w-[40px] px-2.5 shrink-0 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-colors ${
              isDownloadingActive
                ? 'border-amber-400/50 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                : offlineMeta
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-rose-500/10 hover:text-rose-600 hover:border-rose-400/50'
                : 'bg-[#F7F8FA] dark:bg-[#12161A] border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2] hover:text-[#181D24] dark:hover:text-white'
            }`}
          >
            {isDownloadingActive ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="font-mono tabular-nums">{activeDownloadPercent}%</span>
              </>
            ) : offlineMeta ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span className="hidden sm:inline">محفوظة</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">حفظ</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              audio.toggleFavoriteRecitation(
                activeSurahNumber,
                audio.selectedReciterId,
                activeAyah
              )
            }
            aria-label={isSavedFavorite ? 'إزالة من التلاوات المفضلة' : 'حفظ في التلاوات المفضلة'}
            aria-pressed={isSavedFavorite}
            title={isSavedFavorite ? 'محفوظة في المفضلة' : 'حفظ التلاوة في المفضلة'}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              isSavedFavorite
                ? 'bg-rose-500 text-white border-transparent shadow-xs'
                : 'bg-[#F7F8FA] dark:bg-[#12161A] border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2] hover:text-rose-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSavedFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Progress Slider */}
      <div className="space-y-1">
        <input
          type="range"
          dir="ltr"
          aria-label="شريط تقدم التلاوة"
          min={0}
          max={totalSec > 0 ? totalSec : 100}
          value={totalSec > 0 ? Math.min(currentSec, totalSec) : 0}
          disabled={!isThisSurahLoaded || totalSec <= 0}
          onChange={(e) => audio.seekTo(Number(e.target.value))}
          className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-[#E6E8EC] dark:bg-[#262C34] disabled:opacity-50"
          style={{ accentColor: primaryColor }}
        />
        <div className="flex items-center justify-between text-[11px] font-mono text-[#5B6472] dark:text-[#9BA4B2] tabular-nums">
          <span>{formatAudioTime(currentSec)}</span>
          <span>{totalSec > 0 ? formatAudioTime(totalSec) : '--:--'}</span>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={audio.cyclePlaybackRate}
            aria-label="سرعة التلاوة"
            className="min-h-[38px] min-w-[44px] px-2.5 rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#F7F8FA] dark:bg-[#12161A] text-xs font-mono font-bold text-[#181D24] dark:text-[#F1F4F8] tabular-nums hover:bg-black/5 transition-colors"
          >
            {audio.playbackRate}x
          </button>

          <button
            type="button"
            onClick={audio.toggleRepeat}
            aria-label="تكرار السورة"
            aria-pressed={audio.repeatSurah}
            className={`flex h-[38px] w-[38px] items-center justify-center rounded-xl border transition-colors ${
              audio.repeatSurah
                ? 'text-white border-transparent'
                : 'border-[#DCE0E6] dark:border-[#2F3742] bg-[#F7F8FA] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2]'
            }`}
            style={audio.repeatSurah ? { backgroundColor: primaryColor } : undefined}
          >
            <Repeat className="h-4 w-4" />
          </button>
        </div>

        {/* Main Transport Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={
              !isThisSurahLoaded ||
              (audio.isAyahSyncMode
                ? activeSurahNumber <= 1 && activeAyah <= 1
                : activeSurahNumber <= 1)
            }
            onClick={audio.prevAyah}
            aria-label={audio.isAyahSyncMode ? 'الآية السابقة' : 'السورة السابقة'}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F8FA] dark:bg-[#12161A] border border-[#DCE0E6] dark:border-[#2F3742] text-[#181D24] dark:text-[#F1F4F8] disabled:opacity-40 hover:bg-black/5 transition-colors"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => audio.togglePlayPause(activeSurahNumber)}
            aria-label={isPlayingCurrent ? 'إيقاف مؤقت' : 'تشغيل التلاوة'}
            className="flex h-11 min-w-[44px] px-4 items-center justify-center gap-2 rounded-2xl text-white text-xs font-bold shadow-sm hover:opacity-95 active:scale-95 transition-all whitespace-nowrap shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            {isBufferingCurrent ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPlayingCurrent ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            <span>
              {isBufferingCurrent ? 'جاري التحميل' : isPlayingCurrent ? 'إيقاف' : 'استماع'}
            </span>
          </button>

          <button
            type="button"
            disabled={
              !isThisSurahLoaded ||
              (audio.isAyahSyncMode
                ? activeSurahNumber >= 114 && activeAyah >= activeSurah.numberOfAyahs
                : activeSurahNumber >= 114)
            }
            onClick={audio.nextAyah}
            aria-label={audio.isAyahSyncMode ? 'الآية التالية' : 'السورة التالية'}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F8FA] dark:bg-[#12161A] border border-[#DCE0E6] dark:border-[#2F3742] text-[#181D24] dark:text-[#F1F4F8] disabled:opacity-40 hover:bg-black/5 transition-colors"
          >
            <SkipBack className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={!audio.playingSurahNumber}
          onClick={audio.stopAudio}
          aria-label="إيقاف التلاوة"
          className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#DCE0E6] dark:border-[#2F3742] bg-[#F7F8FA] dark:bg-[#12161A] text-[#5B6472] dark:text-[#9BA4B2] disabled:opacity-35 hover:text-rose-500 transition-colors"
        >
          <Square className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Footer Info & Quick Favorites Access */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {audio.isPlayingOffline && isThisSurahLoaded ? (
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            <HardDrive className="h-3.5 w-3.5" />
            <span>يعمل الآن من الحفظ المحلي (بدون إنترنت)</span>
          </p>
        ) : !compact && audio.isAyahSyncMode ? (
          <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
            التظليل التلقائي متزامن آيةً بآية أثناء الاستماع.
          </p>
        ) : (
          <span />
        )}

        {audio.favorites.length > 0 && (
          <button
            type="button"
            onClick={() => setShowFavoritesList((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-bold transition-colors whitespace-nowrap"
            style={{ color: primaryColor }}
          >
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>
              {showFavoritesList
                ? 'إخفاء المفضلة'
                : `التلاوات المفضلة (${audio.favorites.length})`}
            </span>
          </button>
        )}
      </div>

      {/* Expandable Saved Favorites Drawer */}
      {showFavoritesList && audio.favorites.length > 0 && (
        <div className="pt-2 border-t border-[#EEF0F3] dark:border-[#242A33] space-y-2 max-h-56 overflow-y-auto">
          {audio.favorites.map((fav) => {
            const isPlayingFav =
              audio.playingSurahNumber === fav.surahNumber &&
              audio.selectedReciterId === fav.reciterId &&
              audio.isPlaying;
            return (
              <div
                key={fav.id}
                className="flex items-center justify-between gap-2 rounded-2xl bg-[#F7F8FA] dark:bg-[#12161A] border border-[#E6E8EC] dark:border-[#262C34] px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    audio.playAyah(fav.surahNumber, fav.ayahNumber, fav.reciterId);
                    if (onOpenSurah && fav.surahNumber !== activeSurahNumber) {
                      const target = ALL_114_SURAHS.find((s) => s.number === fav.surahNumber);
                      if (target) onOpenSurah(target);
                    }
                  }}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-right"
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {isPlayingFav ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-xs font-bold text-[#181D24] dark:text-[#F1F4F8] truncate">
                      سورة {fav.surahName} · آية {fav.ayahNumber}
                    </p>
                    <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2] truncate">
                      {fav.reciterName}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => audio.removeFavoriteRecitation(fav.id)}
                  aria-label="حذف من المفضلة"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#5B6472] hover:text-rose-500 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {audio.error && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {audio.error}
        </p>
      )}
    </div>
  );
}
