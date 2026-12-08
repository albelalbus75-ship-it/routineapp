import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Headphones,
  Heart,
  LayoutList,
  Palette,
  Pause,
  Play,
  ScrollText,
  Volume2,
} from 'lucide-react';
import { ALL_114_SURAHS, loadFullSurah } from '../data/quranData';
import { GenderTheme } from '../data/genderThemes';
import { QuranAudioController } from '../hooks/useQuranAudio';
import { QuranLastRead, Surah, SurahMeta } from '../types/quran';
import { QuranAudioPlayer } from './QuranAudioPlayer';
import { useLanguage } from '../i18n/LanguageContext';

interface SurahReaderViewProps {
  surah: SurahMeta;
  genderTheme: GenderTheme;
  lastRead?: QuranLastRead | null;
  audio: QuranAudioController;
  onSelectSurah: (surah: SurahMeta) => void;
  onUpdateLastRead: (surahNumber: number, surahName: string, ayahNumber: number) => void;
}

const BOOKMARKS_STORAGE_KEY = 'routineher_quran_bookmarks';
const EASE_EYE_MODE_KEY = 'routineher_quran_ease_eye_mode';
const READER_THEME_KEY = 'routineher_quran_reader_theme';
const TOTAL_QURAN_AYAHS = 6236;

type ReaderThemeId = 'classic' | 'emerald' | 'amber' | 'indigo' | 'pattern';

interface ReaderThemeMeta {
  id: ReaderThemeId;
  label: string;
  enLabel: string;
  className: string;
  cardClassName: string;
  textColor: string;
}

const READER_THEMES: ReaderThemeMeta[] = [
  {
    id: 'classic',
    label: 'ورقي دافئ',
    enLabel: 'Warm Paper',
    className: 'bg-[#FFFDF8] dark:bg-[#12161A] text-[#1D1B18] dark:text-[#F3F0E8]',
    cardClassName: 'bg-[#FFFDF8] dark:bg-[#15191E] border-[#E9DFC9] dark:border-[#2A313C]',
    textColor: 'text-[#1D1B18] dark:text-[#F3F0E8]',
  },
  {
    id: 'emerald',
    label: 'أخضر هادئ',
    enLabel: 'Calm Emerald',
    className: 'bg-[#F2F7F4] dark:bg-[#121A16] text-[#142B1E] dark:text-[#E2EBD8]',
    cardClassName: 'bg-[#EBF5EE] dark:bg-[#16221A] border-[#C8E1D0] dark:border-[#233A2A]',
    textColor: 'text-[#142B1E] dark:text-[#E2EBD8]',
  },
  {
    id: 'amber',
    label: 'كشميري هادئ',
    enLabel: 'Soft Amber',
    className: 'bg-[#FAF6EE] dark:bg-[#1A1713] text-[#2B2014] dark:text-[#F2EAE1]',
    cardClassName: 'bg-[#F4EFE6] dark:bg-[#221E19] border-[#E2D2BC] dark:border-[#382F26]',
    textColor: 'text-[#2B2014] dark:text-[#F2EAE1]',
  },
  {
    id: 'indigo',
    label: 'ليلي مريح',
    enLabel: 'Restful Night',
    className: 'bg-[#F3F5FA] dark:bg-[#0D111A] text-[#121D31] dark:text-[#E2E8F8]',
    cardClassName: 'bg-[#EBEFF8] dark:bg-[#131B2A] border-[#CAD5E8] dark:border-[#22334D]',
    textColor: 'text-[#121D31] dark:text-[#E2E8F8]',
  },
  {
    id: 'pattern',
    label: 'ننقوش إسلامية',
    enLabel: 'Islamic Motifs',
    className: 'bg-[#FAF8F5] dark:bg-[#151412] text-[#221E1A] dark:text-[#F5EFEB]',
    cardClassName: 'bg-[#F5F1EB] dark:bg-[#1E1B17] border-[#DFD5C6] dark:border-[#332D26]',
    textColor: 'text-[#221E1A] dark:text-[#F5EFEB]',
  },
];

