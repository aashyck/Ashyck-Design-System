import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CopyIcon,
  DocumentTextIcon,
  GalleryIcon,
  MusicNotesIcon,
  ScissorsIcon,
  SliderHorizontalIcon,
  StarsMinimalisticIcon,
  TextFieldIcon,
  TrashBinMinimalistic2Icon,
} from '@solar-icons/react/linear';
import { Badge, ProgressBar } from '../../ds/DataDisplay';
import { Button } from '../../ds/Button';
import { Select, Switch } from '../../ds/Inputs';
import { Drawer, Modal, Sheet } from '../../ds/Overlays';
import type { BrollClip } from '../../../data/studioData';
import {
  downloadProjectJson,
  downloadSrtCaptions,
  downloadVttCaptions,
  exportTimelineToWebm,
} from '../../../utils/timelineExport';
import {
  clampPlaybackRange,
  DEFAULT_AUDIO_PROPS,
  DEFAULT_FX_PROPS,
  DEFAULT_TEXT_PROPS,
  DEFAULT_VIDEO_PROPS,
  deleteSelectedClips,
  EMPTY_TIMELINE_PROJECT,
  formatTimecode,
  getTimelineTotalDuration,
  INITIAL_TIMELINE_PROJECT,
  isTrackCompatibleWithClip,
  moveClipPosition,
  nextTimelineId,
  roundTime,
  RESOURCE_LIBRARY,
  splitClipAtTime,
  TIMELINE_MAX_LENGTH,
  type PreviewQuality,
  type ProjectFps,
  type ProjectResolution,
  type ResourceCategoryId,
  type ResourceLibraryItem,
  type TimelineClipItem,
  type TimelineDocumentState,
  type TimelineProjectSettings,
  type TimelineTool,
  type TimelineTrack,
} from '../../../data/timelineDemoData';
import { TimelinePreviewMonitor } from './TimelinePreviewMonitor';
import { TimelinePropertiesPanel } from './TimelinePropertiesPanel';
import { TimelineResourcePanel } from './TimelineResourcePanel';
import { TimelineScriptsPanel } from './TimelineScriptsPanel';
import { TimelineTracksPanel } from './TimelineTracksPanel';

const MAX_HISTORY = 35;
const MIN_CENTER_PX = 300;
const SPLITTER_PX = 6;

interface TimelineHistoryState {
  past: TimelineDocumentState[];
  present: TimelineDocumentState;
  future: TimelineDocumentState[];
}

