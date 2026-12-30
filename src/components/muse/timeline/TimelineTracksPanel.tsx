import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AddSquareIcon,
  ClapperboardPlayIcon,
  CopyIcon,
  CursorIcon,
  EyeClosedIcon,
  EyeIcon,
  FullScreenIcon,
  LayersMinimalisticIcon,
  LockIcon,
  LockUnlockedIcon,
  MagicWand3Icon,
  MagnetIcon,
  MaximizeIcon,
  MenuDotsVerticalIcon,
  MinimizeIcon,
  MusicNotesIcon,
  MutedIcon,
  ScissorsIcon,
  ScissorsSquareIcon,
  StarsMinimalisticIcon,
  TextFieldIcon,
  TrashBinMinimalistic2Icon,
  UndoLeftIcon,
  UndoRightIcon,
  VolumeLoudIcon,
} from '@solar-icons/react/linear';
import {
  ClapperboardPlayIcon as ClapperboardPlayBold,
  LayersMinimalisticIcon as LayersMinimalisticBold,
  MusicNotesIcon as MusicNotesBold,
  MutedIcon as MutedBold,
  PauseIcon as PauseBold,
  PlayIcon as PlayBold,
  StarsMinimalisticIcon as StarsMinimalisticBold,
  TextFieldIcon as TextFieldBold,
  VolumeLoudIcon as VolumeLoudBold,
} from '@solar-icons/react/bold';
import { Badge } from '../../ds/DataDisplay';
import { Button, IconButton } from '../../ds/Button';
import { Input } from '../../ds/Inputs';
import { DropdownMenu, Modal, type MenuAction } from '../../ds/Overlays';
import {
  clampPlaybackRange,
  closeTrackGaps,
  formatTimecode,
  getTimelineTotalDuration,
  isTrackCompatibleWithClip,
  nextTimelineId,
  roundTime,
  snapTimelineValue,
  TIMELINE_MAX_LENGTH,
  TIMELINE_MIN_DURATION,
  type TimelineClipItem,
  type TimelineDocumentState,
  type TimelineTool,
  type TimelineTrack,
  type TimelineTrackType,
  type TrackHeightMode,
} from '../../../data/timelineDemoData';

const TRACK_ICON: Record<TimelineTrackType, React.ComponentType<{ className?: string }>> = {
  video: ClapperboardPlayBold,
  overlay: LayersMinimalisticBold,
  text: TextFieldBold,
  audio: MusicNotesBold,
  effects: StarsMinimalisticBold,
};

const TRACK_ICON_STYLE: Record<TimelineTrackType, string> = {
  effects: 'bg-[#F7C6EE]/30 text-[#A82296] dark:bg-[#F7C6EE]/18 dark:text-[#F7C6EE]',
  text: 'bg-[#EDF485]/55 text-[#6D6C00] dark:bg-[#EDF485]/18 dark:text-[#EDF485]',
  overlay: 'bg-[#DCC9F7]/45 text-[#5D32B0] dark:bg-[#DCC9F7]/18 dark:text-[#DCC9F7]',
  video: 'bg-[#B0E0F7]/45 text-[#0F6590] dark:bg-[#B0E0F7]/18 dark:text-[#B0E0F7]',
  audio: 'bg-[#BDE7C8]/50 text-[#186E3E] dark:bg-[#BDE7C8]/18 dark:text-[#BDE7C8]',
};

/* Sleek compact track heights — roughly half previous vertical footprint */
const TRACK_HEIGHT_PX: Record<TrackHeightMode, number> = {
  compact: 34,
  default: 36,
  tall: 42,
};

interface DragSession {
  mode: 'move' | 'trim-left' | 'trim-right' | 'scrub' | 'range-in' | 'range-out';
  clipId?: string;
  startX: number;
  startY: number;
  initialStart: number;
  initialDuration: number;
  initialTrackId?: string;
  initialPlayhead: number;
  initialRangeIn: number;
  initialRangeOut: number;
  hasMoved: boolean;
  workingDoc: TimelineDocumentState | null;
}

interface FloatingMenuState {
  x: number;
  y: number;
  items: MenuAction[];
}

function didClipsChange(a: TimelineClipItem[], b: TimelineClipItem[]): boolean {
  if (a.length !== b.length) return true;
  for (let i = 0; i < a.length; i += 1) {
    const ca = a[i];
    const cb = b[i];
    if (
      ca.id !== cb.id ||
      ca.trackId !== cb.trackId ||
      ca.start !== cb.start ||
      ca.duration !== cb.duration
    ) {
      return true;
    }
  }
  return false;
}

function sampleWaveform(waveform: number[], maxBars: number): number[] {
  if (waveform.length <= maxBars) return waveform;
  const result: number[] = [];
  const step = waveform.length / maxBars;
  for (let i = 0; i < maxBars; i += 1) {
    const startIdx = Math.floor(i * step);
    const endIdx = Math.max(startIdx + 1, Math.min(waveform.length, Math.floor((i + 1) * step)));
    let peak = 0;
    for (let j = startIdx; j < endIdx; j += 1) {
      if (waveform[j] > peak) peak = waveform[j];
    }
    result.push(peak);
  }
  return result;
}

