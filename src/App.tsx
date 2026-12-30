/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChecklistMinimalisticIcon,
  ClapperboardPlayIcon,
  CommandIcon,
  DangerTriangleIcon,
  Folder2Icon,
  LayersIcon,
  PaletteIcon,
  PlayCircleIcon,
  QuestionCircleIcon,
  StarsMinimalisticIcon,
  UndoLeftIcon,
  UndoRightIcon,
  Widget5Icon,
} from '@solar-icons/react/linear';
import { MoonStarsIcon, Sun2Icon } from '@solar-icons/react/bold';
import { MagnifierIcon } from '@solar-icons/react/outline';
import {
  BrollClip,
  DuplicateGroup,
  INITIAL_BROLL_CLIPS,
  INITIAL_COLLECTIONS,
  INITIAL_DUPLICATES,
  SurfaceStyle,
  ThemeMode,
} from './data/studioData';
import {
  DemoBrandProfile,
  DemoCreativeAsset,
  DemoDownloadJob,
  DemoInspirationBoard,
  createInitialAssets,
  createInitialBrandProfiles,
  createInitialDownloadJobs,
  createInitialInspirationBoards,
  createInitialNotifications,
  createInitialTasks,
} from './data/museMockData';
import { MuseShell, SystemViewMode } from './components/muse/MuseShell';
import {
  MuseAiSheet,
  MusePrimarySection,
  MuseTasksSheet,
} from './components/muse/MuseContextualSheets';
import { MediaTab, MuseMediaWorkspace } from './components/muse/MuseMediaWorkspace';
import { LibraryTab, MuseLibraryWorkspace } from './components/muse/MuseLibraryWorkspace';
import { EditorTab, MuseEditorWorkspace } from './components/muse/MuseEditorWorkspace';
import { MuseErrorBoundary } from './components/muse/MuseErrorBoundary';
import { MuseStateNotice } from './components/muse/MuseStateNotice';
import {
  GlobalSearchResultItem,
  MuseGlobalSearchModal,
  MuseShortcutsModal,
  isEditableTarget,
} from './components/muse/MuseGlobalModals';
import { CommandItem, CommandPalette, NotificationItem, Toast } from './components/ds/Overlays';
import { Button } from './components/ds/Button';
import type { TaskItem, TaskPriority } from './components/ds/Tasks';
import type { LogoVariantId } from './components/ds/Brand';

const ComponentsView = React.lazy(() =>
  import('./components/ComponentsView').then((m) => ({ default: m.ComponentsView })),
);
const DesignSystemView = React.lazy(() =>
  import('./components/DesignSystemView').then((m) => ({ default: m.DesignSystemView })),
);

const MEDIA_TABS: MediaTab[] = ['download', 'collection', 'player'];
const LIBRARY_TABS: LibraryTab[] = ['inspiration', 'assets', 'brand'];
const EDITOR_TABS: EditorTab[] = ['analyze', 'plan', 'timeline', 'export'];

interface ParsedRoute {
  primary: MusePrimarySection;
  mediaTab?: MediaTab;
  libraryTab?: LibraryTab;
  editorTab?: EditorTab;
  systemView: SystemViewMode;
  invalidPath: string | null;
}

function parseHashRoute(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { primary: 'media', mediaTab: 'collection', systemView: 'none', invalidPath: null };
  }
  const [section, sub] = cleaned.toLowerCase().split('/').filter(Boolean);

  if (section === 'media') {
    if (!sub || (MEDIA_TABS as string[]).includes(sub)) {
      return {
        primary: 'media',
        mediaTab: (sub as MediaTab) ?? 'collection',
        systemView: 'none',
        invalidPath: null,
      };
    }
    return { primary: 'media', systemView: 'none', invalidPath: cleaned };
  }

  if (section === 'library') {
    if (!sub || (LIBRARY_TABS as string[]).includes(sub)) {
      return {
        primary: 'library',
        libraryTab: (sub as LibraryTab) ?? 'inspiration',
        systemView: 'none',
        invalidPath: null,
      };
    }
    return { primary: 'library', systemView: 'none', invalidPath: cleaned };
  }

  if (section === 'editor') {
    if (!sub || (EDITOR_TABS as string[]).includes(sub)) {
      return {
        primary: 'editor',
        editorTab: (sub as EditorTab) ?? 'analyze',
        systemView: 'none',
        invalidPath: null,
      };
    }
    return { primary: 'editor', systemView: 'none', invalidPath: cleaned };
  }

  if (section === 'system') {
    if (!sub || sub === 'components') {
      return { primary: 'media', systemView: 'components', invalidPath: null };
    }
    if (sub === 'tokens' || sub === 'system') {
      return { primary: 'media', systemView: 'system', invalidPath: null };
    }
    return { primary: 'media', systemView: 'none', invalidPath: cleaned };
  }

  return { primary: 'media', systemView: 'none', invalidPath: cleaned };
}

function buildHashRoute(
  primary: MusePrimarySection,
  mediaTab: MediaTab,
  libraryTab: LibraryTab,
  editorTab: EditorTab,
  systemView: SystemViewMode,
): string {
  if (systemView === 'components') return '#/system/components';
  if (systemView === 'system') return '#/system/tokens';
  if (primary === 'media') return `#/media/${mediaTab}`;
  if (primary === 'library') return `#/library/${libraryTab}`;
  return `#/editor/${editorTab}`;
}

function getInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem('studio-pastel-theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function getInitialSurface(): SurfaceStyle {
  try {
    return localStorage.getItem('studio-pastel-surface') === 'outlined' ? 'outlined' : 'borderless';
  } catch {
    return 'borderless';
  }
}

