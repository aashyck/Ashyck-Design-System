import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CopyIcon,
  GalleryIcon,
  MusicNotesIcon,
  ScissorsIcon,
  SliderHorizontalIcon,
  StarsMinimalisticIcon,
  TextFieldIcon,
  TrashBinMinimalistic2Icon,
} from '@solar-icons/react/linear';
import { Badge } from '../../ds/DataDisplay';
import { Button } from '../../ds/Button';
import { Select, Switch } from '../../ds/Inputs';
import { Drawer, Modal, Sheet } from '../../ds/Overlays';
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
import { TimelineTopToolbar, type TimelineDemoPresetId } from './TimelineTopToolbar';
import { TimelineTracksPanel } from './TimelineTracksPanel';

const MAX_HISTORY = 35;
const MIN_CENTER_PX = 300;
const SPLITTER_PX = 10;

interface TimelineHistoryState {
  past: TimelineDocumentState[];
  present: TimelineDocumentState;
  future: TimelineDocumentState[];
}

export function MuseTimelineEditor({
  onToast,
  onOpenExportTab,
}: {
  onToast: (msg: string) => void;
  onOpenExportTab?: () => void;
}) {
  const [history, setHistory] = useState<TimelineHistoryState>({
    past: [],
    present: INITIAL_TIMELINE_PROJECT,
    future: [],
  });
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

  /* Panel visibility & resizable widths on desktop (>=1024px) */
  const [desktopLeftOpen, setDesktopLeftOpen] = useState<boolean>(true);
  const [desktopRightOpen, setDesktopRightOpen] = useState<boolean>(true);
  const [leftWidthPx, setLeftWidthPx] = useState<number>(252);
  const [rightWidthPx, setRightWidthPx] = useState<number>(268);
  const [activeSplitter, setActiveSplitter] = useState<'left' | 'right' | null>(null);

  /* Tablet Drawers & Mobile Sheets */
  const [mobileSheet, setMobileSheet] = useState<'resources' | 'properties' | null>(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState<boolean>(false);
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);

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

  /* Compute max allowed side panel width so center monitor always keeps >= MIN_CENTER_PX */
  const clampPanelWidth = useCallback(
    (side: 'left' | 'right', desired: number): number => {
      const minW = side === 'left' ? 212 : 228;
      const hardMax = side === 'left' ? 340 : 360;
      const stageW = upperStageRef.current?.clientWidth ?? 0;
      if (stageW <= 0) return Math.max(minW, Math.min(hardMax, desired));
      const otherOpen = side === 'left' ? desktopRightOpen : desktopLeftOpen;
      const otherW = otherOpen ? (side === 'left' ? rightWidthPx : leftWidthPx) : 0;
      const splitters = (desktopLeftOpen ? SPLITTER_PX : 0) + (desktopRightOpen ? SPLITTER_PX : 0);
      const dynamicMax = Math.max(minW, Math.min(hardMax, stageW - otherW - splitters - MIN_CENTER_PX));
      return Math.max(minW, Math.min(dynamicMax, desired));
    },
    [desktopLeftOpen, desktopRightOpen, leftWidthPx, rightWidthPx],
  );

  /* Desktop Resizable Splitter Pointer Listeners */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const s = splitResizeRef.current;
      if (!s) return;
      const dx = e.clientX - s.startX;
      if (s.side === 'left') {
        setLeftWidthPx(clampPanelWidth('left', s.initialWidth + dx));
      } else {
        setRightWidthPx(clampPanelWidth('right', s.initialWidth - dx));
      }
    };
    const onUp = () => {
      if (!splitResizeRef.current) return;
      splitResizeRef.current = null;
      setActiveSplitter(null);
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

  const panelWidthsRef = useRef({ left: leftWidthPx, right: rightWidthPx });
  panelWidthsRef.current = { left: leftWidthPx, right: rightWidthPx };

  /* Keep side panels inside container bounds on viewport resize so 1024px-1280px never squishes the monitor */
  useEffect(() => {
    const stage = upperStageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      if (w < 860 || !desktopLeftOpen || !desktopRightOpen) return;
      const totalSplitters = SPLITTER_PX * 2;
      const maxBoth = Math.max(440, w - totalSplitters - MIN_CENTER_PX);
      const { left: lw, right: rw } = panelWidthsRef.current;
      if (lw + rw <= maxBoth) return;
      const ratio = rw / (lw + rw);
      const nextRight = Math.max(228, Math.round(maxBoth * ratio));
      const nextLeft = Math.max(212, maxBoth - nextRight);
      if (nextLeft !== lw) setLeftWidthPx(nextLeft);
      if (nextRight !== rw) setRightWidthPx(nextRight);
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
    (preset: TimelineDemoPresetId) => {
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

  const toggleLeftPanel = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSheet((s) => (s === 'resources' ? null : 'resources'));
    } else {
      setDesktopLeftOpen((v) => !v);
    }
  };

  const toggleRightPanel = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSheet((s) => (s === 'properties' ? null : 'properties'));
    } else {
      setDesktopRightOpen((v) => !v);
    }
  };

  return (
    <section
      aria-label="Muse Space Timeline Editor Demo"
      className="sq-block surface-block p-2 sm:p-2.5 space-y-2"
    >
      {/* A. Top Project Toolbar */}
      <TimelineTopToolbar
        settings={doc.settings}
        saveStatus={saveStatus}
        lastSavedLabel={lastSavedLabel}
        canUndo={pastCount > 0}
        canRedo={futureCount > 0}
        undoCount={pastCount}
        redoCount={futureCount}
        leftPanelOpen={desktopLeftOpen}
        rightPanelOpen={desktopRightOpen}
        onRenameProject={(name) => updateSettings({ name })}
        onUpdateSettings={updateSettings}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSaveSnapshot={() => {
          setSaveStatus('saved');
          setLastSavedLabel('Just now');
          onToast('Saved local timeline demo snapshot');
        }}
        onToggleLeftPanel={toggleLeftPanel}
        onToggleRightPanel={toggleRightPanel}
        onOpenSettingsModal={() => setSettingsModalOpen(true)}
        onOpenExportModal={() => setExportModalOpen(true)}
        onApplyDemoPreset={handleApplyDemoPreset}
      />

      {/* B + C + E: Upper Editing Stage (Desktop 3-Pane Resizable | Tablet & Mobile Monitor Focus) */}
      <div
        ref={upperStageRef}
        className="flex flex-col lg:flex-row items-stretch gap-2 lg:gap-0 min-h-[300px] lg:h-[calc(100dvh-390px)] lg:min-h-[380px] lg:max-h-[600px]"
      >
        {/* Left Resizable Media / Resources Panel (Desktop >= 1024px) */}
        {desktopLeftOpen && (
          <>
            <aside
              style={{ width: `${leftWidthPx}px` }}
              aria-label="Media and Resource Browser"
              className="hidden lg:flex flex-col shrink-0 sq-card surface-card bg-white dark:bg-[#141418] p-3 overflow-hidden"
            >
              <TimelineResourcePanel
                activeCategory={resourceCategory}
                onCategoryChange={setResourceCategory}
                onInsertResource={handleInsertResource}
              />
            </aside>
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Resize resources panel"
              aria-valuenow={leftWidthPx}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') setLeftWidthPx((w) => clampPanelWidth('left', w - 16));
                if (e.key === 'ArrowRight') setLeftWidthPx((w) => clampPanelWidth('left', w + 16));
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture?.(e.pointerId);
                splitResizeRef.current = { side: 'left', startX: e.clientX, initialWidth: leftWidthPx };
                setActiveSplitter('left');
                document.body.style.userSelect = 'none';
                document.body.style.cursor = 'col-resize';
              }}
              className="hidden lg:flex w-2.5 shrink-0 items-center justify-center cursor-col-resize touch-none group focus:outline-none"
            >
              <span
                className={`h-10 w-[3px] rounded-full transition-colors ${
                  activeSplitter === 'left'
                    ? 'bg-[#E16DCE]'
                    : 'bg-[#D6D6D0] dark:bg-[#32323D] group-hover:bg-[#F9B4ED]'
                }`}
              />
            </div>
          </>
        )}

        {/* Center Video Preview Monitor */}
        <div className="flex-1 min-w-0 sq-card surface-card bg-white dark:bg-[#141418] p-3 overflow-hidden flex flex-col">
          <TimelinePreviewMonitor
            doc={doc}
            playhead={playhead}
            totalDuration={totalDuration}
            isPlaying={isPlaying}
            masterMuted={masterMuted}
            masterVolume={masterVolume}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onSeek={(t) => {
              setIsPlaying(false);
              setPlayhead(t);
            }}
            onStepFrame={handleStepFrame}
            onToggleMute={() => setMasterMuted((m) => !m)}
            onVolumeChange={(val) => {
              setMasterVolume(val);
              if (val > 0 && masterMuted) setMasterMuted(false);
            }}
            onSelectClip={(id) => setSelectedClipIds([id])}
          />
        </div>

        {/* Right Resizable Contextual Properties Inspector (Desktop >= 1024px) */}
        {desktopRightOpen && (
          <>
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Resize properties panel"
              aria-valuenow={rightWidthPx}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') setRightWidthPx((w) => clampPanelWidth('right', w + 16));
                if (e.key === 'ArrowRight') setRightWidthPx((w) => clampPanelWidth('right', w - 16));
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture?.(e.pointerId);
                splitResizeRef.current = { side: 'right', startX: e.clientX, initialWidth: rightWidthPx };
                setActiveSplitter('right');
                document.body.style.userSelect = 'none';
                document.body.style.cursor = 'col-resize';
              }}
              className="hidden lg:flex w-2.5 shrink-0 items-center justify-center cursor-col-resize touch-none group focus:outline-none"
            >
              <span
                className={`h-10 w-[3px] rounded-full transition-colors ${
                  activeSplitter === 'right'
                    ? 'bg-[#E16DCE]'
                    : 'bg-[#D6D6D0] dark:bg-[#32323D] group-hover:bg-[#F9B4ED]'
                }`}
              />
            </div>
            <aside
              style={{ width: `${rightWidthPx}px` }}
              aria-label="Clip Properties Inspector"
              className="hidden lg:flex flex-col shrink-0 sq-card surface-card bg-white dark:bg-[#141418] p-3 overflow-hidden"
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
          </>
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
        </div>
        <Badge tone="neutral">
          {doc.clips.length} clips · {totalDuration}s
        </Badge>
      </div>

      {/* D. Multi-Track Timeline Workspace */}
      <TimelineTracksPanel
        doc={doc}
        playhead={playhead}
        isPlaying={isPlaying}
        zoom={zoom}
        tool={tool}
        selectedClipIds={selectedClipIds}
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

      {/* Mobile CapCut-Inspired Editing Action Bar (< 600px, >= 44px touch targets) */}
      <div
        aria-label="Mobile timeline tools"
        className="sm:hidden sq-card surface-card bg-white dark:bg-[#141418] p-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar"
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
      </div>

      <div className="sm:hidden">
        <Sheet
          open={mobileSheet !== null}
          onClose={() => setMobileSheet(null)}
          title={mobileSheet === 'resources' ? 'Add Media, Audio, Text & FX' : 'Clip Properties'}
          description={
            mobileSheet === 'resources'
              ? 'Tap Add to place any item at the playhead.'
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

      {/* Export Demo Preview Modal */}
      <Modal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        size="md"
        title="Export Timeline (Frontend UI Demo)"
        description="Preview sequence metrics before handing off to Muse Studio's export tab."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setExportModalOpen(false)}>
              Close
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
                Open Export Settings Tab
              </Button>
            )}
            <Button
              variant="pastel"
              size="sm"
              onClick={() => {
                setExportModalOpen(false);
                onToast(`Simulated export queued for "${doc.settings.name}" (UI demo only)`);
              }}
            >
              Simulate Export Preview
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            {[
              ['Project', doc.settings.name],
              ['Resolution', doc.settings.resolution],
              ['Frame Rate', `${doc.settings.fps} fps`],
              ['Active Clips', `${doc.clips.length} across ${doc.tracks.length} tracks`],
            ].map(([label, val]) => (
              <div key={label} className="sq-card bg-[#FAF9F7] dark:bg-[#1A1A22] p-3">
                <div className="text-[11px] text-[#60605E] dark:text-[#9898A3]">{label}</div>
                <div className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{val}</div>
              </div>
            ))}
          </div>
          <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
            This workspace is a frontend UI demonstration. No real video rendering, transcoding, or file writing is performed.
          </p>
        </div>
      </Modal>
    </section>
  );
}