function toArabicDigits(num: number): string {
  return String(num).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

export function SurahReaderView({
  surah,
  genderTheme,
  lastRead,
  audio,
  onSelectSurah,
  onUpdateLastRead,
}: SurahReaderViewProps) {
  const { isEn, tr } = useLanguage();
  const [fullSurah, setFullSurah] = useState<Surah | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'mushaf' | 'cards'>('mushaf');
  const [fontSize, setFontSize] = useState<number>(26);
  const [showAudioPanel, setShowAudioPanel] = useState<boolean>(
    () => audio.playingSurahNumber !== null
  );
  const [easeEyeMode, setEaseEyeMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(EASE_EYE_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [readerTheme, setReaderTheme] = useState<ReaderThemeId>(() => {
    try {
      const saved = localStorage.getItem(READER_THEME_KEY);
      if (saved && READER_THEMES.some((t) => t.id === saved)) {
        return saved as ReaderThemeId;
      }
    } catch {}
    return 'classic';
  });
  const [savedNoticeAyah, setSavedNoticeAyah] = useState<number | null>(null);
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const ayahRefs = useRef<Record<number, HTMLElement | null>>({});

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    loadFullSurah(surah.number).then((loaded) => {
      if (active) {
        setFullSurah(loaded);
        setIsLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [surah.number]);

  // Update last read position when opening a new surah
  useEffect(() => {
    const resumeAyah =
      lastRead && lastRead.surahNumber === surah.number ? lastRead.ayahNumber : 1;
    onUpdateLastRead(surah.number, surah.name, resumeAyah);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [surah.number, surah.name, onUpdateLastRead]);

  // Calculate Khatmah progress based on current last read ayah position across the 114 surahs
  const khatmahProgressPercent = useMemo(() => {
    const currentSurahNum = lastRead?.surahNumber ?? surah.number;
    const currentAyahNum = lastRead && lastRead.surahNumber === currentSurahNum ? lastRead.ayahNumber : 1;

    let cumulativeAyahs = 0;
    for (let i = 1; i < currentSurahNum; i++) {
      const m = ALL_114_SURAHS.find((s) => s.number === i);
      if (m) cumulativeAyahs += m.numberOfAyahs;
    }
    cumulativeAyahs += Math.min(
      currentAyahNum,
      surah.number === currentSurahNum ? surah.numberOfAyahs : currentAyahNum
    );

    const ratio = Math.min(1, Math.max(0, cumulativeAyahs / TOTAL_QURAN_AYAHS));
    return Math.round(ratio * 100);
  }, [lastRead, surah]);

  // Auto-scroll smoothly to the currently recited ayah
  const activePlayingAyah =
    audio.playingSurahNumber === surah.number ? audio.playingAyahNumber : null;

  useEffect(() => {
    if (!activePlayingAyah || !fullSurah) return;
    const el = ayahRefs.current[activePlayingAyah];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activePlayingAyah, viewMode, fullSurah]);

  const toggleEaseEyeMode = () => {
    const next = !easeEyeMode;
    setEaseEyeMode(next);
    try {
      localStorage.setItem(EASE_EYE_MODE_KEY, String(next));
    } catch {}
  };

  const handleSelectReaderTheme = (id: ReaderThemeId) => {
    setReaderTheme(id);
    try {
      localStorage.setItem(READER_THEME_KEY, id);
    } catch {}
  };

  const toggleBookmark = (ayahNum: number) => {
    const key = `${surah.number}:${ayahNum}`;
    setBookmarks((prev) => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
      } else {
        next[key] = true;
      }
      try {
        localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleSaveLastRead = (ayahNum: number) => {
    onUpdateLastRead(surah.number, surah.name, ayahNum);
    setSavedNoticeAyah(ayahNum);
    window.setTimeout(() => {
      setSavedNoticeAyah((curr) => (curr === ayahNum ? null : curr));
    }, 1800);
  };

  const handleAyahClickInMushaf = (ayahNum: number) => {
    handleSaveLastRead(ayahNum);
    if (showAudioPanel || audio.playingSurahNumber === surah.number) {
      audio.playAyah(surah.number, ayahNum);
    }
  };

  const handleHeaderAudioToggle = () => {
    if (!showAudioPanel) {
      setShowAudioPanel(true);
      if (audio.playingSurahNumber !== surah.number) {
        const startAyah =
          lastRead && lastRead.surahNumber === surah.number ? lastRead.ayahNumber : 1;
        audio.playAyah(surah.number, startAyah);
      }
    } else {
      setShowAudioPanel(false);
    }
  };

  const prevSurah = useMemo(
    () => (surah.number > 1 ? ALL_114_SURAHS[surah.number - 2] : null),
    [surah.number]
  );
  const nextSurah = useMemo(
    () => (surah.number < 114 ? ALL_114_SURAHS[surah.number] : null),
    [surah.number]
  );

  const groupedByPage = useMemo(() => {
    if (!fullSurah) return [];
    const map = new Map<number, { page: number; juz: number; ayahs: Surah['ayahs'] }>();
    for (const ayah of fullSurah.ayahs) {
      const existing = map.get(ayah.page);
      if (existing) {
        existing.ayahs.push(ayah);
      } else {
        map.set(ayah.page, { page: ayah.page, juz: ayah.juz, ayahs: [ayah] });
      }
    }
    return Array.from(map.values());
  }, [fullSurah]);

  const activeThemeMeta =
    READER_THEMES.find((t) => t.id === readerTheme) ?? READER_THEMES[0];

  const primary = genderTheme.primaryColor;
  const secondary = genderTheme.secondaryColor;
  const isPlayingThisSurah =
    audio.playingSurahNumber === surah.number && audio.isPlaying;
  const currentReaderAyah =
    audio.playingSurahNumber === surah.number
      ? audio.playingAyahNumber ?? 1
      : lastRead && lastRead.surahNumber === surah.number
        ? lastRead.ayahNumber
        : 1;
  const isCurrentFavorite = audio.isFavoriteRecitation(
    surah.number,
    audio.selectedReciterId,
    currentReaderAyah
  );

  return (
    <div
      className={`space-y-5 pb-24 max-w-4xl mx-auto transition-colors duration-300 ${
        easeEyeMode ? 'p-3 sm:p-6 rounded-3xl bg-[#141A14] text-[#E2EBD8]' : ''
      }`}
    >
      {/* Compact Controls Bar */}
      <div
        className={`sticky top-14 md:top-16 z-20 backdrop-blur-md py-2.5 px-2 sm:px-3 border-b flex items-center justify-between gap-2 rounded-b-2xl transition-colors ${
          easeEyeMode
            ? 'bg-[#182018]/95 border-[#2A382A] text-[#E2EBD8]'
            : 'bg-[#F7F8FA]/95 dark:bg-[#0F1215]/95 border-[#E6E8EC] dark:border-[#242A33]'
        }`}
      >
        <div className="min-w-0">
          <h2 className="font-display text-sm sm:text-base font-bold truncate">
            {isEn ? `Surah ${surah.englishName}` : `سورة ${surah.name}`}
          </h2>
          <p className="text-[11px] opacity-75 tabular-nums">
            {isEn
              ? `${surah.numberOfAyahs} Ayahs · ${surah.revelationType}`
              : `${surah.numberOfAyahs} آية · ${surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}`}
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Ease Eye Mode Toggle */}
          <button
            type="button"
            onClick={toggleEaseEyeMode}
            aria-label={
              easeEyeMode
                ? tr('إيقاف وضع راحة العين', 'Disable eye-comfort mode')
                : tr('تفعيل وضع راحة العين', 'Enable eye-comfort mode')
            }
            aria-pressed={easeEyeMode}
            title={
              easeEyeMode
                ? tr('وضع راحة العين مفعل', 'Eye-comfort mode enabled')
                : tr('تفعيل وضع راحة العين (تعتيم مريح)', 'Enable eye-comfort mode (soft dim)')
            }
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
              easeEyeMode
                ? 'bg-[#2E442E] text-[#C2E8C2] border-[#3F5B3F]'
                : 'bg-white dark:bg-[#171B20] border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2] hover:text-emerald-500'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{tr('راحة العين', 'Eye Care')}</span>
          </button>

          {/* Favorite Recitation Quick Toggle */}
          <button
            type="button"
            onClick={() =>
              audio.toggleFavoriteRecitation(
                surah.number,
                audio.selectedReciterId,
                currentReaderAyah
              )
            }
            aria-label={
              isCurrentFavorite
                ? tr('إزالة من التلاوات المفضلة', 'Remove from favorite recitations')
                : tr('حفظ التلاوة في المفضلة', 'Save recitation to favorites')
            }
            aria-pressed={isCurrentFavorite}
            title={
              isCurrentFavorite
                ? tr('محفوظة في المفضلة', 'Saved in favorites')
                : tr('حفظ التلاوة في المفضلة', 'Save recitation to favorites')
            }
            className={`inline-flex items-center justify-center h-8 w-8 rounded-xl border transition-colors ${
              isCurrentFavorite
                ? 'bg-rose-500 text-white border-transparent'
                : easeEyeMode
                  ? 'bg-[#1E271E] border-[#314031] text-[#A3B8A3] hover:text-rose-400'
                  : 'bg-white dark:bg-[#171B20] border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2] hover:text-rose-500'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isCurrentFavorite ? 'fill-current' : ''}`} />
          </button>

          {/* Audio Player Toggle */}
          <button
            type="button"
            onClick={handleHeaderAudioToggle}
            aria-label={tr('المشغل الصوتي', 'Audio player')}
            aria-pressed={showAudioPanel}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
              showAudioPanel || isPlayingThisSurah
                ? 'text-white border-transparent'
                : easeEyeMode
                  ? 'bg-[#1E271E] border-[#314031] text-[#E2EBD8]'
                  : 'bg-white dark:bg-[#171B20] border-[#DCE0E6] dark:border-[#2F3742] text-[#181D24] dark:text-[#F1F4F8]'
            }`}
            style={
              showAudioPanel || isPlayingThisSurah
                ? { backgroundColor: primary }
                : undefined
            }
          >
            <Headphones className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{tr('استماع', 'Listen')}</span>
          </button>

          {/* Font Size Adjust */}
          <div
            className={`flex items-center gap-0.5 rounded-xl border p-1 text-xs ${
              easeEyeMode
                ? 'bg-[#1E271E] border-[#314031] text-[#E2EBD8]'
                : 'bg-white dark:bg-[#171B20] border-[#DCE0E6] dark:border-[#2F3742]'
            }`}
          >
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.max(18, s - 2))}
              aria-label={tr('تصغير الخط', 'Decrease font size')}
              className="px-2 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 font-bold"
            >
              A-
            </button>
            <span className="font-mono px-1 text-[11px] tabular-nums">{fontSize}</span>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.min(40, s + 2))}
              aria-label={tr('تكبير الخط', 'Increase font size')}
              className="px-2 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 font-bold"
            >
              A+
            </button>
          </div>

          {/* Reading Mode Toggle */}
          <div
            className={`flex items-center rounded-xl border p-1 ${
              easeEyeMode
                ? 'bg-[#1E271E] border-[#314031]'
                : 'bg-white dark:bg-[#171B20] border-[#DCE0E6] dark:border-[#2F3742]'
            }`}
          >
            <button
              type="button"
              onClick={() => setViewMode('mushaf')}
              aria-label={tr('وضع المصحف', 'Mushaf view')}
              title={tr('وضع المصحف المتصل', 'Connected Mushaf view')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                viewMode === 'mushaf'
                  ? 'text-white'
                  : 'opacity-75 hover:opacity-100'
              }`}
              style={viewMode === 'mushaf' ? { backgroundColor: primary } : undefined}
            >
              <ScrollText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tr('المصحف', 'Mushaf')}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label={tr('وضع البطاقات', 'Cards view')}
              title={tr('وضع بطاقات الآيات', 'Ayah cards view')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                viewMode === 'cards'
                  ? 'text-white'
                  : 'opacity-75 hover:opacity-100'
              }`}
              style={viewMode === 'cards' ? { backgroundColor: primary } : undefined}
            >
              <LayoutList className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tr('آيات', 'Cards')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Visual Background / Theme Selector Bar */}
      <div
        className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2.5 transition-colors ${
          easeEyeMode
            ? 'bg-[#182018] border-[#2A382A]'
            : 'bg-white dark:bg-[#171B20] border-[#E6E8EC] dark:border-[#262C34]'
        }`}
      >
        <span className="flex items-center gap-1.5 text-xs font-bold">
          <Palette className="h-4 w-4" style={{ color: primary }} />
          <span>{tr('خلفية وخامة القراءة:', 'Reader background theme:')}</span>
        </span>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
          {READER_THEMES.map((theme) => {
            const active = readerTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => handleSelectReaderTheme(theme.id)}
                className={`min-h-[34px] px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 border ${
                  active
                    ? 'text-white shadow-xs border-transparent'
                    : 'bg-[#F3F5F8] dark:bg-[#12161A] border-[#DCE0E6] dark:border-[#2F3742] text-[#5B6472] dark:text-[#9BA4B2] hover:opacity-90'
                }`}
                style={active ? { backgroundColor: primary } : undefined}
              >
                {isEn ? theme.enLabel : theme.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Khatmah Progress Bar */}
      <div
        className={`rounded-2xl border p-3.5 space-y-2 transition-colors ${
          easeEyeMode
            ? 'bg-[#182018] border-[#2A382A] text-[#E2EBD8]'
            : 'bg-white dark:bg-[#171B20] border-[#E6E8EC] dark:border-[#262C34]'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-1.5">
            <BookOpen className="h-4 w-4" style={{ color: primary }} />
            <span>{tr('إنجاز ختمة القرآن الكريم', 'Quran Khatmah Progress')}</span>
          </span>
          <span className="font-mono tabular-nums" style={{ color: primary }}>
            {isEn ? `${khatmahProgressPercent}%` : `${toArabicDigits(khatmahProgressPercent)}%`}
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${khatmahProgressPercent}%`,
              backgroundColor: primary,
            }}
          />
        </div>
      </div>

      {/* Audio Library Player for Current Surah */}
      {showAudioPanel && (
        <QuranAudioPlayer
          audio={audio}
          primaryColor={primary}
          defaultSurahNumber={surah.number}
          compact
          onOpenSurah={onSelectSurah}
        />
      )}

      {/* Compact Surah Header Card */}
      <section
        className="rounded-2xl p-4 sm:p-5 text-white shadow-md text-center relative overflow-hidden space-y-1.5"
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
        }}
      >
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
          {isEn ? `Surah ${surah.englishName}` : `سورة ${surah.name}`}
        </h1>
        <p className="text-xs text-white/90 font-medium tabular-nums">
          {isEn
            ? `Surah ${surah.number} · ${surah.numberOfAyahs} Ayahs`
            : `سورة ${surah.number} · ${surah.numberOfAyahs} آية`}
        </p>

        {surah.number !== 1 && surah.number !== 9 && (
          <div dir="rtl" className="pt-1.5 font-arabic text-xl sm:text-2xl text-white">
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </div>
        )}
      </section>

      {/* Loading State */}
      {isLoading || !fullSurah ? (
        <div
          className={`rounded-3xl border p-12 text-center space-y-3 ${
            easeEyeMode
              ? 'bg-[#182018] border-[#2A382A]'
              : 'bg-white dark:bg-[#171B20] border-[#E6E8EC] dark:border-[#262C34]'
          }`}
        >
          <BookOpen className="h-8 w-8 mx-auto animate-pulse" style={{ color: primary }} />
          <p className="text-sm font-medium opacity-80">
            {isEn
              ? `Preparing ayahs of Surah ${surah.englishName}...`
              : `جاري تجهيز آيات سورة ${surah.name}...`}
          </p>
        </div>
      ) : viewMode === 'mushaf' ? (
        /* Traditional Connected Mushaf Pages View */
        <div className="space-y-6">
          {groupedByPage.map((pageGroup) => (
            <article
              key={pageGroup.page}
              className={`rounded-3xl border-2 p-6 sm:p-10 shadow-sm space-y-6 transition-colors ${
                easeEyeMode
                  ? 'bg-[#161D16] border-[#2D3E2D] text-[#E2EBD8]'
                  : readerTheme === 'pattern'
                    ? 'bg-[#F8F4EE] dark:bg-[#1C1916] border-[#D6C7B2] dark:border-[#383028] bg-[radial-gradient(#e5dbc5_1px,transparent_1px)] dark:bg-[radial-gradient(#2b251f_1px,transparent_1px)] [background-size:16px_16px]'
                    : activeThemeMeta.cardClassName
              }`}
            >
              <div
                className={`flex items-center justify-between text-xs font-semibold pb-3 border-b ${
                  easeEyeMode
                    ? 'text-[#A2B8A2] border-[#253225]'
                    : 'opacity-75 border-current/10'
                }`}
              >
                <span>{isEn ? `Juz ${pageGroup.juz}` : `الجزء ${toArabicDigits(pageGroup.juz)}`}</span>
                <span>{isEn ? `Surah ${surah.englishName}` : `سورة ${surah.name}`}</span>
                <span>{isEn ? `Page ${pageGroup.page}` : `صفحة ${toArabicDigits(pageGroup.page)}`}</span>
              </div>

              <div
                dir="rtl"
                className={`font-arabic text-justify leading-[2.6] ${activeThemeMeta.textColor}`}
                style={{ fontSize: `${fontSize}px`, textAlignLast: 'center' }}
              >
                {pageGroup.ayahs.map((ayah) => {
                  const isBookmarked = Boolean(bookmarks[`${surah.number}:${ayah.numberInSurah}`]);
                  const isLastReadAyah =
                    lastRead?.surahNumber === surah.number &&
                    lastRead?.ayahNumber === ayah.numberInSurah;
                  const isRecitingAyah = activePlayingAyah === ayah.numberInSurah;

                  return (
                    <span
                      key={ayah.number}
                      ref={(el) => {
                        ayahRefs.current[ayah.numberInSurah] = el;
                      }}
                      onClick={() => handleAyahClickInMushaf(ayah.numberInSurah)}
                      title={
                        showAudioPanel || audio.playingSurahNumber === surah.number
                          ? tr(
                              'اضغط لتشغيل التلاوة من هذه الآية',
                              'Tap to start recitation from this ayah'
                            )
                          : tr(
                              'اضغط لحفظ موضع القراءة عند هذه الآية',
                              'Tap to save reading bookmark at this ayah'
                            )
                      }
                      className={`cursor-pointer rounded-xl px-1 py-0.5 transition-all duration-200 ${
                        isRecitingAyah
                          ? easeEyeMode
                            ? 'text-white'
                            : ''
                          : isLastReadAyah
                            ? 'bg-amber-500/15'
                            : 'hover:bg-amber-500/10'
                      }`}
                      style={
                        isRecitingAyah
                          ? {
                              backgroundColor: `${primary}35`,
                              boxShadow: `inset 0 -2px 0 ${primary}`,
                            }
                          : undefined
                      }
                    >
                      {ayah.text}{' '}
                      <span
                        className="inline-flex items-center justify-center font-sans text-xs font-bold mx-1 px-1.5 py-0.5 rounded-full border align-middle transition-colors"
                        style={
                          isRecitingAyah
                            ? {
                                backgroundColor: primary,
                                borderColor: primary,
                                color: '#FFFFFF',
                              }
                            : {
                                borderColor: isBookmarked ? '#D97706' : `${primary}55`,
                                color: isBookmarked ? '#D97706' : primary,
                                backgroundColor: isBookmarked ? '#F59E0B18' : `${primary}0D`,
                              }
                        }
                      >
                        ﴿{toArabicDigits(ayah.numberInSurah)}﴾
                      </span>{' '}
                    </span>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* Individual Ayah Cards View */
        <div className="space-y-4">
          {fullSurah.ayahs.map((ayah) => {
            const isBookmarked = Boolean(bookmarks[`${surah.number}:${ayah.numberInSurah}`]);
            const isSavedHere = savedNoticeAyah === ayah.numberInSurah;
            const isLastReadAyah =
              lastRead?.surahNumber === surah.number &&
              lastRead?.ayahNumber === ayah.numberInSurah;
            const isRecitingAyah = activePlayingAyah === ayah.numberInSurah;
            const isPlayingThisAyah = isRecitingAyah && audio.isPlaying;

            return (
              <div
                key={ayah.number}
                ref={(el) => {
                  ayahRefs.current[ayah.numberInSurah] = el;
                }}
                className={`rounded-3xl border p-5 sm:p-6 transition-all ${
                  easeEyeMode
                    ? 'bg-[#161D16] border-[#2D3E2D] text-[#E2EBD8]'
                    : readerTheme === 'pattern'
                      ? 'bg-[#F5F1EB] dark:bg-[#1E1B17] border-[#DFD5C6] dark:border-[#332D26]'
                      : activeThemeMeta.cardClassName
                } ${
                  isRecitingAyah || isLastReadAyah
                    ? 'border-2 shadow-sm'
                    : ''
                }`}
                style={
                  isRecitingAyah
                    ? {
                        borderColor: primary,
                        backgroundColor: easeEyeMode ? '#1D2A1D' : `${primary}0F`,
                      }
                    : isLastReadAyah
                      ? { borderColor: `${primary}80` }
                      : undefined
                }
              >
                <div
                  className={`flex items-center justify-between gap-2 pb-3 mb-4 border-b ${
                    easeEyeMode ? 'border-[#253225]' : 'opacity-75 border-current/10'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-mono font-bold text-white shadow-xs"
                      style={{ backgroundColor: primary }}
                    >
                      {ayah.numberInSurah}
                    </div>
                    <span className="text-[11px] opacity-75 truncate">
                      {isEn
                        ? `Juz ${ayah.juz} · Page ${ayah.page}`
                        : `الجزء ${ayah.juz} · صفحة ${ayah.page}`}
                    </span>
                    {isRecitingAyah && (
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-bold shrink-0"
                        style={{ color: primary }}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{tr('تُتلى الآن', 'Reciting')}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAudioPanel(true);
                        audio.togglePlayPause(surah.number, ayah.numberInSurah);
                      }}
                      aria-label={
                        isPlayingThisAyah
                          ? tr(`إيقاف آية ${ayah.numberInSurah}`, `Pause Ayah ${ayah.numberInSurah}`)
                          : tr(
                              `استماع لآية ${ayah.numberInSurah}`,
                              `Listen to Ayah ${ayah.numberInSurah}`
                            )
                      }
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                        isPlayingThisAyah
                          ? 'text-white border-transparent'
                          : easeEyeMode
                            ? 'bg-[#1E271E] border-[#314031] text-[#E2EBD8]'
                            : 'bg-white/80 dark:bg-[#171B20]/80 border-current/20'
                      }`}
                      style={isPlayingThisAyah ? { backgroundColor: primary } : undefined}
                    >
                      {isPlayingThisAyah ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSaveLastRead(ayah.numberInSurah)}
                      className={`inline-flex items-center gap-1 min-h-[36px] px-3 rounded-xl border text-xs font-semibold transition-colors ${
                        isSavedHere || isLastReadAyah
                          ? 'text-white border-transparent'
                          : easeEyeMode
                            ? 'bg-[#1E271E] border-[#314031] text-[#E2EBD8]'
                            : 'bg-white/80 dark:bg-[#171B20]/80 border-current/20'
                      }`}
                      style={isSavedHere || isLastReadAyah ? { backgroundColor: primary } : undefined}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">
                        {isSavedHere ? tr('تم الحفظ', 'Saved') : tr('موضع القراءة', 'Bookmark')}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleBookmark(ayah.numberInSurah)}
                      aria-label={tr('حفظ إشارة مرجعية', 'Toggle bookmark')}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                        isBookmarked
                          ? 'bg-amber-500 text-white border-transparent'
                          : easeEyeMode
                            ? 'bg-[#1E271E] border-[#314031] text-[#E2EBD8]'
                            : 'bg-white/80 dark:bg-[#171B20]/80 border-current/20'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p
                  dir="rtl"
                  className={`font-arabic text-right leading-[2.4] ${activeThemeMeta.textColor}`}
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {ayah.text}{' '}
                  <span
                    className="inline-flex items-center justify-center font-sans text-xs font-bold mx-1 px-2 py-0.5 rounded-full border align-middle transition-colors"
                    style={
                      isRecitingAyah
                        ? {
                            backgroundColor: primary,
                            borderColor: primary,
                            color: '#FFFFFF',
                          }
                        : { borderColor: `${primary}50`, color: primary }
                    }
                  >
                    ﴿{toArabicDigits(ayah.numberInSurah)}﴾
                  </span>
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Surah Bottom Navigation (Previous / Next Surah) */}
      <div className="flex items-center justify-between gap-3 pt-4">
        {prevSurah ? (
          <button
            type="button"
            onClick={() => onSelectSurah(prevSurah)}
            className={`flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-2xl border text-xs sm:text-sm font-bold transition-all ${
              easeEyeMode
                ? 'bg-[#161D16] border-[#2D3E2D] text-[#E2EBD8]'
                : activeThemeMeta.cardClassName
            }`}
          >
            {isEn ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            <span>{isEn ? `Surah ${prevSurah.englishName}` : `سورة ${prevSurah.name}`}</span>
          </button>
        ) : (
          <div className="flex-1" />
        )}

        {nextSurah ? (
          <button
            type="button"
            onClick={() => onSelectSurah(nextSurah)}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-2xl text-white text-xs sm:text-sm font-bold shadow-sm hover:opacity-95 transition-all"
            style={{ backgroundColor: primary }}
          >
            <span>{isEn ? `Surah ${nextSurah.englishName}` : `سورة ${nextSurah.name}`}</span>
            {isEn ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        ) : (
          <div className="flex-1" />
        )}
      </div>
    </div>
  );
}