interface ToastState {
  message: string;
  tone?: 'success' | 'info' | 'warning' | 'error';
  canUndo?: boolean;
}

interface WorkspaceSnapshot {
  label: string;
  brollClips: BrollClip[];
  libraryAssets: DemoCreativeAsset[];
  boards: DemoInspirationBoard[];
  brands: DemoBrandProfile[];
  activeBrandId: string;
  downloadJobs: DemoDownloadJob[];
  attachedMediaIds: string[];
  attachedAssetNames: string[];
  editorRefs: string[];
  logoVariant: LogoVariantId;
  editorColors: string[];
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [surfaceStyle, setSurfaceStyle] = useState<SurfaceStyle>(getInitialSurface);

  // Initial route read from URL hash (SSR-safe)
  const initialRoute = useMemo<ParsedRoute>(() => {
    if (typeof window === 'undefined') {
      return { primary: 'media', mediaTab: 'collection', systemView: 'none', invalidPath: null };
    }
    return parseHashRoute(window.location.hash);
  }, []);

  // Muse Space Navigation (Preserved per section across switches + synced with URL hash)
  const [primary, setPrimary] = useState<MusePrimarySection>(initialRoute.primary);
  const [mediaTab, setMediaTab] = useState<MediaTab>(initialRoute.mediaTab ?? 'collection');
  const [libraryTab, setLibraryTab] = useState<LibraryTab>(initialRoute.libraryTab ?? 'inspiration');
  const [editorTab, setEditorTab] = useState<EditorTab>(initialRoute.editorTab ?? 'analyze');
  const [systemView, setSystemView] = useState<SystemViewMode>(initialRoute.systemView);
  const [invalidRoute, setInvalidRoute] = useState<string | null>(initialRoute.invalidPath);

  // Shared Cross-Workspace Resource Context (Separated Mock Data Layer)
  const projectTitle = '5 ways i use AI as a content creator';
  const [brollClips, setBrollClips] = useState<BrollClip[]>(INITIAL_BROLL_CLIPS);
  const [collections] = useState(INITIAL_COLLECTIONS);
  const [duplicates] = useState<DuplicateGroup[]>(INITIAL_DUPLICATES);
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(INITIAL_BROLL_CLIPS[0]?.id ?? null);
  const [recentMediaIds, setRecentMediaIds] = useState<string[]>(
    INITIAL_BROLL_CLIPS[0] ? [INITIAL_BROLL_CLIPS[0].id] : [],
  );

  // Download Queue, Assets, Inspiration Boards & Multi-Brand State
  const [downloadJobs, setDownloadJobs] = useState<DemoDownloadJob[]>(createInitialDownloadJobs);
  const [libraryAssets, setLibraryAssets] = useState<DemoCreativeAsset[]>(() =>
    createInitialAssets(INITIAL_BROLL_CLIPS),
  );
  const [boards, setBoards] = useState<DemoInspirationBoard[]>(() =>
    createInitialInspirationBoards(INITIAL_BROLL_CLIPS),
  );
  const [activeBoardId, setActiveBoardId] = useState<string>('board-autumn');
  const [brands, setBrands] = useState<DemoBrandProfile[]>(createInitialBrandProfiles);
  const [activeBrandId, setActiveBrandId] = useState<string>('brand-muse-v24');

  const [selectedAssetId, setSelectedAssetId] = useState<string | null>('la-1');
  const [attachedMediaIds, setAttachedMediaIds] = useState<string[]>(
    INITIAL_BROLL_CLIPS[0] ? [INITIAL_BROLL_CLIPS[0].id] : [],
  );
  const [attachedAssetNames, setAttachedAssetNames] = useState<string[]>(['hero-desk-daylight.jpg']);
  const [editorRefs, setEditorRefs] = useState<string[]>(['mr-1']);
  const [logoVariant, setLogoVariant] = useState<LogoVariantId>('primary');
  const [editorColors, setEditorColors] = useState<string[]>(['c1', 'c2']);

  // Global Contextual Sheets, Search, Command Palette, Shortcuts & Notifications
  const [aiOpen, setAiOpen] = useState(false);
  const [tasksOpen, setTasksOpen] = useState(false);
  const [tasks, setTasks] = useState<TaskItem[]>(createInitialTasks);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [recentCommandIds, setRecentCommandIds] = useState<string[]>([]);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [recentSearchQueries, setRecentSearchQueries] = useState<string[]>(['daylight', 'contrast']);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(createInitialNotifications);
  const [alertDismissed, setAlertDismissed] = useState(false);

  // Undo / Redo Snapshot Stack
  const [undoStack, setUndoStack] = useState<WorkspaceSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<WorkspaceSnapshot[]>([]);
  const latestSnapshotRef = useRef<Omit<WorkspaceSnapshot, 'label'>>({
    brollClips,
    libraryAssets,
    boards,
    brands,
    activeBrandId,
    downloadJobs,
    attachedMediaIds,
    attachedAssetNames,
    editorRefs,
    logoVariant,
    editorColors,
  });
  latestSnapshotRef.current = {
    brollClips,
    libraryAssets,
    boards,
    brands,
    activeBrandId,
    downloadJobs,
    attachedMediaIds,
    attachedAssetNames,
    editorRefs,
    logoVariant,
    editorColors,
  };

