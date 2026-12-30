import React, { useMemo, useState } from 'react';
import { PauseIcon as PauseBold, PlayIcon as PlayBold } from '@solar-icons/react/bold';
import {
  ClapperboardPlayIcon,
  FullScreenIcon,
  MutedIcon,
  SkipNextIcon,
  SkipPreviousIcon,
  VolumeLoudIcon,
} from '@solar-icons/react/linear';
import { Badge } from '../../ds/DataDisplay';
import { IconButton } from '../../ds/Button';
import { Modal } from '../../ds/Overlays';
import { Slider } from '../../ds/Inputs';
import {
  formatTimecode,
  type TimelineClipItem,
  type TimelineDocumentState,
} from '../../../data/timelineDemoData';

function computeClipEnvelopeOpacity(clip: TimelineClipItem, playhead: number, baseOpacity: number): number {
  const rel = playhead - clip.start;
  const rem = clip.start + clip.duration - playhead;
  const fadeIn = clip.videoProps?.fadeIn ?? 0;
  const fadeOut = clip.videoProps?.fadeOut ?? 0;
  let factor = 1;
  if (fadeIn > 0 && rel < fadeIn) {
    factor = Math.min(factor, Math.max(0.05, rel / fadeIn));
  }
  if (fadeOut > 0 && rem < fadeOut) {
    factor = Math.min(factor, Math.max(0.05, rem / fadeOut));
  }
  return Math.max(0, Math.min(1, (baseOpacity / 100) * factor));
}

