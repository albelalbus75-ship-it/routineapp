import { getSurahAudioUrl } from '../data/quranAudioData';
import { OfflineSurahMeta, QuranReciter } from '../types/quran';

const DB_NAME = 'yawmi_quran_offline_audio';
const DB_VERSION = 1;
const MANIFEST_STORE = 'surahManifest';
const BLOB_STORE = 'audioBlobs';

interface AudioBlobRecord {
  key: string;
  blob: Blob;
}

export function makeSurahManifestKey(reciterId: string, surahNumber: number): string {
  return `${reciterId}:${surahNumber}`;
}

export function makeSurahBlobKey(reciterId: string, surahNumber: number): string {
  return `surah:${reciterId}:${surahNumber}`;
}

export function makeAyahBlobKey(
  reciterId: string,
  surahNumber: number,
  ayahNumber: number
): string {
  return `ayah:${reciterId}:${surahNumber}:${ayahNumber}`;
}

export function formatAudioBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openAudioDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(MANIFEST_STORE)) {
        db.createObjectStore(MANIFEST_STORE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(BLOB_STORE)) {
        db.createObjectStore(BLOB_STORE, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Failed to open offline audio database'));
    };
  });

  return dbPromise;
}

function requestToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Transaction failed'));
    tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
  });
}

async function requestPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      const persisted = await navigator.storage.persisted();
      if (!persisted) {
        await navigator.storage.persist();
      }
    }
  } catch {
    // Best-effort only
  }
}

export async function listOfflineSurahs(): Promise<OfflineSurahMeta[]> {
  try {
    const db = await openAudioDb();
    const tx = db.transaction(MANIFEST_STORE, 'readonly');
    const items = await requestToPromise(tx.objectStore(MANIFEST_STORE).getAll());
    return (items as OfflineSurahMeta[]).sort((a, b) => a.surahNumber - b.surahNumber);
  } catch {
    return [];
  }
}

export async function getOfflineSurahBlob(
  reciterId: string,
  surahNumber: number
): Promise<Blob | null> {
  try {
    const db = await openAudioDb();
    const tx = db.transaction(BLOB_STORE, 'readonly');
    const record = (await requestToPromise(
      tx.objectStore(BLOB_STORE).get(makeSurahBlobKey(reciterId, surahNumber))
    )) as AudioBlobRecord | undefined;
    return record?.blob ?? null;
  } catch {
    return null;
  }
}

export async function getOfflineAyahBlob(
  reciterId: string,
  surahNumber: number,
  ayahNumber: number
): Promise<Blob | null> {
  try {
    const db = await openAudioDb();
    const tx = db.transaction(BLOB_STORE, 'readonly');
    const record = (await requestToPromise(
      tx.objectStore(BLOB_STORE).get(makeAyahBlobKey(reciterId, surahNumber, ayahNumber))
    )) as AudioBlobRecord | undefined;
    return record?.blob ?? null;
  } catch {
    return null;
  }
}

export async function saveOfflineAyahBlob(
  reciterId: string,
  surahNumber: number,
  ayahNumber: number,
  blob: Blob
): Promise<void> {
  try {
    const db = await openAudioDb();
    const tx = db.transaction(BLOB_STORE, 'readwrite');
    tx.objectStore(BLOB_STORE).put({
      key: makeAyahBlobKey(reciterId, surahNumber, ayahNumber),
      blob: blob.type ? blob : new Blob([blob], { type: 'audio/mpeg' }),
    } satisfies AudioBlobRecord);
    await txDone(tx);
  } catch {
    // Ignore storage quota or private-mode failures for passive ayah cache
  }
}

export interface DownloadSurahOptions {
  signal?: AbortSignal;
  onProgress?: (percent: number, loadedBytes: number, totalBytes: number) => void;
}

export async function downloadAndSaveSurahAudio(
  reciter: QuranReciter,
  surahNumber: number,
  surahName: string,
  options?: DownloadSurahOptions
): Promise<OfflineSurahMeta> {
  await requestPersistentStorage();

  const url = getSurahAudioUrl(reciter, surahNumber);
  const response = await fetch(url, {
    signal: options?.signal,
    mode: 'cors',
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const headerLength = Number(response.headers.get('content-length') || 0);
  let audioBlob: Blob;

  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let loaded = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        const copy = new Uint8Array(value.byteLength);
        copy.set(value);
        chunks.push(copy);
        loaded += value.byteLength;
        if (options?.onProgress) {
          const total = headerLength > 0 ? headerLength : loaded;
          const pct =
            headerLength > 0
              ? Math.min(99, Math.round((loaded / headerLength) * 100))
              : 0;
          options.onProgress(pct, loaded, total);
        }
      }
    }

    audioBlob = new Blob(chunks, { type: 'audio/mpeg' });
  } else {
    const raw = await response.blob();
    audioBlob = raw.type ? raw : new Blob([raw], { type: 'audio/mpeg' });
  }

  if (audioBlob.size === 0) {
    throw new Error('Empty audio response');
  }

  options?.onProgress?.(100, audioBlob.size, audioBlob.size);

  const meta: OfflineSurahMeta = {
    key: makeSurahManifestKey(reciter.id, surahNumber),
    reciterId: reciter.id,
    reciterName: reciter.name,
    surahNumber,
    surahName,
    totalBytes: audioBlob.size,
    downloadedAt: Date.now(),
  };

  const db = await openAudioDb();
  const tx = db.transaction([BLOB_STORE, MANIFEST_STORE], 'readwrite');
  tx.objectStore(BLOB_STORE).put({
    key: makeSurahBlobKey(reciter.id, surahNumber),
    blob: audioBlob,
  } satisfies AudioBlobRecord);
  tx.objectStore(MANIFEST_STORE).put(meta);
  await txDone(tx);

  return meta;
}

export async function deleteOfflineSurah(
  reciterId: string,
  surahNumber: number
): Promise<void> {
  const db = await openAudioDb();
  const tx = db.transaction([BLOB_STORE, MANIFEST_STORE], 'readwrite');
  tx.objectStore(BLOB_STORE).delete(makeSurahBlobKey(reciterId, surahNumber));
  tx.objectStore(MANIFEST_STORE).delete(makeSurahManifestKey(reciterId, surahNumber));
  await txDone(tx);
}

export async function deleteAllOfflineForReciter(reciterId: string): Promise<void> {
  const all = await listOfflineSurahs();
  const targets = all.filter((item) => item.reciterId === reciterId);
  if (targets.length === 0) return;

  const db = await openAudioDb();
  const tx = db.transaction([BLOB_STORE, MANIFEST_STORE], 'readwrite');
  const blobStore = tx.objectStore(BLOB_STORE);
  const manifestStore = tx.objectStore(MANIFEST_STORE);
  for (const item of targets) {
    blobStore.delete(makeSurahBlobKey(item.reciterId, item.surahNumber));
    manifestStore.delete(item.key);
  }
  await txDone(tx);
}

export async function deleteAllOfflineAudio(): Promise<void> {
  const db = await openAudioDb();
  const tx = db.transaction([BLOB_STORE, MANIFEST_STORE], 'readwrite');
  tx.objectStore(BLOB_STORE).clear();
  tx.objectStore(MANIFEST_STORE).clear();
  await txDone(tx);
}
