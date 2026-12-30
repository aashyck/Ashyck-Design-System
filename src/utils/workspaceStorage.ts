import type { BrollClip } from '../data/studioData';
import type {
  DemoBrandProfile,
  DemoCreativeAsset,
  DemoDownloadJob,
  DemoInspirationBoard,
} from '../data/museMockData';
import type { LogoVariantId } from '../components/ds/Brand';
import type { TaskItem } from '../components/ds/Tasks';
import type { NotificationItem } from '../components/ds/Overlays';
import type { TimelineDocumentState } from '../data/timelineDemoData';

export const WORKSPACE_STORAGE_KEY = 'muse-space-workspace-v1';
const IDB_NAME = 'muse-space-media-db';
const IDB_STORE = 'blobs';
const IDB_VERSION = 1;

export interface MuseProject {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
  attachedMediaIds: string[];
  attachedAssetNames: string[];
  editorRefs: string[];
  editorColors: string[];
  logoVariant: LogoVariantId;
  timelineDoc: TimelineDocumentState;
}

export interface PersistedWorkspaceState {
  version: 1;
  savedAt: string;
  activeProjectId: string;
  projects: MuseProject[];
  brollClips: BrollClip[];
  libraryAssets: DemoCreativeAsset[];
  boards: DemoInspirationBoard[];
  brands: DemoBrandProfile[];
  activeBrandId: string;
  activeBoardId: string;
  downloadJobs: DemoDownloadJob[];
  tasks: TaskItem[];
  notifications: NotificationItem[];
  recentMediaIds: string[];
  clipEdits: Record<string, { title: string; description: string }>;
  cloudMap: Record<string, boolean>;
  bookmarksByClip: Record<string, { id: string; label: string; note: string; timeSec: number }[]>;
}

function isObjectUrl(val: string | undefined): boolean {
  return Boolean(val && val.startsWith('blob:'));
}

/**
 * Strip volatile blob: URLs before writing to localStorage so reloaded sessions
 * cleanly re-hydrate them from IndexedDB.
 */
export function sanitizeClipForStorage(clip: BrollClip): BrollClip {
  const clean: BrollClip = { ...clip };
  if (isObjectUrl(clean.mediaUrl)) delete clean.mediaUrl;
  if (isObjectUrl(clean.image)) {
    clean.image = clean.posterDataUrl ?? '';
  }
  return clean;
}

export function loadWorkspaceState(): PersistedWorkspaceState | null {
  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspaceState>;
    if (parsed.version !== 1 || !Array.isArray(parsed.projects) || parsed.projects.length === 0) {
      return null;
    }
    return parsed as PersistedWorkspaceState;
  } catch {
    return null;
  }
}

export function saveWorkspaceState(state: PersistedWorkspaceState): boolean {
  try {
    const payload: PersistedWorkspaceState = {
      ...state,
      version: 1,
      savedAt: new Date().toISOString(),
      brollClips: state.brollClips.map(sanitizeClipForStorage),
    };
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearWorkspaceState(): void {
  try {
    window.localStorage.removeItem(WORKSPACE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/* --------------------------------------------------------------------------
 * IndexedDB Store for Real Local Video / Audio / Image Blobs
 * -------------------------------------------------------------------------- */
function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open media DB'));
  });
}

export async function saveLocalMediaBlob(id: string, blob: Blob): Promise<void> {
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to persist media file'));
    });
    db.close();
  } catch {
    // Gracefully skip if browser restricts IndexedDB
  }
}

export async function getLocalMediaBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openMediaDb();
    const result = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(id);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error('Failed to read media file'));
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

export async function deleteLocalMediaBlob(id: string): Promise<void> {
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete media file'));
    });
    db.close();
  } catch {
    // Ignore
  }
}

