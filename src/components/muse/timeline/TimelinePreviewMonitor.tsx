import React, { useMemo } from 'react';
import { ClapperboardPlayIcon } from '@solar-icons/react/linear';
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
  onSelectClip,
}: {
  doc: TimelineDocumentState;
  playhead: number;
  totalDuration: number;
  onSelectClip: (clipId: string) => void;
}) {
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

  return (
    <div className="h-full w-full p-1.5 flex items-center justify-center min-h-0 bg-[#0D0D12] [container-type:size]">
      {/* Pure 9:16 Vertical Video Player Frame (no top/bottom chrome) */}
      <div className="relative w-[min(100cqw,calc(100cqh*9/16))] h-[min(100cqh,calc(100cqw*16/9))] sq-card overflow-hidden bg-black ring-1 ring-white/[0.1] shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex items-center justify-center">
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
          <div className="flex flex-col items-center justify-center text-center px-5 gap-2 text-[#9898A3]">
            <ClapperboardPlayIcon className="h-7 w-7 opacity-60" strokeWidth={1.6} />
            <div className="text-[11.5px] font-medium text-white/80">
              No frame at {formatTimecode(playhead, doc.settings.fps, doc.settings.timecodeMode)}
            </div>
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
              className="absolute inset-0 m-auto h-[28%] w-[62%] sq-card overflow-hidden ring-2 ring-white/85 shadow-2xl cursor-pointer transition-transform duration-100"
            >
              <img src={ov.thumbnail} alt={ov.title} className="h-full w-full object-cover" />
            </button>
          ) : null,
        )}

        {/* Simulated Halation / Vignette / 16mm Grain */}
        {hasHalation && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#FCD5B5]/12 mix-blend-screen" />
        )}
        {hasVignette && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_64px_rgba(0,0,0,0.62)]" />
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
                fontSize: `${Math.round(tp.fontSize * 0.62)}px`,
                color: tp.color,
                opacity: tp.opacity / 100,
                textAlign: tp.align,
              }}
              className="absolute z-10 max-w-[86%] px-2 py-0.5 font-bold tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.72)] cursor-pointer hover:ring-1 hover:ring-[#F7C6EE] sq-mini transition-all"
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
            className={`absolute z-10 ${idx % 2 === 0 ? 'top-2.5 left-2.5' : 'bottom-2.5 right-2.5'} sq-chip px-2 py-0.5 text-[10px] font-bold tracking-wide shadow-md cursor-pointer`}
          >
            {st.fxProps?.badgeText ?? st.title}
          </button>
        ))}

        {/* Transition Indicator */}
        {activeTransitions.length > 0 && (
          <div className="pointer-events-none absolute bottom-2 left-2 sq-chip bg-[#B0E0F7]/90 text-[#102530] px-2 py-0.5 text-[9.5px] font-bold">
            FX: {activeTransitions[0].title}
          </div>
        )}
      </div>
    </div>
  );
}
