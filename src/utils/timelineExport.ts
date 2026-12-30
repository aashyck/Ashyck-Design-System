import {
  getTimelineTotalDuration,
  type TimelineClipItem,
  type TimelineDocumentState,
} from '../data/timelineDemoData';
import { triggerFileDownload } from './workspaceStorage';

function pad(n: number, digits = 2): string {
  return String(Math.floor(Math.max(0, n))).padStart(digits, '0');
}

function toSrtTimestamp(sec: number): string {
  const totalMs = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(totalMs / 3600000);
  const m = Math.floor((totalMs % 3600000) / 60000);
  const s = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
}

function toVttTimestamp(sec: number): string {
  return toSrtTimestamp(sec).replace(',', '.');
}

function safeFileSlug(name: string): string {
  return (name || 'muse-project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'muse-project';
}

export function buildSrtFromTimeline(doc: TimelineDocumentState): string {
  const cues = doc.clips
    .filter((c) => c.kind === 'text' && (c.textProps?.content?.trim() || c.title.trim()))
    .sort((a, b) => a.start - b.start);

  if (cues.length === 0) {
    return `1\n00:00:00,000 --> 00:00:03,000\n${doc.settings.name}\n`;
  }

  return cues
    .map((clip, i) => {
      const start = toSrtTimestamp(clip.start);
      const end = toSrtTimestamp(clip.start + Math.max(0.5, clip.duration));
      const text = (clip.textProps?.content ?? clip.title).trim();
      return `${i + 1}\n${start} --> ${end}\n${text}`;
    })
    .join('\n\n');
}

export function buildVttFromTimeline(doc: TimelineDocumentState): string {
  const body = buildSrtFromTimeline(doc)
    .split('\n\n')
    .map((block) => {
      const lines = block.split('\n');
      if (lines.length >= 2) {
        return `${lines[1].replace(/,/g, '.')}\n${lines.slice(2).join('\n')}`;
      }
      return block;
    })
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}

export function downloadSrtCaptions(doc: TimelineDocumentState): string {
  const filename = `${safeFileSlug(doc.settings.name)}.srt`;
  const blob = new Blob([buildSrtFromTimeline(doc)], { type: 'application/x-subrip;charset=utf-8' });
  triggerFileDownload(blob, filename);
  return filename;
}

export function downloadVttCaptions(doc: TimelineDocumentState): string {
  const filename = `${safeFileSlug(doc.settings.name)}.vtt`;
  const blob = new Blob([buildVttFromTimeline(doc)], { type: 'text/vtt;charset=utf-8' });
  triggerFileDownload(blob, filename);
  return filename;
}

export function downloadProjectJson(doc: TimelineDocumentState): string {
  const filename = `${safeFileSlug(doc.settings.name)}.muse.json`;
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json;charset=utf-8' });
  triggerFileDownload(blob, filename);
  return filename;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function resolveDimensions(resolution: TimelineDocumentState['settings']['resolution']): { w: number; h: number } {
  if (resolution === '1080x1920') return { w: 720, h: 1280 };
  if (resolution === '3840x2160') return { w: 1280, h: 720 };
  return { w: 1280, h: 720 };
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  clip: TimelineClipItem,
  alpha: number,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const scale = (clip.videoProps?.scale ?? 100) / 100;
  const rot = ((clip.videoProps?.rotation ?? 0) * Math.PI) / 180;
  const offX = ((clip.videoProps?.posX ?? 0) / 100) * w;
  const offY = ((clip.videoProps?.posY ?? 0) / 100) * h;

  ctx.translate(w / 2 + offX, h / 2 + offY);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);
  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = h * imgRatio;
  } else {
    drawW = w;
    drawH = w / Math.max(0.01, imgRatio);
  }
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

function computeFilterCss(activeClips: TimelineClipItem[]): string {
  const parts: string[] = [];
  for (const f of activeClips.filter((c) => c.kind === 'filter')) {
    const intensity = (f.fxProps?.intensity ?? 70) / 100;
    const preset = f.fxProps?.preset ?? '';
    if (preset.includes('Portra')) {
      parts.push(`sepia(${(0.24 * intensity).toFixed(2)}) saturate(${(1 + 0.22 * intensity).toFixed(2)})`);
    } else if (preset.includes('Alpine')) {
      parts.push(`hue-rotate(${(-10 * intensity).toFixed(1)}deg) contrast(${(1 + 0.14 * intensity).toFixed(2)})`);
    } else if (preset.includes('Mono')) {
      parts.push(`grayscale(${intensity.toFixed(2)}) contrast(${(1 + 0.28 * intensity).toFixed(2)})`);
    }
  }
  return parts.join(' ') || 'none';
}

export async function exportTimelineToWebm(
  doc: TimelineDocumentState,
  opts: {
    onProgress?: (percent: number, timeSec: number) => void;
    signal?: AbortSignal;
    maxDurationSec?: number;
  } = {},
): Promise<{ filename: string; sizeBytes: number; durationSec: number }> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Browser video recording (MediaRecorder) is not supported in this browser.');
  }

  const { w, h } = resolveDimensions(doc.settings.resolution);
  const fps = Math.min(30, Math.max(15, doc.settings.fps));
  const totalDur = Math.max(2, Math.min(opts.maxDurationSec ?? 25, getTimelineTotalDuration(doc.clips)));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize canvas renderer.');

  // Preload all clip images in parallel
  const imgCache = new Map<string, HTMLImageElement>();
  const uniqueSrcs = Array.from(
    new Set(doc.clips.map((c) => c.thumbnail).filter((s): s is string => Boolean(s))),
  );
  await Promise.all(
    uniqueSrcs.map(async (src) => {
      const img = await loadHtmlImage(src);
      if (img) imgCache.set(src, img);
    }),
  );

  const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((t) =>
    MediaRecorder.isTypeSupported(t),
  );
  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 3_500_000 } : undefined);
  const chunks: BlobPart[] = [];

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const trackById = new Map(doc.tracks.map((t) => [t.id, t]));

  const renderFrame = (t: number) => {
    ctx.fillStyle = '#0c0c10';
    ctx.fillRect(0, 0, w, h);

    const active = doc.clips.filter((c) => {
      const tr = trackById.get(c.trackId);
      return tr && tr.visible && t >= c.start && t < c.start + c.duration;
    });

    const filterCss = computeFilterCss(active);
    const activeVideo = active.find((c) => c.kind === 'video');
    if (activeVideo && activeVideo.thumbnail) {
      const img = imgCache.get(activeVideo.thumbnail);
      if (img) {
        const rel = t - activeVideo.start;
        const rem = activeVideo.start + activeVideo.duration - t;
        const fadeIn = activeVideo.videoProps?.fadeIn ?? 0;
        const fadeOut = activeVideo.videoProps?.fadeOut ?? 0;
        let alpha = (activeVideo.videoProps?.opacity ?? 100) / 100;
        if (fadeIn > 0 && rel < fadeIn) alpha *= Math.max(0.05, rel / fadeIn);
        if (fadeOut > 0 && rem < fadeOut) alpha *= Math.max(0.05, rem / fadeOut);
        ctx.save();
        ctx.filter = filterCss;
        drawCoverImage(ctx, img, w, h, activeVideo, Math.max(0, Math.min(1, alpha)));
        ctx.restore();
      }
    }

    // Vignette
    if (active.some((c) => c.kind === 'effect' && c.fxProps?.preset.includes('Vignette'))) {
      const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.65);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.6)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Text captions
    for (const txt of active.filter((c) => c.kind === 'text')) {
      const tp = txt.textProps;
      if (!tp || !tp.content) continue;
      ctx.save();
      const fontSize = Math.round((tp.fontSize || 28) * (w / 420) * 0.55);
      ctx.font = `700 ${Math.max(18, fontSize)}px Outfit, sans-serif`;
      ctx.fillStyle = tp.color || '#FFFFFF';
      ctx.globalAlpha = (tp.opacity ?? 100) / 100;
      ctx.textAlign = tp.align === 'left' ? 'left' : tp.align === 'right' ? 'right' : 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.72)';
      ctx.shadowBlur = 12;
      const x = w / 2 + ((tp.posX ?? 0) / 100) * w;
      const y = h / 2 + ((tp.posY ?? 0) / 100) * h;
      ctx.fillText(tp.content, x, y, w * 0.86);
      ctx.restore();
    }

    // Stickers
    active
      .filter((c) => c.kind === 'sticker')
      .forEach((st, idx) => {
        const label = st.fxProps?.badgeText ?? st.title;
        ctx.save();
        ctx.font = `700 ${Math.round(w * 0.024)}px Outfit, sans-serif`;
        const metrics = ctx.measureText(label);
        const bw = metrics.width + 26;
        const bh = Math.round(w * 0.05);
        const bx = idx % 2 === 0 ? 28 : w - bw - 28;
        const by = idx % 2 === 0 ? 28 : h - bh - 28;
        ctx.fillStyle = st.accentBg || '#EDF485';
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 10);
        ctx.fill();
        ctx.fillStyle = st.accentText || '#141410';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, bx + bw / 2, by + bh / 2);
        ctx.restore();
      });
  };

  // Drive recording in fast real-time (1.5x–1x) via requestAnimationFrame
  const stopPromise = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
    };
    recorder.onerror = () => reject(new Error('Video encoding failed.'));
  });

  recorder.start(250);
  const startWall = performance.now();

  await new Promise<void>((resolve, reject) => {
    const step = () => {
      if (opts.signal?.aborted) {
        if (recorder.state !== 'inactive') recorder.stop();
        reject(new Error('Export cancelled'));
        return;
      }
      const elapsedSec = (performance.now() - startWall) / 1000;
      const t = Math.min(totalDur, elapsedSec);
      renderFrame(t);
      opts.onProgress?.(Math.min(100, Math.round((t / totalDur) * 100)), t);
      if (t >= totalDur) {
        resolve();
        return;
      }
      window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  });

  if (recorder.state !== 'inactive') recorder.stop();
  const videoBlob = await stopPromise;
  const filename = `${safeFileSlug(doc.settings.name)}.webm`;
  triggerFileDownload(videoBlob, filename);
  return { filename, sizeBytes: videoBlob.size, durationSec: totalDur };
}