/* --------------------------------------------------------------------------
 * Local Media Metadata Extraction (Thumbnail, Duration, Resolution)
 * -------------------------------------------------------------------------- */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatDurationClock(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '00:05';
  const total = Math.max(1, Math.round(sec));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function buildAudioPlaceholderDataUrl(title: string): string {
  const safe = title.replace(/[<>&"']/g, '').slice(0, 22);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#191924"/><stop offset="100%" stop-color="#2a1d2d"/></linearGradient></defs>
    <rect width="480" height="270" fill="url(#g)"/>
    <g fill="#f7c6ee" opacity="0.9">
      <rect x="112" y="102" width="10" height="66" rx="5"/>
      <rect x="134" y="76" width="10" height="118" rx="5" fill="#edf485"/>
      <rect x="156" y="96" width="10" height="78" rx="5"/>
      <rect x="178" y="64" width="10" height="142" rx="5" fill="#b0e0f7"/>
      <rect x="200" y="92" width="10" height="86" rx="5"/>
      <rect x="222" y="70" width="10" height="130" rx="5" fill="#f7c6ee"/>
      <rect x="244" y="104" width="10" height="62" rx="5" fill="#edf485"/>
      <rect x="266" y="82" width="10" height="106" rx="5"/>
      <rect x="288" y="98" width="10" height="74" rx="5" fill="#bde7c8"/>
      <rect x="310" y="110" width="10" height="50" rx="5"/>
      <rect x="332" y="88" width="10" height="94" rx="5" fill="#f7c6ee"/>
      <rect x="354" y="108" width="10" height="54" rx="5"/>
    </g>
    <text x="240" y="236" font-family="sans-serif" font-size="14" font-weight="600" fill="#f4f4f6" text-anchor="middle">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function createVideoPoster(fileUrl: string): Promise<{ poster: string; durationSec: number; width: number; height: number }> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = 'anonymous';
    let settled = false;

    const finish = (poster: string, durationSec: number, width: number, height: number) => {
      if (settled) return;
      settled = true;
      video.removeAttribute('src');
      video.load();
      resolve({ poster, durationSec, width, height });
    };

    const timer = window.setTimeout(() => finish('', 0, 1920, 1080), 4000);

    video.onloadedmetadata = () => {
      const target = Math.min(0.6, Math.max(0.05, (video.duration || 1) * 0.15));
      try {
        video.currentTime = target;
      } catch {
        window.clearTimeout(timer);
        finish('', video.duration || 0, video.videoWidth || 1920, video.videoHeight || 1080);
      }
    };

    video.onseeked = () => {
      window.clearTimeout(timer);
      let poster = '';
      try {
        const w = Math.min(480, video.videoWidth || 480);
        const h = Math.max(180, Math.round((w * (video.videoHeight || 270)) / Math.max(1, video.videoWidth || 480)));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, w, h);
          poster = canvas.toDataURL('image/jpeg', 0.72);
        }
      } catch {
        poster = '';
      }
      finish(poster, video.duration || 0, video.videoWidth || 1920, video.videoHeight || 1080);
    };

    video.onerror = () => {
      window.clearTimeout(timer);
      finish('', 0, 1920, 1080);
    };

    video.src = fileUrl;
  });
}

async function createImagePoster(fileUrl: string): Promise<{ poster: string; width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let poster = '';
      try {
        const maxW = 480;
        const scale = Math.min(1, maxW / Math.max(1, img.naturalWidth));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          poster = canvas.toDataURL('image/jpeg', 0.76);
        }
      } catch {
        poster = '';
      }
      resolve({ poster, width: img.naturalWidth || 1080, height: img.naturalHeight || 1080 });
    };
    img.onerror = () => resolve({ poster: '', width: 1080, height: 1080 });
    img.src = fileUrl;
  });
}

async function readAudioDuration(fileUrl: string): Promise<number> {
  return new Promise((resolve) => {
    const audio = document.createElement('audio');
    audio.preload = 'metadata';
    const timer = window.setTimeout(() => resolve(0), 3000);
    audio.onloadedmetadata = () => {
      window.clearTimeout(timer);
      resolve(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    audio.onerror = () => {
      window.clearTimeout(timer);
      resolve(0);
    };
    audio.src = fileUrl;
  });
}

export async function ingestLocalMediaFile(file: File): Promise<{
  clip: BrollClip;
  blobId: string;
}> {
  const id = `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const mime = file.type || '';
  const isVideo = mime.startsWith('video/') || /\.(mp4|mov|webm|m4v|mkv)$/i.test(file.name);
  const isAudio = mime.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(file.name);
  const kind: 'video' | 'audio' | 'image' = isVideo ? 'video' : isAudio ? 'audio' : 'image';

  await saveLocalMediaBlob(id, file);
  const objectUrl = URL.createObjectURL(file);
  const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || file.name;

  let poster = '';
  let durationSec = 5;
  let resolution = '1080p';

  if (kind === 'video') {
    const meta = await createVideoPoster(objectUrl);
    poster = meta.poster;
    durationSec = meta.durationSec || 8;
    resolution = meta.height >= 2160 ? '4K' : meta.height >= 1080 ? '1080p' : `${meta.width}×${meta.height}`;
  } else if (kind === 'audio') {
    durationSec = (await readAudioDuration(objectUrl)) || 12;
    poster = buildAudioPlaceholderDataUrl(cleanTitle);
    resolution = 'Audio';
  } else {
    const meta = await createImagePoster(objectUrl);
    poster = meta.poster;
    durationSec = 5;
    resolution = `${meta.width}×${meta.height}`;
  }

  const clip: BrollClip = {
    id,
    title: cleanTitle,
    description: `Uploaded from device (${file.name} · ${formatBytes(file.size)})`,
    duration: formatDurationClock(durationSec),
    durationSec: Number(durationSec.toFixed(1)),
    tags: ['laptop'],
    image: kind === 'image' ? objectUrl : poster || buildAudioPlaceholderDataUrl(cleanTitle),
    posterDataUrl: poster || buildAudioPlaceholderDataUrl(cleanTitle),
    mediaUrl: objectUrl,
    mediaKind: kind,
    mimeType: mime || (kind === 'video' ? 'video/mp4' : kind === 'audio' ? 'audio/mpeg' : 'image/jpeg'),
    hasLocalBlob: true,
    usedCount: 0,
    favorite: false,
    accountId: 'acc-local',
    resolution,
    fileSize: formatBytes(file.size),
    recorded: 'Uploaded just now',
  };

  return { clip, blobId: id };
}

export function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}
