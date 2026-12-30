import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AddIcon,
  PauseIcon as PauseBold,
  PlayIcon as PlayBold,
} from '@solar-icons/react/bold';
import {
  ClapperboardPlayIcon,
  GalleryIcon,
  LayersMinimalisticIcon,
  MagicWand3Icon,
  MusicNotesIcon,
  Palette2Icon,
  StarsMinimalisticIcon,
  StickerSmileCircle2Icon,
  TextFieldIcon,
} from '@solar-icons/react/linear';
import { AltArrowLeftIcon, AltArrowRightIcon } from '@solar-icons/react/outline';
import { Badge } from '../../ds/DataDisplay';
import { SearchInput } from '../../ds/Inputs';
import {
  RESOURCE_CATEGORIES,
  RESOURCE_LIBRARY,
  type ResourceCategoryId,
  type ResourceLibraryItem,
} from '../../../data/timelineDemoData';
import type { BrollClip } from '../../../data/studioData';
import { MediaUploadZone } from '../MediaUploadZone';

const CATEGORY_ICONS: Record<ResourceCategoryId, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  media: ClapperboardPlayIcon,
  audio: MusicNotesIcon,
  text: TextFieldIcon,
  stickers: StickerSmileCircle2Icon,
  effects: StarsMinimalisticIcon,
  transitions: MagicWand3Icon,
  filters: Palette2Icon,
  overlays: LayersMinimalisticIcon,
};

