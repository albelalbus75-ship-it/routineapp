import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ALL_114_SURAHS, loadFullSurah } from '../data/quranData';
import {
  QURAN_RECITERS,
  getAyahAudioUrl,
  getSurahAudioUrl,
} from '../data/quranAudioData';
import {
  BatchDownloadProgress,
  FavoriteRecitation,
  OfflineSurahMeta,
  QuranReciter,
} from '../types/quran';
import {
  deleteAllOfflineForReciter,
  deleteOfflineSurah,
  downloadAndSaveSurahAudio,
  getOfflineAyahBlob,
  getOfflineSurahBlob,
  listOfflineSurahs,
  makeSurahManifestKey,
} from '../utils/quranOfflineStorage';
import { getStoredLanguage } from '../i18n/translations';
import { setQuranPlayingMutedState } from '../utils/tasbeehFeedback';

const RECITER_STORAGE_KEY = 'routineher_quran_reciter';
const FAVORITE_RECITATIONS_KEY = 'routineher_quran_favorite_recitations';

export function buildFavoriteRecitationId(
  surahNumber: number,
  reciterId: string,
  ayahNumber: number
): string {
  return `${surahNumber}:${reciterId}:${ayahNumber}`;
}

export interface QuranAudioController {
  reciter: QuranReciter;
  selectedReciterId: string;
  playingSurahNumber: number | null;
  playingAyahNumber: number | null;
  isAyahSyncMode: boolean;
  isPlayingOffline: boolean;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  repeatSurah: boolean;
  error: string | null;
  favorites: FavoriteRecitation[];
  offlineSurahs: OfflineSurahMeta[];
  downloadingProgress: Record<string, number>;
  batchDownload: BatchDownloadProgress | null;
  isSurahOffline: (surahNumber: number, reciterId?: string) => boolean;
  getOfflineSurahInfo: (surahNumber: number, reciterId?: string) => OfflineSurahMeta | undefined;
  downloadSurah: (surahNumber: number, reciterId?: string) => Promise<boolean>;
  cancelSurahDownload: (surahNumber: number, reciterId?: string) => void;
  downloadSurahBatch: (surahNumbers: number[], label: string, reciterId?: string) => Promise<void>;
  cancelBatchDownload: () => void;
  removeOfflineSurah: (surahNumber: number, reciterId?: string) => Promise<void>;
  removeAllOfflineForReciter: (reciterId?: string) => Promise<void>;
  isFavoriteRecitation: (surahNumber: number, reciterId: string, ayahNumber?: number) => boolean;
  toggleFavoriteRecitation: (surahNumber: number, reciterId?: string, ayahNumber?: number) => boolean;
  removeFavoriteRecitation: (id: string) => void;
  selectReciter: (reciterId: string) => void;
  playSurah: (surahNumber: number, reciterId?: string) => void;
  playAyah: (surahNumber: number, ayahNumber: number, reciterId?: string) => void;
  togglePlayPause: (surahNumber?: number, ayahNumber?: number) => void;
  nextAyah: () => void;
  prevAyah: () => void;
  seekTo: (timeSeconds: number) => void;
  cyclePlaybackRate: () => void;
  toggleRepeat: () => void;
  stopAudio: () => void;
}

const SPEED_OPTIONS = [1, 1.25, 1.5, 0.75];