export function MuseTimelineEditor({
  projectId,
  initialDoc,
  onDocChange,
  uploadedClips = [],
  onUploadFiles,
  uploadBusy = false,
  onToast,
  onOpenExportTab,
  settingsModalOpen: controlledSettingsOpen,
  onSettingsModalOpenChange,
  exportModalOpen: controlledExportOpen,
  onExportModalOpenChange,
  saveTrigger = 0,
  onMetaChange,
}: {
  projectId?: string;
  initialDoc?: TimelineDocumentState;
  onDocChange?: (next: TimelineDocumentState) => void;
  uploadedClips?: BrollClip[];
  onUploadFiles?: (files: File[]) => void;
  uploadBusy?: boolean;
  onToast: (msg: string) => void;
  onOpenExportTab?: () => void;
  settingsModalOpen?: boolean;
  onSettingsModalOpenChange?: (open: boolean) => void;
  exportModalOpen?: boolean;
  onExportModalOpenChange?: (open: boolean) => void;
  saveTrigger?: number;
  onMetaChange?: (meta: { name: string; saveStatus: 'saved' | 'unsaved'; lastSavedLabel: string }) => void;
}) {
  const [history, setHistory] = useState<TimelineHistoryState>({
    past: [],
    present: initialDoc ?? INITIAL_TIMELINE_PROJECT,
    future: [],
  });
  const [exportingVideo, setExportingVideo] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const exportAbortRef = useRef<AbortController | null>(null);
  const importFileRef = useRef<HTMLInputElement | null>(null);
  const lastProjectIdRef = useRef<string | undefined>(projectId);

  useEffect(() => {
    if (projectId && projectId !== lastProjectIdRef.current) {
      lastProjectIdRef.current = projectId;
      setIsPlaying(false);
      setHistory({
        past: [],
        present: initialDoc ?? INITIAL_TIMELINE_PROJECT,
        future: [],
      });
      setPlayhead(0);
      setSelectedClipIds([]);
      setSaveStatus('saved');
      setLastSavedLabel('Auto-saved');
    }
  }, [projectId, initialDoc]);
  const doc = history.present;
  const pastCount = history.past.length;
  const futureCount = history.future.length;

  const [playhead, setPlayhead] = useState<number>(7.6);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(100);
  const [tool, setTool] = useState<TimelineTool>('select');
  const [selectedClipIds, setSelectedClipIds] = useState<string[]>(['clip-v2']);
  const [masterMuted, setMasterMuted] = useState<boolean>(false);
  const [masterVolume, setMasterVolume] = useState<number>(85);
  const [resourceCategory, setResourceCategory] = useState<ResourceCategoryId>('media');

  const [saveStatus, setSaveStatus] = useState<'saved' | 'unsaved'>('saved');
  const [lastSavedLabel, setLastSavedLabel] = useState<string>('Just now');

  /* Panel visibility & responsive sub-tab (used at 1024px-1279px so panels never crowd) */
  const [desktopLeftOpen] = useState<boolean>(true);
  const [desktopRightOpen] = useState<boolean>(true);
  const [resourcesCollapsed, setResourcesCollapsed] = useState<boolean>(false);
  const [rightWidthPx, setRightWidthPx] = useState<number>(244);
  const [lgInspectorTab, setLgInspectorTab] = useState<'properties' | 'scripts'>('properties');

  /* Tablet Drawers & Mobile Sheets */
  const [mobileSheet, setMobileSheet] = useState<'resources' | 'properties' | 'scripts' | null>(null);
  const [localSettingsModalOpen, setLocalSettingsModalOpen] = useState<boolean>(false);
  const [localExportModalOpen, setLocalExportModalOpen] = useState<boolean>(false);

  const settingsModalOpen = controlledSettingsOpen ?? localSettingsModalOpen;
  const setSettingsModalOpen = onSettingsModalOpenChange ?? setLocalSettingsModalOpen;
  const exportModalOpen = controlledExportOpen ?? localExportModalOpen;
  const setExportModalOpen = onExportModalOpenChange ?? setLocalExportModalOpen;

  const lastSaveTriggerRef = useRef(saveTrigger);
  useEffect(() => {
    if (saveTrigger > lastSaveTriggerRef.current) {
      lastSaveTriggerRef.current = saveTrigger;
      setSaveStatus('saved');
      setLastSavedLabel('Just now');
      onToast('Saved local timeline snapshot');
    }
  }, [saveTrigger, onToast]);

  useEffect(() => {
    onMetaChange?.({
      name: doc.settings.name,
      saveStatus,
      lastSavedLabel,
    });
  }, [doc.settings.name, saveStatus, lastSavedLabel, onMetaChange]);

  /* Persist every committed timeline edit automatically to parent project state */
  const skipFirstSyncRef = useRef(true);
  useEffect(() => {
    if (skipFirstSyncRef.current) {
      skipFirstSyncRef.current = false;
      return;
    }
    onDocChange?.(doc);
    setSaveStatus('saved');
    setLastSavedLabel('Auto-saved');
  }, [doc, onDocChange]);

  const upperStageRef = useRef<HTMLDivElement | null>(null);
  const splitResizeRef = useRef<{
    side: 'left' | 'right';
    startX: number;
    initialWidth: number;
  } | null>(null);

  const totalDuration = useMemo(() => getTimelineTotalDuration(doc.clips), [doc.clips]);
  const clampedRange = useMemo(
    () => clampPlaybackRange(doc.rangeIn, doc.rangeOut, totalDuration),
    [doc.rangeIn, doc.rangeOut, totalDuration],
  );

  /* Prune any stale clip IDs whenever the active document changes (e.g. Undo/Redo/Delete) */
  useEffect(() => {
    const validIds = new Set(doc.clips.map((c) => c.id));
    setSelectedClipIds((prev) => {
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [doc.clips]);

  /* Clamp playhead safely within timeline duration when clips are removed */
  useEffect(() => {
    setPlayhead((curr) => (curr > totalDuration ? totalDuration : curr));
  }, [totalDuration]);

  /* Single atomic state update for normal edits (StrictMode safe) */
  const commitDocument = useCallback((next: TimelineDocumentState, _label: string) => {
    setHistory((prev) => ({
      past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present],
      present: next,
      future: [],
    }));
    setSaveStatus('unsaved');
  }, []);

  /* Single atomic commit from an explicit pre-drag snapshot (fixes drag/trim/range Undo!) */
  const commitFromSnapshot = useCallback(
    (preDragDoc: TimelineDocumentState, next: TimelineDocumentState, _label: string) => {
      setHistory((prev) => ({
        past: [...prev.past.slice(-(MAX_HISTORY - 1)), preDragDoc],
        present: next,
        future: [],
      }));
      setSaveStatus('unsaved');
    },
    [],
  );

  const updateTransient = useCallback((next: TimelineDocumentState) => {
    setHistory((prev) => ({ ...prev, present: next }));
    setSaveStatus('unsaved');
  }, []);

  const handleUndo = useCallback(() => {
    let didUndo = false;
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      didUndo = true;
      const previous = prev.past[prev.past.length - 1];
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future.slice(0, MAX_HISTORY - 1)],
      };
    });
    if (didUndo) {
      setSaveStatus('unsaved');
      onToast('Undid timeline change');
    }
  }, [onToast]);

  const handleRedo = useCallback(() => {
    let didRedo = false;
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      didRedo = true;
      const next = prev.future[0];
      return {
        past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present],
        present: next,
        future: prev.future.slice(1),
      };
    });
    if (didRedo) {
      setSaveStatus('unsaved');
      onToast('Redid timeline change');
    }
  }, [onToast]);

  /* Simulated Playback Ticker */
  useEffect(() => {
    if (!isPlaying) return;
    const stepMs = Math.max(40, Math.round(1000 / Math.min(24, doc.settings.fps)));
    const stepSec = stepMs / 1000;
    const id = window.setInterval(() => {
      setPlayhead((t) => {
        const next = t + stepSec;
        if (next >= clampedRange.rangeOut || next >= totalDuration) {
          return clampedRange.rangeIn;
        }
        return roundTime(next);
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [isPlaying, doc.settings.fps, clampedRange.rangeIn, clampedRange.rangeOut, totalDuration]);

  /* Compute max allowed Properties panel width so Media & Resources grid stays spacious */
  const clampPanelWidth = useCallback(
    (desired: number): number => {
      const minW = 208;
      const hardMax = 340;
      const stageW = upperStageRef.current?.clientWidth ?? 0;
      if (stageW <= 0) return Math.max(minW, Math.min(hardMax, desired));
      const dynamicMax = Math.max(minW, Math.min(hardMax, stageW - SPLITTER_PX - MIN_CENTER_PX));
      return Math.max(minW, Math.min(dynamicMax, desired));
    },
    [],
  );

  /* Desktop Resizable Splitter Pointer Listeners */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const s = splitResizeRef.current;
      if (!s) return;
      const dx = e.clientX - s.startX;
      setRightWidthPx(clampPanelWidth(s.initialWidth - dx));
    };
    const onUp = () => {
      if (!splitResizeRef.current) return;
      splitResizeRef.current = null;
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [clampPanelWidth]);

  const rightWidthRef = useRef(rightWidthPx);
  rightWidthRef.current = rightWidthPx;

  /* Keep Properties panel inside container bounds on viewport resize */
  useEffect(() => {
    const stage = upperStageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      if (w < 460 || !desktopLeftOpen || !desktopRightOpen) return;
      const maxProps = Math.max(208, Math.min(340, w - SPLITTER_PX - MIN_CENTER_PX));
      if (rightWidthRef.current > maxProps) setRightWidthPx(maxProps);
    });
    ro.observe(stage);
    return () => ro.disconnect();
  }, [desktopLeftOpen, desktopRightOpen]);

  const handleStepFrame = useCallback(
    (dir: -1 | 1) => {
      setIsPlaying(false);
      const step = 1 / doc.settings.fps;
      setPlayhead((t) => Math.max(0, Math.min(totalDuration, roundTime(t + dir * step))));
    },
    [doc.settings.fps, totalDuration],
  );

  const handleSplitAtPlayhead = useCallback(
    (explicitClipId?: string, explicitTime?: number) => {
      const cutTime = explicitTime !== undefined ? roundTime(explicitTime) : playhead;
      const targetId =
        explicitClipId ??
        selectedClipIds[0] ??
        doc.clips.find((c) => cutTime > c.start + 0.4 && cutTime < c.start + c.duration - 0.4)?.id;

      if (!targetId) {
        onToast('Select a clip intersecting the playhead to split');
        return;
      }
      const res = splitClipAtTime(doc, targetId, cutTime);
      if (res.error) {
        onToast(res.error);
        return;
      }
      commitDocument(res.nextState, 'Split clip');
      if (res.newClipId) setSelectedClipIds([res.newClipId]);
      onToast(`Split clip at ${formatTimecode(cutTime, doc.settings.fps, doc.settings.timecodeMode)}`);
    },
    [commitDocument, doc, onToast, playhead, selectedClipIds],
  );

  const handleDuplicateSelected = useCallback(
    (explicitIds?: string[]) => {
      const targetIds = explicitIds ?? selectedClipIds;
      if (targetIds.length === 0) return;
      const targetSet = new Set(targetIds);
      const lockedTrackIds = new Set(doc.tracks.filter((t) => t.locked).map((t) => t.id));
      const newlyCreated: TimelineClipItem[] = [];
      for (const clip of doc.clips) {
        if (!targetSet.has(clip.id)) continue;
        if (lockedTrackIds.has(clip.trackId)) {
          onToast('Cannot duplicate clips on a locked track');
          continue;
        }
        const start = Math.min(TIMELINE_MAX_LENGTH - clip.duration, roundTime(clip.start + clip.duration + 0.3));
        newlyCreated.push({
          ...clip,
          id: nextTimelineId(`${clip.id}-copy`),
          title: clip.title.endsWith(' Copy') ? clip.title : `${clip.title} Copy`,
          start,
        });
      }
      if (newlyCreated.length === 0) return;
      commitDocument({ ...doc, clips: [...doc.clips, ...newlyCreated] }, 'Duplicate clips');
      setSelectedClipIds(newlyCreated.map((c) => c.id));
      onToast(`Duplicated ${newlyCreated.length} clip(s)`);
    },
    [commitDocument, doc, onToast, selectedClipIds],
  );

  const handleDeleteSelected = useCallback(
    (explicitIds?: string[]) => {
      const targetIds = explicitIds ?? selectedClipIds;
      if (targetIds.length === 0) return;
      const res = deleteSelectedClips(doc, targetIds);
      if (res.lockedBlockedCount > 0 && res.deletedCount === 0) {
        onToast('Track is locked — unlock it to delete clips');
        return;
      }
      if (res.deletedCount > 0) {
        commitDocument(res.nextState, 'Delete selected clips');
        const deletedSet = new Set(targetIds);
        setSelectedClipIds((prev) => prev.filter((id) => !deletedSet.has(id)));
        onToast(
          res.lockedBlockedCount > 0
            ? `Deleted ${res.deletedCount} clip(s) (${res.lockedBlockedCount} locked skipped)`
            : `Deleted ${res.deletedCount} clip(s)`,
        );
      }
    },
    [commitDocument, doc, onToast, selectedClipIds],
  );

  const handleInsertResource = useCallback(
    (item: ResourceLibraryItem) => {
      let targetTrack: TimelineTrack | undefined = doc.tracks.find(
        (t) => !t.locked && isTrackCompatibleWithClip(t.type, item.clipKind),
      );
      let nextTracks = doc.tracks;

      if (!targetTrack) {
        const lockedMatch = doc.tracks.find((t) => isTrackCompatibleWithClip(t.type, item.clipKind));
        if (lockedMatch?.locked) {
          onToast(`Track "${lockedMatch.name}" is locked — unlock or add a new track`);
          return;
        }
        const created: TimelineTrack = {
          id: nextTimelineId(`tr-${item.targetTrackType}`),
          type: item.targetTrackType,
          name: item.targetTrackType.charAt(0).toUpperCase() + item.targetTrackType.slice(1),
          visible: true,
          muted: false,
          locked: false,
          height: item.targetTrackType === 'video' ? 'tall' : 'default',
        };
        nextTracks = [...doc.tracks, created];
        targetTrack = created;
      }

      const start = Math.min(TIMELINE_MAX_LENGTH - item.defaultDuration, roundTime(playhead));
      const newClip: TimelineClipItem = {
        id: nextTimelineId(`clip-${item.clipKind}`),
        trackId: targetTrack.id,
        kind: item.clipKind,
        title: item.title,
        start,
        duration: item.defaultDuration,
        accentBg: item.accentBg,
        accentText: item.accentText,
        thumbnail: item.thumbnail,
        waveform: item.waveform,
        videoProps:
          item.clipKind === 'video' || item.clipKind === 'overlay'
            ? { ...DEFAULT_VIDEO_PROPS }
            : undefined,
        audioProps: item.clipKind === 'audio' ? { ...DEFAULT_AUDIO_PROPS } : undefined,
        textProps:
          item.clipKind === 'text'
            ? { ...DEFAULT_TEXT_PROPS, ...item.defaultTextProps }
            : undefined,
        fxProps:
          item.clipKind === 'effect' ||
          item.clipKind === 'transition' ||
          item.clipKind === 'filter' ||
          item.clipKind === 'sticker'
            ? { ...DEFAULT_FX_PROPS, ...item.defaultFxProps }
            : undefined,
      };

      commitDocument(
        { ...doc, tracks: nextTracks, clips: [...doc.clips, newClip] },
        `Insert ${item.title}`,
      );
      setSelectedClipIds([newClip.id]);
      setMobileSheet(null);
      onToast(`Added "${item.title}" to ${targetTrack.name}`);
    },
    [commitDocument, doc, onToast, playhead],
  );

  const handleUpdateClip = useCallback(
    (clipId: string, updater: (clip: TimelineClipItem) => TimelineClipItem, label: string) => {
      const target = doc.clips.find((c) => c.id === clipId);
      if (!target) return;
      const track = doc.tracks.find((t) => t.id === target.trackId);
      if (track?.locked) {
        onToast(`Track "${track.name}" is locked`);
        return;
      }
      const nextClips = doc.clips.map((c) => (c.id === clipId ? updater(c) : c));
      commitDocument({ ...doc, clips: nextClips }, label);
    },
    [commitDocument, doc, onToast],
  );

  const handleAlignSelectedToPlayhead = useCallback(() => {
    let nextState = doc;
    let moved = 0;
    for (const id of selectedClipIds) {
      const res = moveClipPosition(nextState, id, playhead);
      if (!res.error) {
        nextState = res.nextState;
        moved += 1;
      }
    }
    if (moved > 0) {
      commitDocument(nextState, 'Align selected clips to playhead');
      onToast(`Aligned ${moved} clip(s) to playhead`);
    }
  }, [commitDocument, doc, onToast, playhead, selectedClipIds]);

  const handleApplyDemoPreset = useCallback(
    (preset: 'populated' | 'empty' | 'locked-track' | 'multi-select') => {
      setIsPlaying(false);
      if (preset === 'populated') {
        commitDocument(INITIAL_TIMELINE_PROJECT, 'Load Travel Film Demo');
        setSelectedClipIds(['clip-v2']);
        setPlayhead(7.6);
        onToast('Loaded "Travel Film — Cinematic Edit" demo');
      } else if (preset === 'empty') {
        commitDocument(EMPTY_TIMELINE_PROJECT, 'Clear Timeline');
        setSelectedClipIds([]);
        setPlayhead(0);
        onToast('Switched to Empty Timeline state');
      } else if (preset === 'locked-track') {
        const nextTracks = doc.tracks.map((t) => (t.type === 'video' ? { ...t, locked: true } : t));
        commitDocument({ ...doc, tracks: nextTracks }, 'Lock Main Video track');
        onToast('Main Video track locked — edits blocked until unlocked');
      } else if (preset === 'multi-select') {
        const base = doc.clips.length > 0 ? doc : INITIAL_TIMELINE_PROJECT;
        if (doc.clips.length === 0) commitDocument(INITIAL_TIMELINE_PROJECT, 'Load Demo for Multi-Select');
        setSelectedClipIds(base.clips.slice(0, 3).map((c) => c.id));
        onToast('Selected 3 clips for batch inspection');
      }
    },
    [commitDocument, doc, onToast],
  );

  /* Keyboard Shortcuts scoped when Timeline tab is active (ignoring form fields) */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.key.toLowerCase() === 's' && !e.metaKey && !e.ctrlKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b')) {
        e.preventDefault();
        handleSplitAtPlayhead();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedClipIds.length > 0) {
          e.preventDefault();
          handleDeleteSelected();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepFrame(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepFrame(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDeleteSelected, handleRedo, handleSplitAtPlayhead, handleStepFrame, handleUndo, selectedClipIds.length]);

  const updateSettings = (patch: Partial<TimelineProjectSettings>) => {
    commitDocument({ ...doc, settings: { ...doc.settings, ...patch } }, 'Update timeline settings');
  };

  const handleAddScriptCueToTimeline = useCallback(
    (text: string, time: number) => {
      let targetTrack = doc.tracks.find((t) => !t.locked && isTrackCompatibleWithClip(t.type, 'text'));
      let nextTracks = doc.tracks;
      if (!targetTrack) {
        const created: TimelineTrack = {
          id: nextTimelineId('tr-text'),
          type: 'text',
          name: 'Titles & Text',
          visible: true,
          muted: false,
          locked: false,
          height: 'compact',
        };
        nextTracks = [...doc.tracks, created];
        targetTrack = created;
      }
      const newClip: TimelineClipItem = {
        id: nextTimelineId('clip-text'),
        trackId: targetTrack.id,
        kind: 'text',
        title: text.slice(0, 22),
        start: Math.max(0, Math.min(TIMELINE_MAX_LENGTH - 3, roundTime(time))),
        duration: 3.2,
        accentBg: '#EDF485',
        accentText: '#141410',
        textProps: {
          ...DEFAULT_TEXT_PROPS,
          content: text,
        },
      };
      commitDocument({ ...doc, tracks: nextTracks, clips: [...doc.clips, newClip] }, 'Add script cue to timeline');
      setSelectedClipIds([newClip.id]);
      setPlayhead(newClip.start);
      onToast(`Added script cue to ${targetTrack.name}`);
    },
    [commitDocument, doc, onToast],
  );

  return (
    <section
      aria-label="Muse Space Timeline Editor Demo"
      className="flex-1 min-h-0 flex flex-col lg:flex-row gap-1.5"
    >
      {/* Left Full-Height Collapsible Media & Resources Column (smooth animated width) */}
      {desktopLeftOpen && (
        <aside
          aria-label="Media and Resource Browser"
          className={`hidden lg:flex flex-col shrink-0 sq-card surface-card bg-white dark:bg-[#111116] overflow-hidden transition-[width,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            resourcesCollapsed ? 'w-[48px] p-1.5' : 'w-[248px] xl:w-[300px] 2xl:w-[348px] p-2'
          }`}
        >
          <TimelineResourcePanel
            activeCategory={resourceCategory}
            onCategoryChange={setResourceCategory}
            onInsertResource={handleInsertResource}
            collapsed={resourcesCollapsed}
            onToggleCollapse={() => setResourcesCollapsed((c) => !c)}
            uploadedClips={uploadedClips}
            onUploadFiles={onUploadFiles}
            uploadBusy={uploadBusy}
          />
        </aside>
      )}

      {/* Mobile / Tablet Pure 9:16 Video Preview Player (shown at top below 1024px) */}
      <div className="lg:hidden h-[300px] sm:h-[380px] w-full shrink-0 sq-card surface-card bg-[#0D0D12] p-0 overflow-hidden flex items-center justify-center">
        <TimelinePreviewMonitor
          doc={doc}
          playhead={playhead}
          totalDuration={totalDuration}
          onSelectClip={(id) => setSelectedClipIds([id])}
        />
      </div>

      {/* Right Main Area: [Pure 9:16 Video Player | Properties | Scripts] above Timeline */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col gap-1.5">
        {/* Top Row (Desktop): Scripts left of pure 9:16 Player, Properties on the right */}
        <div
          ref={upperStageRef}
          className="hidden lg:flex flex-1 min-h-[210px] items-stretch gap-1.5 overflow-hidden"
        >
          {/* Wide desktop (xl >= 1280px): Scripts panel on the left side of the video player */}
          <aside
            aria-label="Timecoded Script Cues"
            className="hidden xl:flex w-[256px] 2xl:w-[290px] shrink-0 flex-col sq-card surface-card bg-white dark:bg-[#111116] p-2 overflow-hidden"
          >
            <TimelineScriptsPanel
              playhead={playhead}
              fps={doc.settings.fps}
              timecodeMode={doc.settings.timecodeMode}
              onSeek={(t) => {
                setIsPlaying(false);
                setPlayhead(t);
              }}
              onToast={onToast}
            />
          </aside>

          {/* Center Pure 9:16 Video Preview Player (no top or bottom chrome) */}
          <div className="flex-1 min-w-[180px] flex sq-card surface-card bg-[#0D0D12] p-0 overflow-hidden items-center justify-center">
            <TimelinePreviewMonitor
              doc={doc}
              playhead={playhead}
              totalDuration={totalDuration}
              onSelectClip={(id) => setSelectedClipIds([id])}
            />
          </div>

          {/* Compact laptop (1024-1279px): single tabbed Properties / Scripts pane so nothing squeezes */}
          <aside
            aria-label="Properties and Scripts"
            className="flex xl:hidden w-[264px] shrink-0 flex-col sq-card surface-card bg-white dark:bg-[#111116] p-2 gap-2 overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-1 sq-track bg-[#ECECE8] dark:bg-[#0D0D12] p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setLgInspectorTab('properties')}
                className={`h-7 sq-tab text-[11.5px] font-semibold cursor-pointer transition-colors ${
                  lgInspectorTab === 'properties'
                    ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                    : 'text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-white'
                }`}
              >
                Properties
              </button>
              <button
                type="button"
                onClick={() => setLgInspectorTab('scripts')}
                className={`h-7 sq-tab text-[11.5px] font-semibold cursor-pointer transition-colors ${
                  lgInspectorTab === 'scripts'
                    ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                    : 'text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-white'
                }`}
              >
                Scripts
              </button>
            </div>
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {lgInspectorTab === 'properties' ? (
                <TimelinePropertiesPanel
                  doc={doc}
                  selectedClipIds={selectedClipIds}
                  onSelectClips={setSelectedClipIds}
                  onUpdateClip={handleUpdateClip}
                  onDuplicateSelected={() => handleDuplicateSelected()}
                  onDeleteSelected={() => handleDeleteSelected()}
                  onAlignSelectedToPlayhead={handleAlignSelectedToPlayhead}
                />
              ) : (
                <TimelineScriptsPanel
                  playhead={playhead}
                  fps={doc.settings.fps}
                  timecodeMode={doc.settings.timecodeMode}
                  onSeek={(t) => {
                    setIsPlaying(false);
                    setPlayhead(t);
                  }}
                  onToast={onToast}
                />
              )}
            </div>
          </aside>

          {/* Wide desktop (xl >= 1280px): Properties inspector on the right side of the video player */}
          {desktopRightOpen && (
            <aside
              style={{ width: `${Math.min(rightWidthPx, 256)}px` }}
              aria-label="Clip Properties Inspector"
              className="hidden xl:flex flex-col shrink-0 sq-card surface-card bg-white dark:bg-[#111116] p-2 overflow-hidden"
            >
              <TimelinePropertiesPanel
                doc={doc}
                selectedClipIds={selectedClipIds}
                onSelectClips={setSelectedClipIds}
                onUpdateClip={handleUpdateClip}
                onDuplicateSelected={() => handleDuplicateSelected()}
                onDeleteSelected={() => handleDeleteSelected()}
                onAlignSelectedToPlayhead={handleAlignSelectedToPlayhead}
              />
            </aside>
          )}
        </div>

        {/* Tablet Compact Drawer Triggers (600px - 1023px) */}
        <div className="hidden sm:flex lg:hidden items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="soft"
              leftIcon={<GalleryIcon className="h-3.5 w-3.5" />}
              onClick={() => setMobileSheet('resources')}
            >
              Media &amp; FX
            </Button>
            <Button
              size="sm"
              variant={selectedClipIds.length > 0 ? 'pink' : 'soft'}
              leftIcon={<SliderHorizontalIcon className="h-3.5 w-3.5" />}
              onClick={() => setMobileSheet('properties')}
            >
              Properties {selectedClipIds.length > 0 ? `(${selectedClipIds.length})` : ''}
            </Button>
            <Button
              size="sm"
              variant="soft"
              leftIcon={<TextFieldIcon className="h-3.5 w-3.5" />}
              onClick={() => setMobileSheet('scripts')}
            >
              Scripts
            </Button>
          </div>
          <Badge tone="neutral">
            {doc.clips.length} clips · {totalDuration}s
          </Badge>
        </div>

        {/* D. Multi-Track Timeline Workspace (moved right beside full-height Media & Resources, includes Play+Time & Sound slider) */}
        <div
          className="shrink-0"
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes('application/x-muse-resource')) {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
            }
          }}
          onDrop={(e) => {
            const resourceId = e.dataTransfer.getData('application/x-muse-resource');
            if (!resourceId) return;
            e.preventDefault();
            const item = RESOURCE_LIBRARY.find((r) => r.id === resourceId);
            if (item) handleInsertResource(item);
          }}
        >
          <TimelineTracksPanel
            doc={doc}
            playhead={playhead}
            isPlaying={isPlaying}
            masterMuted={masterMuted}
            masterVolume={masterVolume}
            zoom={zoom}
            tool={tool}
            selectedClipIds={selectedClipIds}
            canUndo={pastCount > 0}
            canRedo={futureCount > 0}
            undoCount={pastCount}
            redoCount={futureCount}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onToggleMute={() => setMasterMuted((m) => !m)}
            onVolumeChange={(val) => {
              setMasterVolume(val);
              if (val > 0 && masterMuted) setMasterMuted(false);
            }}
            onPlayheadChange={(t) => {
              setIsPlaying(false);
              setPlayhead(t);
            }}
            onZoomChange={setZoom}
            onToolChange={setTool}
            onSelectClips={setSelectedClipIds}
            onToggleClipSelection={(id) =>
              setSelectedClipIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
            }
            onSplitAtPlayhead={handleSplitAtPlayhead}
            onDuplicateSelected={handleDuplicateSelected}
            onDeleteSelected={handleDeleteSelected}
            onCommitDocument={commitDocument}
            onCommitFromSnapshot={commitFromSnapshot}
            onTransientDocument={updateTransient}
            onToggleSnap={() => updateSettings({ snapEnabled: !doc.settings.snapEnabled })}
            onToggleMagnetic={() => updateSettings({ magneticEnabled: !doc.settings.magneticEnabled })}
            onRestoreDemo={() => handleApplyDemoPreset('populated')}
            onToast={onToast}
          />
        </div>
      </div>

      {/* Mobile CapCut-Inspired Editing Action Bar (< 600px, >= 44px touch targets) */}
      <div
        aria-label="Mobile timeline tools"
        className="sm:hidden sq-card surface-card bg-white dark:bg-[#111116] p-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar"
      >
        {(
          [
            {
              id: 'split',
              label: 'Split',
              icon: ScissorsIcon,
              onClick: () => handleSplitAtPlayhead(),
              accent: false,
            },
            {
              id: 'media',
              label: 'Media',
              icon: GalleryIcon,
              onClick: () => {
                setResourceCategory('media');
                setMobileSheet('resources');
              },
              accent: false,
            },
            {
              id: 'audio',
              label: 'Audio',
              icon: MusicNotesIcon,
              onClick: () => {
                setResourceCategory('audio');
                setMobileSheet('resources');
              },
              accent: false,
            },
            {
              id: 'text',
              label: 'Text',
              icon: TextFieldIcon,
              onClick: () => {
                setResourceCategory('text');
                setMobileSheet('resources');
              },
              accent: false,
            },
            {
              id: 'fx',
              label: 'Effects',
              icon: StarsMinimalisticIcon,
              onClick: () => {
                setResourceCategory('effects');
                setMobileSheet('resources');
              },
              accent: false,
            },
            {
              id: 'scripts',
              label: 'Scripts',
              icon: DocumentTextIcon,
              onClick: () => setMobileSheet('scripts'),
              accent: false,
            },
            {
              id: 'props',
              label: 'Edit',
              icon: SliderHorizontalIcon,
              onClick: () => setMobileSheet('properties'),
              accent: selectedClipIds.length > 0,
            },
            {
              id: 'dup',
              label: 'Copy',
              icon: CopyIcon,
              onClick: () => handleDuplicateSelected(),
              accent: false,
            },
            {
              id: 'del',
              label: 'Delete',
              icon: TrashBinMinimalistic2Icon,
              onClick: () => handleDeleteSelected(),
              accent: false,
            },
          ] as const
        ).map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              type="button"
              onClick={act.onClick}
              className={`min-h-[48px] min-w-[58px] flex-1 flex flex-col items-center justify-center gap-1 sq-in-card-sm px-2 py-1 text-[10.5px] font-semibold shrink-0 cursor-pointer active:scale-95 transition ${
                act.accent
                  ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                  : 'text-[#141416] dark:text-[#F5F5F7] hover:bg-[#F2F2EF] dark:hover:bg-[#1E1E25]'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
              <span>{act.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tablet Drawers (600px - 1023px) & Mobile Sheets (< 600px) */}
      <div className="hidden sm:block lg:hidden">
        <Drawer
          open={mobileSheet === 'resources'}
          onClose={() => setMobileSheet(null)}
          side="left"
          title="Media & Resources"
          description="Tap Add to insert clips at the current playhead."
        >
          <TimelineResourcePanel
            activeCategory={resourceCategory}
            onCategoryChange={setResourceCategory}
            onInsertResource={handleInsertResource}
          />
        </Drawer>
        <Drawer
          open={mobileSheet === 'properties'}
          onClose={() => setMobileSheet(null)}
          side="right"
          title="Clip Properties"
          description="Adjust transform, audio, text, or filter settings."
        >
          <TimelinePropertiesPanel
            doc={doc}
            selectedClipIds={selectedClipIds}
            onSelectClips={setSelectedClipIds}
            onUpdateClip={handleUpdateClip}
            onDuplicateSelected={() => handleDuplicateSelected()}
            onDeleteSelected={() => handleDeleteSelected()}
            onAlignSelectedToPlayhead={handleAlignSelectedToPlayhead}
          />
        </Drawer>
        <Drawer
          open={mobileSheet === 'scripts'}
          onClose={() => setMobileSheet(null)}
          side="right"
          title="Scripts"
          description="Tap any cue to jump the playhead."
        >
          <TimelineScriptsPanel
            playhead={playhead}
            fps={doc.settings.fps}
            timecodeMode={doc.settings.timecodeMode}
            onSeek={(t) => {
              setIsPlaying(false);
              setPlayhead(t);
              setMobileSheet(null);
            }}
            onToast={onToast}
          />
        </Drawer>
      </div>

      <div className="sm:hidden">
        <Sheet
          open={mobileSheet !== null}
          onClose={() => setMobileSheet(null)}
          title={
            mobileSheet === 'resources'
              ? 'Add Media, Audio, Text & FX'
              : mobileSheet === 'scripts'
                ? 'Scripts'
                : 'Clip Properties'
          }
          description={
            mobileSheet === 'resources'
              ? 'Tap + to place any item at the playhead.'
              : mobileSheet === 'scripts'
                ? 'Tap any cue to jump the playhead.'
                : 'Live preview parameters for the selected timeline clip.'
          }
        >
          {mobileSheet === 'resources' ? (
            <TimelineResourcePanel
              compact
              activeCategory={resourceCategory}
              onCategoryChange={setResourceCategory}
              onInsertResource={handleInsertResource}
            />
          ) : mobileSheet === 'scripts' ? (
            <div className="h-[58dvh] flex flex-col min-h-0">
              <TimelineScriptsPanel
                playhead={playhead}
                fps={doc.settings.fps}
                timecodeMode={doc.settings.timecodeMode}
                onSeek={(t) => {
                  setIsPlaying(false);
                  setPlayhead(t);
                  setMobileSheet(null);
                }}
                onToast={onToast}
              />
            </div>
          ) : (
            <div className="max-h-[60dvh] overflow-y-auto scroll-adaptive">
              <TimelinePropertiesPanel
                doc={doc}
                selectedClipIds={selectedClipIds}
                onSelectClips={setSelectedClipIds}
                onUpdateClip={handleUpdateClip}
                onDuplicateSelected={() => handleDuplicateSelected()}
                onDeleteSelected={() => handleDeleteSelected()}
                onAlignSelectedToPlayhead={handleAlignSelectedToPlayhead}
              />
            </div>
          )}
        </Sheet>
      </div>

      {/* Timeline Settings Modal */}
      <Modal
        open={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        size="md"
        title="Timeline Workspace Settings"
        description="Configure sequence frame rate, canvas aspect, snapping, and display density."
        footer={
          <Button variant="pastel" size="sm" onClick={() => setSettingsModalOpen(false)}>
            Done
          </Button>
        }
      >
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select<ProjectResolution>
              label="Resolution & Aspect"
              value={doc.settings.resolution}
              onChange={(resolution) => updateSettings({ resolution })}
              options={[
                { value: '3840x2160', label: '4K UHD (3840×2160)' },
                { value: '1920x1080', label: '1080p HD (1920×1080)' },
                { value: '1080x1920', label: 'Vertical Reel (1080×1920)' },
              ]}
            />
            <Select<`${ProjectFps}`>
              label="Frame Rate"
              value={`${doc.settings.fps}` as `${ProjectFps}`}
              onChange={(val) => updateSettings({ fps: Number(val) as ProjectFps })}
              options={[
                { value: '24', label: '24 fps (Cinematic)' },
                { value: '30', label: '30 fps (Creator)' },
                { value: '60', label: '60 fps (High Motion)' },
              ]}
            />
            <Select<PreviewQuality>
              label="Preview Quality"
              value={doc.settings.previewQuality}
              onChange={(previewQuality) => updateSettings({ previewQuality })}
              options={[
                { value: 'full', label: 'Full Resolution' },
                { value: 'half', label: 'Half (1/2 Proxy)' },
                { value: 'quarter', label: 'Quarter (Fast Scrub)' },
              ]}
            />
            <Select<'seconds' | 'frames'>
              label="Timecode Format"
              value={doc.settings.timecodeMode}
              onChange={(timecodeMode) => updateSettings({ timecodeMode })}
              options={[
                { value: 'seconds', label: 'MM:SS.d (Tenths)' },
                { value: 'frames', label: 'MM:SS:FF (Frames)' },
              ]}
            />
          </div>

          <div className="sq-card bg-[#FAF9F7] dark:bg-[#1A1A22] p-3.5 space-y-2.5">
            <Switch
              size="sm"
              checked={doc.settings.snapEnabled}
              onChange={(snapEnabled) => updateSettings({ snapEnabled })}
              label="Magnetic Clip & Playhead Snapping"
            />
            <Switch
              size="sm"
              checked={doc.settings.magneticEnabled}
              onChange={(magneticEnabled) => updateSettings({ magneticEnabled })}
              label="Magnetic Timeline (Auto-Close Track Gaps)"
            />
            <Switch
              size="sm"
              checked={doc.settings.showThumbnails}
              onChange={(showThumbnails) => updateSettings({ showThumbnails })}
              label="Show Filmstrip Thumbnails on Video Tracks"
            />
            <Switch
              size="sm"
              checked={doc.settings.showWaveforms}
              onChange={(showWaveforms) => updateSettings({ showWaveforms })}
              label="Show Audio Waveforms on Audio Tracks"
            />
          </div>
        </div>
      </Modal>

      {/* Real Browser Export Modal (WebM Video, SRT/VTT Captions, JSON Project) */}
      <Modal
        open={exportModalOpen}
        onClose={() => {
          if (exportingVideo) {
            exportAbortRef.current?.abort();
            setExportingVideo(false);
          }
          setExportModalOpen(false);
        }}
        size="md"
        title="Export Timeline"
        description="Render a real WebM video, download SRT/VTT captions, or back up your project JSON directly in the browser."
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (exportingVideo) {
                  exportAbortRef.current?.abort();
                  setExportingVideo(false);
                }
                setExportModalOpen(false);
              }}
            >
              {exportingVideo ? 'Cancel Render' : 'Close'}
            </Button>
            {onOpenExportTab && (
              <Button
                variant="soft"
                size="sm"
                onClick={() => {
                  setExportModalOpen(false);
                  onOpenExportTab();
                }}
              >
                Export Settings
              </Button>
            )}
            <Button
              variant="pastel"
              size="sm"
              loading={exportingVideo}
              disabled={exportingVideo || doc.clips.length === 0}
              onClick={() => {
                const controller = new AbortController();
                exportAbortRef.current = controller;
                setExportingVideo(true);
                setExportProgress(0);
                void exportTimelineToWebm(doc, {
                  signal: controller.signal,
                  onProgress: (pct) => setExportProgress(pct),
                })
                  .then((res) => {
                    onToast(`Exported ${res.filename} (${Math.max(1, Math.round(res.sizeBytes / 1024))} KB)`);
                    setExportingVideo(false);
                    setExportModalOpen(false);
                  })
                  .catch((err) => {
                    setExportingVideo(false);
                    if (err instanceof Error && err.message !== 'Export cancelled') {
                      onToast(err.message);
                    }
                  });
              }}
            >
              {exportingVideo ? `Rendering ${exportProgress}%` : 'Export Video (.webm)'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {[
              ['Project', doc.settings.name],
              ['Resolution', doc.settings.resolution],
              ['Frame Rate', `${doc.settings.fps} fps`],
              ['Active Clips', `${doc.clips.length} across ${doc.tracks.length} tracks`],
            ].map(([label, val]) => (
              <div key={label} className="sq-card bg-[#FAF9F7] dark:bg-[#1A1A22] p-2.5">
                <div className="text-[10.5px] text-[#60605E] dark:text-[#9898A3]">{label}</div>
                <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{val}</div>
              </div>
            ))}
          </div>

          {exportingVideo && (
            <div className="space-y-1.5 sq-card bg-[#FAF9F7] dark:bg-[#1A1A22] p-3">
              <div className="flex items-center justify-between text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                <span>Rendering timeline frames to WebM...</span>
                <span className="font-tabular">{exportProgress}%</span>
              </div>
              <ProgressBar value={exportProgress} tone="pink" />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Button
              size="sm"
              variant="soft"
              onClick={() => {
                const name = downloadSrtCaptions(doc);
                onToast(`Downloaded ${name}`);
              }}
            >
              Captions (.srt)
            </Button>
            <Button
              size="sm"
              variant="soft"
              onClick={() => {
                const name = downloadVttCaptions(doc);
                onToast(`Downloaded ${name}`);
              }}
            >
              WebVTT (.vtt)
            </Button>
            <Button
              size="sm"
              variant="soft"
              onClick={() => {
                const name = downloadProjectJson(doc);
                onToast(`Saved backup ${name}`);
              }}
            >
              Backup (.json)
            </Button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 text-[11.5px] text-[#60605E] dark:text-[#9898A3]">
            <span>Restore a saved sequence from a .muse.json file.</span>
            <input
              ref={importFileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                void file.text().then((raw) => {
                  try {
                    const parsed = JSON.parse(raw) as TimelineDocumentState;
                    if (!Array.isArray(parsed.tracks) || !Array.isArray(parsed.clips) || !parsed.settings) {
                      onToast('Invalid project JSON file.');
                      return;
                    }
                    commitDocument(parsed, 'Import timeline JSON');
                    onToast(`Imported "${parsed.settings.name}"`);
                    setExportModalOpen(false);
                  } catch {
                    onToast('Could not parse JSON file.');
                  }
                });
              }}
            />
            <Button size="sm" variant="ghost" onClick={() => importFileRef.current?.click()}>
              Import JSON
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
