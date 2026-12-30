import { useEffect, useMemo, useState } from 'react';
import {
  CheckIcon,
  PauseIcon as PauseBold,
  PlayIcon as PlayBold,
} from '@solar-icons/react/bold';
import {
  AltArrowLeftIcon,
  AltArrowRightIcon,
  BookmarkIcon,
  CloudCheckIcon,
  CloudCrossIcon,
  CopyCheckIcon,
  DownloadMinimalisticIcon,
  HistoryIcon,
  ListIcon,
  Pen2Icon,
  RefreshIcon,
  SortVerticalIcon,
  TransferHorizontalIcon,
  TrashBinMinimalisticIcon,
  Widget4Icon,
} from '@solar-icons/react/linear';
import type { BrollClip, DuplicateGroup } from '../../data/studioData';
import { SCRIPT_LINES, WAVEFORM_BARS, formatTime } from '../../data/studioData';
import {
  DemoDownloadJob,
  INITIAL_MEDIA_SOURCES,
  INITIAL_SOURCE_HISTORY,
} from '../../data/museMockData';
import { Badge } from '../ds/DataDisplay';
import { Button, IconButton } from '../ds/Button';
import { Input, SearchInput, Select, Switch, Textarea } from '../ds/Inputs';
import { Tabs } from '../ds/Layout';
import { ConfirmDialog, DropdownMenu, Modal, type MenuAction } from '../ds/Overlays';
import {
  ABMediaComparison,
  MediaGrid,
  MediaInfoPanel,
  MediaItemData,
  MediaList,
  MediaVariantSelector,
  OriginalVsEditedPreview,
  VideoPlayer,
  WaveformViewer,
} from '../ds/Media';
import {
  DownloadProgress,
  DownloadQueueItem,
  MediaSource,
  MediaSourceCard,
  SourceAvailabilityIndicator,
  SourceHistory,
  SourceHistoryEntry,
  SourceInformation,
  SourceSelector,
} from '../ds/Sources';
import { CreativeMetadata, SourceAttribution } from '../ds/CreativeShared';
import { MuseStateNotice } from './MuseStateNotice';
import { isEditableTarget } from './MuseGlobalModals';
import { MediaUploadZone } from './MediaUploadZone';

export type MediaTab = 'download' | 'collection' | 'player';

function validateMediaUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return 'Please enter a video URL.';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'Only http:// and https:// URLs are supported.';
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return 'Enter a valid web hostname (e.g. https://example.com/video).';
    }
    return null;
  } catch {
    return 'Enter a valid URL starting with https:// or http://.';
  }
}

function inferFilenameFromUrl(raw: string, format: string): string {
  try {
    const u = new URL(raw);
    const seg = u.pathname.split('/').filter(Boolean).pop() ?? 'media-clip';
    const clean = seg.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 34) || 'media-clip';
    const ext = format === 'audio' ? 'm4a' : format;
    return clean.includes('.') ? clean : `${clean}.${ext}`;
  } catch {
    return `studio-clip.${format === 'audio' ? 'm4a' : format}`;
  }
}

interface ClipBookmark {
  id: string;
  label: string;
  note: string;
  timeSec: number;
}

interface PendingDownloadPreview {
  url: string;
  title: string;
  quality: string;
  format: string;
  size: string;
  host: string;
  duration: string;
  author?: string;
  provider?: string;
  isLiveMeta?: boolean;
  thumbnail?: string;
  availableQualities: { value: string; label: string }[];
  availableFormats: { value: string; label: string }[];
}

type CategoryFilter = 'all' | 'laptop' | 'studio' | 'lifestyle' | 'favorites' | 'duplicates';
type CollectionSortOption =
  | 'recent'
  | 'oldest'
  | 'title-asc'
  | 'title-desc'
  | 'duration'
  | 'size'
  | 'used'
  | 'favorites'
  | 'cloud';
type CollectionRatio = '16:9' | '9:16' | '1:1';
type CollectionBlockTab = 'clips' | 'model' | 'channel';

const SORT_LABELS: Record<CollectionSortOption, string> = {
  recent: 'Recent',
  oldest: 'Oldest',
  'title-asc': 'Title (A–Z)',
  'title-desc': 'Title (Z–A)',
  duration: 'Duration (Longest)',
  size: 'File Size (Largest)',
  used: 'Most Used',
  favorites: 'Favorites First',
  cloud: 'Cloud Saved First',
};

const RATIO_CLASS: Record<CollectionRatio, string> = {
  '16:9': 'aspect-video',
  '9:16': 'aspect-[9/16]',
  '1:1': 'aspect-square',
};

const SOURCE_META_PRESETS = [
  { name: 'YouTube', domain: 'youtube.com', color: '#F9B4ED' },
  { name: 'Instagram', domain: 'instagram.com', color: '#FCD5B5' },
  { name: 'Studio Cloud', domain: 'studio.local', color: '#BDE7C8' },
  { name: 'Vimeo', domain: 'vimeo.com', color: '#B0E0F7' },
  { name: 'TikTok', domain: 'tiktok.com', color: '#DCC9F7' },
];

function parseDurationSec(dur: string): number {
  const parts = dur.split(':').map((p) => Number.parseInt(p, 10) || 0);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

function parseSizeMb(size: string): number {
  const num = Number.parseFloat(size) || 0;
  return size.toLowerCase().includes('gb') ? num * 1024 : num;
}

function extractHost(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'media.local';
  }
}