export function TimelinePreviewMonitor({
  doc,
  playhead,
  totalDuration,
  isPlaying,
  masterMuted,
  masterVolume,
  onTogglePlay,
  onSeek,
  onStepFrame,
  onToggleMute,
  onVolumeChange,
  onSelectClip,
}: {
  doc: TimelineDocumentState;
  playhead: number;
  totalDuration: number;
  isPlaying: boolean;
  masterMuted: boolean;
  masterVolume: number;
  onTogglePlay: () => void;
  onSeek: (nextTime: number) => void;
  onStepFrame: (direction: -1 | 1) => void;
  onToggleMute: () => void;
  onVolumeChange: (val: number) => void;
  onSelectClip: (clipId: string) => void;
}) {
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const trackById = useMemo(() => new Map(doc.tracks.map((t) => [t.id, t])), [doc.tracks]);

  const activeClips = useMemo(() => {
    return doc.clips.filter((c) => {
      const tr = trackById.get(c.trackId);
      if (!tr || !tr.visible) return false;
      const end = c.start + c.duration;
      const isFinalEdge = end >= totalDuration && playhead <= end;
      return playhead >= c.start && (playhead < end || isFinalEdge);
    });
  }, [doc.clips, trackById, playhead, totalDuration]);

  const activeVideo = activeClips.find((c) => c.kind === 'video') ?? null;
  const activeOverlays = activeClips.filter((c) => c.kind === 'overlay');
  const activeTexts = activeClips.filter((c) => c.kind === 'text');
  const activeAudios = activeClips.filter((c) => c.kind === 'audio' && !trackById.get(c.trackId)?.muted);
  const activeFilters = activeClips.filter((c) => c.kind === 'filter');
  const activeEffects = activeClips.filter((c) => c.kind === 'effect');
  const activeTransitions = activeClips.filter((c) => c.kind === 'transition');
  const activeStickers = activeClips.filter((c) => c.kind === 'sticker');

  const cssFilterString = useMemo(() => {
    const parts: string[] = [];
    for (const f of activeFilters) {
      const intensity = (f.fxProps?.intensity ?? 70) / 100;
      const preset = f.fxProps?.preset ?? '';
      if (preset.includes('Portra')) {
        parts.push(`sepia(${(0.24 * intensity).toFixed(2)}) saturate(${(1 + 0.22 * intensity).toFixed(2)}) contrast(${(1 + 0.08 * intensity).toFixed(2)})`);
      } else if (preset.includes('Alpine')) {
        parts.push(`hue-rotate(${(-10 * intensity).toFixed(1)}deg) contrast(${(1 + 0.14 * intensity).toFixed(2)}) brightness(${(1 + 0.06 * intensity).toFixed(2)})`);
      } else if (preset.includes('Mono')) {
        parts.push(`grayscale(${intensity.toFixed(2)}) contrast(${(1 + 0.28 * intensity).toFixed(2)})`);
      }
    }
    for (const e of activeEffects) {
      const intensity = (e.fxProps?.intensity ?? 60) / 100;
      if (e.fxProps?.preset.includes('Halation')) {
        parts.push(`brightness(${(1 + 0.12 * intensity).toFixed(2)}) saturate(${(1 + 0.16 * intensity).toFixed(2)})`);
      }
    }
    if (doc.settings.previewQuality === 'quarter') {
      parts.push('blur(0.4px)');
    }
    return parts.join(' ') || 'none';
  }, [activeFilters, activeEffects, doc.settings.previewQuality]);

  const hasVignette = activeEffects.some((e) => e.fxProps?.preset.includes('Vignette'));
  const hasGrain = activeEffects.some((e) => e.fxProps?.preset.includes('Grain'));
  const hasHalation = activeEffects.some((e) => e.fxProps?.preset.includes('Halation'));
  const isVertical = doc.settings.resolution === '1080x1920';

  const renderStage = (expanded = false) => (
    <div
      className={`relative overflow-hidden sq-card bg-[#0D0D12] border border-white/10 flex items-center justify-center ${
        expanded
          ? isVertical
            ? 'h-[60dvh] max-w-full mx-auto aspect-[9/16]'
            : 'w-full aspect-video max-h-[64dvh]'
          : isVertical
            ? 'h-full max-h-full max-w-full mx-auto aspect-[9/16]'
            : 'w-full max-w-full max-h-full aspect-video'
      }`}
    >
      {activeVideo && activeVideo.thumbnail ? (
        <div
          onClick={() => onSelectClip(activeVideo.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onSelectClip(activeVideo.id);
          }}
          aria-label={`Select active video clip ${activeVideo.title}`}
          className="relative h-full w-full overflow-hidden cursor-pointer"
          style={{
            filter: cssFilterString,
            clipPath: activeVideo.videoProps
              ? `inset(${activeVideo.videoProps.cropTop}% ${activeVideo.videoProps.cropRight}% ${activeVideo.videoProps.cropBottom}% ${activeVideo.videoProps.cropLeft}%)`
              : undefined,
          }}
        >
          <img
            src={activeVideo.thumbnail}
            alt={activeVideo.title}
            className="h-full w-full object-cover transition-[transform,opacity] duration-100"
            style={{
              opacity: computeClipEnvelopeOpacity(
                activeVideo,
                playhead,
                activeVideo.videoProps?.opacity ?? 100,
              ),
              transform: activeVideo.videoProps
                ? `translate(${activeVideo.videoProps.posX}%, ${activeVideo.videoProps.posY}%) scale(${activeVideo.videoProps.scale / 100}) rotate(${activeVideo.videoProps.rotation}deg)`
                : undefined,
            }}
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center px-6 gap-2 text-[#9898A3]">
          <ClapperboardPlayIcon className="h-7 w-7 opacity-60" strokeWidth={1.6} />
          <div className="text-[12px] font-medium text-white/80">No active video frame at {formatTimecode(playhead, doc.settings.fps, doc.settings.timecodeMode)}</div>
          <div className="text-[11px] text-white/50">Scrub playhead or add footage from Media</div>
        </div>
      )}

      {/* Active Overlays (PiP) */}
      {activeOverlays.map((ov) =>
        ov.thumbnail ? (
          <button
            key={ov.id}
            type="button"
            onClick={() => onSelectClip(ov.id)}
            title={`Overlay: ${ov.title}`}
            style={{
              opacity: computeClipEnvelopeOpacity(ov, playhead, ov.videoProps?.opacity ?? 92),
              clipPath: ov.videoProps
                ? `inset(${ov.videoProps.cropTop}% ${ov.videoProps.cropRight}% ${ov.videoProps.cropBottom}% ${ov.videoProps.cropLeft}%)`
                : undefined,
              transform: ov.videoProps
                ? `translate(${ov.videoProps.posX * 1.4}%, ${ov.videoProps.posY * 1.4}%) scale(${Math.max(0.38, (ov.videoProps.scale / 100) * 0.56)}) rotate(${ov.videoProps.rotation}deg)`
                : undefined,
            }}
            className="absolute inset-0 m-auto h-[58%] w-[52%] sq-card overflow-hidden ring-2 ring-white/85 shadow-2xl cursor-pointer transition-transform duration-100"
          >
            <img src={ov.thumbnail} alt={ov.title} className="h-full w-full object-cover" />
          </button>
        ) : null,
      )}

      {/* Simulated Halation / Vignette / 16mm Grain */}
      {hasHalation && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#FCD5B5]/12 mix-blend-screen"
        />
      )}
      {hasVignette && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_64px_rgba(0,0,0,0.62)]"
        />
      )}
      {hasGrain && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_0.65px,transparent_0.65px)] [background-size:6px_6px]"
        />
      )}

      {/* Active Text Overlays */}
      {activeTexts.map((txt) => {
        const tp = txt.textProps;
        if (!tp) return null;
        return (
          <button
            key={txt.id}
            type="button"
            onClick={() => onSelectClip(txt.id)}
            style={{
              left: '50%',
              top: '50%',
              transform: `translate(calc(-50% + ${tp.posX}%), calc(-50% + ${tp.posY}%))`,
              fontFamily: tp.font,
              fontSize: `${expanded ? tp.fontSize : Math.round(tp.fontSize * 0.62)}px`,
              color: tp.color,
              opacity: tp.opacity / 100,
              textAlign: tp.align,
            }}
            className="absolute z-10 max-w-[86%] px-2.5 py-1 font-bold tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.72)] cursor-pointer hover:ring-1 hover:ring-[#F7C6EE] sq-mini transition-all"
          >
            {tp.content}
          </button>
        );
      })}

      {/* Active Stickers */}
      {activeStickers.map((st, idx) => (
        <button
          key={st.id}
          type="button"
          onClick={() => onSelectClip(st.id)}
          style={{
            backgroundColor: st.accentBg,
            color: st.accentText,
            opacity: (st.fxProps?.intensity ?? 88) / 100,
          }}
          className={`absolute z-10 ${idx % 2 === 0 ? 'top-3 left-3' : 'bottom-10 right-3'} sq-chip px-2.5 py-1 text-[10.5px] font-bold tracking-wide shadow-md cursor-pointer`}
        >
          {st.fxProps?.badgeText ?? st.title}
        </button>
      ))}

      {/* Top HUD Status Pills */}
      <div className="pointer-events-none absolute top-2.5 right-2.5 max-w-[58%] flex items-center gap-1.5">
        <span className="sq-chip bg-black/65 backdrop-blur-sm px-2 py-0.5 text-[10px] font-mono text-white/90 truncate">
          {doc.settings.resolution} · {doc.settings.previewQuality.toUpperCase()}
        </span>
      </div>

      {/* Transition Indicator */}
      {activeTransitions.length > 0 && (
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 sq-chip bg-[#B0E0F7]/90 text-[#102530] px-2 py-0.5 text-[10px] font-bold">
          FX Transition: {activeTransitions[0].title}
        </div>
      )}
    </div>
  );

  const audioTrackActive = activeAudios.length > 0 && !masterMuted && masterVolume > 0;

  return (
    <div className="flex flex-col gap-2.5 h-full min-h-0">
      {/* Stage Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
            Program Monitor
          </span>
          {activeVideo && (
            <Badge tone="pink" className="hidden sm:inline-flex truncate max-w-[160px]">
              {activeVideo.title}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`inline-flex items-center gap-1 text-[10.5px] font-tabular sq-chip px-2 py-0.5 ${
              audioTrackActive
                ? 'bg-[#E5F7EA] dark:bg-[#192B20] text-[#175B33] dark:text-[#BDE7C8]'
                : 'bg-[#ECECE8] dark:bg-[#22222A] text-[#60605E] dark:text-[#9898A3]'
            }`}
          >
            {audioTrackActive ? 'Audio On' : 'Muted'}
          </span>
          <IconButton
            size="sm"
            variant="soft"
            aria-label="Fullscreen video preview"
            title="Expand Preview Monitor"
            onClick={() => setFullscreenOpen(true)}
          >
            <FullScreenIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
          </IconButton>
        </div>
      </div>

      {/* Video Canvas */}
      <div className="flex-1 min-h-0 flex items-center justify-center bg-[#F3F2EE] dark:bg-[#0B0B0E] sq-card p-2 sm:p-2.5 overflow-hidden">
        {renderStage(false)}
      </div>

      {/* Scrubber & Playback Controls */}
      <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] px-3 py-2 space-y-2">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11.5px] font-bold text-[#9E2E8F] dark:text-[#F7C6EE] font-tabular shrink-0">
            {formatTimecode(playhead, doc.settings.fps, doc.settings.timecodeMode)}
          </span>
          <input
            type="range"
            min={0}
            max={totalDuration}
            step={Number((1 / doc.settings.fps).toFixed(3))}
            value={Math.min(playhead, totalDuration)}
            aria-label="Preview monitor progress scrubber"
            onChange={(e) => onSeek(Number.parseFloat(e.target.value))}
            className="flex-1 accent-[#F9B4ED] cursor-pointer h-2"
          />
          <span className="font-mono text-[11.5px] text-[#60605E] dark:text-[#9898A3] font-tabular shrink-0">
            {formatTimecode(totalDuration, doc.settings.fps, doc.settings.timecodeMode)}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <IconButton
              size="sm"
              variant="soft"
              aria-label="Step back 1 frame"
              title="Previous Frame (←)"
              onClick={() => onStepFrame(-1)}
            >
              <SkipPreviousIcon className="h-4 w-4" strokeWidth={1.8} />
            </IconButton>

            <IconButton
              size="md"
              variant="pastel"
              aria-label={isPlaying ? 'Pause playback' : 'Play preview'}
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              onClick={onTogglePlay}
            >
              {isPlaying ? <PauseBold className="h-4 w-4" /> : <PlayBold className="h-4 w-4" />}
            </IconButton>

            <IconButton
              size="sm"
              variant="soft"
              aria-label="Step forward 1 frame"
              title="Next Frame (→)"
              onClick={() => onStepFrame(1)}
            >
              <SkipNextIcon className="h-4 w-4" strokeWidth={1.8} />
            </IconButton>
          </div>

          <div className="flex items-center gap-2">
            <IconButton
              size="sm"
              variant={masterMuted ? 'danger' : 'soft'}
              aria-label={masterMuted ? 'Unmute preview audio' : 'Mute preview audio'}
              title={masterMuted ? 'Unmute Monitor' : 'Mute Monitor'}
              onClick={onToggleMute}
            >
              {masterMuted ? (
                <MutedIcon className="h-4 w-4" strokeWidth={1.8} />
              ) : (
                <VolumeLoudIcon className="h-4 w-4" strokeWidth={1.8} />
              )}
            </IconButton>
            <div className="hidden sm:block w-[88px]">
              <Slider
                value={masterMuted ? 0 : masterVolume}
                min={0}
                max={100}
                onChange={onVolumeChange}
              />
            </div>
            <span className="font-tabular text-[11px] font-medium text-[#60605E] dark:text-[#9898A3] w-8 text-right">
              {masterMuted ? '0%' : `${masterVolume}%`}
            </span>
          </div>
        </div>
      </div>

      {/* Fullscreen Preview Modal */}
      <Modal
        open={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        size="lg"
        title={`${doc.settings.name} — Preview Monitor`}
        description={`${doc.settings.resolution} · ${doc.settings.fps} fps · Simulated Canvas`}
      >
        <div className="space-y-3">
          {renderStage(true)}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <IconButton
                size="sm"
                variant="soft"
                aria-label="Step back 1 frame in fullscreen"
                onClick={() => onStepFrame(-1)}
              >
                <SkipPreviousIcon className="h-4 w-4" />
              </IconButton>
              <IconButton
                size="md"
                variant="pastel"
                aria-label={isPlaying ? 'Pause fullscreen preview' : 'Play fullscreen preview'}
                onClick={onTogglePlay}
              >
                {isPlaying ? <PauseBold className="h-4 w-4" /> : <PlayBold className="h-4 w-4" />}
              </IconButton>
              <IconButton
                size="sm"
                variant="soft"
                aria-label="Step forward 1 frame in fullscreen"
                onClick={() => onStepFrame(1)}
              >
                <SkipNextIcon className="h-4 w-4" />
              </IconButton>
            </div>
            <span className="font-mono text-[12px] font-bold text-[#141416] dark:text-[#F5F5F7] font-tabular">
              {formatTimecode(playhead, doc.settings.fps, doc.settings.timecodeMode)} /{' '}
              {formatTimecode(totalDuration, doc.settings.fps, doc.settings.timecodeMode)}
            </span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