type PlaybackMode = 'ayah' | 'surah-stream' | 'offline-surah';

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function useQuranAudio(): QuranAudioController {
  const [selectedReciterId, setSelectedReciterId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(RECITER_STORAGE_KEY);
      if (saved && QURAN_RECITERS.some((r) => r.id === saved)) return saved;
    } catch {}
    return QURAN_RECITERS[0].id;
  });

  const [playingSurahNumber, setPlayingSurahNumber] = useState<number | null>(null);
  const [playingAyahNumber, setPlayingAyahNumber] = useState<number | null>(null);
  const [isPlayingOffline, setIsPlayingOffline] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [repeatSurah, setRepeatSurah] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offlineSurahs, setOfflineSurahs] = useState<OfflineSurahMeta[]>([]);
  const [downloadingProgress, setDownloadingProgress] = useState<Record<string, number>>({});
  const [batchDownload, setBatchDownload] = useState<BatchDownloadProgress | null>(null);
  const [favorites, setFavorites] = useState<FavoriteRecitation[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITE_RECITATIONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadRef = useRef<HTMLAudioElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);
  const playbackSeqRef = useRef(0);
  const playbackModeRef = useRef<PlaybackMode>('ayah');
  const pendingSeekAyahRef = useRef<number | null>(null);
  const playingSurahRef = useRef<number | null>(null);
  const playingAyahRef = useRef<number | null>(null);
  const reciterIdRef = useRef<string>(selectedReciterId);
  const repeatRef = useRef<boolean>(repeatSurah);
  const playbackRateRef = useRef<number>(playbackRate);
  const surahWeightsRef = useRef<Map<number, number[]>>(new Map());
  const downloadControllersRef = useRef<Map<string, AbortController>>(new Map());
  const batchAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let mounted = true;
    listOfflineSurahs().then((items) => {
      if (mounted) setOfflineSurahs(items);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    playingSurahRef.current = playingSurahNumber;
  }, [playingSurahNumber]);

  useEffect(() => {
    playingAyahRef.current = playingAyahNumber;
  }, [playingAyahNumber]);

  useEffect(() => {
    reciterIdRef.current = selectedReciterId;
  }, [selectedReciterId]);

  useEffect(() => {
    repeatRef.current = repeatSurah;
  }, [repeatSurah]);

  useEffect(() => {
    playbackRateRef.current = playbackRate;
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const reciter = useMemo(
    () => QURAN_RECITERS.find((r) => r.id === selectedReciterId) ?? QURAN_RECITERS[0],
    [selectedReciterId]
  );

  const offlineMap = useMemo(() => {
    const map = new Map<string, OfflineSurahMeta>();
    for (const item of offlineSurahs) {
      map.set(item.key, item);
    }
    return map;
  }, [offlineSurahs]);

  const revokeActiveObjectUrl = useCallback(() => {
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
  }, []);

  const ensureSurahWeights = useCallback(async (surahNum: number): Promise<number[] | null> => {
    const cached = surahWeightsRef.current.get(surahNum);
    if (cached) return cached;
    try {
      const surah = await loadFullSurah(surahNum);
      if (!surah || surah.ayahs.length === 0) return null;
      const lengths = surah.ayahs.map((a) => Math.max(8, a.text.length));
      const total = lengths.reduce((sum, n) => sum + n, 0);
      let acc = 0;
      const cumulative = lengths.map((len) => {
        acc += len;
        return acc / total;
      });
      surahWeightsRef.current.set(surahNum, cumulative);
      return cumulative;
    } catch {
      return null;
    }
  }, []);

  const preloadNextAyah = useCallback(
    (chosenReciter: QuranReciter, surahNum: number, ayahNum: number) => {
      if (!chosenReciter.ayahBaseUrl || !preloadRef.current) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      const meta = ALL_114_SURAHS.find((s) => s.number === surahNum);
      if (!meta) return;

      let nextSurah = surahNum;
      let nextAyah = ayahNum + 1;
      if (nextAyah > meta.numberOfAyahs) {
        if (surahNum < 114) {
          nextSurah = surahNum + 1;
          nextAyah = 1;
        } else {
          return;
        }
      }

      const nextUrl = getAyahAudioUrl(chosenReciter, nextSurah, nextAyah);
      if (nextUrl && preloadRef.current.src !== nextUrl) {
        preloadRef.current.src = nextUrl;
        preloadRef.current.load();
      }
    },
    []
  );

  const startPlayback = useCallback(
    async (
      surahNum: number,
      ayahNum: number,
      targetReciterId: string,
      explicitAyahClick = false
    ) => {
      const audio = audioRef.current;
      if (!audio) return;

      const seq = ++playbackSeqRef.current;

      const meta = ALL_114_SURAHS.find((s) => s.number === surahNum);
      const maxAyahs = meta?.numberOfAyahs ?? 1;
      const clampedAyah = Math.max(1, Math.min(maxAyahs, ayahNum));

      const chosenReciter =
        QURAN_RECITERS.find((r) => r.id === targetReciterId) ?? QURAN_RECITERS[0];

      setError(null);
      setIsBuffering(true);
      setPlayingSurahNumber(surahNum);
      setPlayingAyahNumber(clampedAyah);
      playingSurahRef.current = surahNum;
      playingAyahRef.current = clampedAyah;
      setCurrentTime(0);
      setDuration(0);

      const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
      const ayahUrl = getAyahAudioUrl(chosenReciter, surahNum, clampedAyah);

      const [offlineAyahBlob, offlineSurahBlob] = await Promise.all([
        ayahUrl ? getOfflineAyahBlob(chosenReciter.id, surahNum, clampedAyah) : Promise.resolve(null),
        getOfflineSurahBlob(chosenReciter.id, surahNum),
      ]);

      if (playbackSeqRef.current !== seq || !audioRef.current) return;

      let nextSrc = '';
      let nextObjectUrl: string | null = null;
      let mode: PlaybackMode = 'ayah';
      let usingOffline = false;
      pendingSeekAyahRef.current = null;

      // Prefer local offline audio when offline or when a downloaded surah is started normally
      if (offlineAyahBlob && (explicitAyahClick || !offlineSurahBlob)) {
        nextObjectUrl = URL.createObjectURL(offlineAyahBlob);
        nextSrc = nextObjectUrl;
        mode = 'ayah';
        usingOffline = true;
      } else if (
        offlineSurahBlob &&
        (!isOnline || !ayahUrl || !explicitAyahClick || clampedAyah === 1)
      ) {
        nextObjectUrl = URL.createObjectURL(offlineSurahBlob);
        nextSrc = nextObjectUrl;
        mode = 'offline-surah';
        usingOffline = true;
        pendingSeekAyahRef.current = clampedAyah > 1 ? clampedAyah : null;
        void ensureSurahWeights(surahNum);
      } else if (!isOnline) {
        const isEn = getStoredLanguage() === 'en';
        setIsPlaying(false);
        setIsBuffering(false);
        setIsPlayingOffline(false);
        setError(
          isEn
            ? 'You are offline and this surah is not saved locally yet. Download it while online for offline playback.'
            : 'أنت غير متصل بالإنترنت، وهذه السورة غير محفوظة بعد. نزّلها عند توفر الإنترنت للاستماع بدون اتصال.'
        );
        return;
      } else if (ayahUrl) {
        nextSrc = ayahUrl;
        mode = 'ayah';
      } else {
        nextSrc = getSurahAudioUrl(chosenReciter, surahNum);
        mode = 'surah-stream';
        void ensureSurahWeights(surahNum);
      }

      revokeActiveObjectUrl();
      activeObjectUrlRef.current = nextObjectUrl;
      playbackModeRef.current = mode;
      setIsPlayingOffline(usingOffline);

      audio.src = nextSrc;
      audio.playbackRate = playbackRateRef.current;
      audio.load();

      audio.play().catch((err: unknown) => {
        if (playbackSeqRef.current !== seq) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const isEn = getStoredLanguage() === 'en';
        setIsPlaying(false);
        setIsBuffering(false);
        setError(
          usingOffline
            ? isEn
              ? 'Could not play the locally saved audio file.'
              : 'تعذر تشغيل الملف المحفوظ محلياً.'
            : isEn
            ? 'Could not play recitation right now. Check your internet connection.'
            : 'تعذر تشغيل التلاوة حالياً، تأكد من اتصال الإنترنت.'
        );
      });

      if (mode === 'ayah' && !usingOffline) {
        preloadNextAyah(chosenReciter, surahNum, clampedAyah);
      }
    },
    [ensureSurahWeights, preloadNextAyah, revokeActiveObjectUrl]
  );

  const startPlaybackRef = useRef(startPlayback);
  useEffect(() => {
    startPlaybackRef.current = startPlayback;
  }, [startPlayback]);

  // كتم صوت المسبحة تلقائياً أثناء تشغيل تلاوة القرآن الكريم
  useEffect(() => {
    setQuranPlayingMutedState(isPlaying);
    return () => {
      if (!isPlaying) setQuranPlayingMutedState(false);
    };
  }, [isPlaying]);

  // دعم تشغيل الصوت في الخلفية عبر Media Session API
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    if (playingSurahNumber === null) {
      navigator.mediaSession.playbackState = 'none';
      return;
    }

    const surahMeta =
      ALL_114_SURAHS.find((s) => s.number === playingSurahNumber) ?? ALL_114_SURAHS[0];
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `سورة ${surahMeta.name} (${surahMeta.englishName})`,
        artist: reciter.name,
        album: 'القرآن الكريم',
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    } catch {}
  }, [playingSurahNumber, reciter.name, isPlaying]);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audioRef.current = audio;

    const preloader = new Audio();
    preloader.preload = 'auto';
    preloadRef.current = preloader;

    const handlePlay = () => {
      setIsPlaying(true);
      setQuranPlayingMutedState(true);
      setError(null);
    };
    const handlePause = () => {
      setIsPlaying(false);
      setQuranPlayingMutedState(false);
    };
    const handleWaiting = () => setIsBuffering(true);
    const handleCanPlay = () => setIsBuffering(false);

    const handleTimeUpdate = () => {
      const curr = audio.currentTime || 0;
      setCurrentTime(curr);

      const surahNum = playingSurahRef.current;
      if (
        playbackModeRef.current !== 'ayah' &&
        surahNum &&
        Number.isFinite(audio.duration) &&
        audio.duration > 0
      ) {
        const ratio = Math.min(0.9999, Math.max(0, curr / audio.duration));
        const weights = surahWeightsRef.current.get(surahNum);
        let estimatedAyah = 1;
        if (weights && weights.length > 0) {
          const idx = weights.findIndex((w) => ratio <= w);
          estimatedAyah = idx >= 0 ? idx + 1 : weights.length;
        } else {
          const totalAyahs =
            ALL_114_SURAHS.find((s) => s.number === surahNum)?.numberOfAyahs ?? 1;
          estimatedAyah = Math.min(totalAyahs, Math.floor(ratio * totalAyahs) + 1);
        }
        if (estimatedAyah !== playingAyahRef.current) {
          playingAyahRef.current = estimatedAyah;
          setPlayingAyahNumber(estimatedAyah);
        }
      }
    };

    const handleLoadedMetadata = () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      setDuration(dur);
      setIsBuffering(false);

      const seekAyah = pendingSeekAyahRef.current;
      const surahNum = playingSurahRef.current;
      if (seekAyah && seekAyah > 1 && surahNum && dur > 0) {
        pendingSeekAyahRef.current = null;
        ensureSurahWeights(surahNum).then((weights) => {
          if (!weights || weights.length === 0 || !audioRef.current) return;
          const prevCumulative =
            seekAyah >= 2 ? weights[Math.min(seekAyah - 2, weights.length - 1)] : 0;
          audioRef.current.currentTime = Math.max(0, Math.min(dur - 0.5, prevCumulative * dur));
        });
      }
    };

    const handleError = () => {
      if (!audio.getAttribute('src')) return;
      const isEn = getStoredLanguage() === 'en';
      setIsPlaying(false);
      setQuranPlayingMutedState(false);
      setIsBuffering(false);
      setError(
        isEn
          ? 'Could not load audio file. Try another reciter or check your connection.'
          : 'تعذر تحميل الملف الصوتي، جرّب قارئاً آخر أو تحقق من الاتصال.'
      );
    };

    const handleEnded = () => {
      const currentSurah = playingSurahRef.current;
      const currentAyah = playingAyahRef.current ?? 1;

      if (!currentSurah) {
        setIsPlaying(false);
        setQuranPlayingMutedState(false);
        return;
      }

      if (playbackModeRef.current === 'ayah') {
        const meta = ALL_114_SURAHS.find((s) => s.number === currentSurah);
        const maxAyahs = meta?.numberOfAyahs ?? 1;
        if (currentAyah < maxAyahs) {
          void startPlaybackRef.current(currentSurah, currentAyah + 1, reciterIdRef.current, true);
          return;
        }
        if (repeatRef.current) {
          void startPlaybackRef.current(currentSurah, 1, reciterIdRef.current, true);
          return;
        }
        if (currentSurah < 114) {
          void startPlaybackRef.current(currentSurah + 1, 1, reciterIdRef.current, false);
          return;
        }
        setIsPlaying(false);
        setQuranPlayingMutedState(false);
        return;
      }

      if (repeatRef.current) {
        audio.currentTime = 0;
        setPlayingAyahNumber(1);
        playingAyahRef.current = 1;
        audio.play().catch(() => {});
        return;
      }

      if (currentSurah < 114) {
        void startPlaybackRef.current(currentSurah + 1, 1, reciterIdRef.current, false);
      } else {
        setIsPlaying(false);
        setQuranPlayingMutedState(false);
      }
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('error', handleError);
    audio.addEventListener('ended', handleEnded);

    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.setActionHandler('play', () => {
          audio.play().catch(() => {});
        });
        navigator.mediaSession.setActionHandler('pause', () => {
          audio.pause();
        });
        navigator.mediaSession.setActionHandler('nexttrack', () => {
          const s = playingSurahRef.current;
          if (s && s < 114) {
            void startPlaybackRef.current(s + 1, 1, reciterIdRef.current, false);
          }
        });
        navigator.mediaSession.setActionHandler('previoustrack', () => {
          const s = playingSurahRef.current;
          if (s && s > 1) {
            void startPlaybackRef.current(s - 1, 1, reciterIdRef.current, false);
          }
        });
      } catch {}
    }

    return () => {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      preloader.removeAttribute('src');
      revokeActiveObjectUrl();
      setQuranPlayingMutedState(false);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [ensureSurahWeights, revokeActiveObjectUrl]);

  const selectReciter = useCallback(
    (reciterId: string) => {
      setSelectedReciterId(reciterId);
      reciterIdRef.current = reciterId;
      try {
        localStorage.setItem(RECITER_STORAGE_KEY, reciterId);
      } catch {}

      if (playingSurahRef.current !== null && (isPlaying || currentTime > 0)) {
        void startPlayback(
          playingSurahRef.current,
          playingAyahRef.current ?? 1,
          reciterId,
          false
        );
      }
    },
    [isPlaying, currentTime, startPlayback]
  );

  const playSurah = useCallback(
    (surahNumber: number, reciterId?: string) => {
      const targetReciter = reciterId ?? reciterIdRef.current;
      if (reciterId && reciterId !== reciterIdRef.current) {
        setSelectedReciterId(reciterId);
        reciterIdRef.current = reciterId;
        try {
          localStorage.setItem(RECITER_STORAGE_KEY, reciterId);
        } catch {}
      }
      void startPlayback(surahNumber, 1, targetReciter, false);
    },
    [startPlayback]
  );

  const playAyah = useCallback(
    (surahNumber: number, ayahNumber: number, reciterId?: string) => {
      const targetReciter = reciterId ?? reciterIdRef.current;
      if (reciterId && reciterId !== reciterIdRef.current) {
        setSelectedReciterId(reciterId);
        reciterIdRef.current = reciterId;
        try {
          localStorage.setItem(RECITER_STORAGE_KEY, reciterId);
        } catch {}
      }
      void startPlayback(surahNumber, ayahNumber, targetReciter, true);
    },
    [startPlayback]
  );

  const togglePlayPause = useCallback(
    (surahNumber?: number, ayahNumber?: number) => {
      const audio = audioRef.current;
      if (!audio) return;

      const targetSurah = surahNumber ?? playingSurahRef.current ?? 1;
      const targetAyah = ayahNumber ?? 1;

      if (
        playingSurahRef.current !== targetSurah ||
        (ayahNumber !== undefined && playingAyahRef.current !== ayahNumber) ||
        !audio.getAttribute('src')
      ) {
        void startPlayback(
          targetSurah,
          targetAyah,
          reciterIdRef.current,
          ayahNumber !== undefined
        );
        return;
      }

      if (audio.paused) {
        audio.play().catch(() => {
          const isEn = getStoredLanguage() === 'en';
          setError(isEn ? 'Could not resume recitation.' : 'تعذر استئناف التلاوة.');
        });
      } else {
        audio.pause();
      }
    },
    [startPlayback]
  );

  const nextAyah = useCallback(() => {
    const surahNum = playingSurahRef.current;
    if (!surahNum) return;
    const meta = ALL_114_SURAHS.find((s) => s.number === surahNum);
    const maxAyahs = meta?.numberOfAyahs ?? 1;
    const currAyah = playingAyahRef.current ?? 1;

    if (playbackModeRef.current === 'ayah' && reciter.ayahBaseUrl) {
      if (currAyah < maxAyahs) {
        void startPlayback(surahNum, currAyah + 1, reciterIdRef.current, true);
      } else if (surahNum < 114) {
        void startPlayback(surahNum + 1, 1, reciterIdRef.current, false);
      }
    } else if (surahNum < 114) {
      void startPlayback(surahNum + 1, 1, reciterIdRef.current, false);
    }
  }, [reciter.ayahBaseUrl, startPlayback]);

  const prevAyah = useCallback(() => {
    const surahNum = playingSurahRef.current;
    if (!surahNum) return;
    const currAyah = playingAyahRef.current ?? 1;

    if (playbackModeRef.current === 'ayah' && reciter.ayahBaseUrl) {
      if (currAyah > 1) {
        void startPlayback(surahNum, currAyah - 1, reciterIdRef.current, true);
      } else if (surahNum > 1) {
        const prevMeta = ALL_114_SURAHS.find((s) => s.number === surahNum - 1);
        void startPlayback(surahNum - 1, prevMeta?.numberOfAyahs ?? 1, reciterIdRef.current, true);
      }
    } else if (surahNum > 1) {
      void startPlayback(surahNum - 1, 1, reciterIdRef.current, false);
    }
  }, [reciter.ayahBaseUrl, startPlayback]);

  const seekTo = useCallback((timeSeconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(timeSeconds)) return;
    audio.currentTime = Math.max(0, timeSeconds);
    setCurrentTime(audio.currentTime);
  }, []);

  const cyclePlaybackRate = useCallback(() => {
    setPlaybackRate((prev) => {
      const idx = SPEED_OPTIONS.indexOf(prev);
      return SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    });
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeatSurah((prev) => !prev);
  }, []);

  const stopAudio = useCallback(() => {
    playbackSeqRef.current++;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    if (preloadRef.current) {
      preloadRef.current.removeAttribute('src');
    }
    revokeActiveObjectUrl();
    setPlayingSurahNumber(null);
    setPlayingAyahNumber(null);
    playingSurahRef.current = null;
    playingAyahRef.current = null;
    setIsPlayingOffline(false);
    setIsPlaying(false);
    setIsBuffering(false);
    setCurrentTime(0);
    setDuration(0);
    setError(null);
  }, [revokeActiveObjectUrl]);

  const isSurahOffline = useCallback(
    (surahNumber: number, reciterId?: string) => {
      const key = makeSurahManifestKey(reciterId ?? selectedReciterId, surahNumber);
      return offlineMap.has(key);
    },
    [offlineMap, selectedReciterId]
  );

  const getOfflineSurahInfo = useCallback(
    (surahNumber: number, reciterId?: string) => {
      const key = makeSurahManifestKey(reciterId ?? selectedReciterId, surahNumber);
      return offlineMap.get(key);
    },
    [offlineMap, selectedReciterId]
  );

  const downloadSurah = useCallback(
    async (surahNumber: number, reciterId?: string): Promise<boolean> => {
      const targetReciterId = reciterId ?? reciterIdRef.current;
      const targetReciter =
        QURAN_RECITERS.find((r) => r.id === targetReciterId) ?? QURAN_RECITERS[0];
      const surahMeta = ALL_114_SURAHS.find((s) => s.number === surahNumber);
      if (!surahMeta) return false;

      const key = makeSurahManifestKey(targetReciter.id, surahNumber);
      if (downloadControllersRef.current.has(key)) return false;

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        const isEn = getStoredLanguage() === 'en';
        setError(
          isEn
            ? 'Downloading a surah requires an internet connection.'
            : 'يتطلب تنزيل السورة اتصالاً بالإنترنت أولاً.'
        );
        return false;
      }

      const controller = new AbortController();
      downloadControllersRef.current.set(key, controller);
      setError(null);
      setDownloadingProgress((prev) => ({ ...prev, [key]: 1 }));

      try {
        const savedMeta = await downloadAndSaveSurahAudio(
          targetReciter,
          surahNumber,
          surahMeta.name,
          {
            signal: controller.signal,
            onProgress: (percent) => {
              setDownloadingProgress((prev) => ({ ...prev, [key]: Math.max(1, percent) }));
            },
          }
        );

        setOfflineSurahs((prev) => {
          const filtered = prev.filter((item) => item.key !== savedMeta.key);
          return [...filtered, savedMeta].sort((a, b) => a.surahNumber - b.surahNumber);
        });
        return true;
      } catch (err: unknown) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          const isEn = getStoredLanguage() === 'en';
          setError(
            isEn
              ? `Could not download Surah ${surahMeta.englishName}. Check your connection or storage space.`
              : `تعذر تنزيل سورة ${surahMeta.name}. تأكد من الاتصال بالإنترنت أو المساحة المتوفرة.`
          );
        }
        return false;
      } finally {
        downloadControllersRef.current.delete(key);
        setDownloadingProgress((prev) => {
          const copy = { ...prev };
          delete copy[key];
          return copy;
        });
      }
    },
    []
  );

  const cancelSurahDownload = useCallback((surahNumber: number, reciterId?: string) => {
    const key = makeSurahManifestKey(reciterId ?? reciterIdRef.current, surahNumber);
    const controller = downloadControllersRef.current.get(key);
    if (controller) {
      controller.abort();
    }
  }, []);

  const cancelBatchDownload = useCallback(() => {
    if (batchAbortRef.current) {
      batchAbortRef.current.abort();
      batchAbortRef.current = null;
    }
    setBatchDownload(null);
  }, []);

  const downloadSurahBatch = useCallback(
    async (surahNumbers: number[], label: string, reciterId?: string) => {
      const targetReciterId = reciterId ?? reciterIdRef.current;
      if (batchAbortRef.current) {
        batchAbortRef.current.abort();
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        const isEn = getStoredLanguage() === 'en';
        setError(
          isEn
            ? 'Batch download requires an internet connection.'
            : 'يتطلب التنزيل الجماعي اتصالاً بالإنترنت.'
        );
        return;
      }

      const existing = await listOfflineSurahs();
      const existingKeys = new Set(existing.map((e) => e.key));
      const pending = surahNumbers.filter(
        (num) => !existingKeys.has(makeSurahManifestKey(targetReciterId, num))
      );

      if (pending.length === 0) return;

      const batchController = new AbortController();
      batchAbortRef.current = batchController;

      setBatchDownload({
        active: true,
        reciterId: targetReciterId,
        label,
        completed: 0,
        total: pending.length,
        currentSurahNumber: pending[0],
        currentSurahName:
          ALL_114_SURAHS.find((s) => s.number === pending[0])?.name ?? '',
      });

      const targetReciter =
        QURAN_RECITERS.find((r) => r.id === targetReciterId) ?? QURAN_RECITERS[0];

      let completed = 0;
      for (const surahNum of pending) {
        if (batchController.signal.aborted) break;
        const meta = ALL_114_SURAHS.find((s) => s.number === surahNum);
        if (!meta) continue;

        const key = makeSurahManifestKey(targetReciterId, surahNum);
        setBatchDownload({
          active: true,
          reciterId: targetReciterId,
          label,
          completed,
          total: pending.length,
          currentSurahNumber: surahNum,
          currentSurahName: meta.name,
        });

        setDownloadingProgress((prev) => ({ ...prev, [key]: 1 }));

        try {
          const savedMeta = await downloadAndSaveSurahAudio(
            targetReciter,
            surahNum,
            meta.name,
            {
              signal: batchController.signal,
              onProgress: (percent) => {
                setDownloadingProgress((prev) => ({ ...prev, [key]: Math.max(1, percent) }));
              },
            }
          );

          setOfflineSurahs((prev) => {
            const filtered = prev.filter((item) => item.key !== savedMeta.key);
            return [...filtered, savedMeta].sort((a, b) => a.surahNumber - b.surahNumber);
          });
          completed += 1;
        } catch (err: unknown) {
          if (batchController.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
            setDownloadingProgress((prev) => {
              const copy = { ...prev };
              delete copy[key];
              return copy;
            });
            break;
          }
          const isEn = getStoredLanguage() === 'en';
          setError(
            isEn
              ? `Download stopped at Surah ${meta.englishName} due to connection interruption.`
              : `توقف التنزيل عند سورة ${meta.name} بسبب انقطاع الاتصال.`
          );
          setDownloadingProgress((prev) => {
            const copy = { ...prev };
            delete copy[key];
            return copy;
          });
          break;
        } finally {
          setDownloadingProgress((prev) => {
            const copy = { ...prev };
            delete copy[key];
            return copy;
          });
        }
      }

      if (batchAbortRef.current === batchController) {
        batchAbortRef.current = null;
      }
      setBatchDownload(null);
    },
    []
  );

  const removeOfflineSurah = useCallback(async (surahNumber: number, reciterId?: string) => {
    const targetReciterId = reciterId ?? reciterIdRef.current;
    await deleteOfflineSurah(targetReciterId, surahNumber);
    const key = makeSurahManifestKey(targetReciterId, surahNumber);
    setOfflineSurahs((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const removeAllOfflineForReciter = useCallback(async (reciterId?: string) => {
    const targetReciterId = reciterId ?? reciterIdRef.current;
    await deleteAllOfflineForReciter(targetReciterId);
    setOfflineSurahs((prev) => prev.filter((item) => item.reciterId !== targetReciterId));
  }, []);

  const isFavoriteRecitation = useCallback(
    (surahNumber: number, reciterId: string, ayahNumber = 1) => {
      const id = buildFavoriteRecitationId(surahNumber, reciterId, ayahNumber);
      return favorites.some((f) => f.id === id);
    },
    [favorites]
  );

  const toggleFavoriteRecitation = useCallback(
    (surahNumber: number, reciterId?: string, ayahNumber = 1) => {
      const targetReciterId = reciterId ?? reciterIdRef.current;
      const targetReciter =
        QURAN_RECITERS.find((r) => r.id === targetReciterId) ?? QURAN_RECITERS[0];
      const surahMeta = ALL_114_SURAHS.find((s) => s.number === surahNumber);
      if (!surahMeta) return false;

      const safeAyah = Math.max(1, Math.min(surahMeta.numberOfAyahs, ayahNumber));
      const id = buildFavoriteRecitationId(surahNumber, targetReciter.id, safeAyah);
      let added = false;

      setFavorites((prev) => {
        const exists = prev.some((item) => item.id === id);
        const next = exists
          ? prev.filter((item) => item.id !== id)
          : [
              {
                id,
                surahNumber,
                surahName: surahMeta.name,
                reciterId: targetReciter.id,
                reciterName: targetReciter.name,
                ayahNumber: safeAyah,
                savedAt: Date.now(),
              },
              ...prev,
            ];
        added = !exists;
        try {
          localStorage.setItem(FAVORITE_RECITATIONS_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });

      return added;
    },
    []
  );

  const removeFavoriteRecitation = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(FAVORITE_RECITATIONS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  return {
    reciter,
    selectedReciterId,
    playingSurahNumber,
    playingAyahNumber,
    isAyahSyncMode: Boolean(reciter.ayahBaseUrl),
    isPlayingOffline,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    playbackRate,
    repeatSurah,
    error,
    favorites,
    offlineSurahs,
    downloadingProgress,
    batchDownload,
    isSurahOffline,
    getOfflineSurahInfo,
    downloadSurah,
    cancelSurahDownload,
    downloadSurahBatch,
    cancelBatchDownload,
    removeOfflineSurah,
    removeAllOfflineForReciter,
    isFavoriteRecitation,
    toggleFavoriteRecitation,
    removeFavoriteRecitation,
    selectReciter,
    playSurah,
    playAyah,
    togglePlayPause,
    nextAyah,
    prevAyah,
    seekTo,
    cyclePlaybackRate,
    toggleRepeat,
    stopAudio,
  };
}