function PaginationBar({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (next: number) => void;
}) {
  if (totalItems === 0) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-1 text-[11.5px]">
      <span className="text-[#60605E] dark:text-[#9898A3] font-tabular">
        Showing <strong className="text-[#141416] dark:text-[#F5F5F7]">{start}–{end}</strong> of{' '}
        <strong className="text-[#141416] dark:text-[#F5F5F7]">{totalItems}</strong>
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          aria-label="Previous page"
          className="inline-flex h-7 w-7 items-center justify-center sq-btn-sm btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
        >
          <AltArrowLeftIcon className="h-3.5 w-3.5" />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPageChange(p)}
            className={`inline-flex h-7 min-w-[28px] px-2 items-center justify-center sq-btn-sm text-[11.5px] font-semibold font-tabular cursor-pointer transition-colors ${
              p === page
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-white'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          aria-label="Next page"
          className="inline-flex h-7 w-7 items-center justify-center sq-btn-sm btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
        >
          <AltArrowRightIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function MuseMediaWorkspace({
  tab,
  clips,
  duplicates,
  selectedMediaId,
  recentMediaIds = [],
  downloadJobs,
  onDownloadJobsChange,
  onOpenCompletedDownload,
  sources = INITIAL_MEDIA_SOURCES,
  sourceHistory = INITIAL_SOURCE_HISTORY,
  onSelectMedia,
  onOpenPlayer,
  onToggleFavorite,
  onRemoveClips,
  onDuplicateClip,
  onAttachToEditor,
  onAttachManyToEditor,
  onUploadFiles,
  uploadBusy = false,
  cloudMap: controlledCloudMap,
  onCloudMapChange,
  clipEdits: controlledClipEdits,
  onClipEditsChange,
  bookmarksByClip: controlledBookmarks,
  onBookmarksByClipChange,
  shortcutsDisabled = false,
  onToast,
}: {
  tab: MediaTab;
  clips: BrollClip[];
  duplicates: DuplicateGroup[];
  selectedMediaId: string | null;
  recentMediaIds?: string[];
  downloadJobs: DemoDownloadJob[];
  onDownloadJobsChange: (updater: (prev: DemoDownloadJob[]) => DemoDownloadJob[]) => void;
  onOpenCompletedDownload?: (job: DemoDownloadJob) => void;
  sources?: MediaSource[];
  sourceHistory?: SourceHistoryEntry[];
  onSelectMedia: (id: string) => void;
  onOpenPlayer: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onRemoveClips?: (ids: string[]) => void;
  onDuplicateClip?: (clip: BrollClip) => void;
  onAttachToEditor: (id: string) => void;
  onAttachManyToEditor?: (ids: string[]) => void;
  onUploadFiles?: (files: File[]) => void;
  uploadBusy?: boolean;
  cloudMap?: Record<string, boolean>;
  onCloudMapChange?: (updater: (prev: Record<string, boolean>) => Record<string, boolean>) => void;
  clipEdits?: Record<string, { title: string; description: string }>;
  onClipEditsChange?: (
    updater: (
      prev: Record<string, { title: string; description: string }>,
    ) => Record<string, { title: string; description: string }>,
  ) => void;
  bookmarksByClip?: Record<string, ClipBookmark[]>;
  onBookmarksByClipChange?: (
    updater: (prev: Record<string, ClipBookmark[]>) => Record<string, ClipBookmark[]>,
  ) => void;
  shortcutsDisabled?: boolean;
  onToast: (msg: string) => void;
}) {
  /* Download workspace state */
  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [inspectingUrl, setInspectingUrl] = useState(false);
  const [quality, setQuality] = useState('1080p');
  const [format, setFormat] = useState('mp4');
  const [selectedSourceId, setSelectedSourceId] = useState(sources[0]?.id ?? 'src-studio');
  const [queueFilter, setQueueFilter] = useState<'all' | 'active' | 'queued' | 'done' | 'failed'>('all');
  const [downloadViewState, setDownloadViewState] = useState<'ready' | 'loading' | 'error'>('ready');
  const [cancelJobTarget, setCancelJobTarget] = useState<DemoDownloadJob | null>(null);
  const [pendingPreview, setPendingPreview] = useState<PendingDownloadPreview | null>(null);

  /* Collection workspace state */
  const [search, setSearch] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(['matcha', 'laptop']);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<CollectionSortOption>('recent');
  const [aspectRatio, setAspectRatio] = useState<CollectionRatio>('16:9');
  const [blockTab, setBlockTab] = useState<CollectionBlockTab>('clips');
  const [page, setPage] = useState(1);
  const pageSize = aspectRatio === '9:16' ? 8 : 6;
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [collectionViewState, setCollectionViewState] = useState<'ready' | 'loading' | 'error'>('ready');
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [dupDecisions, setDupDecisions] = useState<Record<string, 'separate' | 'grouped' | 'later'>>({});
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const [singleRemoveTarget, setSingleRemoveTarget] = useState<BrollClip | null>(null);
  const [collectionVariant, setCollectionVariant] = useState('orig');
  const [localCloudMap, setLocalCloudMap] = useState<Record<string, boolean>>({});
  const [localClipEdits, setLocalClipEdits] = useState<Record<string, { title: string; description: string }>>({});
  const cloudMap = controlledCloudMap ?? localCloudMap;
  const setCloudMap = onCloudMapChange ?? setLocalCloudMap;
  const clipEdits = controlledClipEdits ?? localClipEdits;
  const setClipEdits = onClipEditsChange ?? setLocalClipEdits;
  const [editTarget, setEditTarget] = useState<MediaItemData | null>(null);
  const [editTitleDraft, setEditTitleDraft] = useState('');
  const [editDescDraft, setEditDescDraft] = useState('');
  const [editCloudDraft, setEditCloudDraft] = useState(true);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

  /* Player workspace state */
  const [playerTab, setPlayerTab] = useState<'player' | 'split' | 'compare' | 'waveform'>('player');
  const [playerVariant, setPlayerVariant] = useState('orig');
  const [playerPlaying, setPlayerPlaying] = useState(false);
  const [playerTime, setPlayerTime] = useState(6.4);
  const [waveformRatio, setWaveformRatio] = useState(6.4 / 38);
  const [playerErrorSim, setPlayerErrorSim] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState('');
  const [localBookmarksByClip, setLocalBookmarksByClip] = useState<Record<string, ClipBookmark[]>>({
    b1: [
      { id: 'bm-init-1', label: '0:02 · Opening Beat', note: 'Clean morning cup pour before speech hook.', timeSec: 2.0 },
    ],
  });
  const bookmarksByClip = controlledBookmarks ?? localBookmarksByClip;
  const setBookmarksByClip = onBookmarksByClipChange ?? setLocalBookmarksByClip;

  const selectedClip = clips.find((c) => c.id === selectedMediaId) ?? clips[0] ?? null;
  const activeSource = sources.find((s) => s.id === selectedSourceId) ?? sources[0];
  const activeBookmarks = selectedClip ? bookmarksByClip[selectedClip.id] ?? [] : [];

  const watchHistory = useMemo(() => {
    const ids = recentMediaIds.length > 0 ? recentMediaIds : selectedClip ? [selectedClip.id] : [];
    return ids
      .map((id) => clips.find((c) => c.id === id))
      .filter((c): c is BrollClip => Boolean(c));
  }, [recentMediaIds, clips, selectedClip]);

  const duplicateClipIds = useMemo(() => {
    const set = new Set<string>();
    duplicates.forEach((d) => {
      set.add(d.best.id);
      set.add(d.copy.id);
    });
    return set;
  }, [duplicates]);

  const mediaItems: MediaItemData[] = useMemo(() => {
    return clips.map((c, idx) => {
      const srcMeta = SOURCE_META_PRESETS[idx % SOURCE_META_PRESETS.length];
      const override = clipEdits[c.id];
      const isCloud = cloudMap[c.id] !== undefined ? cloudMap[c.id] : idx % 3 !== 2;
      return {
        id: c.id,
        title: override?.title ?? c.title,
        description: override?.description ?? c.description,
        src: c.image,
        duration: c.duration,
        resolution: c.resolution,
        fileSize: c.fileSize,
        fps: '30 fps',
        aspect: aspectRatio,
        recorded: c.recorded,
        favorite: c.favorite,
        tags: c.tags,
        sourceName: srcMeta.name,
        sourceDomain: srcMeta.domain,
        sourceColor: srcMeta.color,
        cloudSaved: isCloud,
        status: duplicateClipIds.has(c.id)
          ? { label: 'Duplicate', tone: 'peach' as const }
          : c.usedCount > 0
            ? { label: `${c.usedCount} edits`, tone: 'mint' as const }
            : undefined,
      };
    });
  }, [clips, duplicateClipIds, clipEdits, cloudMap, aspectRatio]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = mediaItems.filter((item) => {
      const clip = clips.find((c) => c.id === item.id);
      if (!clip) return false;
      const okQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.description ?? clip.description).toLowerCase().includes(q) ||
        clip.tags.some((t) => t.toLowerCase().includes(q));
      if (!okQ) return false;

      if (categoryFilter === 'favorites') return clip.favorite;
      if (categoryFilter === 'duplicates') return duplicateClipIds.has(clip.id);
      if (categoryFilter === 'laptop') return clip.tags.includes('laptop');
      if (categoryFilter === 'studio') return clip.tags.includes('inventory') || clip.tags.includes('packing');
      if (categoryFilter === 'lifestyle')
        return (
          clip.tags.includes('food-and-drink') ||
          clip.tags.includes('out-and-about') ||
          clip.tags.includes('fitness')
        );
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'oldest') sorted.reverse();
    else if (sortBy === 'title-asc') sorted.sort((a, b) => a.title.localeCompare(b.title));
    else if (sortBy === 'title-desc') sorted.sort((a, b) => b.title.localeCompare(a.title));
    else if (sortBy === 'duration') sorted.sort((a, b) => parseDurationSec(b.duration) - parseDurationSec(a.duration));
    else if (sortBy === 'size') sorted.sort((a, b) => parseSizeMb(b.fileSize) - parseSizeMb(a.fileSize));
    else if (sortBy === 'used') {
      sorted.sort((a, b) => {
        const ca = clips.find((c) => c.id === a.id)?.usedCount ?? 0;
        const cb = clips.find((c) => c.id === b.id)?.usedCount ?? 0;
        return cb - ca;
      });
    } else if (sortBy === 'favorites') sorted.sort((a, b) => Number(Boolean(b.favorite)) - Number(Boolean(a.favorite)));
    else if (sortBy === 'cloud') sorted.sort((a, b) => Number(Boolean(b.cloudSaved)) - Number(Boolean(a.cloudSaved)));
    return sorted;
  }, [mediaItems, clips, search, categoryFilter, sortBy, duplicateClipIds]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = useMemo(
    () => filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredItems, safePage, pageSize],
  );

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter, sortBy, aspectRatio]);

  /* Cmd/Ctrl+A select all & Esc clear selection in Collection */
  useEffect(() => {
    if (tab !== 'collection' || shortcutsDisabled || duplicateModalOpen || compareModalOpen || confirmRemoveOpen || singleRemoveTarget) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') {
        if (filteredItems.length === 0) return;
        e.preventDefault();
        setSelectMode(true);
        setSelectedIds(filteredItems.map((i) => i.id));
        onToast(`Selected ${filteredItems.length} clip(s)`);
      } else if (e.key === 'Escape' && (selectMode || selectedIds.length > 0)) {
        setSelectedIds([]);
        setSelectMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, shortcutsDisabled, duplicateModalOpen, compareModalOpen, confirmRemoveOpen, singleRemoveTarget, filteredItems, selectMode, selectedIds.length, onToast]);

  const handleInspectDownloadUrl = async () => {
    const err = validateMediaUrl(url);
    if (err) {
      setUrlError(err);
      setPendingPreview(null);
      return;
    }
    const cleanUrl = url.trim();
    let host = 'media.musespace.example';
    try {
      host = new URL(cleanUrl).hostname.replace(/^www\./, '');
    } catch {
      // Validated above
    }
    setUrlError(null);
    setInspectingUrl(true);

    try {
      const res = await fetch('/api/media-inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: cleanUrl }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          title?: string;
          author?: string;
          provider?: string;
          host?: string;
          thumbnail?: string;
          duration?: string;
          availableQualities?: { value: string; label: string }[];
          availableFormats?: { value: string; label: string }[];
        };
        if (data.ok && data.title) {
          const quals = Array.isArray(data.availableQualities) ? data.availableQualities : [];
          const fmts = Array.isArray(data.availableFormats) ? data.availableFormats : [];
          const pickedQ = quals[0]?.value ?? quality;
          const pickedF = fmts[0]?.value ?? format;
          setQuality(pickedQ);
          setFormat(pickedF);
          setPendingPreview({
            url: cleanUrl,
            title: data.title,
            quality: pickedQ,
            format: pickedF,
            size: pickedF === 'audio' ? '9.2 MB' : pickedQ === '2160p' ? '124 MB' : '44.8 MB',
            host: data.host ?? host,
            author: data.author,
            provider: data.provider,
            isLiveMeta: true,
            duration: data.duration ?? '—',
            thumbnail: data.thumbnail ?? clips[0]?.image,
            availableQualities: quals,
            availableFormats: fmts,
          });
          setInspectingUrl(false);
          onToast(`Fetched metadata from ${data.provider ?? host}`);
          return;
        }
      }
    } catch {
      // Fall back gracefully to fast interactive preview
    }

    setPendingPreview({
      url: cleanUrl,
      title: inferFilenameFromUrl(cleanUrl, format),
      quality,
      format,
      size: format === 'audio' ? '9.2 MB' : quality === '2160p' ? '124 MB' : '44.8 MB',
      host,
      isLiveMeta: false,
      duration: '0:12',
      thumbnail: clips[0]?.image,
      availableQualities: [
        { value: '1080p', label: '1080p Full HD' },
        { value: '2160p', label: '4K Master (2160p)' },
        { value: '720p', label: '720p Lightweight' },
      ],
      availableFormats: [
        { value: 'mp4', label: 'MP4 (H.264)' },
        { value: 'mov', label: 'MOV (ProRes Proxy)' },
        { value: 'audio', label: 'Audio only (M4A)' },
      ],
    });
    setInspectingUrl(false);
  };

  const handleConfirmQueueDownload = () => {
    if (!pendingPreview) return;
    const newJob: DemoDownloadJob = {
      id: `dl-${Date.now()}`,
      title: pendingPreview.title,
      url: pendingPreview.url,
      quality: pendingPreview.quality,
      format: pendingPreview.format,
      size: pendingPreview.size,
      progress: 8,
      state: 'downloading',
      speed: '5.8 MB/s',
      eta: '6s',
      createdAt: 'Just now',
    };
    onDownloadJobsChange((prev) => [newJob, ...prev]);
    setUrl('');
    setPendingPreview(null);
    setDownloadViewState('ready');
    onToast(`Queued "${newJob.title}" (Demo Preview)`);
  };

  /* --------------------------------------------------------------------------
   * TAB 1: Media -> Download
   * -------------------------------------------------------------------------- */
  if (tab === 'download') {
    const filteredJobs = downloadJobs.filter((j) => {
      if (queueFilter === 'active') return j.state === 'downloading';
      if (queueFilter === 'queued') return j.state === 'queued';
      if (queueFilter === 'done') return j.state === 'done';
      if (queueFilter === 'failed') return j.state === 'failed';
      return true;
    });
    const activeJob = downloadJobs.find((j) => j.state === 'downloading');

    return (
      <div className="flex-1 overflow-y-auto scroll-adaptive pb-5">
        <div className="max-w-[1040px] mx-auto space-y-3">
          {onUploadFiles && (
            <MediaUploadZone
              onFilesSelected={onUploadFiles}
              busy={uploadBusy}
              label="Import local videos, audio, or images"
              sublabel="Drag & drop files from your device — stored automatically in browser storage"
            />
          )}
          <section className="sq-block surface-block p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-[17px] sm:text-[18.5px] font-bold tracking-[-0.02em] text-[#141416] dark:text-[#F5F5F7]">
                    Download Media
                  </h2>
                  <Badge tone="blue">Live Metadata</Badge>
                </div>
                <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
                  Paste a video URL to fetch real title, thumbnail &amp; options — with instant fallback preview.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Tabs
                  variant="segmented"
                  size="sm"
                  ariaLabel="Download view state"
                  value={downloadViewState}
                  onChange={setDownloadViewState}
                  items={[
                    { id: 'ready', label: 'Live' },
                    { id: 'loading', label: 'Loading' },
                    { id: 'error', label: 'Error' },
                  ]}
                />
                {activeSource && <SourceAvailabilityIndicator status={activeSource.status} />}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-2.5">
              <div className="flex-1 min-w-0">
                <Input
                  type="url"
                  value={url}
                  error={urlError ?? undefined}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (urlError) setUrlError(null);
                    if (pendingPreview) setPendingPreview(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && url.trim()) handleInspectDownloadUrl();
                  }}
                  placeholder="https://example.com/studio-clip"
                  aria-label="Video URL"
                  controlSize="lg"
                />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="soft"
                  size="lg"
                  onClick={() => {
                    const demoUrl = 'https://media.musespace.example/clips/sunlit-workspace-broll';
                    setUrl(demoUrl);
                    setUrlError(null);
                    setPendingPreview({
                      url: demoUrl,
                      title: inferFilenameFromUrl(demoUrl, format),
                      quality,
                      format,
                      size: format === 'audio' ? '9.2 MB' : quality === '2160p' ? '124 MB' : '44.8 MB',
                      host: 'media.musespace.example',
                      duration: '0:12',
                      thumbnail: clips[0]?.image,
                      availableQualities: [
                        { value: '1080p', label: '1080p Full HD' },
                        { value: '2160p', label: '4K Master (2160p)' },
                        { value: '720p', label: '720p Lightweight' },
                      ],
                      availableFormats: [
                        { value: 'mp4', label: 'MP4 (H.264)' },
                        { value: 'mov', label: 'MOV (ProRes Proxy)' },
                        { value: 'audio', label: 'Audio only (M4A)' },
                      ],
                    });
                  }}
                >
                  Sample URL
                </Button>
                <Button
                  variant="pastel"
                  size="lg"
                  loading={inspectingUrl}
                  leftIcon={<DownloadMinimalisticIcon className="h-4 w-4" strokeWidth={1.9} />}
                  onClick={() => void handleInspectDownloadUrl()}
                >
                  {inspectingUrl ? 'Fetching...' : 'Inspect URL'}
                </Button>
              </div>
            </div>

            {pendingPreview && (
              <div className="sq-card surface-card bg-[#F7F7F4] dark:bg-[#16161D] p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  {(pendingPreview.thumbnail ?? clips[0]?.image) && (
                    <img
                      src={pendingPreview.thumbnail ?? clips[0]?.image}
                      alt={pendingPreview.title}
                      className="h-12 w-18 sq-swatch object-cover shrink-0 bg-[#EBEBE8] dark:bg-[#1B1B22]"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
                        {pendingPreview.title}
                      </span>
                      <Badge tone={pendingPreview.isLiveMeta ? 'mint' : 'blue'}>
                        {pendingPreview.isLiveMeta ? 'Metadata Fetched' : 'Preview Ready'}
                      </Badge>
                    </div>
                    <div className="text-[11.5px] font-tabular text-[#60605E] dark:text-[#A4A4B0] truncate">
                      {pendingPreview.provider ?? pendingPreview.host}
                      {pendingPreview.author ? ` · ${pendingPreview.author}` : ''}
                      {pendingPreview.quality ? ` · ${pendingPreview.quality}` : ''}
                      {pendingPreview.format ? ` · ${pendingPreview.format.toUpperCase()}` : ''}
                      {` · ${pendingPreview.size}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <Button size="sm" variant="ghost" onClick={() => setPendingPreview(null)}>
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    variant="pastel"
                    leftIcon={<DownloadMinimalisticIcon className="h-3.5 w-3.5" />}
                    onClick={handleConfirmQueueDownload}
                  >
                    Confirm Queue
                  </Button>
                </div>
              </div>
            )}

            {/* Only show quality & format dropdowns after URL fetch if options exist */}
            {pendingPreview &&
              (pendingPreview.availableQualities.length > 0 || pendingPreview.availableFormats.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  {pendingPreview.availableQualities.length > 0 && (
                    <Select
                      label="Preferred quality"
                      variant="recessed"
                      value={quality}
                      onChange={(nextQ) => {
                        setQuality(nextQ);
                        setPendingPreview((prev) =>
                          prev
                            ? {
                                ...prev,
                                quality: nextQ,
                                size: format === 'audio' ? '9.2 MB' : nextQ === '2160p' ? '124 MB' : '44.8 MB',
                              }
                            : prev,
                        );
                      }}
                      options={pendingPreview.availableQualities}
                    />
                  )}
                  {pendingPreview.availableFormats.length > 0 && (
                    <Select
                      label="Container format"
                      variant="recessed"
                      value={format}
                      onChange={(nextF) => {
                        setFormat(nextF);
                        setPendingPreview((prev) =>
                          prev
                            ? {
                                ...prev,
                                format: nextF,
                                title: inferFilenameFromUrl(prev.url, nextF),
                                size: nextF === 'audio' ? '9.2 MB' : quality === '2160p' ? '124 MB' : '44.8 MB',
                              }
                            : prev,
                        );
                      }}
                      options={pendingPreview.availableFormats}
                    />
                  )}
                </div>
              )}

            <div className="pt-1 space-y-2">
              <div className="text-[11.5px] font-semibold text-[#60605E] dark:text-[#9898A3]">
                Destination Source
              </div>
              <SourceSelector sources={sources} value={selectedSourceId} onChange={setSelectedSourceId} />
            </div>
          </section>

          {downloadViewState === 'loading' ? (
            <MuseStateNotice kind="loading" title="Fetching source stream metadata (Demo)..." />
          ) : downloadViewState === 'error' ? (
            <MuseStateNotice
              kind="error"
              title="Source host unreachable"
              description="Simulated network timeout while inspecting stream headers. Switch back to Live or retry."
              actionLabel="Retry Check"
              onAction={() => {
                setDownloadViewState('ready');
                onToast('Restored download queue');
              }}
            />
          ) : (
            <>
              {activeJob && (
                <DownloadProgress
                  label={`Active transfer · ${activeJob.title} (${activeJob.speed ?? '5.4 MB/s'} · ETA ${activeJob.eta ?? '5s'})`}
                  percent={activeJob.progress}
                  thumbnail={clips[0]?.image}
                  sizeLabel={`${activeJob.quality} · ${activeJob.format.toUpperCase()} · ${activeJob.size} · Demo simulation`}
                />
              )}

              <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.95fr] gap-4 items-start">
                <section className="sq-block surface-block p-4 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-[14.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                      Download Queue ({filteredJobs.length})
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Tabs
                        variant="segmented"
                        size="sm"
                        ariaLabel="Filter download queue"
                        value={queueFilter}
                        onChange={setQueueFilter}
                        items={[
                          { id: 'all', label: 'All', count: downloadJobs.length },
                          { id: 'active', label: 'Active' },
                          { id: 'queued', label: 'Queued' },
                          { id: 'done', label: 'Done' },
                          { id: 'failed', label: 'Failed' },
                        ]}
                      />
                    </div>
                  </div>

                  {filteredJobs.length === 0 ? (
                    <MuseStateNotice
                      compact
                      kind="empty"
                      title="No jobs in this filter"
                      description="Paste a URL above or switch queue filters to inspect other downloads."
                      actionLabel={queueFilter !== 'all' ? 'Show All' : undefined}
                      onAction={queueFilter !== 'all' ? () => setQueueFilter('all') : undefined}
                    />
                  ) : (
                    <div className="space-y-2.5">
                      {filteredJobs.map((job, idx) => (
                        <div key={job.id} className="space-y-1">
                          <DownloadQueueItem
                            title={job.title}
                            size={`${job.quality} · ${job.size}`}
                            progress={job.progress}
                            state={job.state}
                            thumbnail={clips[idx % Math.max(1, clips.length)]?.image}
                            sourceHost={extractHost(job.url)}
                            onRetry={() => {
                              onDownloadJobsChange((prev) =>
                                prev.map((j) =>
                                  j.id === job.id
                                    ? { ...j, state: 'downloading', progress: 12, speed: '5.1 MB/s', eta: '6s', errorReason: undefined }
                                    : j,
                                ),
                              );
                              onToast(`Retrying "${job.title}" (Demo)`);
                            }}
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[#60605E] dark:text-[#9898A3]">
                            <span className="truncate">
                              {job.errorReason ? job.errorReason : `${job.url} · ${job.createdAt}`}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              {job.state === 'downloading' && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  leftIcon={<PauseBold className="h-3 w-3" />}
                                  onClick={() => {
                                    onDownloadJobsChange((prev) =>
                                      prev.map((j) => (j.id === job.id ? { ...j, state: 'queued' } : j)),
                                    );
                                    onToast(`Paused "${job.title}"`);
                                  }}
                                >
                                  Pause
                                </Button>
                              )}
                              {job.state === 'queued' && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  leftIcon={<PlayBold className="h-3 w-3" />}
                                  onClick={() => {
                                    onDownloadJobsChange((prev) =>
                                      prev.map((j) =>
                                        j.id === job.id ? { ...j, state: 'downloading', progress: Math.max(10, j.progress) } : j,
                                      ),
                                    );
                                    onToast(`Resumed "${job.title}"`);
                                  }}
                                >
                                  Start
                                </Button>
                              )}
                              {job.state === 'done' && onOpenCompletedDownload && (
                                <Button
                                  size="sm"
                                  variant="soft"
                                  onClick={() => onOpenCompletedDownload(job)}
                                >
                                  Open in Collection
                                </Button>
                              )}
                              <IconButton
                                size="sm"
                                variant="ghost"
                                aria-label={`Remove ${job.title}`}
                                onClick={() => setCancelJobTarget(job)}
                              >
                                <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />
                              </IconButton>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <aside className="space-y-3 min-w-0">
                  <div className="sq-block surface-block p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-[14.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                        Connected Sources
                      </h3>
                      <Badge tone="neutral">Demo Status</Badge>
                    </div>
                    <div className="space-y-2">
                      {sources.map((src) => (
                        <MediaSourceCard
                          key={src.id}
                          source={src}
                          selected={src.id === selectedSourceId}
                          onSelect={setSelectedSourceId}
                          onSync={() => onToast(`Refreshed ${src.name} index (Demo)`)}
                        />
                      ))}
                    </div>
                    {activeSource && <SourceInformation source={activeSource} />}
                  </div>

                  <div className="sq-block surface-block p-4 space-y-2.5">
                    <h3 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7] inline-flex items-center gap-1.5">
                      <HistoryIcon className="h-4 w-4" strokeWidth={1.8} />
                      Source Activity History
                    </h3>
                    <SourceHistory entries={sourceHistory} />
                  </div>
                </aside>
              </div>
            </>
          )}
        </div>

        <ConfirmDialog
          open={Boolean(cancelJobTarget)}
          onClose={() => setCancelJobTarget(null)}
          onConfirm={() => {
            if (!cancelJobTarget) return;
            onDownloadJobsChange((prev) => prev.filter((j) => j.id !== cancelJobTarget.id));
            onToast(`Removed "${cancelJobTarget.title}" from queue`);
            setCancelJobTarget(null);
          }}
          title="Remove download job?"
          description={cancelJobTarget ? `Remove "${cancelJobTarget.title}" from the demo download queue?` : ''}
          confirmLabel="Remove"
          destructive
        />
      </div>
    );
  }

  /* --------------------------------------------------------------------------
   * TAB 3: Media -> Player
   * -------------------------------------------------------------------------- */
  if (tab === 'player') {
    const activeScriptBeat = SCRIPT_LINES[Math.min(SCRIPT_LINES.length - 1, Math.floor((playerTime / 38) * SCRIPT_LINES.length))];
    const selectedIdx = selectedClip ? clips.findIndex((c) => c.id === selectedClip.id) : -1;
    const goPrevClip = () => {
      if (clips.length === 0) return;
      const nextIdx = selectedIdx <= 0 ? clips.length - 1 : selectedIdx - 1;
      onSelectMedia(clips[nextIdx].id);
      setPlayerTime(0);
      setWaveformRatio(0);
      onToast(`Switched to "${clips[nextIdx].title}"`);
    };
    const goNextClip = () => {
      if (clips.length === 0) return;
      const nextIdx = (selectedIdx + 1) % clips.length;
      onSelectMedia(clips[nextIdx].id);
      setPlayerTime(0);
      setWaveformRatio(0);
      onToast(`Switched to "${clips[nextIdx].title}"`);
    };

    return (
      <div className="flex-1 overflow-y-auto scroll-adaptive pb-6">
        <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-4 items-start">
          <div className="space-y-3.5 min-w-0">
            <div className="sq-block surface-block p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-[16px] sm:text-[18px] font-bold text-[#141416] dark:text-[#F5F5F7] truncate">
                      {selectedClip?.title ?? 'No media selected'}
                    </h2>
                    <Badge tone="blue">Demo Preview</Badge>
                  </div>
                  <p className="text-[12px] text-[#60605E] dark:text-[#9898A3] truncate">
                    {selectedClip
                      ? `${selectedClip.resolution} · ${selectedClip.duration} · ${selectedClip.fileSize}`
                      : 'Choose a clip from Collection'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <SourceAvailabilityIndicator status={playerErrorSim ? 'offline' : 'online'} />
                  <Button
                    size="sm"
                    variant="soft"
                    leftIcon={<RefreshIcon className="h-3.5 w-3.5" />}
                    onClick={() => setPlayerErrorSim((v) => !v)}
                  >
                    {playerErrorSim ? 'Restore' : 'Test Error'}
                  </Button>
                </div>
              </div>

              {playerErrorSim ? (
                <MuseStateNotice
                  kind="error"
                  title="Playback stream interrupted (Demo Error)"
                  description="Simulated codec or network hiccup in the player preview. Restore playback cleanly without losing bookmarks."
                  actionLabel="Retry Playback"
                  onAction={() => {
                    setPlayerErrorSim(false);
                    onToast('Playback preview restored');
                  }}
                />
              ) : !selectedClip ? (
                <MuseStateNotice
                  kind="empty"
                  title="Select a media item"
                  description="Pick any clip from Collection to inspect it in the Player."
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Tabs
                      variant="segmented"
                      size="sm"
                      ariaLabel="Player inspection mode"
                      value={playerTab}
                      onChange={setPlayerTab}
                      items={[
                        { id: 'player', label: 'Player' },
                        { id: 'split', label: 'A/B Split' },
                        { id: 'compare', label: 'Side-by-Side' },
                        { id: 'waveform', label: 'Audio Wave' },
                      ]}
                    />
                    <span className="hidden sm:inline text-[11px] text-[#60605E] dark:text-[#9898A3]">
                      Space Play · ←/→ ±5s · M Mute · C Captions · [ ] Switch Clip
                    </span>
                  </div>

                  {playerTab === 'player' && selectedClip.mediaUrl && selectedClip.mediaKind === 'video' && (
                    <div className="sq-media overflow-hidden bg-black ring-1 ring-white/[0.1]">
                      <video
                        key={selectedClip.id}
                        src={selectedClip.mediaUrl}
                        controls
                        playsInline
                        poster={selectedClip.posterDataUrl}
                        className="w-full max-h-[540px] object-contain bg-black"
                      />
                    </div>
                  )}

                  {playerTab === 'player' && selectedClip.mediaUrl && selectedClip.mediaKind === 'audio' && (
                    <div className="sq-card surface-card bg-[#111116] p-5 space-y-3 text-center">
                      <img
                        src={selectedClip.posterDataUrl ?? selectedClip.image}
                        alt={selectedClip.title}
                        className="mx-auto max-h-[200px] sq-in-card-sm object-cover"
                      />
                      <audio key={selectedClip.id} src={selectedClip.mediaUrl} controls className="w-full" />
                    </div>
                  )}

                  {playerTab === 'player' && (!selectedClip.mediaUrl || selectedClip.mediaKind === 'image') && (
                    <VideoPlayer
                      key={`${selectedClip.id}-${playerVariant}`}
                      src={selectedClip.image}
                      title={selectedClip.title}
                      duration={38}
                      playing={playerPlaying}
                      onPlayingChange={setPlayerPlaying}
                      time={playerTime}
                      onTimeChange={(nextTime) => {
                        setPlayerTime(nextTime);
                        setWaveformRatio(nextTime / 38);
                      }}
                      onPrevClip={clips.length > 1 ? goPrevClip : undefined}
                      onNextClip={clips.length > 1 ? goNextClip : undefined}
                      keyboardActive={!shortcutsDisabled && playerTab === 'player'}
                    />
                  )}

                  {playerTab === 'split' && (
                    <ABMediaComparison
                      originalSrc={selectedClip.image}
                      originalLabel="Original Take"
                      editedLabel="Warm Grade (Demo)"
                    />
                  )}

                  {playerTab === 'compare' && (
                    <OriginalVsEditedPreview src={selectedClip.image} label="Studio Pastel LUT" />
                  )}

                  {playerTab === 'waveform' && (
                    <div className="space-y-2.5">
                      <WaveformViewer
                        progress={waveformRatio}
                        bars={WAVEFORM_BARS.slice(0, 48)}
                        onSeek={(ratio) => {
                          setWaveformRatio(ratio);
                          setPlayerTime(Number((ratio * 38).toFixed(1)));
                        }}
                      />
                      {activeScriptBeat && (
                        <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-3 flex items-center justify-between gap-3 text-[12px]">
                          <div className="min-w-0">
                            <span className="font-mono font-semibold text-[#9E2E8F] dark:text-[#F7C6EE] mr-2">
                              {activeScriptBeat.label}
                            </span>
                            <span className="text-[#141416] dark:text-[#F5F5F7]">{activeScriptBeat.text}</span>
                          </div>
                          <Badge tone="neutral">Transcript beat</Badge>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11.5px] font-semibold text-[#60605E] dark:text-[#9898A3]">
                      Preview Variant
                    </div>
                    <MediaVariantSelector
                      value={playerVariant}
                      onChange={(id) => {
                        setPlayerVariant(id);
                        onToast(`Switched preview variant to ${id === 'orig' ? 'Original' : id === 'grade' ? 'Warm Pastel' : '9:16 Vertical'}`);
                      }}
                      variants={[
                        { id: 'orig', label: 'Original Master', meta: selectedClip.resolution },
                        { id: 'grade', label: 'Warm Color Pass', meta: 'Studio LUT · Demo' },
                        { id: 'crop', label: '9:16 Vertical Crop', meta: '1080 × 1920' },
                      ]}
                    />
                  </div>
                </>
              )}
            </div>

            <section className="sq-block surface-block p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                  Scene Navigation Markers
                </h3>
                <span className="text-[11px] text-[#60605E] dark:text-[#9898A3]">Click a beat to seek Player</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SCRIPT_LINES.map((line) => (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => {
                      setPlayerTime(line.time);
                      setWaveformRatio(line.time / 38);
                      onToast(`Seeked to ${line.label} · "${line.hookMain}"`);
                    }}
                    className={`inline-flex items-center gap-1.5 sq-btn-sm min-h-[34px] px-2.5 py-1 text-[11.5px] font-medium cursor-pointer transition-colors ${
                      Math.abs(playerTime - line.time) < 2.2
                        ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-semibold'
                        : 'btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7]'
                    }`}
                  >
                    <span className="font-mono text-[10.5px] font-bold text-[#9E2E8F] dark:text-[#F7C6EE]">
                      {line.label}
                    </span>
                    <span>{line.hookMain}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-3 min-w-0">
            {selectedClip && (
              <MediaInfoPanel
                item={{
                  id: selectedClip.id,
                  title: selectedClip.title,
                  duration: selectedClip.duration,
                  resolution: selectedClip.resolution,
                  fileSize: selectedClip.fileSize,
                  recorded: selectedClip.recorded,
                  fps: '30 fps',
                  aspect: playerVariant === 'crop' ? '9:16' : '16:9',
                }}
              />
            )}

            <div className="sq-block surface-block p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7] inline-flex items-center gap-1.5">
                  <BookmarkIcon className="h-4 w-4" strokeWidth={1.8} />
                  Clip Bookmarks ({activeBookmarks.length})
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <Input
                  value={bookmarkNote}
                  onChange={(e) => setBookmarkNote(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && selectedClip) {
                      const entry: ClipBookmark = {
                        id: `bm-${Date.now()}`,
                        label: `${formatTime(playerTime)} · Marker #${activeBookmarks.length + 1}`,
                        note: bookmarkNote.trim() || 'Saved frame note',
                        timeSec: Number(playerTime.toFixed(1)),
                      };
                      setBookmarksByClip((prev) => ({
                        ...prev,
                        [selectedClip.id]: [entry, ...(prev[selectedClip.id] ?? [])],
                      }));
                      setBookmarkNote('');
                      onToast(`Added bookmark at ${formatTime(playerTime)}`);
                    }
                  }}
                  placeholder={`Note at ${formatTime(playerTime)}...`}
                  controlSize="sm"
                  aria-label="Bookmark note"
                />
                <Button
                  size="sm"
                  variant="soft"
                  disabled={!selectedClip}
                  onClick={() => {
                    if (!selectedClip) return;
                    const entry: ClipBookmark = {
                      id: `bm-${Date.now()}`,
                      label: `${formatTime(playerTime)} · Marker #${activeBookmarks.length + 1}`,
                      note: bookmarkNote.trim() || 'Saved frame note',
                      timeSec: Number(playerTime.toFixed(1)),
                    };
                    setBookmarksByClip((prev) => ({
                      ...prev,
                      [selectedClip.id]: [entry, ...(prev[selectedClip.id] ?? [])],
                    }));
                    setBookmarkNote('');
                    onToast(`Added bookmark at ${formatTime(playerTime)}`);
                  }}
                >
                  Save
                </Button>
              </div>
              {activeBookmarks.length === 0 ? (
                <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
                  No bookmarks saved for this clip yet.
                </p>
              ) : (
                <ul className="space-y-1.5 text-[12px]">
                  {activeBookmarks.map((b) => (
                    <li
                      key={b.id}
                      className="sq-in-card-sm bg-[#F7F7F5] dark:bg-[#1B1B22] px-3 py-2 flex items-start justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setPlayerTime(b.timeSec);
                          setWaveformRatio(b.timeSec / 38);
                          onToast(`Seeked to ${b.label}`);
                        }}
                        className="text-left min-w-0 cursor-pointer"
                      >
                        <div className="font-semibold text-[#141416] dark:text-[#F5F5F7] font-tabular">{b.label}</div>
                        <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] truncate">{b.note}</div>
                      </button>
                      <IconButton
                        size="sm"
                        variant="ghost"
                        aria-label={`Delete ${b.label}`}
                        onClick={() => {
                          if (!selectedClip) return;
                          setBookmarksByClip((prev) => ({
                            ...prev,
                            [selectedClip.id]: (prev[selectedClip.id] ?? []).filter((x) => x.id !== b.id),
                          }));
                        }}
                      >
                        <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />
                      </IconButton>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="sq-block surface-block p-4 space-y-2.5">
              <h3 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                Watch History
              </h3>
              {watchHistory.length === 0 ? (
                <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
                  Clips you open in Player will appear here.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {watchHistory.map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectMedia(c.id);
                          setPlayerTime(0);
                          setWaveformRatio(0);
                        }}
                        className={`w-full text-left sq-in-card-sm px-2.5 py-2 flex items-center justify-between gap-2 text-[12px] cursor-pointer ${
                          c.id === selectedClip?.id
                            ? 'bg-[#FDF0FA] dark:bg-[#231B24] font-semibold text-[#141416] dark:text-[#F5F5F7]'
                            : 'hover:bg-[#F7F7F5] dark:hover:bg-[#1B1B22] text-[#60605E] dark:text-[#A4A4B0]'
                        }`}
                      >
                        <span className="truncate">{c.title}</span>
                        <span className="font-tabular text-[11px] shrink-0">{c.duration}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {selectedClip && (
                <Button size="sm" variant="pastel" className="w-full" onClick={() => onAttachToEditor(selectedClip.id)}>
                  Attach to Editor
                </Button>
              )}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  /* --------------------------------------------------------------------------
   * TAB 2 (Default): Media -> Collection
   * -------------------------------------------------------------------------- */
  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleMediaAction = (action: string, item: MediaItemData) => {
    const clip = clips.find((c) => c.id === item.id);
    if (!clip) return;
    if (action === 'preview') {
      onOpenPlayer(clip.id);
    } else if (action === 'details') {
      onSelectMedia(clip.id);
      setDetailsModalOpen(true);
    } else if (action === 'duplicate') {
      onDuplicateClip?.(clip);
    } else if (action === 'download') {
      const demoJob: DemoDownloadJob = {
        id: `dl-${Date.now()}`,
        title: `${clip.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.mp4`,
        url: `https://studio.musespace.example/clips/${clip.id}`,
        quality: clip.resolution,
        format: 'mp4',
        size: clip.fileSize,
        progress: 100,
        state: 'done',
        createdAt: 'Just now',
      };
      onDownloadJobsChange((prev) => [demoJob, ...prev]);
      onToast(`Exported "${clip.title}" to Download queue (Demo)`);
    } else if (action === 'remove') {
      setSingleRemoveTarget(clip);
    }
  };

  const handleOpenEditModal = (item: MediaItemData) => {
    setEditTarget(item);
    setEditTitleDraft(item.title);
    setEditDescDraft(item.description ?? '');
    setEditCloudDraft(item.cloudSaved ?? true);
  };

  const handleToggleCloud = (id: string) => {
    const current = mediaItems.find((m) => m.id === id)?.cloudSaved ?? true;
    setCloudMap((prev) => ({ ...prev, [id]: !current }));
    onToast(!current ? 'Saved clip to Cloud' : 'Switched clip to Local only');
  };

  const sortMenuItems: MenuAction[] = (Object.keys(SORT_LABELS) as CollectionSortOption[]).map((key) => ({
    id: key,
    label: SORT_LABELS[key],
    icon: sortBy === key ? <CheckIcon className="h-3.5 w-3.5 text-[#9E2E8F] dark:text-[#F7C6EE]" /> : undefined,
    onSelect: () => setSortBy(key),
  }));

  const modelCards = clips.slice(0, 8).map((c, idx) => ({
    id: `model-${c.id}`,
    clipId: c.id,
    name: ['Ayla Studio', 'Mina Kyoto', 'Sora Daylight', 'Nora Minimal', 'Lina Atelier', 'Hana Coffee', 'Kira Travel', 'Tessa Edit'][idx % 8],
    role: ['Creator', 'Visual Director', 'B-Roll Host', 'Editorial', 'Lifestyle', 'Studio Lead', 'Travel Film', 'Colorist'][idx % 8],
    count: `${4 + (idx % 5) * 3} clips`,
    image: c.image,
    cloudSaved: idx % 3 !== 2,
  }));

  const channelCards = sources.slice(0, 4).map((src, idx) => ({
    ...src,
    banner: clips[idx % Math.max(1, clips.length)]?.image,
    color: SOURCE_META_PRESETS[idx % SOURCE_META_PRESETS.length].color,
    domain: extractHost(src.url),
  }));

  const categoryChips: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: `All (${clips.length})` },
    { id: 'laptop', label: 'Desk & Tech' },
    { id: 'studio', label: 'Studio & Packing' },
    { id: 'lifestyle', label: 'Food & Lifestyle' },
    { id: 'favorites', label: `Favorites (${clips.filter((c) => c.favorite).length})` },
    { id: 'duplicates', label: `Duplicates (${duplicates.length})` },
  ];

  const compareClips = clips.filter((c) => selectedIds.includes(c.id));

  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive pb-5">
      <div className="max-w-[1380px] mx-auto space-y-2.5 min-w-0">
        {blockTab === 'clips' && onUploadFiles && (
          <MediaUploadZone
            compact
            onFilesSelected={onUploadFiles}
            busy={uploadBusy}
            label="Drop video, audio, or image files to add to Collection"
          />
        )}
        {/* Top Toolbar + Model / Channel Block Tabs (Right details sidebar removed) */}
        <div className="sq-block surface-block p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
              <Tabs
                variant="segmented"
                size="sm"
                ariaLabel="Collection view section"
                value={blockTab}
                onChange={setBlockTab}
                items={[
                  { id: 'clips', label: 'Collection', count: filteredItems.length },
                  { id: 'model', label: 'Model', count: modelCards.length },
                  { id: 'channel', label: 'Channel', count: channelCards.length },
                ]}
              />

              {blockTab === 'clips' && (
                <div
                  className="flex-1 min-w-[170px] max-w-[280px]"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && search.trim()) {
                      const clean = search.trim();
                      setRecentSearches((prev) => [clean, ...prev.filter((x) => x !== clean)].slice(0, 4));
                    }
                  }}
                >
                  <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Search media collection..."
                    controlSize="sm"
                  />
                </div>
              )}
            </div>

            {blockTab === 'clips' && (
              <div className="flex flex-wrap items-center gap-1.5">
                {/* Aspect Ratio Switcher: 16:9 / 9:16 / 1:1 */}
                <div className="inline-flex items-center sq-track surface-track bg-[#ECECE7] dark:bg-[#09090C] p-0.5 gap-0.5">
                  {(['16:9', '9:16', '1:1'] as CollectionRatio[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setAspectRatio(r)}
                      aria-pressed={aspectRatio === r}
                      className={`h-7 px-2 sq-tab text-[11px] font-semibold font-tabular cursor-pointer transition-colors ${
                        aspectRatio === r
                          ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                          : 'text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-white'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  aria-pressed={selectMode}
                  onClick={() => {
                    setSelectMode((v) => !v);
                    if (selectMode) setSelectedIds([]);
                  }}
                  className={`inline-flex items-center gap-1.5 sq-btn-sm min-h-[34px] px-3 py-1 text-[11.5px] font-semibold cursor-pointer ${
                    selectMode
                      ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                      : 'btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7]'
                  }`}
                >
                  <CheckIcon className="h-3 w-3" />
                  <span>{selectMode ? 'Selecting' : 'Select'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDuplicateModalOpen(true)}
                  className="inline-flex items-center gap-1.5 sq-btn-sm min-h-[34px] px-3 py-1 text-[11.5px] font-semibold btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0] cursor-pointer"
                >
                  <CopyCheckIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span className="hidden sm:inline">Duplicates ({duplicates.length})</span>
                  <span className="sm:hidden">{duplicates.length}</span>
                </button>

                {/* Sort Dropdown Menu with Rich Options */}
                <DropdownMenu
                  align="right"
                  items={sortMenuItems}
                  trigger={
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 sq-btn-sm min-h-[34px] px-3 py-1 text-[11.5px] font-semibold btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
                    >
                      <SortVerticalIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
                      <span>Sort: {SORT_LABELS[sortBy]}</span>
                    </button>
                  }
                />

                <div className="inline-flex items-center sq-track surface-track bg-[#ECECE7] dark:bg-[#09090C] p-0.5 gap-0.5">
                  <IconButton
                    size="sm"
                    variant={viewMode === 'grid' ? 'pink' : 'ghost'}
                    aria-label="Grid view"
                    onClick={() => setViewMode('grid')}
                  >
                    <Widget4Icon className="h-3.5 w-3.5" />
                  </IconButton>
                  <IconButton
                    size="sm"
                    variant={viewMode === 'list' ? 'pink' : 'ghost'}
                    aria-label="List view"
                    onClick={() => setViewMode('list')}
                  >
                    <ListIcon className="h-3.5 w-3.5" />
                  </IconButton>
                </div>
              </div>
            )}
          </div>

          {blockTab === 'clips' && !search.trim() && recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-[#60605E] dark:text-[#9898A3]">Recent searches:</span>
              {recentSearches.map((rs) => (
                <button
                  key={rs}
                  type="button"
                  onClick={() => setSearch(rs)}
                  className="sq-chip bg-[#F4F4F2] dark:bg-[#1C1C23] px-2 py-0.5 text-[#141416] dark:text-[#F5F5F7] hover:bg-[#EAEAE5] dark:hover:bg-[#262630] cursor-pointer"
                >
                  {rs}
                </button>
              ))}
            </div>
          )}

          {blockTab === 'clips' && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5">
                {categoryChips.map((chip) => {
                  const active = categoryFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategoryFilter(chip.id)}
                      className={`sq-btn-sm min-h-[32px] sm:min-h-0 px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                          : 'btn-tactile-soft bg-[#F4F4F2] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
              <Tabs
                variant="segmented"
                size="sm"
                ariaLabel="Collection view state"
                value={collectionViewState}
                onChange={setCollectionViewState}
                items={[
                  { id: 'ready', label: 'Ready' },
                  { id: 'loading', label: 'Loading' },
                  { id: 'error', label: 'Error' },
                ]}
              />
            </div>
          )}
        </div>

        {/* Fixed Dark-Mode Selection Action Bar */}
        {blockTab === 'clips' && selectedIds.length > 0 && (
          <div className="w-full sq-topbar bg-[#16161B] dark:bg-[#1E1E28] text-white ring-1 ring-inset ring-black/10 dark:ring-[#F7C6EE]/30 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-md">
            <span className="text-[12.5px] font-semibold font-tabular">{selectedIds.length} clip(s) selected</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onAttachManyToEditor?.(selectedIds);
                  setSelectedIds([]);
                  setSelectMode(false);
                }}
                className="sq-btn-sm min-h-[34px] px-3 text-[11.5px] font-bold bg-[#EDF485] hover:bg-[#E3EC6B] text-[#141410] cursor-pointer transition-colors"
              >
                Attach to Editor
              </button>
              <button
                type="button"
                disabled={selectedIds.length < 2}
                onClick={() => setCompareModalOpen(true)}
                className="inline-flex items-center gap-1 sq-btn-sm min-h-[34px] px-2.5 text-[11.5px] font-semibold bg-white/12 hover:bg-white/20 text-white disabled:opacity-40 cursor-pointer transition-colors"
              >
                <TransferHorizontalIcon className="h-3.5 w-3.5" />
                Compare ({selectedIds.length})
              </button>
              {onRemoveClips && (
                <button
                  type="button"
                  onClick={() => setConfirmRemoveOpen(true)}
                  className="sq-btn-sm min-h-[34px] px-2.5 text-[11.5px] font-semibold bg-[#C9443C] hover:bg-[#B83931] text-white cursor-pointer transition-colors"
                >
                  Remove
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="sq-btn-sm min-h-[34px] px-2.5 text-[11.5px] text-white/75 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* TAB: COLLECTION CLIPS */}
        {blockTab === 'clips' && (
          <div className="space-y-3">
            {/* Top Pagination */}
            {collectionViewState === 'ready' && filteredItems.length > 0 && (
              <PaginationBar
                page={safePage}
                totalPages={totalPages}
                totalItems={filteredItems.length}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            )}

            {collectionViewState === 'loading' ? (
              <MuseStateNotice kind="loading" title="Loading media collection..." />
            ) : collectionViewState === 'error' ? (
              <MuseStateNotice
                kind="error"
                title="Unable to reach media catalog"
                description="Simulated error preview for Collection QA. Click Retry to restore your clips."
                actionLabel="Retry"
                onAction={() => setCollectionViewState('ready')}
              />
            ) : filteredItems.length === 0 ? (
              <MuseStateNotice
                kind="no-results"
                actionLabel="Reset filters"
                onAction={() => {
                  setSearch('');
                  setCategoryFilter('all');
                }}
              />
            ) : viewMode === 'grid' ? (
              <div className="px-0.5 py-0.5">
                <MediaGrid
                  items={paginatedItems}
                  aspectClass={RATIO_CLASS[aspectRatio]}
                  selectedIds={selectMode ? selectedIds : selectedClip ? [selectedClip.id] : []}
                  selectable={selectMode}
                  onSelect={(item) => {
                    if (selectMode) toggleSelect(item.id);
                    else {
                      onSelectMedia(item.id);
                      setDetailsModalOpen(true);
                    }
                  }}
                  onToggleFavorite={onToggleFavorite}
                  onToggleCloud={handleToggleCloud}
                  onEdit={handleOpenEditModal}
                  onAction={handleMediaAction}
                />
              </div>
            ) : (
              <MediaList
                items={paginatedItems}
                selectedIds={selectMode ? selectedIds : selectedClip ? [selectedClip.id] : []}
                onSelect={(item) => {
                  if (selectMode) toggleSelect(item.id);
                  else {
                    onSelectMedia(item.id);
                    setDetailsModalOpen(true);
                  }
                }}
                onToggleFavorite={onToggleFavorite}
                onToggleCloud={handleToggleCloud}
                onEdit={handleOpenEditModal}
                onAction={handleMediaAction}
              />
            )}

            {/* Bottom Pagination */}
            {collectionViewState === 'ready' && filteredItems.length > 0 && (
              <PaginationBar
                page={safePage}
                totalPages={totalPages}
                totalItems={filteredItems.length}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            )}
          </div>
        )}

        {/* TAB: MODEL (2:3 Vertical Portrait List/Grid) */}
        {blockTab === 'model' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 px-0.5 py-0.5">
            {modelCards.map((m) => (
              <article
                key={m.id}
                onClick={() => {
                  onSelectMedia(m.clipId);
                  setDetailsModalOpen(true);
                }}
                className="group card-lift sq-card surface-card bg-white dark:bg-[#111116] p-2 space-y-2 cursor-pointer"
              >
                <div className="relative aspect-[2/3] w-full sq-in-card-sm overflow-hidden bg-[#1D1D25]">
                  <img
                    src={m.image}
                    alt={m.name}
                    loading="lazy"
                    className="card-lift-img h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-white truncate">{m.name}</div>
                      <div className="text-[10.5px] text-white/75 truncate">{m.role} · {m.count}</div>
                    </div>
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center sq-chip shrink-0 ${
                        m.cloudSaved ? 'bg-[#BDE7C8] text-[#122618]' : 'bg-black/55 text-white/80'
                      }`}
                    >
                      {m.cloudSaved ? <CloudCheckIcon className="h-3 w-3" /> : <CloudCrossIcon className="h-3 w-3" />}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* TAB: CHANNEL (Wide 2-column 100:60 cards) */}
        {blockTab === 'channel' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-0.5 py-0.5">
            {channelCards.map((ch) => (
              <article
                key={ch.id}
                onClick={() => onToast(`Opened channel "${ch.name}"`)}
                className="group card-lift sq-card surface-card bg-white dark:bg-[#111116] p-2 space-y-2 cursor-pointer"
              >
                <div className="relative aspect-[100/60] w-full sq-in-card-sm overflow-hidden bg-[#1D1D25]">
                  {ch.banner && (
                    <img
                      src={ch.banner}
                      alt={ch.name}
                      loading="lazy"
                      className="card-lift-img h-full w-full object-cover"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span
                      style={{ backgroundColor: ch.color }}
                      className="inline-flex h-6 w-6 items-center justify-center sq-chip text-[11px] font-bold text-[#141416] shadow-sm"
                    >
                      {ch.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="sq-chip bg-black/65 backdrop-blur-xs px-2 py-0.5 text-[10.5px] font-semibold text-white">
                      {ch.domain}
                    </span>
                  </div>
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-display text-[15px] font-bold text-white truncate">{ch.name}</h4>
                      <p className="text-[11.5px] text-white/80 truncate">{ch.type} · {ch.itemCount} assets · Synced {ch.lastSynced}</p>
                    </div>
                    <SourceAvailabilityIndicator status={ch.status} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* On-Demand Clip Details Modal (replaces removed right sidebar) */}
      <Modal
        open={detailsModalOpen && Boolean(selectedClip)}
        onClose={() => setDetailsModalOpen(false)}
        title={selectedClip ? (clipEdits[selectedClip.id]?.title ?? selectedClip.title) : 'Media Details'}
        description={selectedClip ? (clipEdits[selectedClip.id]?.description ?? selectedClip.description) : undefined}
        size="md"
        footer={
          selectedClip && (
            <>
              <Button size="sm" variant="soft" onClick={() => onOpenPlayer(selectedClip.id)}>
                Open in Player
              </Button>
              <Button
                size="sm"
                variant="pastel"
                onClick={() => {
                  onAttachToEditor(selectedClip.id);
                  setDetailsModalOpen(false);
                }}
              >
                Use in Editor
              </Button>
            </>
          )
        }
      >
        {selectedClip && (
          <div className="space-y-3.5">
            <div className="aspect-[16/10] w-full sq-media overflow-hidden bg-[#141418]">
              <img
                src={selectedClip.image}
                alt={selectedClip.title}
                className={`h-full w-full object-cover transition ${
                  collectionVariant === 'grade' ? 'contrast-110 saturate-125' : ''
                }`}
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="mint">Media ID: {selectedClip.id}</Badge>
              {duplicateClipIds.has(selectedClip.id) && <Badge tone="peach">Duplicate Match</Badge>}
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[#60605E] dark:text-[#9898A3]">Variant Preview</div>
              <MediaVariantSelector
                value={collectionVariant}
                onChange={setCollectionVariant}
                variants={[
                  { id: 'orig', label: 'Original', meta: selectedClip.resolution },
                  { id: 'grade', label: 'Warm Pass', meta: 'LUT Preview' },
                ]}
              />
            </div>
            <CreativeMetadata
              entries={[
                { label: 'Media ID', value: selectedClip.id, mono: true },
                { label: 'Resolution', value: selectedClip.resolution, mono: true },
                { label: 'Duration', value: selectedClip.duration, mono: true },
                { label: 'File Size', value: selectedClip.fileSize, mono: true },
                { label: 'Recorded', value: selectedClip.recorded },
                { label: 'Used In', value: `${selectedClip.usedCount} edits` },
              ]}
            />
            <SourceAttribution
              data={{
                platform: 'Studio Camera Roll',
                importDate: selectedClip.recorded,
                license: 'Studio Owned',
                verified: true,
              }}
            />
          </div>
        )}
      </Modal>

      {/* Edit Clip Info Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Media Clip"
        description="Update title, notes, and cloud backup status."
        size="sm"
        footer={
          <>
            <Button size="sm" variant="ghost" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant="pastel"
              onClick={() => {
                if (!editTarget) return;
                const trimmed = editTitleDraft.trim() || editTarget.title;
                setClipEdits((prev) => ({
                  ...prev,
                  [editTarget.id]: { title: trimmed, description: editDescDraft.trim() },
                }));
                setCloudMap((prev) => ({ ...prev, [editTarget.id]: editCloudDraft }));
                onToast(`Saved changes for "${trimmed}"`);
                setEditTarget(null);
              }}
            >
              Save Changes
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Input
            label="Clip Title"
            value={editTitleDraft}
            onChange={(e) => setEditTitleDraft(e.target.value)}
            controlSize="sm"
          />
          <Textarea
            label="Description"
            value={editDescDraft}
            onChange={(e) => setEditDescDraft(e.target.value)}
            rows={3}
          />
          <Switch
            size="sm"
            checked={editCloudDraft}
            onChange={setEditCloudDraft}
            label="Backed up to Cloud"
          />
        </div>
      </Modal>

      {/* Compare Selected Clips Modal */}
      <Modal
        open={compareModalOpen && compareClips.length >= 2}
        onClose={() => setCompareModalOpen(false)}
        title={`Compare ${compareClips.length} Selected Clips`}
        description="Side-by-side quality, duration, and usage comparison before attaching to Editor."
        size="lg"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {compareClips.slice(0, 4).map((clip) => (
            <div key={clip.id} className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-3 space-y-2.5">
              <img src={clip.image} alt={clip.title} className="aspect-[16/10] w-full sq-in-card-sm object-cover" />
              <div>
                <div className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
                  {clip.title}
                </div>
                <div className="text-[11.5px] font-tabular text-[#60605E] dark:text-[#9898A3]">
                  {clip.resolution} · {clip.duration} · {clip.fileSize} · {clip.usedCount} edits
                </div>
              </div>
              <div className="flex gap-1.5">
                <Button
                  size="sm"
                  variant="pastel"
                  onClick={() => {
                    onAttachToEditor(clip.id);
                    setCompareModalOpen(false);
                  }}
                >
                  Use Clip
                </Button>
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => {
                    onOpenPlayer(clip.id);
                    setCompareModalOpen(false);
                  }}
                >
                  Play
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Enriched Duplicate Media Review Modal (No Destructive Auto-Merge) */}
      <Modal
        open={duplicateModalOpen}
        onClose={() => setDuplicateModalOpen(false)}
        title="Duplicate Media Review"
        description="Review visual similarity, source attribution, and matching traits — no clips are auto-merged."
        size="lg"
      >
        <div className="space-y-4">
          {duplicates.map((grp, idx) => {
            const similarity = idx === 0 ? '98% match' : idx === 1 ? '100% waveform match' : '96% frame match';
            const attrs = idx === 0 ? ['Duration 0:06', 'Visual Histogram', 'Camera Roll'] : idx === 1 ? ['Duration 0:14', 'Audio Waveform', 'AirDrop Import'] : ['Duration 0:08', 'Keyframe Hash', 'Desktop Export'];
            const decision = dupDecisions[grp.id];
            return (
              <div key={grp.id} className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h4 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                        {grp.label}
                      </h4>
                      <Badge tone="blue">{similarity}</Badge>
                      {decision && (
                        <Badge tone={decision === 'grouped' ? 'mint' : decision === 'separate' ? 'pink' : 'neutral'}>
                          {decision === 'grouped' ? 'Grouped' : decision === 'separate' ? 'Kept Separate' : 'Review Later'}
                        </Badge>
                      )}
                    </div>
                    <p className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">{grp.reason}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-[#60605E] dark:text-[#9898A3]">Matching:</span>
                  {attrs.map((attr) => (
                    <Badge key={attr} tone="neutral">{attr}</Badge>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { tag: 'Recommended Keep', tone: 'mint' as const, item: grp.best, source: 'Studio Camera Roll' },
                    { tag: 'Candidate Duplicate', tone: 'peach' as const, item: grp.copy, source: 'Imported Copy' },
                  ].map((side) => (
                    <div key={side.item.id} className="sq-in-card-sm bg-white dark:bg-[#18181F] p-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone={side.tone}>{side.tag}</Badge>
                        <span className="font-tabular text-[11px] text-[#60605E] dark:text-[#9898A3]">
                          {side.item.duration}
                        </span>
                      </div>
                      <img
                        src={side.item.image}
                        alt={side.item.title}
                        className="aspect-[16/10] w-full sq-in-card-sm object-cover"
                      />
                      <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
                        {side.item.title}
                      </div>
                      <div className="text-[11px] text-[#60605E] dark:text-[#9898A3]">
                        {side.item.meta} · Source: {side.source}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 surface-divider-t">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      size="sm"
                      variant={decision === 'separate' ? 'pink' : 'soft'}
                      onClick={() => {
                        setDupDecisions((prev) => ({ ...prev, [grp.id]: 'separate' }));
                        onToast(`Kept "${grp.label}" takes separate`);
                      }}
                    >
                      Keep Separate
                    </Button>
                    <Button
                      size="sm"
                      variant={decision === 'grouped' ? 'pink' : 'soft'}
                      onClick={() => {
                        setDupDecisions((prev) => ({ ...prev, [grp.id]: 'grouped' }));
                        onToast(`Grouped "${grp.label}" pair together`);
                      }}
                    >
                      Group Together
                    </Button>
                    <Button
                      size="sm"
                      variant={decision === 'later' ? 'pink' : 'ghost'}
                      onClick={() => {
                        setDupDecisions((prev) => ({ ...prev, [grp.id]: 'later' }));
                        onToast(`Deferred "${grp.label}" for later review`);
                      }}
                    >
                      Review Later
                    </Button>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      onSelectMedia(grp.best.id);
                      setDuplicateModalOpen(false);
                      onToast(`Focused "${grp.best.title}"`);
                    }}
                  >
                    Inspect Best Take
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Bulk Remove Confirm Dialog */}
      <ConfirmDialog
        open={confirmRemoveOpen}
        onClose={() => setConfirmRemoveOpen(false)}
        onConfirm={() => {
          onRemoveClips?.(selectedIds);
          setSelectedIds([]);
          setSelectMode(false);
        }}
        title={`Remove ${selectedIds.length} selected clip(s)?`}
        description="Selected clips will be removed from this session. You can undo right after removal."
        confirmLabel="Remove"
        destructive
      />

      {/* Single Clip Remove Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(singleRemoveTarget)}
        onClose={() => setSingleRemoveTarget(null)}
        onConfirm={() => {
          if (!singleRemoveTarget) return;
          onRemoveClips?.([singleRemoveTarget.id]);
          setSelectedIds((prev) => prev.filter((x) => x !== singleRemoveTarget.id));
          setSingleRemoveTarget(null);
        }}
        title={singleRemoveTarget ? `Remove "${singleRemoveTarget.title}"?` : 'Remove clip?'}
        description="This clip will be removed from your session collection. You can undo immediately."
        confirmLabel="Remove Clip"
        destructive
      />
    </div>
  );
}