  // Lightweight toast state
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync URL hash when navigation state changes (only when not displaying an invalid route)
  useEffect(() => {
    if (invalidRoute) return;
    const targetHash = buildHashRoute(primary, mediaTab, libraryTab, editorTab, systemView);
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [primary, mediaTab, libraryTab, editorTab, systemView, invalidRoute]);

  // Listen to browser back / forward navigation
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      setInvalidRoute(parsed.invalidPath);
      setSystemView(parsed.systemView);
      setPrimary(parsed.primary);
      if (parsed.mediaTab) setMediaTab(parsed.mediaTab);
      if (parsed.libraryTab) setLibraryTab(parsed.libraryTab);
      if (parsed.editorTab) setEditorTab(parsed.editorTab);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('studio-pastel-theme', theme);
    } catch {
      // Ignore storage errors inside restricted iframes
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.surface = surfaceStyle;
    try {
      localStorage.setItem('studio-pastel-surface', surfaceStyle);
    } catch {
      // Ignore storage errors inside restricted iframes
    }
  }, [surfaceStyle]);

  const showToast = useCallback(
    (message: string, opts?: { tone?: 'success' | 'info' | 'warning' | 'error'; canUndo?: boolean }) => {
      setToast({ message, tone: opts?.tone ?? 'success', canUndo: opts?.canUndo });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), opts?.canUndo ? 3600 : 2400);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const recordUndoSnapshot = useCallback((label: string) => {
    const cur = latestSnapshotRef.current;
    const snap: WorkspaceSnapshot = { label, ...cur };
    setUndoStack((prev) => [...prev.slice(-19), snap]);
    setRedoStack([]);
  }, []);

  const applySnapshot = useCallback((snap: WorkspaceSnapshot) => {
    setBrollClips(snap.brollClips);
    setLibraryAssets(snap.libraryAssets);
    setBoards(snap.boards);
    setBrands(snap.brands);
    setActiveBrandId(snap.activeBrandId);
    setDownloadJobs(snap.downloadJobs);
    setAttachedMediaIds(snap.attachedMediaIds);
    setAttachedAssetNames(snap.attachedAssetNames);
    setEditorRefs(snap.editorRefs);
    setLogoVariant(snap.logoVariant);
    setEditorColors(snap.editorColors);
  }, []);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prevSnap = undoStack[undoStack.length - 1];
    const currentAsRedo: WorkspaceSnapshot = { label: prevSnap.label, ...latestSnapshotRef.current };
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r.slice(-19), currentAsRedo]);
    applySnapshot(prevSnap);
    showToast(`Undid: ${prevSnap.label}`, { tone: 'info' });
  }, [undoStack, applySnapshot, showToast]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const nextSnap = redoStack[redoStack.length - 1];
    const currentAsUndo: WorkspaceSnapshot = { label: nextSnap.label, ...latestSnapshotRef.current };
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u.slice(-19), currentAsUndo]);
    applySnapshot(nextSnap);
    showToast(`Redid: ${nextSnap.label}`, { tone: 'info' });
  }, [redoStack, applySnapshot, showToast]);

  // Safe frontend-only ticker for active demo download jobs
  const hasActiveDownloads = downloadJobs.some((j) => j.state === 'downloading');
  useEffect(() => {
    if (!hasActiveDownloads) return;
    const id = window.setInterval(() => {
      setDownloadJobs((prev) =>
        prev.map((job) => {
          if (job.state !== 'downloading') return job;
          const next = Math.min(100, job.progress + 9);
          if (next >= 100) {
            return { ...job, progress: 100, state: 'done', eta: undefined, speed: undefined };
          }
          const remSec = Math.max(1, Math.ceil((100 - next) / 12));
          return { ...job, progress: next, eta: `${remSec}s` };
        }),
      );
    }, 850);
    return () => window.clearInterval(id);
  }, [hasActiveDownloads]);

  // Safe frontend-only ticker for running/retrying demo tasks
  const hasActiveTasks = tasks.some((t) => t.state === 'running' || t.state === 'retrying');
  useEffect(() => {
    if (!hasActiveTasks) return;
    const id = window.setInterval(() => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.state !== 'running' && t.state !== 'retrying') return t;
          const next = Math.min(100, t.progress + 6);
          if (next >= 100) {
            return {
              ...t,
              state: 'completed',
              progress: 100,
              eta: undefined,
              completedAt: 'Just now',
              steps: t.steps?.map((s) => ({ ...s, status: 'done' as const })),
            };
          }
          return {
            ...t,
            state: 'running',
            progress: next,
            eta: `${Math.max(1, Math.ceil((100 - next) / 8))}s`,
          };
        }),
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [hasActiveTasks]);

  const recordMediaVisit = useCallback((id: string) => {
    setRecentMediaIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 6));
  }, []);

  const handleToggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    showToast(next === 'light' ? 'Light Mode' : 'Dark Studio', { tone: 'info' });
  }, [theme, showToast]);

  const handleSurfaceChange = useCallback(
    (next: SurfaceStyle) => {
      if (next === surfaceStyle) return;
      setSurfaceStyle(next);
      showToast(next === 'borderless' ? 'Borderless surfaces' : 'Outlined surfaces', { tone: 'info' });
    },
    [surfaceStyle, showToast],
  );

  const handleToggleFavorite = (clipId: string) => {
    const target = brollClips.find((clip) => clip.id === clipId);
    if (!target) return;
    const nextFav = !target.favorite;
    setBrollClips((prev) =>
      prev.map((clip) => (clip.id === clipId ? { ...clip, favorite: nextFav } : clip)),
    );
    showToast(nextFav ? `Saved "${target.title}"` : 'Removed from favorites');
  };

  const handleRemoveClips = (ids: string[]) => {
    recordUndoSnapshot(`Remove ${ids.length} clip(s)`);
    const removeSet = new Set(ids);
    setBrollClips((prev) => prev.filter((c) => !removeSet.has(c.id)));
    setAttachedMediaIds((prev) => prev.filter((id) => !removeSet.has(id)));
    if (selectedMediaId && removeSet.has(selectedMediaId)) {
      setSelectedMediaId(null);
    }
    showToast(`Removed ${ids.length} clip(s) from session`, { tone: 'warning', canUndo: true });
  };

  const handleDuplicateClip = (clip: BrollClip) => {
    recordUndoSnapshot(`Duplicate "${clip.title}"`);
    const copy: BrollClip = {
      ...clip,
      id: `${clip.id}-copy-${Date.now().toString(36).slice(-3)}`,
      title: `${clip.title} (Copy)`,
      usedCount: 0,
      recorded: 'Just now',
    };
    setBrollClips((prev) => [copy, ...prev]);
    setSelectedMediaId(copy.id);
    showToast(`Duplicated "${clip.title}"`, { canUndo: true });
  };

  const handleOpenCompletedDownload = (job: DemoDownloadJob) => {
    const existing = brollClips.find(
      (c) => c.title.toLowerCase() === job.title.toLowerCase() || c.id === `clip-${job.id}`,
    );
    if (existing) {
      setSelectedMediaId(existing.id);
      recordMediaVisit(existing.id);
    } else {
      const newClip: BrollClip = {
        id: `clip-${job.id}`,
        title: job.title,
        description: `Imported from Download Queue (${job.url})`,
        duration: job.quality === 'Audio' ? '00:32' : '00:16',
        tags: ['laptop'],
        image: brollClips[0]?.image ?? '',
        usedCount: 0,
        favorite: false,
        accountId: 'acc-maya',
        resolution: job.quality === 'Audio' ? 'Audio M4A' : job.quality,
        fileSize: job.size,
        recorded: job.createdAt || 'Just now',
      };
      recordUndoSnapshot(`Open download "${job.title}" in Collection`);
      setBrollClips((prev) => [newClip, ...prev]);
      setSelectedMediaId(newClip.id);
      recordMediaVisit(newClip.id);
    }
    setInvalidRoute(null);
    setSystemView('none');
    setPrimary('media');
    setMediaTab('collection');
    showToast(`Opened "${job.title}" in Collection`);
  };

  const handleAttachMediaToEditor = (id: string) => {
    recordUndoSnapshot('Attach Media to Editor');
    setAttachedMediaIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setInvalidRoute(null);
    setSystemView('none');
    setPrimary('editor');
    showToast('Attached Media to Editor workspace', { canUndo: true });
  };

  const handleAttachManyToEditor = (ids: string[]) => {
    recordUndoSnapshot(`Attach ${ids.length} Media clip(s)`);
    setAttachedMediaIds((prev) => Array.from(new Set([...prev, ...ids])));
    setInvalidRoute(null);
    setSystemView('none');
    setPrimary('editor');
    showToast(`Attached ${ids.length} Media clip(s) to Editor`, { canUndo: true });
  };

  const handleUseAssetInEditor = (name: string) => {
    recordUndoSnapshot(`Attach "${name}" to Editor`);
    setAttachedAssetNames((prev) => (prev.includes(name) ? prev : [...prev, name]));
    setInvalidRoute(null);
    setSystemView('none');
    setPrimary('editor');
    showToast(`Attached "${name}" to Editor workspace`, { canUndo: true });
  };

  const handleTaskAction = (action: string, task: TaskItem) => {
    const appendEvent = (
      existing: TaskItem['timeline'],
      label: string,
      tone: 'neutral' | 'pink' | 'mint' | 'peach' | 'danger',
    ) => [
      ...(existing ?? []),
      { id: `ev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`, label, time: 'Just now', tone },
    ];

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== task.id) return t;
        if (action === 'pause') {
          return { ...t, state: 'paused', timeline: appendEvent(t.timeline, 'Paused by creator', 'peach') };
        }
        if (action === 'resume') {
          return { ...t, state: 'running', timeline: appendEvent(t.timeline, 'Resumed execution', 'pink') };
        }
        if (action === 'cancel') {
          return { ...t, state: 'cancelled', eta: undefined, timeline: appendEvent(t.timeline, 'Cancelled by creator', 'neutral') };
        }
        if (action === 'retry') {
          return {
            ...t,
            state: 'running',
            progress: Math.max(15, t.progress),
            errorSummary: undefined,
            retryAttempt: (t.retryAttempt ?? 0) + 1,
            timeline: appendEvent(t.timeline, 'Retry started (Demo)', 'pink'),
          };
        }
        if (action === 'restart') {
          return {
            ...t,
            state: 'running',
            progress: 12,
            completedAt: undefined,
            timeline: appendEvent(t.timeline, 'Restarted from beginning', 'pink'),
          };
        }
        if (action === 'approve') {
          return {
            ...t,
            state: 'completed',
            progress: 100,
            completedAt: 'Just now',
            steps: t.steps?.map((s) => ({ ...s, status: 'done' as const })),
            timeline: appendEvent(t.timeline, 'Approved by creator', 'mint'),
          };
        }
        return t;
      }),
    );
    showToast(`Task "${task.title}": ${action} (Demo)`);
  };

  const handleTaskPriorityChange = (id: string, p: TaskPriority) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, priority: p } : t)));
    showToast(`Updated task priority to ${p}`);
  };

  const handleAddTask = (task: TaskItem) => {
    setTasks((prev) => [task, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Task queued: ${task.title}`,
        detail: `${task.tool} · ${task.priority} priority`,
        time: 'Just now',
        unread: true,
        tone: 'info',
        actionLabel: 'Inspect Tasks',
      },
      ...prev,
    ]);
    showToast(`Created task "${task.title}"`);
  };

  const handleSelectNotification = (item: NotificationItem) => {
    setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n)));
    setInvalidRoute(null);
    setSystemView('none');
    const lbl = (item.actionLabel ?? item.title).toLowerCase();
    if (lbl.includes('download')) {
      setPrimary('media');
      setMediaTab('download');
    } else if (lbl.includes('brand')) {
      setPrimary('library');
      setLibraryTab('brand');
    } else if (lbl.includes('inspiration')) {
      setPrimary('library');
      setLibraryTab('inspiration');
    } else if (lbl.includes('export')) {
      setPrimary('editor');
      setEditorTab('export');
    } else {
      setTasksOpen(true);
    }
  };

  const selectedMedia = brollClips.find((c) => c.id === selectedMediaId);
  const selectedAsset = libraryAssets.find((a) => a.id === selectedAssetId);
  const activeBoard = boards.find((b) => b.id === activeBoardId) ?? boards[0];
  const activeBrand = brands.find((b) => b.id === activeBrandId) ?? brands[0];
  const allSharedRefs = useMemo(() => boards.flatMap((b) => b.items), [boards]);
  const activeTaskBadgeCount = tasks.filter((t) =>
    ['running', 'preparing', 'retrying', 'waiting-for-approval', 'queued', 'paused'].includes(t.state),
  ).length;

  const anyOverlayOpen = aiOpen || tasksOpen || commandPaletteOpen || globalSearchOpen || shortcutsOpen;

  // Guarded Global Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (mod && key === 'k') {
        e.preventDefault();
        setGlobalSearchOpen(false);
        setShortcutsOpen(false);
        setCommandPaletteOpen((v) => !v);
        return;
      }

      if (mod && key === 'z' && !isEditableTarget(e.target)) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if (mod && key === 'y' && !isEditableTarget(e.target)) {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (isEditableTarget(e.target) || anyOverlayOpen) return;

      if (e.key === '/' && !mod && !e.altKey) {
        e.preventDefault();
        setGlobalSearchOpen(true);
        return;
      }

      if (e.key === '?' && !mod && !e.altKey) {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
        return;
      }

      if (e.altKey && !mod) {
        if (e.key === '1') {
          e.preventDefault();
          setInvalidRoute(null);
          setSystemView('none');
          setPrimary('media');
        } else if (e.key === '2') {
          e.preventDefault();
          setInvalidRoute(null);
          setSystemView('none');
          setPrimary('library');
        } else if (e.key === '3') {
          e.preventDefault();
          setInvalidRoute(null);
          setSystemView('none');
          setPrimary('editor');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anyOverlayOpen, handleUndo, handleRedo]);

  const commands = useMemo<CommandItem[]>(() => {
    const jump = (nextPrimary: MusePrimarySection, nextTab?: string) => {
      setInvalidRoute(null);
      setSystemView('none');
      setPrimary(nextPrimary);
      if (nextPrimary === 'media' && nextTab) setMediaTab(nextTab as MediaTab);
      if (nextPrimary === 'library' && nextTab) setLibraryTab(nextTab as LibraryTab);
      if (nextPrimary === 'editor' && nextTab) setEditorTab(nextTab as EditorTab);
    };

    return [
      {
        id: 'cmd-media-download',
        label: 'Media · Download & Sources',
        group: 'Navigation',
        description: 'Inspect links, manage media sources, and track demo downloads.',
        shortcut: ['Alt', '1'],
        icon: <PlayCircleIcon className="h-4 w-4" />,
        onSelect: () => jump('media', 'download'),
      },
      {
        id: 'cmd-media-collection',
        label: 'Media · Collection Grid',
        group: 'Navigation',
        description: 'Browse B-roll library, compare clips, or review duplicates.',
        icon: <PlayCircleIcon className="h-4 w-4" />,
        onSelect: () => jump('media', 'collection'),
      },
      {
        id: 'cmd-media-player',
        label: 'Media · Video Player & Waveform',
        group: 'Navigation',
        description: 'Review playback, scene markers, and clip bookmarks.',
        icon: <PlayCircleIcon className="h-4 w-4" />,
        onSelect: () => jump('media', 'player'),
      },
      {
        id: 'cmd-lib-inspiration',
        label: 'Library · Inspiration Boards',
        group: 'Navigation',
        description: 'Explore moodboards, palette extractions, and visual comparisons.',
        shortcut: ['Alt', '2'],
        icon: <LayersIcon className="h-4 w-4" />,
        onSelect: () => jump('library', 'inspiration'),
      },
      {
        id: 'cmd-lib-assets',
        label: 'Library · Creative Assets',
        group: 'Navigation',
        description: 'Browse media, design masters, fonts, and brand kits.',
        icon: <Folder2Icon className="h-4 w-4" />,
        onSelect: () => jump('library', 'assets'),
      },
      {
        id: 'cmd-lib-brand',
        label: 'Library · Brand Kit & Rules',
        group: 'Navigation',
        description: `Switch between brand kits (${activeBrand.name}) and approve suggestions.`,
        icon: <PaletteIcon className="h-4 w-4" />,
        onSelect: () => jump('library', 'brand'),
      },
      {
        id: 'cmd-editor-analyze',
        label: 'Editor · Analyze Footage',
        group: 'Navigation',
        description: 'Review transcript cues and attach media or references.',
        shortcut: ['Alt', '3'],
        icon: <ClapperboardPlayIcon className="h-4 w-4" />,
        onSelect: () => jump('editor', 'analyze'),
      },
      {
        id: 'cmd-editor-plan',
        label: 'Editor · Creative Plan',
        group: 'Navigation',
        description: 'Reorder story beats and assign Media, Assets, or Brand styles.',
        icon: <ClapperboardPlayIcon className="h-4 w-4" />,
        onSelect: () => jump('editor', 'plan'),
      },
      {
        id: 'cmd-editor-timeline',
        label: 'Editor · Timeline Shell',
        group: 'Navigation',
        description: 'Scrub playhead, split at playhead, and trim or extend blocks.',
        icon: <ClapperboardPlayIcon className="h-4 w-4" />,
        onSelect: () => jump('editor', 'timeline'),
      },
      {
        id: 'cmd-editor-export',
        label: 'Editor · Export Settings',
        group: 'Navigation',
        description: 'Pick an export preset, verify checklist, and preview export.',
        icon: <ClapperboardPlayIcon className="h-4 w-4" />,
        onSelect: () => jump('editor', 'export'),
      },
      {
        id: 'cmd-global-search',
        label: 'Open Global Search',
        group: 'Workspace Tools',
        description: 'Search across Media, Assets, Inspiration, Brands, Projects, and Tasks.',
        shortcut: ['/'],
        icon: <MagnifierIcon className="h-4 w-4" />,
        onSelect: () => setGlobalSearchOpen(true),
      },
      {
        id: 'cmd-open-tasks',
        label: 'Open Tasks Queue',
        group: 'Workspace Tools',
        description: `View active, queued, completed, or failed demo tasks (${activeTaskBadgeCount}).`,
        icon: <ChecklistMinimalisticIcon className="h-4 w-4" />,
        onSelect: () => setTasksOpen(true),
      },
      {
        id: 'cmd-open-ai',
        label: 'Open Contextual AI Panel',
        group: 'Workspace Tools',
        description: 'Preview context-aware AI suggestions and approval flows.',
        icon: <StarsMinimalisticIcon className="h-4 w-4" />,
        onSelect: () => setAiOpen(true),
      },
      {
        id: 'cmd-shortcuts',
        label: 'View Keyboard Shortcuts',
        group: 'Workspace Tools',
        description: 'Browse all global, selection, and video player shortcuts.',
        shortcut: ['?'],
        icon: <QuestionCircleIcon className="h-4 w-4" />,
        onSelect: () => setShortcutsOpen(true),
      },
      ...(undoStack.length > 0
        ? [
            {
              id: 'cmd-undo',
              label: `Undo: ${undoStack[undoStack.length - 1].label}`,
              group: 'History',
              shortcut: ['⌘', 'Z'],
              icon: <UndoLeftIcon className="h-4 w-4" />,
              onSelect: handleUndo,
            },
          ]
        : []),
      ...(redoStack.length > 0
        ? [
            {
              id: 'cmd-redo',
              label: `Redo: ${redoStack[redoStack.length - 1].label}`,
              group: 'History',
              shortcut: ['⌘', '⇧', 'Z'],
              icon: <UndoRightIcon className="h-4 w-4" />,
              onSelect: handleRedo,
            },
          ]
        : []),
      {
        id: 'cmd-toggle-theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Studio',
        group: 'Appearance',
        description: 'Toggle global Studio Pastel light or dark canvas.',
        icon: theme === 'dark' ? <Sun2Icon className="h-4 w-4" /> : <MoonStarsIcon className="h-4 w-4" />,
        onSelect: handleToggleTheme,
      },
      {
        id: 'cmd-toggle-surface',
        label: surfaceStyle === 'borderless' ? 'Use Outlined Surfaces' : 'Use Borderless Surfaces',
        group: 'Appearance',
        description: 'Switch between Silky Matte Borderless and Crisp 1px Outlined surfaces.',
        icon: <CommandIcon className="h-4 w-4" />,
        onSelect: () => handleSurfaceChange(surfaceStyle === 'borderless' ? 'outlined' : 'borderless'),
      },
      {
        id: 'cmd-ui-kit',
        label: 'Open UI Kit & Design Tokens',
        group: 'Design System',
        description: 'Inspect live components, typography, and Studio Pastel tokens.',
        icon: <Widget5Icon className="h-4 w-4" />,
        onSelect: () => {
          setInvalidRoute(null);
          setSystemView('components');
        },
      },
    ];
  }, [
    activeBrand.name,
    activeTaskBadgeCount,
    undoStack,
    redoStack,
    handleUndo,
    handleRedo,
    theme,
    handleToggleTheme,
    surfaceStyle,
    handleSurfaceChange,
  ]);

  const handleGlobalSearchNavigate = (item: GlobalSearchResultItem) => {
    setInvalidRoute(null);
    setSystemView('none');
    if (item.category === 'media') {
      setSelectedMediaId(item.id);
      recordMediaVisit(item.id);
      setPrimary('media');
      setMediaTab('collection');
    } else if (item.category === 'assets') {
      setSelectedAssetId(item.id);
      setPrimary('library');
      setLibraryTab('assets');
    } else if (item.category === 'inspiration') {
      const [boardId] = item.id.split('::');
      if (boardId) setActiveBoardId(boardId);
      setPrimary('library');
      setLibraryTab('inspiration');
    } else if (item.category === 'brands') {
      setActiveBrandId(item.id);
      setPrimary('library');
      setLibraryTab('brand');
    } else if (item.category === 'projects') {
      setPrimary('editor');
      setEditorTab('analyze');
    } else if (item.category === 'tasks') {
      setTasksOpen(true);
    }
    showToast(`Jumped to "${item.title}"`, { tone: 'info' });
  };

  const failedJob = downloadJobs.find((j) => j.state === 'failed');
  const pendingBrandIssue = activeBrand.issues.find(
    (i) => i.status !== 'approved' && i.status !== 'rejected',
  );

  const alertBanner =
    !alertDismissed && systemView === 'none' && (failedJob || pendingBrandIssue) ? (
      <div className="px-4 sm:px-6 pt-3 max-w-[1440px] mx-auto w-full">
        <div className="sq-card bg-[#FEF6EC] dark:bg-[#241B14] border border-[#FCD5B5]/80 dark:border-[#FCD5B5]/25 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-7 w-7 items-center justify-center sq-chip bg-[#FCD5B5] text-[#141416] shrink-0">
              <DangerTriangleIcon className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <div className="min-w-0 text-[12px]">
              <span className="font-semibold text-[#141416] dark:text-[#F5F5F7]">
                {failedJob ? 'Queue needs attention:' : `${activeBrand.name} awaits approval:`}
              </span>{' '}
              <span className="text-[#60605E] dark:text-[#C4BEB6]">
                {failedJob
                  ? `${failedJob.title} failed (${failedJob.errorReason ?? 'Demo failure state'})`
                  : `"${pendingBrandIssue?.title}" requires human sign-off.`}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              size="sm"
              variant="soft"
              onClick={() => {
                setInvalidRoute(null);
                setSystemView('none');
                if (failedJob) {
                  setPrimary('media');
                  setMediaTab('download');
                } else {
                  setPrimary('library');
                  setLibraryTab('brand');
                }
              }}
            >
              {failedJob ? 'Inspect Queue' : 'Review Brand'}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAlertDismissed(true)}>
              Dismiss
            </Button>
          </div>
        </div>
      </div>
    ) : null;

  const activeSecondary =
    systemView !== 'none'
      ? systemView
      : primary === 'media'
        ? mediaTab
        : primary === 'library'
          ? libraryTab
          : editorTab;

  const loadingFallback = (
    <div className="p-4 sm:p-6 max-w-[920px] mx-auto w-full">
      <MuseStateNotice kind="loading" title="Loading UI Kit..." />
    </div>
  );

  const renderMainContent = () => {
    if (invalidRoute) {
      return (
        <div className="p-4 sm:p-6 max-w-[760px] mx-auto w-full">
          <MuseStateNotice
            kind="error"
            title="Workspace route not found"
            description={`The route "#/${invalidRoute}" is not valid in Muse Space. Your workspace state is safe.`}
            actionLabel="Go to Media"
            onAction={() => {
              setInvalidRoute(null);
              setSystemView('none');
              setPrimary('media');
              setMediaTab('collection');
            }}
          />
        </div>
      );
    }

    if (systemView === 'components') {
      return (
        <Suspense fallback={loadingFallback}>
          <ComponentsView
            theme={theme}
            surfaceStyle={surfaceStyle}
            brollClips={brollClips}
            collections={collections}
            onToggleTheme={handleToggleTheme}
            onSurfaceChange={handleSurfaceChange}
            onToast={showToast}
          />
        </Suspense>
      );
    }

    if (systemView === 'system') {
      return (
        <Suspense fallback={loadingFallback}>
          <DesignSystemView
            theme={theme}
            surfaceStyle={surfaceStyle}
            onToggleTheme={handleToggleTheme}
            onSurfaceChange={handleSurfaceChange}
            onOpenComponents={() => setSystemView('components')}
            onToast={showToast}
          />
        </Suspense>
      );
    }

    if (primary === 'media') {
      return (
        <MuseMediaWorkspace
          tab={mediaTab}
          clips={brollClips}
          duplicates={duplicates}
          selectedMediaId={selectedMediaId}
          recentMediaIds={recentMediaIds}
          downloadJobs={downloadJobs}
          onDownloadJobsChange={setDownloadJobs}
          onOpenCompletedDownload={handleOpenCompletedDownload}
          onSelectMedia={(id) => {
            setSelectedMediaId(id);
            recordMediaVisit(id);
          }}
          onOpenPlayer={(id) => {
            setSelectedMediaId(id);
            recordMediaVisit(id);
            setMediaTab('player');
          }}
          onToggleFavorite={handleToggleFavorite}
          onRemoveClips={handleRemoveClips}
          onDuplicateClip={handleDuplicateClip}
          onAttachToEditor={handleAttachMediaToEditor}
          onAttachManyToEditor={handleAttachManyToEditor}
          shortcutsDisabled={anyOverlayOpen}
          onToast={showToast}
        />
      );
    }

    if (primary === 'library') {
      return (
        <MuseLibraryWorkspace
          tab={libraryTab}
          brollClips={brollClips}
          selectedAssetId={selectedAssetId}
          sharedAssets={libraryAssets}
          onSharedAssetsChange={setLibraryAssets}
          boards={boards}
          onBoardsChange={setBoards}
          activeBoardId={activeBoardId}
          onActiveBoardChange={setActiveBoardId}
          brands={brands}
          onBrandsChange={setBrands}
          activeBrandId={activeBrandId}
          onActiveBrandChange={setActiveBrandId}
          logoVariant={logoVariant}
          onLogoVariantChange={setLogoVariant}
          onSelectAsset={setSelectedAssetId}
          onUseAssetInEditor={handleUseAssetInEditor}
          onRecordUndoSnapshot={recordUndoSnapshot}
          shortcutsDisabled={anyOverlayOpen}
          onToast={showToast}
        />
      );
    }

    return (
      <MuseEditorWorkspace
        tab={editorTab}
        projectTitle={projectTitle}
        clips={brollClips}
        sharedAssets={libraryAssets}
        sharedRefs={allSharedRefs}
        attachedMediaIds={attachedMediaIds}
        attachedAssetNames={attachedAssetNames}
        pickedRefs={editorRefs}
        onPickedRefsChange={setEditorRefs}
        pickedLogo={logoVariant}
        onPickedLogoChange={setLogoVariant}
        pickedColors={editorColors}
        onPickedColorsChange={setEditorColors}
        onAttachMedia={setAttachedMediaIds}
        onAttachAssetNames={setAttachedAssetNames}
        onAttachAssetName={(name) => {
          setAttachedAssetNames((prev) => (prev.includes(name) ? prev : [...prev, name]));
          showToast(`Attached "${name}"`);
        }}
        onGoToMedia={() => {
          setPrimary('media');
          setMediaTab('collection');
        }}
        onGoToLibrary={() => {
          setPrimary('library');
          setLibraryTab('inspiration');
        }}
        onRecordUndoSnapshot={recordUndoSnapshot}
        onExportPreviewDone={(summary) => {
          setNotifications((prev) => [
            {
              id: `notif-${Date.now()}`,
              title: 'Export preview generated',
              detail: summary,
              time: 'Just now',
              unread: true,
              tone: 'success',
              actionLabel: 'Open Export',
            },
            ...prev,
          ]);
        }}
        onToast={showToast}
      />
    );
  };

  const resetScope = () => {
    setInvalidRoute(null);
    setSystemView('none');
  };

  return (
    <MuseErrorBoundary scopeLabel="Muse Space" onReset={resetScope}>
      <MuseShell
        primary={primary}
        mediaTab={mediaTab}
        libraryTab={libraryTab}
        editorTab={editorTab}
        systemView={systemView}
        theme={theme}
        projectTitle={projectTitle}
        taskCount={activeTaskBadgeCount}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        notifications={notifications}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onOpenSearch={() => setGlobalSearchOpen(true)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onMarkAllNotificationsRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
        }
        onClearNotifications={() => setNotifications([])}
        onSelectNotification={handleSelectNotification}
        alertBanner={alertBanner}
        onPrimaryChange={(next) => {
          setInvalidRoute(null);
          setPrimary(next);
        }}
        onMediaTabChange={(tab) => {
          setInvalidRoute(null);
          setMediaTab(tab);
        }}
        onLibraryTabChange={(tab) => {
          setInvalidRoute(null);
          setLibraryTab(tab);
        }}
        onEditorTabChange={(tab) => {
          setInvalidRoute(null);
          setEditorTab(tab);
        }}
        onSystemViewChange={(view) => {
          setInvalidRoute(null);
          setSystemView(view);
        }}
        onToggleTheme={handleToggleTheme}
        onOpenTasks={() => setTasksOpen(true)}
        onOpenAi={() => setAiOpen(true)}
      >
        <MuseErrorBoundary
          key={systemView !== 'none' ? `sys-${systemView}` : `${primary}-${activeSecondary}`}
          scopeLabel={systemView !== 'none' ? 'UI Kit' : primary}
          onReset={resetScope}
        >
          {renderMainContent()}
        </MuseErrorBoundary>
      </MuseShell>

      <MuseAiSheet
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        context={{
          primary,
          sectionLabel: systemView !== 'none' ? 'UI Kit' : undefined,
          secondary: activeSecondary,
          projectTitle,
          selectedMediaTitle: systemView === 'none' && primary === 'media' ? selectedMedia?.title : undefined,
          selectedAssetName:
            systemView === 'none' && primary === 'library' && libraryTab === 'assets'
              ? selectedAsset?.name
              : undefined,
          activeBoardTitle:
            systemView === 'none' && primary === 'library' && libraryTab === 'inspiration'
              ? activeBoard?.title
              : undefined,
          activeBrandName:
            systemView === 'none' && primary === 'library' && libraryTab === 'brand'
              ? `${activeBrand.name} ${activeBrand.version}`
              : undefined,
        }}
        onToast={showToast}
      />

      <MuseTasksSheet
        open={tasksOpen}
        onClose={() => setTasksOpen(false)}
        tasks={tasks}
        onTaskAction={handleTaskAction}
        onPriorityChange={handleTaskPriorityChange}
        onAddTask={handleAddTask}
        onResetDemo={() => {
          setTasks(createInitialTasks());
          setDownloadJobs(createInitialDownloadJobs());
          setNotifications(createInitialNotifications());
          setAlertDismissed(false);
          setUndoStack([]);
          setRedoStack([]);
          showToast('Reset demo tasks, queue, and alerts', { tone: 'info' });
        }}
      />

      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        commands={commands}
        recentIds={recentCommandIds}
        contextLabel={systemView !== 'none' ? 'UI Kit' : `${primary} · ${activeSecondary}`}
        onRecordRecent={(id) =>
          setRecentCommandIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 6))
        }
      />

      <MuseGlobalSearchModal
        open={globalSearchOpen}
        onClose={() => setGlobalSearchOpen(false)}
        clips={brollClips}
        assets={libraryAssets}
        boards={boards}
        brands={brands}
        tasks={tasks}
        recentQueries={recentSearchQueries}
        onRecordQuery={(q) =>
          setRecentSearchQueries((prev) => [q, ...prev.filter((x) => x !== q)].slice(0, 5))
        }
        onNavigate={handleGlobalSearchNavigate}
      />

      <MuseShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      {toast && (
        <div
          aria-live="polite"
          className="fixed bottom-[calc(var(--mobile-nav-height)+var(--safe-bottom)+14px)] sm:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-24px)] pointer-events-auto"
        >
          <Toast
            message={toast.message}
            tone={toast.tone}
            onUndo={toast.canUndo && undoStack.length > 0 ? handleUndo : undefined}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}
    </MuseErrorBoundary>
  );
}