function ToolbarTip({
  label,
  align = 'center',
  children,
}: {
  label: string;
  align?: 'center' | 'start' | 'end';
  children: React.ReactNode;
}) {
  const posClass =
    align === 'start'
      ? 'left-0'
      : align === 'end'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';
  return (
    <span className="relative inline-flex items-center group/tip">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none hidden [@media(hover:hover)]:block absolute ${posClass} bottom-full mb-1.5 z-50 whitespace-nowrap sq-chip bg-[#16161A] dark:bg-[#F5F5F7] px-2 py-0.5 text-[10.5px] font-medium text-white dark:text-[#121216] opacity-0 translate-y-0.5 group-hover/tip:opacity-100 group-hover/tip:translate-y-0 group-focus-within/tip:opacity-100 group-focus-within/tip:translate-y-0 transition-all duration-120 shadow-md`}
      >
        {label}
      </span>
    </span>
  );
}

export function TimelineTracksPanel({
  doc,
  playhead,
  isPlaying = false,
  masterMuted = false,
  masterVolume = 85,
  zoom,
  tool,
  selectedClipIds,
  canUndo = false,
  canRedo = false,
  undoCount = 0,
  redoCount = 0,
  onUndo,
  onRedo,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
  onPlayheadChange,
  onZoomChange,
  onToolChange,
  onSelectClips,
  onToggleClipSelection,
  onSplitAtPlayhead,
  onDuplicateSelected,
  onDeleteSelected,
  onCommitDocument,
  onCommitFromSnapshot,
  onTransientDocument,
  onToggleSnap,
  onToggleMagnetic,
  onRestoreDemo,
  onToast,
}: {
  doc: TimelineDocumentState;
  playhead: number;
  isPlaying?: boolean;
  masterMuted?: boolean;
  masterVolume?: number;
  zoom: number;
  tool: TimelineTool;
  selectedClipIds: string[];
  canUndo?: boolean;
  canRedo?: boolean;
  undoCount?: number;
  redoCount?: number;
  onUndo?: () => void;
  onRedo?: () => void;
  onTogglePlay?: () => void;
  onToggleMute?: () => void;
  onVolumeChange?: (val: number) => void;
  onPlayheadChange: (t: number) => void;
  onZoomChange: (z: number) => void;
  onToolChange: (t: TimelineTool) => void;
  onSelectClips: (ids: string[]) => void;
  onToggleClipSelection: (id: string) => void;
  onSplitAtPlayhead: (clipId?: string, explicitTime?: number) => void;
  onDuplicateSelected: (clipIds?: string[]) => void;
  onDeleteSelected: (clipIds?: string[]) => void;
  onCommitDocument: (next: TimelineDocumentState, label: string) => void;
  onCommitFromSnapshot: (preDragDoc: TimelineDocumentState, next: TimelineDocumentState, label: string) => void;
  onTransientDocument: (next: TimelineDocumentState) => void;
  onToggleSnap: () => void;
  onToggleMagnetic: () => void;
  onRestoreDemo: () => void;
  onToast: (msg: string) => void;
}) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const floatingMenuRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const preDragDocRef = useRef<TimelineDocumentState | null>(null);

  const [activeDragHint, setActiveDragHint] = useState<string | null>(null);
  const [renameTrackTarget, setRenameTrackTarget] = useState<TimelineTrack | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [floatingMenu, setFloatingMenu] = useState<FloatingMenuState | null>(null);

  const totalDuration = useMemo(() => getTimelineTotalDuration(doc.clips), [doc.clips]);
  const pxPerSecond = useMemo(() => 34 * (zoom / 100), [zoom]);
  /* Exact coordinate width: never padded past totalDuration * pxPerSecond so ruler, clips, and playhead never drift */
  const canvasWidthPx = useMemo(
    () => Math.max(1, Math.round(totalDuration * pxPerSecond)),
    [totalDuration, pxPerSecond],
  );
  const clampedRange = useMemo(
    () => clampPlaybackRange(doc.rangeIn, doc.rangeOut, totalDuration),
    [doc.rangeIn, doc.rangeOut, totalDuration],
  );

  const selectedSet = useMemo(() => new Set(selectedClipIds), [selectedClipIds]);
  const trackById = useMemo(() => new Map(doc.tracks.map((t) => [t.id, t])), [doc.tracks]);

  /* Keep latest values in refs so window pointer listeners bind cleanly once without per-frame churn */
  const latestRef = useRef({
    doc,
    playhead,
    pxPerSecond,
    totalDuration,
    onPlayheadChange,
    onTransientDocument,
    onCommitFromSnapshot,
  });
  latestRef.current = {
    doc,
    playhead,
    pxPerSecond,
    totalDuration,
    onPlayheadChange,
    onTransientDocument,
    onCommitFromSnapshot,
  };

  const rulerTicks = useMemo(() => {
    const step = zoom >= 150 ? 1 : zoom >= 85 ? 2 : 5;
    const ticks: number[] = [];
    for (let s = 0; s <= totalDuration; s += step) {
      ticks.push(s);
    }
    return ticks;
  }, [totalDuration, zoom]);

  const timeFromClientX = (clientX: number): number => {
    const el = canvasRef.current;
    const { playhead: ph, pxPerSecond: pps, totalDuration: dur } = latestRef.current;
    if (!el) return ph;
    const rect = el.getBoundingClientRect();
    const relX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    return Math.max(0, Math.min(dur, roundTime(relX / pps)));
  };

  const trackIdFromClientY = (clientY: number): string | undefined => {
    const container = canvasRef.current;
    if (!container) return undefined;
    const laneEls = container.querySelectorAll<HTMLElement>('[data-track-lane-id]');
    for (const el of laneEls) {
      const r = el.getBoundingClientRect();
      if (clientY >= r.top && clientY <= r.bottom) {
        return el.dataset.trackLaneId;
      }
    }
    return undefined;
  };

  /* Open floating menu clamped inside viewport so overflow-x-auto never clips track or clip menus */
  const openFloatingMenu = (clientX: number, clientY: number, items: MenuAction[]) => {
    const menuWidth = 216;
    const estHeight = Math.min(420, items.length * 36 + 16);
    const maxX = typeof window !== 'undefined' ? window.innerWidth - menuWidth - 8 : clientX;
    const maxY = typeof window !== 'undefined' ? window.innerHeight - estHeight - 8 : clientY;
    setFloatingMenu({
      x: Math.max(8, Math.min(maxX, clientX)),
      y: Math.max(8, Math.min(maxY, clientY)),
      items,
    });
  };

  /* Dismiss floating menu on outside click, Escape, or scroll */
  useEffect(() => {
    if (!floatingMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (floatingMenuRef.current && floatingMenuRef.current.contains(e.target as Node)) return;
      setFloatingMenu(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFloatingMenu(null);
    };
    const onScroll = () => setFloatingMenu(null);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [floatingMenu]);

  /* Auto-scroll horizontal canvas to keep playhead visible during active playback */
  useEffect(() => {
    if (!isPlaying) return;
    const scroller = scrollContainerRef.current;
    if (!scroller) return;
    const headerWidth = scroller.clientWidth < 640 ? 92 : 116;
    const playheadX = playhead * pxPerSecond;
    const visibleStart = scroller.scrollLeft;
    const visibleWidth = Math.max(120, scroller.clientWidth - headerWidth);
    const visibleEnd = visibleStart + visibleWidth;
    if (playheadX < visibleStart + 12) {
      scroller.scrollLeft = Math.max(0, playheadX - 24);
    } else if (playheadX > visibleEnd - 36) {
      scroller.scrollLeft = Math.max(0, playheadX - visibleWidth + 64);
    }
  }, [isPlaying, playhead, pxPerSecond]);

  /* Unified ref-backed pointer drag/trim/scrub/range listeners (bound once) */
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;

      const {
        doc: currentDoc,
        playhead: currentPlayhead,
        pxPerSecond: pps,
        totalDuration: dur,
        onPlayheadChange: setPh,
        onTransientDocument: setTransient,
      } = latestRef.current;

      if (drag.mode === 'scrub') {
        const nextT = snapTimelineValue(timeFromClientX(e.clientX), {
          enabled: currentDoc.settings.snapEnabled && !e.shiftKey,
          playhead: drag.initialPlayhead,
          clips: currentDoc.clips,
          threshold: 0.2,
        });
        setPh(Math.max(0, Math.min(dur, nextT)));
        return;
      }

      const baseDoc = preDragDocRef.current;
      if (!baseDoc) return;

      if (drag.mode === 'range-in') {
        const nextIn = Math.max(0, Math.min(baseDoc.rangeOut - 1, timeFromClientX(e.clientX)));
        const nextDoc = { ...baseDoc, rangeIn: roundTime(nextIn) };
        drag.hasMoved = true;
        drag.workingDoc = nextDoc;
        setTransient(nextDoc);
        setActiveDragHint(
          `Range In: ${formatTimecode(nextIn, baseDoc.settings.fps, baseDoc.settings.timecodeMode)}`,
        );
        return;
      }

      if (drag.mode === 'range-out') {
        const nextOut = Math.min(dur, Math.max(baseDoc.rangeIn + 1, timeFromClientX(e.clientX)));
        const nextDoc = { ...baseDoc, rangeOut: roundTime(nextOut) };
        drag.hasMoved = true;
        drag.workingDoc = nextDoc;
        setTransient(nextDoc);
        setActiveDragHint(
          `Range Out: ${formatTimecode(nextOut, baseDoc.settings.fps, baseDoc.settings.timecodeMode)}`,
        );
        return;
      }

      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (!drag.hasMoved && Math.abs(dx) < 3 && Math.abs(dy) < 3) {
        return;
      }
      drag.hasMoved = true;

      const clip = baseDoc.clips.find((c) => c.id === drag.clipId);
      if (!clip) return;
      const deltaSec = dx / pps;

      if (drag.mode === 'move') {
        const snappedStart = snapTimelineValue(drag.initialStart + deltaSec, {
          enabled: baseDoc.settings.snapEnabled && !e.shiftKey,
          playhead: currentPlayhead,
          clips: baseDoc.clips,
          ignoreClipId: clip.id,
        });
        const clampedStart = Math.max(0, Math.min(TIMELINE_MAX_LENGTH - clip.duration, snappedStart));
        const hoveredTrackId = trackIdFromClientY(e.clientY);
        let nextTrackId = drag.initialTrackId ?? clip.trackId;
        if (hoveredTrackId && hoveredTrackId !== nextTrackId) {
          const candidateTrack = baseDoc.tracks.find((t) => t.id === hoveredTrackId);
          if (
            candidateTrack &&
            !candidateTrack.locked &&
            isTrackCompatibleWithClip(candidateTrack.type, clip.kind)
          ) {
            nextTrackId = candidateTrack.id;
          }
        }
        const nextClips = baseDoc.clips.map((c) =>
          c.id === clip.id ? { ...c, start: clampedStart, trackId: nextTrackId } : c,
        );
        const nextDoc = { ...baseDoc, clips: nextClips };
        drag.workingDoc = nextDoc;
        setTransient(nextDoc);
        const trName = baseDoc.tracks.find((t) => t.id === nextTrackId)?.name ?? '';
        setActiveDragHint(
          `${formatTimecode(clampedStart, baseDoc.settings.fps, baseDoc.settings.timecodeMode)} · ${trName}`,
        );
      } else if (drag.mode === 'trim-left') {
        const oldEnd = roundTime(drag.initialStart + drag.initialDuration);
        const rawStart = snapTimelineValue(drag.initialStart + deltaSec, {
          enabled: baseDoc.settings.snapEnabled && !e.shiftKey,
          playhead: currentPlayhead,
          clips: baseDoc.clips,
          ignoreClipId: clip.id,
        });
        const clampedStart = Math.max(0, Math.min(oldEnd - TIMELINE_MIN_DURATION, rawStart));
        const nextDuration = roundTime(oldEnd - clampedStart);
        const nextClips = baseDoc.clips.map((c) =>
          c.id === clip.id ? { ...c, start: clampedStart, duration: nextDuration } : c,
        );
        const nextDoc = { ...baseDoc, clips: nextClips };
        drag.workingDoc = nextDoc;
        setTransient(nextDoc);
        setActiveDragHint(`In ${clampedStart.toFixed(2)}s · Dur ${nextDuration.toFixed(2)}s`);
      } else if (drag.mode === 'trim-right') {
        const rawEnd = snapTimelineValue(drag.initialStart + drag.initialDuration + deltaSec, {
          enabled: baseDoc.settings.snapEnabled && !e.shiftKey,
          playhead: currentPlayhead,
          clips: baseDoc.clips,
          ignoreClipId: clip.id,
        });
        const clampedEnd = Math.min(
          TIMELINE_MAX_LENGTH,
          Math.max(drag.initialStart + TIMELINE_MIN_DURATION, rawEnd),
        );
        const nextDuration = roundTime(clampedEnd - drag.initialStart);
        const nextClips = baseDoc.clips.map((c) =>
          c.id === clip.id ? { ...c, duration: nextDuration } : c,
        );
        const nextDoc = { ...baseDoc, clips: nextClips };
        drag.workingDoc = nextDoc;
        setTransient(nextDoc);
        setActiveDragHint(`Out ${clampedEnd.toFixed(2)}s · Dur ${nextDuration.toFixed(2)}s`);
      }
    };

    const handlePointerUp = () => {
      const drag = dragRef.current;
      const baseDoc = preDragDocRef.current;
      if (!drag) return;
      dragRef.current = null;
      preDragDocRef.current = null;
      setActiveDragHint(null);

      if (drag.mode === 'scrub' || !baseDoc || !drag.hasMoved || !drag.workingDoc) return;

      const commitSnap = latestRef.current.onCommitFromSnapshot;
      if (drag.mode === 'move' || drag.mode === 'trim-left' || drag.mode === 'trim-right') {
        let finalDoc = drag.workingDoc;
        if (baseDoc.settings.magneticEnabled && drag.clipId) {
          const updatedClip = finalDoc.clips.find((c) => c.id === drag.clipId);
          let nextClips = finalDoc.clips;
          if (updatedClip) {
            nextClips = closeTrackGaps(nextClips, updatedClip.trackId);
            if (drag.initialTrackId && drag.initialTrackId !== updatedClip.trackId) {
              nextClips = closeTrackGaps(nextClips, drag.initialTrackId);
            }
          }
          finalDoc = { ...finalDoc, clips: nextClips };
        }
        if (didClipsChange(baseDoc.clips, finalDoc.clips)) {
          commitSnap(baseDoc, finalDoc, drag.mode === 'move' ? 'Move clip' : 'Trim clip');
        }
      } else if (drag.mode === 'range-in' || drag.mode === 'range-out') {
        const finalDoc = drag.workingDoc;
        if (finalDoc.rangeIn !== baseDoc.rangeIn || finalDoc.rangeOut !== baseDoc.rangeOut) {
          commitSnap(baseDoc, finalDoc, 'Adjust playback range');
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  const handleFitTimeline = () => {
    const scroller = scrollContainerRef.current;
    if (!scroller) {
      onZoomChange(100);
      return;
    }
    const headerW = scroller.clientWidth < 640 ? 92 : 116;
    const available = Math.max(180, scroller.clientWidth - headerW - 12);
    const targetZoom = Math.round((available / (totalDuration * 34)) * 100);
    onZoomChange(Math.max(55, Math.min(240, targetZoom)));
    onToast('Fitted timeline to viewport');
  };

  const addTrack = (type: TimelineTrackType) => {
    const count = doc.tracks.filter((t) => t.type === type).length + 1;
    const labelMap: Record<TimelineTrackType, string> = {
      video: `Video ${count}`,
      overlay: `Overlay ${count}`,
      text: `Text ${count}`,
      audio: `Audio ${count}`,
      effects: `FX ${count}`,
    };
    const nextTrack: TimelineTrack = {
      id: nextTimelineId(`tr-${type}`),
      type,
      name: labelMap[type],
      visible: true,
      muted: false,
      locked: false,
      height: type === 'video' ? 'tall' : type === 'audio' || type === 'overlay' ? 'default' : 'compact',
    };
    onCommitDocument({ ...doc, tracks: [...doc.tracks, nextTrack] }, `Add ${labelMap[type]} track`);
    onToast(`Added "${nextTrack.name}" track`);
  };

  const toggleTrackProp = (trackId: string, field: 'visible' | 'muted' | 'locked') => {
    const tr = doc.tracks.find((t) => t.id === trackId);
    if (!tr) return;
    const nextTracks = doc.tracks.map((t) => (t.id === trackId ? { ...t, [field]: !t[field] } : t));
    onCommitDocument({ ...doc, tracks: nextTracks }, `Toggle ${field} on ${tr.name}`);
  };

  const setTrackHeight = (trackId: string, height: TrackHeightMode) => {
    const nextTracks = doc.tracks.map((t) => (t.id === trackId ? { ...t, height } : t));
    onCommitDocument({ ...doc, tracks: nextTracks }, 'Resize track height');
  };

  const moveTrackOrder = (trackId: string, dir: -1 | 1) => {
    const idx = doc.tracks.findIndex((t) => t.id === trackId);
    const nextIdx = idx + dir;
    if (idx < 0 || nextIdx < 0 || nextIdx >= doc.tracks.length) return;
    const copy = [...doc.tracks];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    onCommitDocument({ ...doc, tracks: copy }, `Reorder track "${moved.name}"`);
  };

  const duplicateTrack = (track: TimelineTrack) => {
    const newTrackId = nextTimelineId(`tr-${track.type}`);
    const newTrack: TimelineTrack = {
      ...track,
      id: newTrackId,
      name: `${track.name} Copy`,
      locked: false,
    };
    const clonedClips = doc.clips
      .filter((c) => c.trackId === track.id)
      .map((c) => ({
        ...c,
        id: nextTimelineId(`${c.id}-dup`),
        trackId: newTrackId,
      }));
    const idx = doc.tracks.findIndex((t) => t.id === track.id);
    const nextTracks = [...doc.tracks];
    nextTracks.splice(idx + 1, 0, newTrack);
    onCommitDocument(
      { ...doc, tracks: nextTracks, clips: [...doc.clips, ...clonedClips] },
      `Duplicate track "${track.name}"`,
    );
    onToast(`Duplicated "${track.name}"`);
  };

  const deleteTrack = (track: TimelineTrack) => {
    if (doc.tracks.length <= 1) {
      onToast('Keep at least one track on the timeline');
      return;
    }
    const nextTracks = doc.tracks.filter((t) => t.id !== track.id);
    const nextClips = doc.clips.filter((c) => c.trackId !== track.id);
    onSelectClips(selectedClipIds.filter((id) => nextClips.some((c) => c.id === id)));
    onCommitDocument({ ...doc, tracks: nextTracks, clips: nextClips }, `Delete track "${track.name}"`);
    onToast(`Deleted track "${track.name}"`);
  };

  const buildTrackMenuItems = (track: TimelineTrack, idx: number): MenuAction[] => [
    {
      id: 'rename',
      label: 'Rename Track',
      onSelect: () => {
        setRenameTrackTarget(track);
        setRenameDraft(track.name);
      },
    },
    {
      id: 'duplicate',
      label: 'Duplicate Track',
      icon: <CopyIcon className="h-3.5 w-3.5" />,
      onSelect: () => duplicateTrack(track),
    },
    {
      id: 'move-up',
      label: 'Move Track Up',
      disabled: idx === 0,
      onSelect: () => moveTrackOrder(track.id, -1),
    },
    {
      id: 'move-down',
      label: 'Move Track Down',
      disabled: idx === doc.tracks.length - 1,
      onSelect: () => moveTrackOrder(track.id, 1),
    },
    {
      id: 'height-compact',
      label: `Height: Compact${track.height === 'compact' ? ' ✓' : ''}`,
      dividerBefore: true,
      onSelect: () => setTrackHeight(track.id, 'compact'),
    },
    {
      id: 'height-default',
      label: `Height: Default${track.height === 'default' ? ' ✓' : ''}`,
      onSelect: () => setTrackHeight(track.id, 'default'),
    },
    {
      id: 'height-tall',
      label: `Height: Tall${track.height === 'tall' ? ' ✓' : ''}`,
      onSelect: () => setTrackHeight(track.id, 'tall'),
    },
    {
      id: 'lock',
      label: track.locked ? 'Unlock Track' : 'Lock Track',
      dividerBefore: true,
      onSelect: () => toggleTrackProp(track.id, 'locked'),
    },
    {
      id: 'clear',
      label: 'Clear Track Clips',
      disabled: track.locked || !doc.clips.some((c) => c.trackId === track.id),
      onSelect: () => {
        const nextClips = doc.clips.filter((c) => c.trackId !== track.id);
        onSelectClips(selectedClipIds.filter((id) => nextClips.some((c) => c.id === id)));
        onCommitDocument({ ...doc, clips: nextClips }, `Clear clips in ${track.name}`);
        onToast(`Cleared clips from "${track.name}"`);
      },
    },
    {
      id: 'delete',
      label: 'Delete Track',
      danger: true,
      disabled: doc.tracks.length <= 1,
      onSelect: () => deleteTrack(track),
    },
  ];

  const buildClipMenuItems = (clip: TimelineClipItem): MenuAction[] => {
    const tr = trackById.get(clip.trackId);
    const isLocked = Boolean(tr?.locked);
    const compatibleOtherTracks = doc.tracks.filter(
      (t) => t.id !== clip.trackId && !t.locked && isTrackCompatibleWithClip(t.type, clip.kind),
    );
    return [
      {
        id: 'split',
        label: 'Split at Playhead',
        icon: <ScissorsIcon className="h-3.5 w-3.5" />,
        shortcut: ['S'],
        disabled: isLocked,
        onSelect: () => onSplitAtPlayhead(clip.id, playhead),
      },
      {
        id: 'duplicate',
        label: 'Duplicate Clip',
        icon: <CopyIcon className="h-3.5 w-3.5" />,
        disabled: isLocked,
        onSelect: () => onDuplicateSelected([clip.id]),
      },
      ...compatibleOtherTracks.map((target) => ({
        id: `move-${target.id}`,
        label: `Move to "${target.name}"`,
        onSelect: () => {
          let nextClips = doc.clips.map((c) => (c.id === clip.id ? { ...c, trackId: target.id } : c));
          if (doc.settings.magneticEnabled) {
            nextClips = closeTrackGaps(nextClips, target.id);
            nextClips = closeTrackGaps(nextClips, clip.trackId);
          }
          onCommitDocument({ ...doc, clips: nextClips }, `Move clip to ${target.name}`);
          onToast(`Moved "${clip.title}" to ${target.name}`);
        },
      })),
      {
        id: 'delete',
        label: 'Delete Clip',
        icon: <TrashBinMinimalistic2Icon className="h-3.5 w-3.5" />,
        shortcut: ['Del'],
        danger: true,
        dividerBefore: true,
        disabled: isLocked,
        onSelect: () => onDeleteSelected([clip.id]),
      },
    ];
  };

  return (
    <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115]">
      {/* Ultra-Minimal Icon-Only Timeline Toolbar — Undo/Redo + Tools + Zoom */}
      <div
        role="toolbar"
        aria-label="Timeline editing tools"
        className="relative z-30 flex flex-wrap items-center justify-between gap-1 px-2 py-1.5 bg-[#FAF9F7] dark:bg-[#111115] rounded-t-[12px]"
      >
        {/* Left: Undo/Redo, Selection Tools & Clip Actions (All Icon-Only) */}
        <div className="flex flex-wrap items-center gap-1">
          {(onUndo || onRedo) && (
            <>
              <ToolbarTip align="start" label={`Undo (⌘Z)${undoCount > 0 ? ` · ${undoCount}` : ''}`}>
                <IconButton
                  size="sm"
                  variant="soft"
                  disabled={!canUndo}
                  aria-label="Undo"
                  onClick={onUndo}
                  className="!h-7 !w-7"
                >
                  <UndoLeftIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
                </IconButton>
              </ToolbarTip>
              <ToolbarTip label={`Redo (⌘⇧Z)${redoCount > 0 ? ` · ${redoCount}` : ''}`}>
                <IconButton
                  size="sm"
                  variant="soft"
                  disabled={!canRedo}
                  aria-label="Redo"
                  onClick={onRedo}
                  className="!h-7 !w-7"
                >
                  <UndoRightIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
                </IconButton>
              </ToolbarTip>
              <span className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.08] mx-0.5" aria-hidden="true" />
            </>
          )}

          {(
            [
              { id: 'select', label: 'Select', icon: <CursorIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> },
              { id: 'multi', label: 'Multi-select', icon: <LayersMinimalisticIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> },
              { id: 'split', label: 'Razor tool', icon: <ScissorsSquareIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> },
            ] as const
          ).map((item) => (
            <ToolbarTip key={item.id} label={item.label}>
              <button
                type="button"
                aria-label={item.label}
                aria-pressed={tool === item.id}
                onClick={() => onToolChange(item.id)}
                className={`inline-flex items-center justify-center sq-btn-sm h-7 w-7 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416]/30 dark:focus-visible:ring-[#F7C6EE]/60 ${
                  tool === item.id
                    ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                    : 'btn-tactile-soft bg-white dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {item.icon}
              </button>
            </ToolbarTip>
          ))}

          <span className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.08] mx-0.5" aria-hidden="true" />

          <ToolbarTip label="Split at playhead (S)">
            <IconButton
              size="sm"
              variant="soft"
              aria-label="Split clip at playhead"
              onClick={() => onSplitAtPlayhead()}
              className="!h-7 !w-7"
            >
              <ScissorsIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
            </IconButton>
          </ToolbarTip>

          <ToolbarTip label="Duplicate clip">
            <IconButton
              size="sm"
              variant="soft"
              disabled={selectedClipIds.length === 0}
              aria-label="Duplicate selected clip"
              onClick={() => onDuplicateSelected()}
              className="!h-7 !w-7"
            >
              <CopyIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
            </IconButton>
          </ToolbarTip>

          <ToolbarTip label="Delete clip (Del)">
            <IconButton
              size="sm"
              variant="danger"
              disabled={selectedClipIds.length === 0}
              aria-label="Delete selected clip"
              onClick={() => onDeleteSelected()}
              className="!h-7 !w-7"
            >
              <TrashBinMinimalistic2Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
            </IconButton>
          </ToolbarTip>

          {selectedClipIds.length > 1 && <Badge tone="pink">{selectedClipIds.length} selected</Badge>}
          {activeDragHint && <Badge tone="yellow">{activeDragHint}</Badge>}
        </div>

        {/* Center: Redesigned Play + Time & Trendy Sound Capsule Slider */}
        {(onTogglePlay || onToggleMute || onVolumeChange) && (
          <div className="order-first w-full sm:order-none sm:w-auto flex items-center justify-between sm:justify-center gap-1.5 pb-1 sm:pb-0 border-b border-black/[0.06] dark:border-white/[0.06] sm:border-b-0 mb-0.5 sm:mb-0">
            {onTogglePlay && (
              <ToolbarTip label={isPlaying ? 'Pause (Space)' : 'Play (Space)'}>
                <button
                  type="button"
                  aria-label={isPlaying ? 'Pause playback' : 'Play playback'}
                  aria-pressed={isPlaying}
                  onClick={onTogglePlay}
                  className={`relative inline-flex items-center gap-1.5 h-7 pl-2 pr-2.5 sq-btn-sm font-semibold cursor-pointer transition-all duration-200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EDF485]/70 ${
                    isPlaying
                      ? 'tl-play-active bg-[#EDF485] text-[#141410] shadow-[0_2px_10px_rgba(237,244,133,0.32)]'
                      : 'bg-[#141416] text-white hover:bg-[#232329] dark:bg-[#202028] dark:text-[#F5F5F7] dark:hover:bg-[#2A2A35] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                  }`}
                >
                  <span
                    key={isPlaying ? 'pause' : 'play'}
                    className="tl-play-icon-pop inline-flex items-center justify-center shrink-0"
                  >
                    {isPlaying ? (
                      <PauseBold className="h-3.5 w-3.5" />
                    ) : (
                      <PlayBold className="h-3.5 w-3.5 translate-x-[0.5px]" />
                    )}
                  </span>
                  <span className="font-mono font-tabular text-[11px] leading-none tracking-tight select-none">
                    {formatTimecode(playhead, doc.settings.fps, doc.settings.timecodeMode)}
                  </span>
                  {isPlaying && (
                    <span className="inline-flex items-end gap-[2px] h-2.5 ml-0.5" aria-hidden="true">
                      <span className="tl-eq-bar w-[2px] h-full rounded-full bg-[#141410]" />
                      <span className="tl-eq-bar w-[2px] h-full rounded-full bg-[#141410]" />
                      <span className="tl-eq-bar w-[2px] h-full rounded-full bg-[#141410]" />
                    </span>
                  )}
                </button>
              </ToolbarTip>
            )}

            {(onToggleMute || onVolumeChange) && (() => {
              const effectiveVol = masterMuted ? 0 : Math.max(0, Math.min(100, masterVolume));
              return (
                <div className="inline-flex items-center gap-1.5 h-7 pl-1 pr-2.5 sq-btn-sm bg-black/[0.045] dark:bg-white/[0.055] shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_1px_3px_rgba(0,0,0,0.35)]">
                  <ToolbarTip label={masterMuted || effectiveVol === 0 ? 'Unmute audio' : 'Mute audio'}>
                    <button
                      type="button"
                      aria-label={masterMuted || effectiveVol === 0 ? 'Unmute audio' : 'Mute audio'}
                      aria-pressed={masterMuted || effectiveVol === 0}
                      onClick={onToggleMute}
                      className={`inline-flex h-5 w-5 items-center justify-center sq-mini cursor-pointer transition-all duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E0F7]/70 ${
                        masterMuted || effectiveVol === 0
                          ? 'bg-[#FCE8E6] dark:bg-[#3A1E20] text-[#B33029] dark:text-[#F8B4AE]'
                          : 'text-[#141416] dark:text-[#E8E8EE] hover:bg-black/[0.07] dark:hover:bg-white/[0.1]'
                      }`}
                    >
                      <span
                        key={masterMuted || effectiveVol === 0 ? 'muted' : 'loud'}
                        className="tl-play-icon-pop inline-flex items-center justify-center"
                      >
                        {masterMuted || effectiveVol === 0 ? (
                          <MutedBold className="h-3.5 w-3.5" />
                        ) : (
                          <VolumeLoudBold className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </button>
                  </ToolbarTip>

                  <div className="group/vol relative flex items-center w-[54px] sm:w-[66px] xl:w-[82px] h-5">
                    {/* Recessed capsule track */}
                    <div className="relative h-2 w-full rounded-full bg-black/[0.12] dark:bg-white/[0.12] overflow-hidden shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]">
                      {/* Pastel gradient fill */}
                      <div
                        className="h-full rounded-full transition-[width] duration-75"
                        style={{
                          width: `${effectiveVol}%`,
                          background: 'linear-gradient(90deg, #F7C6EE 0%, #B0E0F7 52%, #EDF485 100%)',
                        }}
                      />
                    </div>
                    {/* Trendy vertical pill thumb */}
                    <span
                      aria-hidden="true"
                      style={{ left: `calc(${effectiveVol}% - 3px)` }}
                      className="pointer-events-none absolute top-1/2 -translate-y-1/2 h-3.5 w-[6px] rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.38),0_0_0_1px_rgba(20,20,22,0.16)] dark:shadow-[0_1px_6px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.28)] transition-transform duration-150 group-hover/vol:scale-y-115 group-hover/vol:scale-x-110"
                    />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={effectiveVol}
                      aria-label="Master volume"
                      onChange={(e) => onVolumeChange?.(Number(e.target.value))}
                      className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                    />
                  </div>

                  <span className="font-mono font-tabular text-[10px] font-semibold w-7 text-right text-[#4E4E4C] dark:text-[#C2C2CC] select-none">
                    {effectiveVol === 0 ? 'Off' : `${effectiveVol}%`}
                  </span>
                </div>
              );
            })()}
          </div>
        )}

        {/* Right: Snap, Magnetic, Add Track, Minimal Zoom & Fit (All Icon-Only) */}
        <div className="flex flex-wrap items-center gap-1">
          <ToolbarTip label={doc.settings.snapEnabled ? 'Snap: On' : 'Snap: Off'}>
            <button
              type="button"
              aria-label="Toggle snapping"
              aria-pressed={doc.settings.snapEnabled}
              onClick={onToggleSnap}
              className={`inline-flex items-center justify-center sq-btn-sm h-7 w-7 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416]/30 dark:focus-visible:ring-[#F7C6EE]/60 ${
                doc.settings.snapEnabled
                  ? 'bg-[#B0E0F7] text-[#102530]'
                  : 'btn-tactile-soft bg-white dark:bg-[#1C1C23] text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
              }`}
            >
              <MagnetIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          </ToolbarTip>

          <ToolbarTip label={doc.settings.magneticEnabled ? 'Magnetic: On' : 'Magnetic: Off'}>
            <button
              type="button"
              aria-label="Toggle magnetic timeline"
              aria-pressed={doc.settings.magneticEnabled}
              onClick={onToggleMagnetic}
              className={`inline-flex items-center justify-center sq-btn-sm h-7 w-7 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416]/30 dark:focus-visible:ring-[#F7C6EE]/60 ${
                doc.settings.magneticEnabled
                  ? 'bg-[#EDF485] text-[#141410]'
                  : 'btn-tactile-soft bg-white dark:bg-[#1C1C23] text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
              }`}
            >
              <MagicWand3Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          </ToolbarTip>

          <DropdownMenu
            align="right"
            items={[
              { id: 'add-video', label: '+ Video Track', onSelect: () => addTrack('video') },
              { id: 'add-overlay', label: '+ Overlay Track', onSelect: () => addTrack('overlay') },
              { id: 'add-text', label: '+ Text Track', onSelect: () => addTrack('text') },
              { id: 'add-audio', label: '+ Audio Track', onSelect: () => addTrack('audio') },
              { id: 'add-fx', label: '+ Effects Track', onSelect: () => addTrack('effects') },
            ]}
            trigger={
              <ToolbarTip label="Add track">
                <button
                  type="button"
                  aria-label="Add track"
                  className="inline-flex items-center justify-center sq-btn-sm h-7 w-7 btn-tactile-soft bg-white dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-[#F5F5F7] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416]/30 dark:focus-visible:ring-[#F7C6EE]/60"
                >
                  <AddSquareIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
                </button>
              </ToolbarTip>
            }
          />

          <span className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.08] mx-0.5" aria-hidden="true" />

          <div className="inline-flex items-center gap-0.5 bg-white dark:bg-[#1A1A22] sq-btn-sm h-7 px-1 btn-tactile-soft">
            <ToolbarTip label="Zoom out">
              <IconButton
                size="sm"
                variant="ghost"
                aria-label="Zoom out timeline"
                disabled={zoom <= 55}
                onClick={() => onZoomChange(Math.max(55, zoom - 20))}
                className="!h-5 !w-5"
              >
                <MinimizeIcon className="h-3 w-3" />
              </IconButton>
            </ToolbarTip>
            <span className="font-tabular text-[10.5px] font-semibold w-9 text-center text-[#141416] dark:text-[#F5F5F7] select-none">
              {zoom}%
            </span>
            <ToolbarTip label="Zoom in">
              <IconButton
                size="sm"
                variant="ghost"
                aria-label="Zoom in timeline"
                disabled={zoom >= 240}
                onClick={() => onZoomChange(Math.min(240, zoom + 20))}
                className="!h-5 !w-5"
              >
                <MaximizeIcon className="h-3 w-3" />
              </IconButton>
            </ToolbarTip>
          </div>

          <ToolbarTip align="end" label="Fit timeline">
            <IconButton
              size="sm"
              variant="soft"
              aria-label="Fit timeline to viewport"
              onClick={handleFitTimeline}
              className="!h-7 !w-7"
            >
              <FullScreenIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
            </IconButton>
          </ToolbarTip>
        </div>
      </div>

      {/* Empty Timeline State */}
      {doc.clips.length === 0 ? (
        <div className="bg-white dark:bg-[#14141A] px-6 py-6 flex flex-col items-center justify-center text-center gap-2 min-h-[160px] rounded-b-[12px] overflow-hidden">
          <div className="inline-flex h-9 w-9 items-center justify-center sq-control bg-[#FDF0FA] dark:bg-[#231B24] text-[#9E2E8F] dark:text-[#F7C6EE]">
            <ClapperboardPlayIcon className="h-4 w-4" strokeWidth={1.8} />
          </div>
          <div className="space-y-1 max-w-md">
            <h4 className="font-display text-[15px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
              Your timeline canvas is empty
            </h4>
            <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
              Insert clips, audio, titles, or color grades from the Media &amp; Resources panel, or restore the sample Travel Film cut.
            </p>
          </div>
          <Button size="sm" variant="pastel" onClick={onRestoreDemo}>
            Load Travel Film Demo
          </Button>
        </div>
      ) : (
        /* Scrollable Multi-Track Workspace — edge-to-edge, borderless tonal rows */
        <div
          ref={scrollContainerRef}
          className="relative overflow-x-auto overflow-y-auto max-h-[224px] scroll-adaptive bg-white dark:bg-[#14141A] rounded-b-[12px]"
        >
          <div className="flex min-w-full w-max">
            {/* Sticky Left Track Header Column — bold color-coded icons only (no text labels) */}
            <div className="sticky left-0 z-40 w-[92px] sm:w-[116px] shrink-0 bg-[#F4F3EF] dark:bg-[#15151C]">
              {/* Ruler Spacer + Playback Range Summary (pinned top-left on vertical + horizontal scroll) */}
              <div className="sticky top-0 z-50 h-[28px] box-border px-2 flex items-center justify-center bg-[#ECEBE6] dark:bg-[#121218]">
                <span className="font-mono text-[9.5px] font-semibold text-[#9E2E8F] dark:text-[#F7C6EE] font-tabular whitespace-nowrap">
                  {clampedRange.rangeIn.toFixed(0)}–{clampedRange.rangeOut.toFixed(0)}s
                </span>
              </div>

              {/* Track Header Rows — bold color-coded type icon + compact controls */}
              <div>
                {doc.tracks.map((track, idx) => {
                  const Icon = TRACK_ICON[track.type];
                  const iconStyle = TRACK_ICON_STYLE[track.type];
                  const rowH = TRACK_HEIGHT_PX[track.height];
                  const isMutedOrHidden = track.type === 'audio' ? track.muted : !track.visible;
                  const altBg =
                    idx % 2 === 1 ? 'bg-[#ECEBE6]/70 dark:bg-[#191922]' : 'bg-[#F4F3EF] dark:bg-[#15151C]';

                  return (
                    <div
                      key={track.id}
                      style={{ height: `${rowH}px` }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        openFloatingMenu(e.clientX, e.clientY, buildTrackMenuItems(track, idx));
                      }}
                      className={`box-border px-1.5 sm:px-2 flex items-center justify-between gap-1 transition-opacity ${altBg} ${
                        !track.visible ? 'opacity-50' : ''
                      }`}
                    >
                      {/* Bold Color-Coded Track Type Icon */}
                      <span
                        title={track.name}
                        aria-label={track.name}
                        className={`inline-flex h-6 w-6 items-center justify-center sq-mini shrink-0 ${iconStyle}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>

                      {/* Controls: Mute/Eye + Lock + Menu */}
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          aria-label={
                            track.type === 'audio'
                              ? `${track.muted ? 'Unmute' : 'Mute'} ${track.name}`
                              : `${track.visible ? 'Hide' : 'Show'} ${track.name}`
                          }
                          title={
                            track.type === 'audio'
                              ? track.muted
                                ? 'Unmute Track'
                                : 'Mute Track'
                              : track.visible
                                ? 'Hide Track'
                                : 'Show Track'
                          }
                          onClick={() =>
                            toggleTrackProp(track.id, track.type === 'audio' ? 'muted' : 'visible')
                          }
                          className={`inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center sq-mini cursor-pointer transition-colors ${
                            isMutedOrHidden
                              ? 'bg-[#FCE8E6] dark:bg-[#3A1E20] text-[#9A2C26] dark:text-[#F8B4AE]'
                              : 'text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]'
                          }`}
                        >
                          {track.type === 'audio' ? (
                            track.muted ? (
                              <MutedIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            ) : (
                              <VolumeLoudIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            )
                          ) : track.visible ? (
                            <EyeIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          ) : (
                            <EyeClosedIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          aria-label={`${track.locked ? 'Unlock' : 'Lock'} ${track.name}`}
                          title={track.locked ? 'Unlock Track' : 'Lock Track'}
                          onClick={() => toggleTrackProp(track.id, 'locked')}
                          className={`inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center sq-mini cursor-pointer transition-colors ${
                            track.locked
                              ? 'bg-[#EDF485] text-[#141410]'
                              : 'text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]'
                          }`}
                        >
                          {track.locked ? (
                            <LockIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          ) : (
                            <LockUnlockedIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          aria-label={`Track options for ${track.name}`}
                          title="Track options"
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            openFloatingMenu(rect.left, rect.bottom + 4, buildTrackMenuItems(track, idx));
                          }}
                          className="inline-flex h-5 w-5 sm:h-6 sm:w-5 items-center justify-center sq-mini text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer"
                        >
                          <MenuDotsVerticalIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Time Ruler & Track Lanes Area — tonal bands span 100% full width */}
            <div className="relative flex-1 min-w-0">
              {/* Full-width tonal lane background stripes (so ultrawide viewports look seamless edge-to-edge) */}
              <div className="pointer-events-none sticky top-0 z-10 h-[28px] w-full bg-[#F2F1EC] dark:bg-[#121218]" />
              <div className="pointer-events-none absolute inset-x-0 top-[28px] bottom-0 flex flex-col">
                {doc.tracks.map((track, idx) => {
                  const rowH = TRACK_HEIGHT_PX[track.height];
                  const altBg =
                    idx % 2 === 1 ? 'bg-[#F8F7F4] dark:bg-[#181820]' : 'bg-white dark:bg-[#14141A]';
                  return (
                    <div
                      key={track.id}
                      style={{ height: `${rowH}px` }}
                      className={`w-full shrink-0 ${altBg}`}
                    />
                  );
                })}
              </div>

              {/* Exact coordinate canvas (width === totalDuration * pxPerSecond, zero ruler/clip drift) */}
              <div
                ref={canvasRef}
                style={{ width: `${canvasWidthPx}px` }}
                className="relative -mt-[28px] shrink-0 select-none overflow-x-clip"
              >
                {/* Playback Range Bar + Slim Interactive Time Ruler */}
                <div
                  onPointerDown={(e) => {
                    const nextT = timeFromClientX(e.clientX);
                    dragRef.current = {
                      mode: 'scrub',
                      startX: e.clientX,
                      startY: e.clientY,
                      initialStart: 0,
                      initialDuration: 0,
                      initialPlayhead: nextT,
                      initialRangeIn: doc.rangeIn,
                      initialRangeOut: doc.rangeOut,
                      hasMoved: true,
                      workingDoc: null,
                    };
                    onPlayheadChange(Math.max(0, Math.min(totalDuration, nextT)));
                  }}
                  className="sticky top-0 z-30 h-[28px] box-border bg-[#F2F1EC] dark:bg-[#121218] cursor-ew-resize touch-none"
                >
                  {/* Playback In/Out Range Highlight Strip */}
                  <div
                    style={{
                      left: `${clampedRange.rangeIn * pxPerSecond}px`,
                      width: `${Math.max(16, (clampedRange.rangeOut - clampedRange.rangeIn) * pxPerSecond)}px`,
                    }}
                    className="absolute top-0 h-[5px] bg-[#F9B4ED]/65 dark:bg-[#F7C6EE]/45"
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      aria-label="Adjust playback range start"
                      title="Drag Playback Range In"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        preDragDocRef.current = doc;
                        dragRef.current = {
                          mode: 'range-in',
                          startX: e.clientX,
                          startY: e.clientY,
                          initialStart: 0,
                          initialDuration: 0,
                          initialPlayhead: playhead,
                          initialRangeIn: clampedRange.rangeIn,
                          initialRangeOut: clampedRange.rangeOut,
                          hasMoved: false,
                          workingDoc: null,
                        };
                      }}
                      className="absolute left-0 top-0 bottom-0 w-2 bg-[#E16DCE] cursor-col-resize touch-none before:absolute before:inset-y-0 before:-inset-x-1.5"
                    />
                    <button
                      type="button"
                      aria-label="Adjust playback range end"
                      title="Drag Playback Range Out"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        preDragDocRef.current = doc;
                        dragRef.current = {
                          mode: 'range-out',
                          startX: e.clientX,
                          startY: e.clientY,
                          initialStart: 0,
                          initialDuration: 0,
                          initialPlayhead: playhead,
                          initialRangeIn: clampedRange.rangeIn,
                          initialRangeOut: clampedRange.rangeOut,
                          hasMoved: false,
                          workingDoc: null,
                        };
                      }}
                      className="absolute right-0 top-0 bottom-0 w-2 bg-[#E16DCE] cursor-col-resize touch-none before:absolute before:inset-y-0 before:-inset-x-1.5"
                    />
                  </div>

                  {/* Quiet Ruler Time Tick Marks (no harsh vertical border grid) */}
                  {rulerTicks.map((sec) => {
                    const leftPx = sec * pxPerSecond;
                    const nearRightEdge = canvasWidthPx - leftPx < 36;
                    const label = formatTimecode(sec, doc.settings.fps, doc.settings.timecodeMode).replace(
                      /\.\d$/,
                      '',
                    );
                    return (
                      <div
                        key={sec}
                        style={{ left: `${leftPx}px` }}
                        className="pointer-events-none absolute top-[6px] bottom-0 flex flex-col justify-between"
                      >
                        <span
                          className={`font-mono text-[9.5px] text-[#70706C] dark:text-[#8E8E9B] leading-none pt-0.5 whitespace-nowrap ${
                            nearRightEdge ? 'pr-1 -translate-x-full' : 'pl-1'
                          }`}
                        >
                          {label}
                        </span>
                        <span className="h-1 w-px bg-black/15 dark:bg-white/15" />
                      </div>
                    );
                  })}
                </div>

                {/* Draggable Playhead Line & Handle */}
                <div
                  style={{ left: `${Math.max(0, Math.min(canvasWidthPx, playhead * pxPerSecond))}px` }}
                  className="pointer-events-none absolute top-0 bottom-0 z-30 -translate-x-1/2 flex flex-col items-center"
                >
                  <div
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      dragRef.current = {
                        mode: 'scrub',
                        startX: e.clientX,
                        startY: e.clientY,
                        initialStart: 0,
                        initialDuration: 0,
                        initialPlayhead: playhead,
                        initialRangeIn: clampedRange.rangeIn,
                        initialRangeOut: clampedRange.rangeOut,
                        hasMoved: true,
                        workingDoc: null,
                      };
                    }}
                    title="Drag playhead"
                    className="pointer-events-auto h-3 w-3 shrink-0 rounded-b-md bg-[#E16DCE] shadow cursor-ew-resize touch-none"
                  />
                  <div className="w-[1.5px] flex-1 bg-[#E16DCE]" />
                </div>

                {/* Track Lanes (transparent except locked stripe pattern; tonal background sits full-width behind) */}
                <div className="relative z-20">
                  {doc.tracks.map((track) => {
                    const rowH = TRACK_HEIGHT_PX[track.height];
                    const laneClips = doc.clips.filter((c) => c.trackId === track.id);
                    const trackDimmed = !track.visible || track.muted;
                    return (
                      <div
                        key={track.id}
                        data-track-lane-id={track.id}
                        style={{ height: `${rowH}px` }}
                        onClick={(e) => {
                          if (e.target === e.currentTarget) onSelectClips([]);
                        }}
                        className={`relative box-border transition-colors ${
                          track.locked
                            ? 'bg-[repeating-linear-gradient(135deg,rgba(0,0,0,0.025),rgba(0,0,0,0.025)_6px,transparent_6px,transparent_12px)] dark:bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.025),rgba(255,255,255,0.025)_6px,transparent_6px,transparent_12px)]'
                            : 'bg-transparent'
                        } ${trackDimmed ? 'opacity-50' : ''}`}
                      >
                        {laneClips.map((clip) => {
                          const leftPx = Math.round(clip.start * pxPerSecond);
                          const widthPx = Math.max(28, Math.round(clip.duration * pxPerSecond));
                          const isSelected = selectedSet.has(clip.id);
                          const thumbsCount = Math.max(
                            1,
                            Math.min(14, Math.floor(widthPx / Math.max(38, rowH * 1.1))),
                          );
                          const maxWaveformBars = Math.max(6, Math.floor((widthPx - 12) / 4));
                          const waveformBars =
                            clip.kind === 'audio' && clip.waveform
                              ? sampleWaveform(clip.waveform, maxWaveformBars)
                              : null;
                          const isMediaClip =
                            (clip.kind === 'video' || clip.kind === 'overlay') &&
                            Boolean(clip.thumbnail) &&
                            doc.settings.showThumbnails;

                          return (
                            <div
                              key={clip.id}
                              style={{
                                left: `${leftPx}px`,
                                width: `${widthPx}px`,
                                backgroundColor: clip.accentBg,
                                color: clip.accentText,
                              }}
                              onContextMenu={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (!isSelected) onSelectClips([clip.id]);
                                openFloatingMenu(e.clientX, e.clientY, buildClipMenuItems(clip));
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (tool === 'split') {
                                  const clickTime = timeFromClientX(e.clientX);
                                  onPlayheadChange(clickTime);
                                  onSplitAtPlayhead(clip.id, clickTime);
                                  return;
                                }
                                if (tool === 'multi' || e.shiftKey || e.metaKey || e.ctrlKey) {
                                  onToggleClipSelection(clip.id);
                                } else {
                                  onSelectClips([clip.id]);
                                }
                              }}
                              onPointerDown={(e) => {
                                if (e.button !== 0) return;
                                if (tool === 'split') return;
                                e.stopPropagation();
                                if (!isSelected && tool !== 'multi' && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
                                  onSelectClips([clip.id]);
                                }
                                if (track.locked) {
                                  onToast(`Track "${track.name}" is locked`);
                                  return;
                                }
                                preDragDocRef.current = doc;
                                dragRef.current = {
                                  mode: 'move',
                                  clipId: clip.id,
                                  startX: e.clientX,
                                  startY: e.clientY,
                                  initialStart: clip.start,
                                  initialDuration: clip.duration,
                                  initialTrackId: clip.trackId,
                                  initialPlayhead: playhead,
                                  initialRangeIn: clampedRange.rangeIn,
                                  initialRangeOut: clampedRange.rangeOut,
                                  hasMoved: false,
                                  workingDoc: null,
                                };
                              }}
                              className={`group absolute top-[3px] bottom-[3px] sq-mini overflow-hidden select-none flex flex-col justify-center transition-shadow ${
                                isSelected ? 'touch-none' : ''
                              } ${
                                tool === 'split'
                                  ? 'cursor-crosshair'
                                  : track.locked
                                    ? 'cursor-not-allowed'
                                    : 'cursor-grab active:cursor-grabbing'
                              } ${
                                isSelected
                                  ? 'ring-2 ring-inset ring-[#141416] dark:ring-white shadow-sm z-20'
                                  : 'hover:brightness-[0.98] z-10'
                              }`}
                            >
                              {/* Filmstrip Thumbnail Background for Video & Overlay Clips */}
                              {isMediaClip && clip.thumbnail && (
                                <div className="pointer-events-none absolute inset-0 flex gap-px opacity-88">
                                  {Array.from({ length: thumbsCount }).map((_, ti) => (
                                    <img
                                      key={ti}
                                      src={clip.thumbnail}
                                      alt=""
                                      draggable={false}
                                      className="h-full flex-1 min-w-0 object-cover"
                                    />
                                  ))}
                                  <div className="absolute inset-0 bg-black/28" />
                                </div>
                              )}

                              {/* Audio Waveform Background */}
                              {waveformBars && doc.settings.showWaveforms && (
                                <div className="pointer-events-none absolute inset-x-1.5 bottom-1 top-1 flex items-end gap-[2px] opacity-40 overflow-hidden">
                                  {waveformBars.map((val, wi) => (
                                    <span
                                      key={wi}
                                      style={{
                                        height: `${Math.max(16, Math.round(val * 92))}%`,
                                        backgroundColor: clip.accentText,
                                      }}
                                      className="flex-1 min-w-[1px] rounded-t-full"
                                    />
                                  ))}
                                </div>
                              )}

                              {/* Compact Single-Line Clip Label + Optional Duration */}
                              <div
                                className={`relative z-10 flex items-center justify-between gap-1.5 text-[10.5px] font-semibold leading-none ${
                                  isSelected ? 'px-3' : 'px-2'
                                } ${isMediaClip ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]' : ''}`}
                              >
                                <span className="truncate">
                                  {clip.kind === 'text' && clip.textProps
                                    ? `“${clip.textProps.content}”`
                                    : clip.title}
                                </span>
                                <span className="flex items-center gap-1 shrink-0 font-mono text-[9px] opacity-80">
                                  {clip.videoProps && clip.videoProps.speed !== 1 && (
                                    <span>{clip.videoProps.speed}x</span>
                                  )}
                                  {widthPx >= 92 && <span>{clip.duration.toFixed(1)}s</span>}
                                </span>
                              </div>

                              {/* Left Trim Handle */}
                              {!track.locked && (
                                <div
                                  role="separator"
                                  aria-label={`Trim start of ${clip.title}`}
                                  title="Drag to trim clip start"
                                  onPointerDown={(e) => {
                                    e.stopPropagation();
                                    onSelectClips([clip.id]);
                                    preDragDocRef.current = doc;
                                    dragRef.current = {
                                      mode: 'trim-left',
                                      clipId: clip.id,
                                      startX: e.clientX,
                                      startY: e.clientY,
                                      initialStart: clip.start,
                                      initialDuration: clip.duration,
                                      initialTrackId: clip.trackId,
                                      initialPlayhead: playhead,
                                      initialRangeIn: clampedRange.rangeIn,
                                      initialRangeOut: clampedRange.rangeOut,
                                      hasMoved: false,
                                      workingDoc: null,
                                    };
                                  }}
                                  className={`absolute left-0 top-0 bottom-0 w-2.5 z-20 flex items-center justify-center cursor-ew-resize touch-none transition-opacity before:absolute before:inset-y-0 before:-inset-x-1.5 ${
                                    isSelected ? 'opacity-100 bg-black/30' : 'opacity-0 group-hover:opacity-90 bg-black/20'
                                  }`}
                                >
                                  <span className="h-4 w-[2px] rounded-full bg-white" />
                                </div>
                              )}

                              {/* Right Trim Handle */}
                              {!track.locked && (
                                <div
                                  role="separator"
                                  aria-label={`Trim end of ${clip.title}`}
                                  title="Drag to trim clip end"
                                  onPointerDown={(e) => {
                                    e.stopPropagation();
                                    onSelectClips([clip.id]);
                                    preDragDocRef.current = doc;
                                    dragRef.current = {
                                      mode: 'trim-right',
                                      clipId: clip.id,
                                      startX: e.clientX,
                                      startY: e.clientY,
                                      initialStart: clip.start,
                                      initialDuration: clip.duration,
                                      initialTrackId: clip.trackId,
                                      initialPlayhead: playhead,
                                      initialRangeIn: clampedRange.rangeIn,
                                      initialRangeOut: clampedRange.rangeOut,
                                      hasMoved: false,
                                      workingDoc: null,
                                    };
                                  }}
                                  className={`absolute right-0 top-0 bottom-0 w-2.5 z-20 flex items-center justify-center cursor-ew-resize touch-none transition-opacity before:absolute before:inset-y-0 before:-inset-x-1.5 ${
                                    isSelected ? 'opacity-100 bg-black/30' : 'opacity-0 group-hover:opacity-90 bg-black/20'
                                  }`}
                                >
                                  <span className="h-4 w-[2px] rounded-full bg-white" />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Fixed Context / Track Menu (never clipped by overflow-x-auto) */}
      {floatingMenu && (
        <div
          ref={floatingMenuRef}
          role="menu"
          style={{ left: `${floatingMenu.x}px`, top: `${floatingMenu.y}px` }}
          className="fixed z-[120] min-w-[208px] max-w-[248px] sq-card surface-card bg-white dark:bg-[#191922] border border-black/[0.08] dark:border-white/[0.1] shadow-xl p-1.5 space-y-0.5"
        >
          {floatingMenu.items.map((item) => (
            <React.Fragment key={item.id}>
              {item.dividerBefore && (
                <div className="my-1 border-t border-black/[0.06] dark:border-white/[0.08]" />
              )}
              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  setFloatingMenu(null);
                  item.onSelect();
                }}
                className={`w-full flex items-center justify-between gap-2 sq-mini px-2.5 py-1.5 text-[12px] font-medium text-left transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  item.danger
                    ? 'text-[#B3261E] dark:text-[#F8B4AE] hover:bg-[#FCE8E6] dark:hover:bg-[#3A1E20]'
                    : 'text-[#141416] dark:text-[#F5F5F7] hover:bg-[#F2F2EF] dark:hover:bg-white/[0.07]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0 truncate">
                  {item.icon && <span className="shrink-0">{item.icon}</span>}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.shortcut && item.shortcut.length > 0 && (
                  <span className="font-mono text-[10px] text-[#60605E] dark:text-[#9898A3] shrink-0">
                    {item.shortcut.join('+')}
                  </span>
                )}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Rename Track Modal */}
      <Modal
        open={renameTrackTarget !== null}
        onClose={() => setRenameTrackTarget(null)}
        size="sm"
        title="Rename Track"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setRenameTrackTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="pastel"
              size="sm"
              onClick={() => {
                if (!renameTrackTarget) return;
                const clean = renameDraft.trim();
                if (!clean) return;
                const nextTracks = doc.tracks.map((t) =>
                  t.id === renameTrackTarget.id ? { ...t, name: clean } : t,
                );
                onCommitDocument({ ...doc, tracks: nextTracks }, `Rename track to ${clean}`);
                setRenameTrackTarget(null);
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Input
          label="Track Name"
          value={renameDraft}
          onChange={(e) => setRenameDraft(e.target.value)}
          placeholder="e.g. B-Roll Secondary"
        />
      </Modal>
    </div>
  );
}