function expandWaveformBars(source: number[] | undefined, targetCount: number): number[] {
  const base = source && source.length > 0 ? source : [0.3, 0.6, 0.85, 0.45, 0.72, 0.92, 0.4, 0.68];
  const out: number[] = [];
  for (let i = 0; i < targetCount; i += 1) {
    const pos = (i / Math.max(1, targetCount - 1)) * (base.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(base.length - 1, lo + 1);
    const frac = pos - lo;
    const raw = base[lo] * (1 - frac) + base[hi] * frac;
    /* Subtle organic variation so bars look rich and natural across wide cards */
    const ripple = 0.84 + 0.16 * Math.sin(i * 1.45 + 0.6);
    out.push(Math.max(0.18, Math.min(1, raw * ripple)));
  }
  return out;
}

export function TimelineResourcePanel({
  onInsertResource,
  activeCategory: controlledCategory,
  onCategoryChange,
  compact = false,
  collapsed = false,
  onToggleCollapse,
  uploadedClips = [],
  onUploadFiles,
  uploadBusy = false,
}: {
  onInsertResource: (item: ResourceLibraryItem) => void;
  activeCategory?: ResourceCategoryId;
  onCategoryChange?: (cat: ResourceCategoryId) => void;
  compact?: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  uploadedClips?: BrollClip[];
  onUploadFiles?: (files: File[]) => void;
  uploadBusy?: boolean;
}) {
  const [internalCategory, setInternalCategory] = useState<ResourceCategoryId>('media');
  const activeCategory = controlledCategory ?? internalCategory;
  const setActiveCategory = (cat: ResourceCategoryId) => {
    setInternalCategory(cat);
    onCategoryChange?.(cat);
  };
  const [query, setQuery] = useState('');
  const [isDraggingTabs, setIsDraggingTabs] = useState(false);

  /* Audio card live preview state */
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState<number>(0);
  const audioTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioStopRef = useRef<(() => void) | null>(null);

  const stopAudioPreview = () => {
    if (audioTimerRef.current) {
      window.clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    if (audioStopRef.current) {
      audioStopRef.current();
      audioStopRef.current = null;
    }
    setPlayingAudioId(null);
    setAudioProgress(0);
  };

  useEffect(() => {
    return () => {
      stopAudioPreview();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (activeCategory !== 'audio' && playingAudioId) {
      stopAudioPreview();
    }
  }, [activeCategory, playingAudioId]);

  const toggleAudioPreview = (item: ResourceLibraryItem) => {
    if (playingAudioId === item.id) {
      stopAudioPreview();
      return;
    }
    stopAudioPreview();
    setPlayingAudioId(item.id);
    setAudioProgress(0);

    const durMs = Math.max(2200, Math.min(8000, item.defaultDuration * 1000));
    const startedAt = Date.now();
    audioTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const ratio = elapsed / durMs;
      if (ratio >= 1) {
        stopAudioPreview();
      } else {
        setAudioProgress(ratio);
      }
    }, 50);

    /* Gentle soft Web Audio preview tone/ambience matched to track character */
    try {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor) {
        const ctx = audioCtxRef.current && audioCtxRef.current.state !== 'closed' ? audioCtxRef.current : new AudioCtor();
        audioCtxRef.current = ctx;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.14);
        gain.connect(ctx.destination);

        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const isSfx = item.title.toLowerCase().includes('whoosh') || item.subtitle.toLowerCase().includes('hit');
        const isAmbient = item.title.toLowerCase().includes('ambience') || item.subtitle.toLowerCase().includes('room');

        if (isSfx) {
          osc1.type = 'triangle';
          osc1.frequency.setValueAtTime(140, ctx.currentTime);
          osc1.frequency.exponentialRampToValueAtTime(620, ctx.currentTime + 0.35);
          osc1.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.9);
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(280, ctx.currentTime);
        } else if (isAmbient) {
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(196, ctx.currentTime);
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(293.66, ctx.currentTime);
        } else {
          osc1.type = 'triangle';
          osc1.frequency.setValueAtTime(220, ctx.currentTime);
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(329.63, ctx.currentTime);
        }
        osc1.connect(gain);
        osc2.connect(gain);
        osc1.start();
        osc2.start();

        audioStopRef.current = () => {
          try {
            gain.gain.cancelScheduledValues(ctx.currentTime);
            gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
            window.setTimeout(() => {
              try {
                osc1.stop();
                osc2.stop();
                osc1.disconnect();
                osc2.disconnect();
                gain.disconnect();
              } catch {
                // ignore already stopped
              }
            }, 140);
          } catch {
            // ignore audio teardown errors
          }
        };
      }
    } catch {
      // Visual progress still animates cleanly if Web Audio is unavailable
    }
  };

  const tabStripRef = useRef<HTMLDivElement | null>(null);
  const tabDragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({ active: false, pointerId: -1, startX: 0, startScrollLeft: 0, moved: false });
  const suppressClickRef = useRef(false);

  const handleTabsPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = tabStripRef.current;
    if (!el) return;
    tabDragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    suppressClickRef.current = false;
  };

  const handleTabsPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = tabDragRef.current;
    const el = tabStripRef.current;
    if (!state.active || !el) return;
    const dx = e.clientX - state.startX;
    if (!state.moved && Math.abs(dx) > 4) {
      state.moved = true;
      setIsDraggingTabs(true);
      el.setPointerCapture?.(state.pointerId);
    }
    if (state.moved) {
      e.preventDefault();
      el.scrollLeft = state.startScrollLeft - dx;
    }
  };

  const handleTabsPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = tabDragRef.current;
    if (!state.active) return;
    const el = tabStripRef.current;
    if (state.moved) {
      suppressClickRef.current = true;
      el?.releasePointerCapture?.(e.pointerId);
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
    state.active = false;
    state.moved = false;
    setIsDraggingTabs(false);
  };

  const handleTabsWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = tabStripRef.current;
    if (!el) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
    }
  };

  const items = useMemo(() => {
    const term = query.trim().toLowerCase();
    const localItems: ResourceLibraryItem[] = uploadedClips
      .filter((c) => {
        if (activeCategory === 'audio') return c.mediaKind === 'audio';
        if (activeCategory === 'media') return c.mediaKind !== 'audio';
        return false;
      })
      .map((c) => ({
        id: `local-res-${c.id}`,
        category: c.mediaKind === 'audio' ? 'audio' : 'media',
        title: c.title,
        subtitle: c.mediaKind === 'audio' ? `Local Audio · ${c.fileSize}` : `Uploaded · ${c.resolution}`,
        defaultDuration: Math.max(2, Math.min(30, Math.round(c.durationSec ?? 6))),
        targetTrackType: c.mediaKind === 'audio' ? 'audio' : 'video',
        clipKind: c.mediaKind === 'audio' ? 'audio' : 'video',
        accentBg: c.mediaKind === 'audio' ? '#B0E0F7' : '#F7C6EE',
        accentText: '#141416',
        thumbnail: c.posterDataUrl ?? c.image,
      }));
    const base = RESOURCE_LIBRARY.filter((item) => item.category === activeCategory);
    return [...localItems, ...base].filter((item) => {
      if (!term) return true;
      return item.title.toLowerCase().includes(term) || item.subtitle.toLowerCase().includes(term);
    });
  }, [activeCategory, query, uploadedClips]);

  if (collapsed) {
    return (
      <div className="flex flex-col items-center h-full min-h-0 gap-1.5 py-0.5">
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand Media & Resources"
            title="Expand Media & Resources"
            className="inline-flex h-8 w-8 items-center justify-center sq-btn-sm bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7] hover:bg-[#F9B4ED] hover:text-[#160C15] dark:hover:bg-[#F7C6EE] dark:hover:text-[#160C15] cursor-pointer transition-colors shrink-0"
          >
            <AltArrowRightIcon className="h-4 w-4" />
          </button>
        )}
        <span className="w-5 h-px bg-black/[0.08] dark:bg-white/[0.08] my-0.5 shrink-0" aria-hidden="true" />
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col items-center gap-1">
          {RESOURCE_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                title={cat.label}
                aria-label={`Open ${cat.label}`}
                onClick={() => {
                  setActiveCategory(cat.id);
                  onToggleCollapse?.();
                }}
                className={`inline-flex h-8 w-8 items-center justify-center sq-btn-sm cursor-pointer transition-colors shrink-0 ${
                  active
                    ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                    : 'text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.8} />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0 gap-2 transition-opacity duration-200">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <GalleryIcon className="h-4 w-4 text-[#9E2E8F] dark:text-[#F7C6EE] shrink-0" strokeWidth={1.8} />
          <h3 className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
            Media &amp; Resources
          </h3>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Badge tone="neutral">{items.length}</Badge>
          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse Media & Resources"
              title="Collapse panel"
              className="inline-flex h-6 w-6 items-center justify-center sq-btn-sm bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] hover:text-[#141416] dark:hover:text-white cursor-pointer transition-colors"
            >
              <AltArrowLeftIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Switcher (drag-to-scroll & wheel-scroll horizontally) */}
      <div className="relative shrink-0">
        <div
          ref={tabStripRef}
          role="tablist"
          aria-label="Resource categories"
          onPointerDown={handleTabsPointerDown}
          onPointerMove={handleTabsPointerMove}
          onPointerUp={handleTabsPointerEnd}
          onPointerCancel={handleTabsPointerEnd}
          onWheel={handleTabsWheel}
          className={`flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5 select-none touch-pan-x ${
            isDraggingTabs ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {RESOURCE_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                draggable={false}
                aria-selected={active}
                onClick={() => {
                  if (suppressClickRef.current) return;
                  setActiveCategory(cat.id);
                }}
                className={`inline-flex items-center gap-1.5 sq-btn-sm min-h-[32px] px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isDraggingTabs ? 'cursor-grabbing' : 'cursor-pointer'
                } ${
                  active
                    ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                    : 'bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0 pointer-events-none" strokeWidth={1.8} />
                <span className="pointer-events-none">{cat.label}</span>
              </button>
            );
          })}
        </div>
        {/* Subtle right fade hinting more tabs can be dragged */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-white dark:from-[#141418] to-transparent"
        />
      </div>

      <SearchInput
        value={query}
        onChange={setQuery}
        controlSize="sm"
        placeholder={`Search ${RESOURCE_CATEGORIES.find((c) => c.id === activeCategory)?.label ?? 'items'}...`}
        ariaLabel="Filter timeline resources"
      />

      {onUploadFiles && (activeCategory === 'media' || activeCategory === 'audio') && (
        <MediaUploadZone
          compact
          busy={uploadBusy}
          onFilesSelected={onUploadFiles}
          label="Drop local media"
        />
      )}

      {/* Resource Grid (all tabs except Audio) / Sound Waveform Cards with Play button (Audio tab) */}
      <div className={`flex-1 overflow-y-auto scroll-adaptive px-1 py-1 ${compact ? 'max-h-[46dvh]' : 'min-h-0'}`}>
        {items.length === 0 ? (
          <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-4 text-center space-y-2">
            <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
              No matching resources in this category.
            </p>
            {query.trim() && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="inline-flex items-center justify-center sq-btn-sm btn-recessed px-3 h-7 text-[11.5px] font-semibold cursor-pointer"
              >
                Clear search
              </button>
            )}
          </div>
        ) : activeCategory === 'audio' ? (
          <div className="grid grid-cols-1 gap-2">
            {items.map((item) => {
              const isItemPlaying = playingAudioId === item.id;
              const bars = expandWaveformBars(item.waveform, 48);
              return (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/x-muse-resource', item.id);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  title="Drag to timeline, play preview, or click + to add"
                  className={`group card-lift-subtle sq-card surface-card p-2 flex flex-col gap-1.5 cursor-grab active:cursor-grabbing ${
                    isItemPlaying
                      ? 'bg-[#FDF0FA] dark:bg-[#231B24] ring-1 ring-inset ring-[#E16DCE]/55 dark:ring-[#F7C6EE]/55'
                      : 'bg-[#FAF9F7] dark:bg-[#111115] hover:bg-[#F3F2EE] dark:hover:bg-[#1A1A22]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {/* Audio Play / Pause Preview Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleAudioPreview(item);
                      }}
                      aria-label={isItemPlaying ? `Pause ${item.title}` : `Preview ${item.title}`}
                      title={isItemPlaying ? 'Pause preview' : 'Play audio preview'}
                      className={`inline-flex h-7 w-7 items-center justify-center sq-btn-sm shrink-0 cursor-pointer transition-all active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EDF485] ${
                        isItemPlaying
                          ? 'tl-play-active bg-[#EDF485] text-[#141410]'
                          : 'bg-[#141416] text-white hover:bg-[#2A2A32] dark:bg-[#23232C] dark:text-[#F5F5F7] dark:hover:bg-[#32323E]'
                      }`}
                    >
                      <span
                        key={isItemPlaying ? 'pause' : 'play'}
                        className="tl-play-icon-pop inline-flex items-center justify-center"
                      >
                        {isItemPlaying ? (
                          <PauseBold className="h-3.5 w-3.5" />
                        ) : (
                          <PlayBold className="h-3.5 w-3.5 translate-x-[0.5px]" />
                        )}
                      </span>
                    </button>

                    <div className="min-w-0 flex-1 pointer-events-none">
                      <div className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate leading-tight">
                        {item.title}
                      </div>
                      <div className="text-[10px] text-[#60605E] dark:text-[#9898A3] truncate font-tabular">
                        {item.subtitle} · {item.defaultDuration}s
                      </div>
                    </div>

                    {/* Small icon-only + button */}
                    <button
                      type="button"
                      onClick={() => onInsertResource(item)}
                      aria-label={`Add ${item.title} to timeline`}
                      title={`Add ${item.title}`}
                      className="inline-flex h-6 w-6 items-center justify-center sq-btn-sm shrink-0 bg-black/[0.08] text-[#141416] hover:bg-[#F9B4ED] hover:text-[#160C15] dark:bg-white/[0.08] dark:text-[#F5F5F7] dark:hover:bg-[#F7C6EE] dark:hover:text-[#160C15] cursor-pointer transition-all active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C6EE]"
                    >
                      <AddIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Dense Organic Sound Waveform Bar Strip with live playback sweep */}
                  <div
                    onClick={() => toggleAudioPreview(item)}
                    style={{ backgroundColor: item.accentBg }}
                    className="h-9 w-full sq-in-card-sm px-2 flex items-center justify-between gap-[2px] overflow-hidden cursor-pointer"
                  >
                    {bars.map((bar, idx) => {
                      const ratio = idx / Math.max(1, bars.length - 1);
                      const played = isItemPlaying && ratio <= audioProgress;
                      return (
                        <span
                          key={idx}
                          style={{
                            height: `${Math.round(bar * 82)}%`,
                            backgroundColor: item.accentText,
                            opacity: isItemPlaying ? (played ? 1 : 0.34) : 0.78,
                          }}
                          className="flex-1 min-w-[2px] max-w-[3px] rounded-full transition-opacity duration-100"
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* All other tabs: responsive large-thumbnail card grid with compact icon-only + button */
          <div className="grid grid-cols-[repeat(auto-fill,minmax(108px,1fr))] gap-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/x-muse-resource', item.id);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                title="Drag to timeline or click + to add"
                className="group card-lift relative sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] hover:bg-[#F3F2EE] dark:hover:bg-[#1A1A22] p-1.5 flex flex-col gap-1.5 cursor-grab active:cursor-grabbing"
              >
                {/* Large Thumbnail / Visual Preview */}
                <div className="relative aspect-[4/3] w-full sq-in-card-sm overflow-hidden bg-black/10">
                  {item.thumbnail ? (
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      loading="lazy"
                      className="card-lift-img h-full w-full object-cover pointer-events-none"
                    />
                  ) : (
                    <div
                      style={{ backgroundColor: item.accentBg, color: item.accentText }}
                      className="h-full w-full flex flex-col items-center justify-center px-2 text-center pointer-events-none"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider leading-tight line-clamp-2">
                        {item.defaultFxProps?.badgeText ?? item.defaultTextProps?.content ?? item.title}
                      </span>
                    </div>
                  )}

                  {/* Duration badge */}
                  <span className="pointer-events-none absolute bottom-1 left-1 sq-chip bg-black/72 backdrop-blur-[2px] text-white px-1.5 py-0.5 text-[9px] font-semibold font-tabular leading-none">
                    {item.defaultDuration}s
                  </span>

                  {/* Small icon-only + button */}
                  <button
                    type="button"
                    onClick={() => onInsertResource(item)}
                    aria-label={`Add ${item.title} to timeline`}
                    title={`Add ${item.title}`}
                    className="absolute bottom-1 right-1 inline-flex h-6 w-6 items-center justify-center sq-btn-sm bg-[#141416]/85 text-white hover:bg-[#EDF485] hover:text-[#141410] dark:bg-[#121216]/90 dark:text-white dark:hover:bg-[#EDF485] dark:hover:text-[#141410] backdrop-blur-sm shadow-sm cursor-pointer transition-all active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EDF485]"
                  >
                    <AddIcon className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Title + compact subtitle */}
                <div className="min-w-0 px-0.5 pb-0.5 pointer-events-none">
                  <div className="text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate leading-tight">
                    {item.title}
                  </div>
                  <div className="text-[9.5px] text-[#60605E] dark:text-[#9898A3] truncate font-tabular">
                    {item.subtitle}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
