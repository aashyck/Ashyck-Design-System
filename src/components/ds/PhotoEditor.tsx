import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AddIcon, CheckIcon } from '@solar-icons/react/bold';
import {
  CloseCircleIcon,
  CropIcon,
  CursorIcon,
  DownloadMinimalisticIcon,
  EraserIcon,
  EyeClosedIcon,
  EyeIcon,
  FlipHorizontalIcon,
  FlipVerticalIcon,
  GalleryAddIcon,
  HandIcon,
  LayersIcon,
  LayersPlusIcon,
  LockKeyholeIcon,
  LockKeyholeUnlockedIcon,
  MagicWand3Icon,
  MagnifierZoomInIcon,
  MagnifierZoomOutIcon,
  MasksIcon,
  MaximizeIcon,
  MinimizeIcon,
  PaintBrushIcon,
  Palette2Icon,
  PenNewSquareIcon,
  RestartIcon,
  RotateAnticlockwiseIcon,
  RotateClockwiseIcon,
  RulerIcon,
  ScaleIcon,
  SliderHorizontalIcon,
  StarsMinimalisticIcon,
  TextFieldIcon,
  TrashBinMinimalisticIcon,
  Tuning2Icon,
} from '@solar-icons/react/linear';
import { AltArrowDownIcon, AltArrowUpIcon } from '@solar-icons/react/outline';
import { Button, IconButton } from './Button';
import { Badge } from './DataDisplay';
import { AIActivityAnimation, AIActivityState } from './AnimatedGradients';
import { ColorPicker, Input, NumberInput, Select, Slider, Switch } from './Inputs';
import { Tabs } from './Layout';
import { Modal, Sheet } from './Overlays';

/* ==========================================================================
 * SHARED TYPES, PRESETS & FILTER MATH
 * ========================================================================== */

export type PhotoToolId =
  | 'select'
  | 'crop'
  | 'resize'
  | 'brush'
  | 'eraser'
  | 'text'
  | 'shape'
  | 'hand';

export type CanvasBgMode = 'checker' | 'studio-dark' | 'studio-light' | 'transparent';

export type CropAspectId = 'free' | '1:1' | '4:5' | '3:4' | '16:9' | '9:16';

export interface CropResizeState {
  aspect: CropAspectId;
  cropTop: number; // 0..35 %
  cropRight: number;
  cropBottom: number;
  cropLeft: number;
  rotate90: 0 | 90 | 180 | 270;
  straighten: number; // -45..45 deg
  flipH: boolean;
  flipV: boolean;
  width: number;
  height: number;
  aspectLocked: boolean;
  dpi: 72 | 150 | 300;
}

export const DEFAULT_CROP_RESIZE: CropResizeState = {
  aspect: '4:5',
  cropTop: 0,
  cropRight: 0,
  cropBottom: 0,
  cropLeft: 0,
  rotate90: 0,
  straighten: 0,
  flipH: false,
  flipV: false,
  width: 1080,
  height: 1350,
  aspectLocked: true,
  dpi: 300,
};

export interface ResizePreset {
  id: string;
  label: string;
  width: number;
  height: number;
  aspect: CropAspectId;
  dpi: 72 | 150 | 300;
}

export const RESIZE_PRESETS: readonly ResizePreset[] = [
  { id: 'ig-portrait', label: 'Instagram 4:5', width: 1080, height: 1350, aspect: '4:5', dpi: 300 },
  { id: 'reels', label: 'Reels / TikTok', width: 1080, height: 1920, aspect: '9:16', dpi: 72 },
  { id: 'square', label: 'Square 1:1', width: 1080, height: 1080, aspect: '1:1', dpi: 150 },
  { id: 'widescreen', label: 'YouTube 16:9', width: 1920, height: 1080, aspect: '16:9', dpi: 72 },
  { id: 'print-34', label: 'Editorial 3:4', width: 1500, height: 2000, aspect: '3:4', dpi: 300 },
];

export interface PhotoAdjustments {
  brightness: number; // -100..100
  contrast: number; // -100..100
  exposure: number; // -100..100
  saturation: number; // -100..100
  temperature: number; // -100..100
  tint: number; // -100..100
  highlights: number; // -100..100
  shadows: number; // -100..100
  whites: number; // -100..100
  blacks: number; // -100..100
  hue: number; // -180..180
  vibrance: number; // -100..100
  sharpen: number; // 0..100
  blur: number; // 0..20 px
}

export const DEFAULT_PHOTO_ADJUSTMENTS: PhotoAdjustments = {
  brightness: 0,
  contrast: 0,
  exposure: 0,
  saturation: 0,
  temperature: 0,
  tint: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  hue: 0,
  vibrance: 0,
  sharpen: 0,
  blur: 0,
};

export interface ColorPreset {
  id: string;
  label: string;
  values: Partial<PhotoAdjustments>;
}

export const COLOR_PRESETS: readonly ColorPreset[] = [
  { id: 'natural', label: 'Natural', values: {} },
  {
    id: 'studio-warm',
    label: 'Studio Warm',
    values: { exposure: 8, temperature: 18, highlights: -10, shadows: 14, vibrance: 16, sharpen: 12 },
  },
  {
    id: 'crisp-editorial',
    label: 'Crisp Editorial',
    values: { contrast: 18, whites: 12, blacks: -10, saturation: -8, sharpen: 24 },
  },
  {
    id: 'cool-film',
    label: 'Cool Film',
    values: { temperature: -16, tint: 8, shadows: 12, contrast: 10, saturation: -14 },
  },
  {
    id: 'pastel-bloom',
    label: 'Pastel Bloom',
    values: { brightness: 10, exposure: 10, contrast: -8, vibrance: 22, tint: 14, blur: 0.4 },
  },
];

export type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay' | 'soft-light';

export interface PhotoLayer {
  id: string;
  name: string;
  kind: 'image' | 'adjustment' | 'paint' | 'text' | 'shape' | 'group';
  groupId?: string;
  visible: boolean;
  locked: boolean;
  opacity: number; // 0..100
  blendMode: BlendMode;
  previewTint?: string;
}

export interface BrushSettings {
  size: number; // 2..120
  hardness: number; // 0..100
  opacity: number; // 1..100
  flow: number; // 1..100
  color: string;
  isEraser: boolean;
}

export const DEFAULT_BRUSH_SETTINGS: BrushSettings = {
  size: 26,
  hardness: 72,
  opacity: 85,
  flow: 90,
  color: '#F7C6EE',
  isEraser: false,
};

export interface BrushPreset {
  id: string;
  label: string;
  settings: Partial<BrushSettings>;
}

export const BRUSH_PRESETS: readonly BrushPreset[] = [
  { id: 'soft', label: 'Soft Airbrush', settings: { size: 42, hardness: 22, opacity: 65, flow: 70 } },
  { id: 'hard', label: 'Crisp Studio', settings: { size: 18, hardness: 92, opacity: 100, flow: 100 } },
  { id: 'pastel', label: 'Pastel Marker', settings: { size: 28, hardness: 70, opacity: 80, flow: 85, color: '#EDF485' } },
  { id: 'detail', label: 'Fine Retouch', settings: { size: 8, hardness: 85, opacity: 90, flow: 95 } },
];

export interface MaskState {
  enabled: boolean;
  visible: boolean;
  inverted: boolean;
  feather: number; // 0..48
  density: number; // 0..100
  brushMode: 'reveal' | 'conceal';
  preset: 'spotlight' | 'gradient' | 'full';
}

export const DEFAULT_MASK_STATE: MaskState = {
  enabled: true,
  visible: false,
  inverted: false,
  feather: 14,
  density: 88,
  brushMode: 'reveal',
  preset: 'spotlight',
};

export interface PaintStroke {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  size: number;
  opacity: number;
  hardness: number;
  isEraser: boolean;
}

export interface PhotoExportConfig {
  format: 'png' | 'jpg' | 'webp';
  quality: number; // 10..100
  scale: 0.5 | 1 | 2 | 3;
  transparent: boolean;
  colorProfile: 'srgb' | 'display-p3';
}

export const DEFAULT_EXPORT_CONFIG: PhotoExportConfig = {
  format: 'png',
  quality: 92,
  scale: 1,
  transparent: false,
  colorProfile: 'srgb',
};

export function buildPhotoFilterCss(adj: PhotoAdjustments): string {
  const brightness = Math.max(
    0.2,
    1 + adj.brightness / 120 + adj.exposure / 110 + adj.whites / 280 - adj.blacks / 320 + adj.shadows / 260,
  );
  const contrast = Math.max(
    0.25,
    1 + adj.contrast / 100 + adj.sharpen / 280 - adj.highlights / 360,
  );
  const saturate = Math.max(0, 1 + adj.saturation / 100 + adj.vibrance / 130);
  const sepia = adj.temperature > 0 ? Math.min(0.45, adj.temperature / 220) : 0;
  const hueRotate = adj.hue + adj.tint * 0.35 + (adj.temperature < 0 ? adj.temperature * 0.18 : 0);
  const blurPx = Math.max(0, adj.blur);

  return [
    `brightness(${brightness.toFixed(2)})`,
    `contrast(${contrast.toFixed(2)})`,
    `saturate(${saturate.toFixed(2)})`,
    `hue-rotate(${Math.round(hueRotate)}deg)`,
    sepia > 0.005 ? `sepia(${sepia.toFixed(2)})` : '',
    blurPx > 0.05 ? `blur(${blurPx.toFixed(1)}px)` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export function estimateExportKb(width: number, height: number, cfg: PhotoExportConfig): number {
  const pixels = width * cfg.scale * (height * cfg.scale);
  if (cfg.format === 'png') {
    return Math.max(48, Math.round((pixels * (cfg.transparent ? 1.45 : 1.25)) / 1024));
  }
  const q = cfg.quality / 100;
  const factor = cfg.format === 'webp' ? 0.24 : 0.34;
  return Math.max(24, Math.round((pixels * factor * (0.35 + q * 0.85)) / 1024));
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/* ==========================================================================
 * A. PHOTO CANVAS, ZOOM, BACKGROUND PICKER, RULERS & GUIDES
 * ========================================================================== */

export interface CanvasZoomControlsProps {
  zoom: number;
  onZoomChange: (next: number) => void;
  onFit: () => void;
}

export function CanvasZoomControls({ zoom, onZoomChange, onFit }: CanvasZoomControlsProps) {
  return (
    <div className="inline-flex items-center gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#0B0B0E] p-1">
      <IconButton
        size="sm"
        variant="ghost"
        aria-label="Zoom out"
        disabled={zoom <= 40}
        onClick={() => onZoomChange(Math.max(40, zoom - 15))}
      >
        <MagnifierZoomOutIcon className="h-3.5 w-3.5" />
      </IconButton>
      <span className="min-w-[44px] text-center font-tabular text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
        {zoom}%
      </span>
      <IconButton
        size="sm"
        variant="ghost"
        aria-label="Zoom in"
        disabled={zoom >= 240}
        onClick={() => onZoomChange(Math.min(240, zoom + 15))}
      >
        <MagnifierZoomInIcon className="h-3.5 w-3.5" />
      </IconButton>
      <button
        type="button"
        onClick={onFit}
        className="sq-tab px-2.5 py-1 text-[11px] font-semibold text-[#141416] dark:text-[#F5F5F7] hover:bg-white dark:hover:bg-[#202029] cursor-pointer"
      >
        Fit
      </button>
    </div>
  );
}

export interface CanvasBackgroundPickerProps {
  value: CanvasBgMode;
  onChange: (next: CanvasBgMode) => void;
}

export function CanvasBackgroundPicker({ value, onChange }: CanvasBackgroundPickerProps) {
  const options: { id: CanvasBgMode; label: string; chipClass: string }[] = [
    { id: 'checker', label: 'Checker', chipClass: 'photo-checker-bg' },
    { id: 'studio-dark', label: 'Dark', chipClass: 'bg-[#101014]' },
    { id: 'studio-light', label: 'Light', chipClass: 'bg-[#F8F8F6]' },
    { id: 'transparent', label: 'Clear', chipClass: 'bg-transparent border-dashed' },
  ];
  return (
    <div className="inline-flex items-center gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#0B0B0E] p-1">
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            title={`Canvas background: ${opt.label}`}
            className={`inline-flex items-center gap-1.5 sq-tab px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
              active
                ? 'bg-white dark:bg-[#22222B] text-[#141416] dark:text-[#F5F5F7] font-semibold shadow-xs'
                : 'text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
            }`}
          >
            <span className={`h-3.5 w-3.5 rounded-[4px] border border-black/15 dark:border-white/20 ${opt.chipClass}`} />
            <span className="hidden sm:inline">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface CanvasToolbarProps {
  zoom: number;
  onZoomChange: (z: number) => void;
  onFit: () => void;
  background: CanvasBgMode;
  onBackgroundChange: (b: CanvasBgMode) => void;
  showRulers: boolean;
  onToggleRulers: () => void;
  showGuides: boolean;
  onToggleGuides: () => void;
  fullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onResetView?: () => void;
}

export function CanvasToolbar({
  zoom,
  onZoomChange,
  onFit,
  background,
  onBackgroundChange,
  showRulers,
  onToggleRulers,
  showGuides,
  onToggleGuides,
  fullscreen = false,
  onToggleFullscreen,
  onResetView,
}: CanvasToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 sq-card surface-card bg-white dark:bg-[#141418] px-3 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <CanvasZoomControls zoom={zoom} onZoomChange={onZoomChange} onFit={onFit} />
        <CanvasBackgroundPicker value={background} onChange={onBackgroundChange} />
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleRulers}
          aria-pressed={showRulers}
          className={`inline-flex items-center gap-1.5 sq-btn-sm px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
            showRulers
              ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
              : 'surface-track bg-[#F2F2EF] dark:bg-[#1E1E25] text-[#60605E] dark:text-[#9898A3]'
          }`}
        >
          <RulerIcon className="h-3.5 w-3.5" />
          <span>Rulers</span>
        </button>
        <button
          type="button"
          onClick={onToggleGuides}
          aria-pressed={showGuides}
          className={`inline-flex items-center gap-1.5 sq-btn-sm px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
            showGuides
              ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
              : 'surface-track bg-[#F2F2EF] dark:bg-[#1E1E25] text-[#60605E] dark:text-[#9898A3]'
          }`}
        >
          <span>Guides</span>
        </button>
        {onResetView && (
          <IconButton size="sm" variant="soft" aria-label="Reset pan & zoom" onClick={onResetView}>
            <RestartIcon className="h-3.5 w-3.5" />
          </IconButton>
        )}
        {onToggleFullscreen && (
          <IconButton
            size="sm"
            variant="soft"
            aria-label={fullscreen ? 'Exit fullscreen preview' : 'Open fullscreen preview'}
            onClick={onToggleFullscreen}
          >
            {fullscreen ? <MinimizeIcon className="h-3.5 w-3.5" /> : <MaximizeIcon className="h-3.5 w-3.5" />}
          </IconButton>
        )}
      </div>
    </div>
  );
}

export interface PhotoCanvasProps {
  imageSrc: string;
  imageAlt?: string;
  activeTool: PhotoToolId;
  zoom: number;
  pan: { x: number; y: number };
  onPanChange?: (next: { x: number; y: number }) => void;
  background: CanvasBgMode;
  showRulers: boolean;
  showGuides: boolean;
  adjustments: PhotoAdjustments;
  cropResize: CropResizeState;
  brush?: BrushSettings;
  mask?: MaskState;
  strokes?: PaintStroke[];
  onAddStroke?: (stroke: PaintStroke) => void;
  textOverlay?: { text: string; color: string; visible: boolean };
  shapeOverlay?: { visible: boolean; color: string };
  className?: string;
}

export function PhotoCanvas({
  imageSrc,
  imageAlt = 'Studio photo canvas',
  activeTool,
  zoom,
  pan,
  onPanChange,
  background,
  showRulers,
  showGuides,
  adjustments,
  cropResize,
  brush = DEFAULT_BRUSH_SETTINGS,
  mask,
  strokes = [],
  onAddStroke,
  textOverlay,
  shapeOverlay,
  className = '',
}: PhotoCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ clientX: number; clientY: number; panX: number; panY: number } | null>(null);
  const [drawingStroke, setDrawingStroke] = useState<PaintStroke | null>(null);

  const filterCss = useMemo(() => buildPhotoFilterCss(adjustments), [adjustments]);

  const aspectClass =
    cropResize.aspect === '1:1'
      ? 'aspect-square max-w-[300px]'
      : cropResize.aspect === '4:5'
        ? 'aspect-[4/5] max-w-[270px]'
        : cropResize.aspect === '3:4'
          ? 'aspect-[3/4] max-w-[275px]'
          : cropResize.aspect === '16:9'
            ? 'aspect-video max-w-[380px]'
            : cropResize.aspect === '9:16'
              ? 'aspect-[9/16] max-w-[205px]'
              : 'aspect-[4/3] max-w-[340px]';

  const bgClass =
    background === 'checker'
      ? 'photo-checker-bg'
      : background === 'studio-dark'
        ? 'bg-[#0E0E12]'
        : background === 'studio-light'
          ? 'bg-[#F8F8F6]'
          : 'bg-transparent';

  const totalDeg = cropResize.rotate90 + cropResize.straighten;
  const scaleX = (cropResize.flipH ? -1 : 1) * (zoom / 100);
  const scaleY = (cropResize.flipV ? -1 : 1) * (zoom / 100);

  const toLocalPct = (clientX: number, clientY: number) => {
    if (!stageRef.current) return { x: 50, y: 50 };
    const rect = stageRef.current.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(100, ((clientX - rect.left) / Math.max(1, rect.width)) * 100)),
      y: Math.max(0, Math.min(100, ((clientY - rect.top) / Math.max(1, rect.height)) * 100)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeTool === 'hand' && onPanChange) {
      dragStartRef.current = { clientX: e.clientX, clientY: e.clientY, panX: pan.x, panY: pan.y };
      return;
    }
    if ((activeTool === 'brush' || activeTool === 'eraser') && onAddStroke) {
      const pt = toLocalPct(e.clientX, e.clientY);
      setDrawingStroke({
        id: `str-${Date.now()}`,
        points: [pt],
        color: brush.color,
        size: brush.size,
        opacity: brush.opacity,
        hardness: brush.hardness,
        isEraser: activeTool === 'eraser' || brush.isEraser,
      });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current && onPanChange) {
      onPanChange({
        x: Math.max(-140, Math.min(140, dragStartRef.current.panX + (e.clientX - dragStartRef.current.clientX))),
        y: Math.max(-140, Math.min(140, dragStartRef.current.panY + (e.clientY - dragStartRef.current.clientY))),
      });
      return;
    }
    if (drawingStroke) {
      const pt = toLocalPct(e.clientX, e.clientY);
      setDrawingStroke((prev) => (prev ? { ...prev, points: [...prev.points, pt] } : null));
    }
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
    if (drawingStroke && onAddStroke) {
      onAddStroke(drawingStroke);
      setDrawingStroke(null);
    }
  };

  const renderStrokes = drawingStroke ? [...strokes, drawingStroke] : strokes;

  return (
    <div
      className={`relative sq-in-block-lg surface-card overflow-hidden select-none min-h-[270px] sm:min-h-[340px] flex items-center justify-center p-6 ${bgClass} ${
        activeTool === 'hand'
          ? 'cursor-grab active:cursor-grabbing'
          : activeTool === 'brush' || activeTool === 'eraser'
            ? 'cursor-crosshair'
            : 'cursor-default'
      } ${className}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Rulers */}
      {showRulers && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-5 right-0 h-5 bg-[#EFEFED]/90 dark:bg-[#141418]/90 border-b border-black/10 dark:border-white/10 flex items-end justify-between px-3 text-[9px] font-tabular text-[#60605E] dark:text-[#9898A3] z-20"
          >
            {['0', '200', '400', '600', '800', '1080px'].map((mark) => (
              <span key={mark} className="border-l border-black/20 dark:border-white/20 pl-1">
                {mark}
              </span>
            ))}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 bottom-0 left-0 w-5 bg-[#EFEFED]/90 dark:bg-[#141418]/90 border-r border-black/10 dark:border-white/10 flex flex-col justify-between py-3 items-center text-[8.5px] font-tabular text-[#60605E] dark:text-[#9898A3] z-20"
          >
            {['0', '450', '900', '1350'].map((mark) => (
              <span key={mark} className="-rotate-90">
                {mark}
              </span>
            ))}
          </div>
        </>
      )}

      {/* Transform Stage */}
      <div
        ref={stageRef}
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scaleX}, ${scaleY}) rotate(${totalDeg}deg)`,
          clipPath: `inset(${cropResize.cropTop}% ${cropResize.cropRight}% ${cropResize.cropBottom}% ${cropResize.cropLeft}%)`,
        }}
        className={`relative w-full ${aspectClass} sq-card overflow-hidden shadow-md transition-transform duration-150 bg-[#141418]`}
      >
        <img
          src={imageSrc}
          alt={imageAlt}
          draggable={false}
          style={{ filter: filterCss }}
          className="h-full w-full object-cover transition-[filter] duration-100"
        />

        {/* Mask Visualization Overlay */}
        {mask?.enabled && mask.visible && (
          <div
            aria-hidden="true"
            style={{
              opacity: mask.density / 100,
              backdropFilter: mask.feather > 0 ? `blur(${Math.min(4, mask.feather / 12)}px)` : undefined,
              background:
                mask.preset === 'spotlight'
                  ? mask.inverted
                    ? 'radial-gradient(circle at 50% 45%, rgba(249,180,237,0.58) 0%, transparent 62%)'
                    : 'radial-gradient(circle at 50% 45%, transparent 28%, rgba(249,180,237,0.58) 76%)'
                  : mask.preset === 'gradient'
                    ? mask.inverted
                      ? 'linear-gradient(180deg, rgba(249,180,237,0.58) 0%, transparent 78%)'
                      : 'linear-gradient(0deg, rgba(249,180,237,0.58) 0%, transparent 78%)'
                    : 'rgba(249,180,237,0.34)',
            }}
            className="pointer-events-none absolute inset-0"
          />
        )}

        {/* Shape Overlay */}
        {shapeOverlay?.visible && (
          <div
            aria-hidden="true"
            style={{ borderColor: shapeOverlay.color }}
            className="pointer-events-none absolute inset-6 sq-card border-2 border-dashed opacity-85"
          />
        )}

        {/* Paint Strokes SVG */}
        {renderStrokes.length > 0 && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {renderStrokes.map((st) => {
              const d = st.points
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                .join(' ');
              return (
                <path
                  key={st.id}
                  d={d}
                  fill="none"
                  stroke={st.isEraser ? '#141418' : st.color}
                  strokeOpacity={st.isEraser ? 0.45 : st.opacity / 100}
                  strokeWidth={Math.max(1.2, st.size / 10)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}
          </svg>
        )}

        {/* Text Layer Overlay */}
        {textOverlay?.visible && textOverlay.text && (
          <div className="pointer-events-none absolute bottom-4 left-4 right-4 text-center">
            <span
              style={{ color: textOverlay.color }}
              className="inline-block sq-chip bg-black/55 px-3 py-1 font-display text-[14px] font-bold tracking-[-0.01em] shadow-sm"
            >
              {textOverlay.text}
            </span>
          </div>
        )}

        {/* Rule of Thirds & Center Guides */}
        {showGuides && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
            <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/45" />
            <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/45" />
            <div className="absolute top-1/3 left-0 right-0 h-px bg-white/45" />
            <div className="absolute top-2/3 left-0 right-0 h-px bg-white/45" />
            <div className="absolute inset-0 border border-[#F7C6EE]/70" />
          </div>
        )}
      </div>

      {/* Canvas Telemetry Badge */}
      <div className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1.5">
        <span className="sq-chip bg-black/65 px-2 py-0.5 font-tabular text-[10.5px] font-semibold text-white">
          {cropResize.width}×{cropResize.height} · {zoom}%
        </span>
      </div>
    </div>
  );
}

/* ==========================================================================
 * B. EDITING TOOLBAR
 * ========================================================================== */

export const PHOTO_TOOLS: { id: PhotoToolId; label: string; icon: React.ReactNode }[] = [
  { id: 'select', label: 'Select', icon: <CursorIcon className="h-4 w-4" /> },
  { id: 'crop', label: 'Crop', icon: <CropIcon className="h-4 w-4" /> },
  { id: 'resize', label: 'Resize', icon: <ScaleIcon className="h-4 w-4" /> },
  { id: 'brush', label: 'Brush', icon: <PaintBrushIcon className="h-4 w-4" /> },
  { id: 'eraser', label: 'Eraser', icon: <EraserIcon className="h-4 w-4" /> },
  { id: 'text', label: 'Text', icon: <TextFieldIcon className="h-4 w-4" /> },
  { id: 'shape', label: 'Shape', icon: <PenNewSquareIcon className="h-4 w-4" /> },
  { id: 'hand', label: 'Hand', icon: <HandIcon className="h-4 w-4" /> },
];

export interface PhotoEditingToolbarProps {
  activeTool: PhotoToolId;
  onSelectTool: (tool: PhotoToolId) => void;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function PhotoEditingToolbar({
  activeTool,
  onSelectTool,
  orientation = 'horizontal',
  className = '',
}: PhotoEditingToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Photo editing tools"
      className={`sq-card surface-card bg-white dark:bg-[#141418] p-1.5 flex ${
        orientation === 'vertical'
          ? 'flex-row lg:flex-col overflow-x-auto no-scrollbar'
          : 'flex-row overflow-x-auto no-scrollbar'
      } gap-1 ${className}`}
    >
      {PHOTO_TOOLS.map((tool) => {
        const active = activeTool === tool.id;
        return (
          <button
            key={tool.id}
            type="button"
            onClick={() => onSelectTool(tool.id)}
            aria-pressed={active}
            title={tool.label}
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 sq-in-composer min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
              orientation === 'vertical' ? 'lg:justify-start lg:w-full' : ''
            } ${
              active
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'text-[#60605E] dark:text-[#9898A3] hover:bg-[#EFEFED] dark:hover:bg-[#1E1E26] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
            }`}
          >
            {tool.icon}
            <span>{tool.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ==========================================================================
 * C. CROP & RESIZE CONTROLS
 * ========================================================================== */

export interface CropAndResizePanelProps {
  value: CropResizeState;
  onChange: (next: CropResizeState) => void;
  onReset: () => void;
}

export function CropAndResizePanel({ value, onChange, onReset }: CropAndResizePanelProps) {
  const aspects: CropAspectId[] = ['free', '1:1', '4:5', '3:4', '16:9', '9:16'];
  const ratioMap: Record<Exclude<CropAspectId, 'free'>, number> = {
    '1:1': 1,
    '4:5': 4 / 5,
    '3:4': 3 / 4,
    '16:9': 16 / 9,
    '9:16': 9 / 16,
  };

  const handleAspect = (aspect: CropAspectId) => {
    if (aspect === 'free') {
      onChange({ ...value, aspect });
      return;
    }
    const r = ratioMap[aspect];
    onChange({
      ...value,
      aspect,
      height: Math.round(value.width / r),
    });
  };

  const handleWidth = (width: number) => {
    if (!value.aspectLocked || value.aspect === 'free') {
      onChange({ ...value, width });
      return;
    }
    const r = value.width / Math.max(1, value.height);
    onChange({ ...value, width, height: Math.max(100, Math.round(width / r)) });
  };

  const handleHeight = (height: number) => {
    if (!value.aspectLocked || value.aspect === 'free') {
      onChange({ ...value, height });
      return;
    }
    const r = value.width / Math.max(1, value.height);
    onChange({ ...value, height, width: Math.max(100, Math.round(height * r)) });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          Crop &amp; Transform
        </span>
        <Button size="sm" variant="ghost" onClick={onReset}>
          <RestartIcon className="h-3.5 w-3.5" />
          <span>Reset</span>
        </Button>
      </div>

      {/* Aspect Ratio Selector */}
      <div className="space-y-1.5">
        <span className="text-[11.5px] font-medium text-[#60605E] dark:text-[#9898A3]">
          Aspect Ratio
        </span>
        <div className="flex flex-wrap gap-1.5">
          {aspects.map((asp) => (
            <button
              key={asp}
              type="button"
              onClick={() => handleAspect(asp)}
              aria-pressed={value.aspect === asp}
              className={`sq-btn-sm px-2.5 py-1.5 text-[11.5px] font-semibold uppercase cursor-pointer ${
                value.aspect === asp
                  ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                  : 'surface-track bg-[#F2F2EF] dark:bg-[#1E1E25] text-[#60605E] dark:text-[#9898A3]'
              }`}
            >
              {asp}
            </button>
          ))}
        </div>
      </div>

      {/* Rotate & Flip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        <Button
          size="sm"
          variant="soft"
          onClick={() =>
            onChange({ ...value, rotate90: ((value.rotate90 + 270) % 360) as CropResizeState['rotate90'] })
          }
        >
          <RotateAnticlockwiseIcon className="h-3.5 w-3.5" />
          <span>-90°</span>
        </Button>
        <Button
          size="sm"
          variant="soft"
          onClick={() =>
            onChange({ ...value, rotate90: ((value.rotate90 + 90) % 360) as CropResizeState['rotate90'] })
          }
        >
          <RotateClockwiseIcon className="h-3.5 w-3.5" />
          <span>+90°</span>
        </Button>
        <Button
          size="sm"
          variant={value.flipH ? 'pink' : 'soft'}
          onClick={() => onChange({ ...value, flipH: !value.flipH })}
        >
          <FlipHorizontalIcon className="h-3.5 w-3.5" />
          <span>Flip H</span>
        </Button>
        <Button
          size="sm"
          variant={value.flipV ? 'pink' : 'soft'}
          onClick={() => onChange({ ...value, flipV: !value.flipV })}
        >
          <FlipVerticalIcon className="h-3.5 w-3.5" />
          <span>Flip V</span>
        </Button>
      </div>

      <Slider
        label="Straighten Angle"
        min={-45}
        max={45}
        unit="°"
        value={value.straighten}
        onChange={(straighten) => onChange({ ...value, straighten })}
      />

      {/* Free Crop Inset Controls */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Slider
          label="Crop Top"
          min={0}
          max={35}
          unit="%"
          value={value.cropTop}
          onChange={(cropTop) => onChange({ ...value, cropTop })}
        />
        <Slider
          label="Crop Bottom"
          min={0}
          max={35}
          unit="%"
          value={value.cropBottom}
          onChange={(cropBottom) => onChange({ ...value, cropBottom })}
        />
        <Slider
          label="Crop Left"
          min={0}
          max={35}
          unit="%"
          value={value.cropLeft}
          onChange={(cropLeft) => onChange({ ...value, cropLeft })}
        />
        <Slider
          label="Crop Right"
          min={0}
          max={35}
          unit="%"
          value={value.cropRight}
          onChange={(cropRight) => onChange({ ...value, cropRight })}
        />
      </div>

      {/* Image Dimensions & DPI */}
      <div className="surface-divider-t pt-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
            Resize &amp; Resolution
          </span>
          <Switch
            size="sm"
            checked={value.aspectLocked}
            onChange={(aspectLocked) => onChange({ ...value, aspectLocked })}
            label="Lock ratio"
          />
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <NumberInput
            label="Width"
            suffix="px"
            min={120}
            max={6000}
            step={20}
            value={value.width}
            onChange={handleWidth}
          />
          <NumberInput
            label="Height"
            suffix="px"
            min={120}
            max={6000}
            step={20}
            value={value.height}
            onChange={handleHeight}
          />
          <Select
            label="Resolution"
            value={String(value.dpi)}
            onChange={(v) => onChange({ ...value, dpi: Number(v) as 72 | 150 | 300 })}
            options={[
              { value: '72', label: '72 DPI (Screen)' },
              { value: '150', label: '150 DPI (Web HD)' },
              { value: '300', label: '300 DPI (Print)' },
            ]}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {RESIZE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onChange({
                  ...value,
                  aspect: preset.aspect,
                  width: preset.width,
                  height: preset.height,
                  dpi: preset.dpi,
                })
              }
              className="sq-btn-sm surface-card bg-[#F7F7F5] dark:bg-[#1B1B22] hover:bg-[#ECECE8] dark:hover:bg-[#24242E] px-2.5 py-1 text-[11px] font-semibold text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
 * D. COLOR ADJUSTMENT PANEL (14 PARAMETERS + PRESETS + RESET)
 * ========================================================================== */

interface AdjustmentFieldMeta {
  key: keyof PhotoAdjustments;
  label: string;
  min: number;
  max: number;
  unit?: string;
}

const ADJUSTMENT_GROUPS: { group: string; fields: AdjustmentFieldMeta[] }[] = [
  {
    group: 'Light & Exposure',
    fields: [
      { key: 'exposure', label: 'Exposure', min: -100, max: 100 },
      { key: 'brightness', label: 'Brightness', min: -100, max: 100 },
      { key: 'contrast', label: 'Contrast', min: -100, max: 100 },
      { key: 'highlights', label: 'Highlights', min: -100, max: 100 },
      { key: 'shadows', label: 'Shadows', min: -100, max: 100 },
      { key: 'whites', label: 'Whites', min: -100, max: 100 },
      { key: 'blacks', label: 'Blacks', min: -100, max: 100 },
    ],
  },
  {
    group: 'Color & Balance',
    fields: [
      { key: 'temperature', label: 'Temperature', min: -100, max: 100 },
      { key: 'tint', label: 'Tint', min: -100, max: 100 },
      { key: 'saturation', label: 'Saturation', min: -100, max: 100 },
      { key: 'vibrance', label: 'Vibrance', min: -100, max: 100 },
      { key: 'hue', label: 'Hue', min: -180, max: 180, unit: '°' },
    ],
  },
  {
    group: 'Detail',
    fields: [
      { key: 'sharpen', label: 'Sharpen', min: 0, max: 100 },
      { key: 'blur', label: 'Blur', min: 0, max: 20, unit: 'px' },
    ],
  },
];

export interface ColorAdjustmentPanelProps {
  value: PhotoAdjustments;
  onChange: (next: PhotoAdjustments) => void;
  onReset: () => void;
}

export function ColorAdjustmentPanel({
  value,
  onChange,
  onReset,
}: ColorAdjustmentPanelProps) {
  const modifiedCount = (Object.keys(DEFAULT_PHOTO_ADJUSTMENTS) as (keyof PhotoAdjustments)[]).filter(
    (k) => value[k] !== DEFAULT_PHOTO_ADJUSTMENTS[k],
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
            Color &amp; Tone (14)
          </span>
          {modifiedCount > 0 && (
            <Badge tone="pink">
              {modifiedCount} active
            </Badge>
          )}
        </div>
        <Button size="sm" variant="ghost" onClick={onReset} disabled={modifiedCount === 0}>
          <RestartIcon className="h-3.5 w-3.5" />
          <span>Reset All</span>
        </Button>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        {COLOR_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onChange({ ...DEFAULT_PHOTO_ADJUSTMENTS, ...preset.values })}
            className="sq-btn-sm surface-card bg-[#F7F7F5] dark:bg-[#1B1B22] hover:bg-[#ECECE8] dark:hover:bg-[#25252E] px-2.5 py-1 text-[11px] font-semibold text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Grouped Sliders + Numeric Inputs */}
      <div className="space-y-4">
        {ADJUSTMENT_GROUPS.map((grp) => (
          <div
            key={grp.group}
            className="sq-in-block-lg surface-card bg-[#F7F7F5] dark:bg-[#111116] p-3 space-y-2.5"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#60605E] dark:text-[#9898A3]">
              {grp.group}
            </div>
            <div className="space-y-2.5">
              {grp.fields.map((field) => {
                const v = value[field.key];
                const isModified = v !== 0;
                return (
                  <div key={field.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <button
                        type="button"
                        onClick={() => onChange({ ...value, [field.key]: 0 })}
                        title={`Reset ${field.label}`}
                        className={`font-medium cursor-pointer text-left ${
                          isModified
                            ? 'text-[#141416] dark:text-[#F7C6EE] font-semibold'
                            : 'text-[#60605E] dark:text-[#9898A3]'
                        }`}
                      >
                        {field.label}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={field.min}
                          max={field.max}
                          step={field.key === 'blur' ? 0.5 : 1}
                          value={v}
                          aria-label={`${field.label} numeric value`}
                          onChange={(e) => {
                            const n = Number(e.target.value);
                            if (!Number.isNaN(n)) {
                              onChange({
                                ...value,
                                [field.key]: Math.max(field.min, Math.min(field.max, n)),
                              });
                            }
                          }}
                          className="w-12 sq-mini surface-card bg-white dark:bg-[#1A1A21] px-1.5 py-0.5 text-right font-tabular text-[11px] font-semibold text-[#141416] dark:text-[#F5F5F7] outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        {field.unit && (
                          <span className="text-[10px] text-[#60605E] dark:text-[#9898A3]">{field.unit}</span>
                        )}
                      </div>
                    </div>
                    <Slider
                      value={v}
                      min={field.min}
                      max={field.max}
                      step={field.key === 'blur' ? 0.5 : 1}
                      onChange={(nextVal) => onChange({ ...value, [field.key]: nextVal })}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
 * E. LAYER MANAGER
 * ========================================================================== */

export interface PhotoLayerManagerProps {
  layers: PhotoLayer[];
  activeLayerId: string;
  onSelectLayer: (id: string) => void;
  onChangeLayers: (next: PhotoLayer[]) => void;
  previewImageSrc?: string;
}

export function PhotoLayerManager({
  layers,
  activeLayerId,
  onSelectLayer,
  onChangeLayers,
  previewImageSrc,
}: PhotoLayerManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  const activeLayer = layers.find((l) => l.id === activeLayerId) ?? layers[0];

  const updateLayer = (id: string, patch: Partial<PhotoLayer>) => {
    onChangeLayers(layers.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const moveLayer = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= layers.length) return;
    const copy = [...layers];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChangeLayers(copy);
  };

  const addLayer = (kind: PhotoLayer['kind']) => {
    const id = `layer-${Date.now().toString(36)}`;
    const next: PhotoLayer = {
      id,
      name: kind === 'group' ? `Group ${layers.length + 1}` : `Retouch Layer ${layers.length + 1}`,
      kind,
      visible: true,
      locked: false,
      opacity: 100,
      blendMode: 'normal',
      previewTint: kind === 'group' ? '#DCC9F7' : '#F7C6EE',
    };
    onChangeLayers([next, ...layers]);
    onSelectLayer(id);
  };

  const removeLayer = (id: string) => {
    if (layers.length <= 1) return;
    const next = layers.filter((l) => l.id !== id);
    onChangeLayers(next);
    if (activeLayerId === id && next[0]) onSelectLayer(next[0].id);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          Layers ({layers.length})
        </span>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="soft" onClick={() => addLayer('group')}>
            <LayersPlusIcon className="h-3.5 w-3.5" />
            <span>Group</span>
          </Button>
          <Button size="sm" variant="pastel" onClick={() => addLayer('paint')}>
            <AddIcon className="h-3.5 w-3.5" />
            <span>Layer</span>
          </Button>
        </div>
      </div>

      {/* Active Layer Opacity & Blend Mode */}
      {activeLayer && (
        <div className="sq-in-block-lg surface-card bg-[#F7F7F5] dark:bg-[#111116] p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <Select
            label="Blend Mode"
            value={activeLayer.blendMode}
            disabled={activeLayer.locked}
            onChange={(v) => updateLayer(activeLayer.id, { blendMode: v as BlendMode })}
            options={[
              { value: 'normal', label: 'Normal' },
              { value: 'multiply', label: 'Multiply' },
              { value: 'screen', label: 'Screen' },
              { value: 'overlay', label: 'Overlay' },
              { value: 'soft-light', label: 'Soft Light' },
            ]}
          />
          <Slider
            label="Opacity"
            min={0}
            max={100}
            unit="%"
            disabled={activeLayer.locked}
            value={activeLayer.opacity}
            onChange={(opacity) => updateLayer(activeLayer.id, { opacity })}
          />
        </div>
      )}

      {/* Layer Stack */}
      <div className="space-y-1.5">
        {layers.map((layer, idx) => {
          const selected = layer.id === activeLayerId;
          const isEditing = editingId === layer.id;
          return (
            <div
              key={layer.id}
              onClick={() => onSelectLayer(layer.id)}
              className={`sq-row surface-card p-2 flex items-center gap-2.5 cursor-pointer transition-colors ${
                selected
                  ? 'bg-[#FDF4FB] dark:bg-[#231926] ring-1 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]/65'
                  : 'bg-white dark:bg-[#18181F] hover:bg-[#F7F7F5] dark:hover:bg-[#1E1E27]'
              }`}
            >
              {/* Layer Thumbnail */}
              <div className="h-9 w-9 sq-in-card-sm overflow-hidden shrink-0 border border-black/10 dark:border-white/10 bg-[#ECECE8] dark:bg-[#0D0D11] flex items-center justify-center">
                {layer.kind === 'image' && previewImageSrc ? (
                  <img src={previewImageSrc} alt="" className="h-full w-full object-cover" />
                ) : layer.kind === 'group' ? (
                  <LayersIcon className="h-4 w-4 text-[#60605E] dark:text-[#C8C8D4]" />
                ) : (
                  <span
                    className="h-5 w-5 sq-mini"
                    style={{ backgroundColor: layer.previewTint ?? '#F7C6EE' }}
                  />
                )}
              </div>

              {/* Layer Name & Metadata */}
              <div className="min-w-0 flex-1">
                {isEditing ? (
                  <input
                    autoFocus
                    value={draftName}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setDraftName(e.target.value)}
                    onBlur={() => {
                      if (draftName.trim()) updateLayer(layer.id, { name: draftName.trim() });
                      setEditingId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (draftName.trim()) updateLayer(layer.id, { name: draftName.trim() });
                        setEditingId(null);
                      }
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    aria-label="Rename layer"
                    className="w-full sq-mini bg-white dark:bg-[#121216] px-2 py-0.5 text-[12px] font-semibold outline-none ring-1 ring-inset ring-[#F9B4ED]"
                  />
                ) : (
                  <div
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      setEditingId(layer.id);
                      setDraftName(layer.name);
                    }}
                    title="Double-click to rename"
                    className={`truncate text-[12.5px] font-semibold ${
                      layer.visible
                        ? 'text-[#141416] dark:text-[#F5F5F7]'
                        : 'text-[#9898A3] line-through'
                    }`}
                  >
                    {layer.name}
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-[10.5px] text-[#60605E] dark:text-[#9898A3]">
                  <span className="capitalize">{layer.kind}</span>
                  <span>·</span>
                  <span className="font-tabular">{layer.opacity}%</span>
                  <span>·</span>
                  <span>{layer.blendMode}</span>
                </div>
              </div>

              {/* Controls: Move, Visibility, Lock, Delete */}
              <div
                className="flex items-center gap-0.5 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <IconButton
                  size="sm"
                  variant="ghost"
                  disabled={idx === 0}
                  aria-label={`Move ${layer.name} up`}
                  onClick={() => moveLayer(idx, -1)}
                >
                  <AltArrowUpIcon className="h-3.5 w-3.5" />
                </IconButton>
                <IconButton
                  size="sm"
                  variant="ghost"
                  disabled={idx === layers.length - 1}
                  aria-label={`Move ${layer.name} down`}
                  onClick={() => moveLayer(idx, 1)}
                >
                  <AltArrowDownIcon className="h-3.5 w-3.5" />
                </IconButton>
                <IconButton
                  size="sm"
                  variant="ghost"
                  aria-label={layer.visible ? `Hide ${layer.name}` : `Show ${layer.name}`}
                  onClick={() => updateLayer(layer.id, { visible: !layer.visible })}
                >
                  {layer.visible ? <EyeIcon className="h-3.5 w-3.5" /> : <EyeClosedIcon className="h-3.5 w-3.5" />}
                </IconButton>
                <IconButton
                  size="sm"
                  variant="ghost"
                  aria-label={layer.locked ? `Unlock ${layer.name}` : `Lock ${layer.name}`}
                  onClick={() => updateLayer(layer.id, { locked: !layer.locked })}
                >
                  {layer.locked ? (
                    <LockKeyholeIcon className="h-3.5 w-3.5 text-[#C75FB4]" />
                  ) : (
                    <LockKeyholeUnlockedIcon className="h-3.5 w-3.5" />
                  )}
                </IconButton>
                <IconButton
                  size="sm"
                  variant="ghost"
                  disabled={layers.length <= 1}
                  aria-label={`Delete ${layer.name}`}
                  onClick={() => removeLayer(layer.id)}
                >
                  <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />
                </IconButton>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
 * F. BRUSH & ERASER CONTROLS + CURSOR PREVIEW
 * ========================================================================== */

export function BrushCursorPreview({ value }: { value: BrushSettings }) {
  const previewDia = Math.max(10, Math.min(72, value.size * 0.65));
  const softStop = Math.max(12, value.hardness);
  return (
    <div className="sq-in-block-lg surface-card photo-checker-bg h-[96px] flex items-center justify-between px-4">
      <div className="space-y-0.5 bg-white/88 dark:bg-[#141418]/88 sq-chip px-2.5 py-1.5">
        <div className="text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          {value.isEraser ? 'Eraser Nib' : 'Brush Nib'}
        </div>
        <div className="font-tabular text-[10.5px] text-[#60605E] dark:text-[#9898A3]">
          {value.size}px · {value.hardness}% hard · {value.opacity}% op
        </div>
      </div>

      <div className="h-[74px] w-[74px] flex items-center justify-center">
        <span
          aria-hidden="true"
          style={{
            width: `${previewDia}px`,
            height: `${previewDia}px`,
            opacity: value.opacity / 100,
            background: value.isEraser
              ? 'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 100%)'
              : `radial-gradient(circle, ${value.color} ${softStop}%, transparent 100%)`,
          }}
          className="rounded-full border border-[#141416]/40 dark:border-white/55 transition-all duration-100"
        />
      </div>
    </div>
  );
}

export interface BrushAndEraserPanelProps {
  value: BrushSettings;
  onChange: (next: BrushSettings) => void;
  onClearStrokes?: () => void;
  strokeCount?: number;
}

export function BrushAndEraserPanel({
  value,
  onChange,
  onClearStrokes,
  strokeCount = 0,
}: BrushAndEraserPanelProps) {
  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#0B0B0E] p-1">
          <button
            type="button"
            onClick={() => onChange({ ...value, isEraser: false })}
            className={`inline-flex items-center gap-1.5 sq-tab px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer ${
              !value.isEraser
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'text-[#60605E] dark:text-[#9898A3]'
            }`}
          >
            <PaintBrushIcon className="h-3.5 w-3.5" />
            <span>Brush</span>
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...value, isEraser: true })}
            className={`inline-flex items-center gap-1.5 sq-tab px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer ${
              value.isEraser
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'text-[#60605E] dark:text-[#9898A3]'
            }`}
          >
            <EraserIcon className="h-3.5 w-3.5" />
            <span>Eraser</span>
          </button>
        </div>

        {onClearStrokes && (
          <Button size="sm" variant="ghost" disabled={strokeCount === 0} onClick={onClearStrokes}>
            Clear ({strokeCount})
          </Button>
        )}
      </div>

      <BrushCursorPreview value={value} />

      <div className="flex flex-wrap gap-1.5">
        {BRUSH_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onChange({ ...value, ...preset.settings })}
            className="sq-btn-sm surface-card bg-[#F7F7F5] dark:bg-[#1B1B22] hover:bg-[#ECECE8] dark:hover:bg-[#24242E] px-2.5 py-1 text-[11px] font-semibold text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Slider label="Size" min={2} max={120} unit="px" value={value.size} onChange={(size) => onChange({ ...value, size })} />
        <Slider label="Hardness" min={0} max={100} unit="%" value={value.hardness} onChange={(hardness) => onChange({ ...value, hardness })} />
        <Slider label="Opacity" min={1} max={100} unit="%" value={value.opacity} onChange={(opacity) => onChange({ ...value, opacity })} />
        <Slider label="Flow" min={1} max={100} unit="%" value={value.flow} onChange={(flow) => onChange({ ...value, flow })} />
      </div>

      {!value.isEraser && (
        <ColorPicker
          label="Brush Color"
          value={value.color}
          onChange={(color) => onChange({ ...value, color })}
        />
      )}
    </div>
  );
}

/* ==========================================================================
 * G. MASKING CONTROLS
 * ========================================================================== */

export interface MaskingControlsPanelProps {
  value: MaskState;
  onChange: (next: MaskState) => void;
}

export function MaskingControlsPanel({ value, onChange }: MaskingControlsPanelProps) {
  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MasksIcon className="h-4 w-4 text-[#141416] dark:text-[#F7C6EE]" />
          <span className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
            Layer Mask
          </span>
        </div>
        <Button
          size="sm"
          variant={value.enabled ? 'soft' : 'pastel'}
          onClick={() => onChange({ ...value, enabled: !value.enabled })}
        >
          {value.enabled ? 'Remove Mask' : 'Add Mask'}
        </Button>
      </div>

      {value.enabled ? (
        <>
          <div className="sq-in-block-lg surface-card bg-[#F7F7F5] dark:bg-[#111116] p-3 flex items-center gap-3">
            {/* Mask Thumbnail */}
            <div
              className="h-14 w-14 sq-card shrink-0 border border-black/15 dark:border-white/20"
              style={{
                background:
                  value.preset === 'spotlight'
                    ? value.inverted
                      ? 'radial-gradient(circle, #141416 25%, #FFFFFF 75%)'
                      : 'radial-gradient(circle, #FFFFFF 28%, #141416 76%)'
                    : value.preset === 'gradient'
                      ? value.inverted
                        ? 'linear-gradient(180deg, #141416 10%, #FFFFFF 90%)'
                        : 'linear-gradient(0deg, #141416 10%, #FFFFFF 90%)'
                      : value.inverted
                        ? '#141416'
                        : '#FFFFFF',
                filter: value.feather > 0 ? `blur(${Math.min(2.5, value.feather / 18)}px)` : undefined,
              }}
              aria-label="Mask thumbnail preview"
            />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap gap-1.5">
                <Button
                  size="sm"
                  variant={value.visible ? 'pink' : 'soft'}
                  onClick={() => onChange({ ...value, visible: !value.visible })}
                >
                  {value.visible ? 'Overlay On' : 'Overlay Off'}
                </Button>
                <Button
                  size="sm"
                  variant={value.inverted ? 'pink' : 'soft'}
                  onClick={() => onChange({ ...value, inverted: !value.inverted })}
                >
                  Invert Mask
                </Button>
              </div>
              <div className="text-[11px] text-[#60605E] dark:text-[#9898A3]">
                {value.inverted ? 'Inverted polarity' : 'Normal polarity'} · {value.feather}px feather
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Slider
              label="Feather"
              min={0}
              max={48}
              unit="px"
              value={value.feather}
              onChange={(feather) => onChange({ ...value, feather })}
            />
            <Slider
              label="Density"
              min={0}
              max={100}
              unit="%"
              value={value.density}
              onChange={(density) => onChange({ ...value, density })}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(['spotlight', 'gradient', 'full'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChange({ ...value, preset })}
                  className={`sq-btn-sm px-2.5 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                    value.preset === preset
                      ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                      : 'surface-card bg-[#F7F7F5] dark:bg-[#1B1B22] text-[#60605E] dark:text-[#9898A3]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <div className="inline-flex items-center gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#0B0B0E] p-0.5">
              {(['reveal', 'conceal'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChange({ ...value, brushMode: mode })}
                  className={`sq-tab px-2.5 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                    value.brushMode === mode
                      ? 'bg-white dark:bg-[#22222B] text-[#141416] dark:text-[#F5F5F7]'
                      : 'text-[#60605E] dark:text-[#9898A3]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
          No active mask on this layer. Click Add Mask to enable non-destructive reveal controls.
        </p>
      )}
    </div>
  );
}

/* ==========================================================================
 * H. BEFORE / AFTER COMPARISON
 * ========================================================================== */

export type ComparisonMode = 'split' | 'side-by-side' | 'original' | 'edited';

export interface PhotoComparisonViewProps {
  imageSrc: string;
  editedFilterCss: string;
  mode?: ComparisonMode;
  onModeChange?: (mode: ComparisonMode) => void;
  className?: string;
}

export function PhotoComparisonView({
  imageSrc,
  editedFilterCss,
  mode,
  onModeChange,
  className = '',
}: PhotoComparisonViewProps) {
  const [internalMode, setInternalMode] = useState<ComparisonMode>('split');
  const [splitPct, setSplitPct] = useState(52);
  const currentMode = mode ?? internalMode;
  const setMode = onModeChange ?? setInternalMode;

  return (
    <div className={`w-full space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          Before / After Comparison
        </span>
        <div className="inline-flex flex-wrap items-center gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#0B0B0E] p-1">
          {(
            [
              { id: 'split', label: 'Split' },
              { id: 'side-by-side', label: 'Side by Side' },
              { id: 'original', label: 'Original' },
              { id: 'edited', label: 'Edited' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`sq-tab px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                currentMode === item.id
                  ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                  : 'text-[#60605E] dark:text-[#9898A3]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {currentMode === 'side-by-side' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="relative sq-card overflow-hidden aspect-[4/3] bg-[#141418]">
            <img src={imageSrc} alt="Original photo" className="h-full w-full object-cover" />
            <span className="absolute top-2.5 left-2.5 sq-chip bg-black/65 px-2 py-0.5 text-[10.5px] font-semibold text-white">
              Original
            </span>
          </div>
          <div className="relative sq-card overflow-hidden aspect-[4/3] bg-[#141418]">
            <img
              src={imageSrc}
              alt="Edited photo"
              style={{ filter: editedFilterCss }}
              className="h-full w-full object-cover"
            />
            <span className="absolute top-2.5 left-2.5 sq-chip bg-[#EDF485] px-2 py-0.5 text-[10.5px] font-bold text-[#141410]">
              Edited
            </span>
          </div>
        </div>
      ) : currentMode === 'split' ? (
        <div className="space-y-2">
          <div className="relative sq-card overflow-hidden aspect-[16/10] bg-[#141418] select-none">
            <img
              src={imageSrc}
              alt="Edited result"
              style={{ filter: editedFilterCss }}
              className="h-full w-full object-cover"
            />
            <img
              src={imageSrc}
              alt="Original comparison"
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              style={{ left: `${splitPct}%` }}
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-sm"
            >
              <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-7 w-7 rounded-full bg-[#F9B4ED] text-[#160C15] text-[10px] font-bold flex items-center justify-center shadow">
                ↔
              </span>
            </div>
            <span className="absolute top-2.5 left-2.5 sq-chip bg-black/65 px-2 py-0.5 text-[10.5px] font-semibold text-white">
              Original
            </span>
            <span className="absolute top-2.5 right-2.5 sq-chip bg-[#EDF485] px-2 py-0.5 text-[10.5px] font-bold text-[#141410]">
              Edited
            </span>
          </div>
          <Slider
            label="Split Position"
            min={5}
            max={95}
            unit="%"
            value={splitPct}
            onChange={setSplitPct}
          />
        </div>
      ) : (
        <div className="relative sq-card overflow-hidden aspect-[16/10] bg-[#141418]">
          <img
            src={imageSrc}
            alt={currentMode === 'original' ? 'Original preview' : 'Edited preview'}
            style={{ filter: currentMode === 'edited' ? editedFilterCss : 'none' }}
            className="h-full w-full object-cover"
          />
          <span
            className={`absolute top-2.5 left-2.5 sq-chip px-2 py-0.5 text-[10.5px] font-bold ${
              currentMode === 'original'
                ? 'bg-black/65 text-white'
                : 'bg-[#EDF485] text-[#141410]'
            }`}
          >
            {currentMode === 'original' ? 'Original' : 'Edited'}
          </span>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
 * I. AI PHOTO EDITING PANEL (UI ONLY — INDEPENDENT OF BACKEND)
 * ========================================================================== */

interface AIActionRecipe {
  id: string;
  label: string;
  prompt: string;
  patch: Partial<PhotoAdjustments>;
}

const AI_ACTION_RECIPES: readonly AIActionRecipe[] = [
  {
    id: 'golden-skin',
    label: 'Warm Studio Portrait',
    prompt: 'Warm golden key light with lifted shadows and soft skin contrast',
    patch: { exposure: 10, temperature: 16, shadows: 18, highlights: -12, vibrance: 18, sharpen: 16 },
  },
  {
    id: 'editorial-clean',
    label: 'Crisp Lookbook',
    prompt: 'Clean daylight balance with crisp micro-contrast and neutral highlights',
    patch: { contrast: 16, whites: 10, blacks: -8, saturation: -6, sharpen: 26 },
  },
  {
    id: 'pastel-dream',
    label: 'Pastel Airy Bloom',
    prompt: 'Soft pastel magenta-peach tint with gentle highlight lift',
    patch: { brightness: 12, contrast: -10, tint: 16, vibrance: 24, blur: 0.5 },
  },
];

export interface AIPhotoEditingPanelProps {
  imageSrc: string;
  maskActive: boolean;
  selectionActive: boolean;
  currentAdjustments: PhotoAdjustments;
  onApplyPreviewAdjustments: (next: PhotoAdjustments) => void;
  referenceOptions?: { label: string; src: string }[];
  onToast?: (msg: string) => void;
}

export function AIPhotoEditingPanel({
  imageSrc,
  maskActive,
  selectionActive,
  currentAdjustments,
  onApplyPreviewAdjustments,
  referenceOptions = [],
  onToast,
}: AIPhotoEditingPanelProps) {
  const [prompt, setPrompt] = useState('Balance highlights and warm the studio skin tones');
  const [refUrl, setRefUrl] = useState(referenceOptions[0]?.src ?? '');
  const [refError, setRefError] = useState('');
  const [aiState, setAiState] = useState<AIActivityState>('idle');
  const [progress, setProgress] = useState(0);
  const [candidateAdjustments, setCandidateAdjustments] = useState<PhotoAdjustments | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const runPreview = (recipe?: AIActionRecipe) => {
    if (recipe) setPrompt(recipe.prompt);
    const chosen = recipe ?? AI_ACTION_RECIPES[0];
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setAiState('thinking');
    setProgress(24);
    timerRef.current = window.setTimeout(() => {
      setAiState('processing');
      setProgress(76);
      timerRef.current = window.setTimeout(() => {
        setCandidateAdjustments({ ...DEFAULT_PHOTO_ADJUSTMENTS, ...chosen.patch });
        setProgress(100);
        setAiState('waiting');
      }, 420);
    }, 360);
  };

  const acceptResult = () => {
    if (!candidateAdjustments) return;
    onApplyPreviewAdjustments(candidateAdjustments);
    setAiState('success');
    setCandidateAdjustments(null);
    onToast?.('Applied AI look to canvas preview');
  };

  const rejectResult = () => {
    setCandidateAdjustments(null);
    setAiState('idle');
    setProgress(0);
    onToast?.('Discarded AI preview');
  };

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StarsMinimalisticIcon className="h-4 w-4 text-[#141416] dark:text-[#F7C6EE]" />
          <span className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
            AI Edit Preview
          </span>
        </div>
        <Badge tone="neutral">
          UI Preview Only
        </Badge>
      </div>

      {/* Selection / Mask Context Indicators */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge tone={maskActive ? 'pink' : 'neutral'}>
          {maskActive ? 'Mask Context: Spotlight' : 'Mask: None'}
        </Badge>
        <Badge tone={selectionActive ? 'blue' : 'neutral'}>
          {selectionActive ? 'Selection: Subject Bounds' : 'Target: Full Frame'}
        </Badge>
      </div>

      {/* Prompt Input */}
      <div className="space-y-2">
        <Input
          label="AI Edit Prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe lighting, color grade, or retouch goal..."
        />
        <div className="flex flex-wrap gap-1.5">
          {AI_ACTION_RECIPES.map((recipe) => (
            <button
              key={recipe.id}
              type="button"
              onClick={() => runPreview(recipe)}
              className="inline-flex items-center gap-1 sq-btn-sm surface-card bg-[#F7F7F5] dark:bg-[#1B1B22] hover:bg-[#ECECE8] dark:hover:bg-[#25252F] px-2.5 py-1 text-[11px] font-semibold text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
            >
              <MagicWand3Icon className="h-3 w-3" />
              <span>{recipe.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Reference Image Input */}
      <div className="space-y-2">
        <Input
          label="Reference Look URL (Optional)"
          value={refUrl}
          onChange={(e) => {
            const val = e.target.value;
            setRefUrl(val);
            if (!val.trim() || isSafeImageUrl(val)) {
              setRefError('');
            } else {
              setRefError('Enter a valid http(s) or local asset path');
            }
          }}
          error={refError}
          placeholder="https://... or select a studio preset"
        />
        {referenceOptions.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {referenceOptions.slice(0, 4).map((refOpt) => {
              const selected = refUrl === refOpt.src;
              return (
                <button
                  key={refOpt.label}
                  type="button"
                  onClick={() => {
                    setRefUrl(refOpt.src);
                    setRefError('');
                  }}
                  className={`inline-flex items-center gap-1.5 sq-btn-sm px-2 py-1 text-[10.5px] font-semibold shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                      : 'surface-card bg-[#F7F7F5] dark:bg-[#1B1B22] text-[#60605E] dark:text-[#9898A3]'
                  }`}
                >
                  <GalleryAddIcon className="h-3 w-3" />
                  <span>{refOpt.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="pastel"
          size="sm"
          disabled={!prompt.trim() || Boolean(refError)}
          onClick={() => runPreview()}
        >
          <StarsMinimalisticIcon className="h-3.5 w-3.5" />
          <span>Generate UI Preview</span>
        </Button>
      </div>

      {/* AI Processing State Card */}
      <AIActivityAnimation
        state={aiState}
        progress={aiState === 'thinking' || aiState === 'processing' ? progress : undefined}
      />

      {/* Result Preview + Before / After + Accept / Reject */}
      {candidateAdjustments && (
        <div className="sq-in-block-lg surface-card bg-[#F7F7F5] dark:bg-[#111116] p-3 space-y-3">
          <PhotoComparisonView
            imageSrc={imageSrc}
            editedFilterCss={buildPhotoFilterCss(candidateAdjustments)}
          />
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={rejectResult}>
              <CloseCircleIcon className="h-3.5 w-3.5" />
              <span>Reject</span>
            </Button>
            <Button size="sm" variant="pink" onClick={acceptResult}>
              <CheckIcon className="h-3.5 w-3.5" />
              <span>Accept Changes</span>
            </Button>
          </div>
        </div>
      )}

      {!candidateAdjustments && aiState === 'success' && (
        <div className="text-[11.5px] text-[#1E6A42] dark:text-[#BDE7C8] font-medium">
          Changes committed to active photo canvas ({buildPhotoFilterCss(currentAdjustments).slice(0, 42)}...).
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
 * J. IMAGE EXPORT CONTROLS
 * ========================================================================== */

export interface ImageExportPanelProps {
  config: PhotoExportConfig;
  onChange: (next: PhotoExportConfig) => void;
  baseWidth: number;
  baseHeight: number;
  imageSrc: string;
  filterCss: string;
  onToast?: (msg: string) => void;
}

export function ImageExportPanel({
  config,
  onChange,
  baseWidth,
  baseHeight,
  imageSrc,
  filterCss,
  onToast,
}: ImageExportPanelProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  const outWidth = Math.round(baseWidth * config.scale);
  const outHeight = Math.round(baseHeight * config.scale);
  const estKb = estimateExportKb(baseWidth, baseHeight, config);

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          Export Photo
        </span>
        <Badge tone="mint">
          Est. {estKb >= 1024 ? `${(estKb / 1024).toFixed(1)} MB` : `${estKb} KB`}
        </Badge>
      </div>

      {/* Format Selector */}
      <div className="grid grid-cols-3 gap-1.5">
        {(['png', 'jpg', 'webp'] as const).map((fmt) => {
          const active = config.format === fmt;
          return (
            <button
              key={fmt}
              type="button"
              onClick={() =>
                onChange({
                  ...config,
                  format: fmt,
                  transparent: fmt === 'jpg' ? false : config.transparent,
                })
              }
              aria-pressed={active}
              className={`sq-btn-sm py-2 text-[12px] font-bold uppercase cursor-pointer ${
                active
                  ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                  : 'surface-card bg-[#F7F7F5] dark:bg-[#1B1B22] text-[#60605E] dark:text-[#9898A3]'
              }`}
            >
              {fmt}
            </button>
          );
        })}
      </div>

      <Slider
        label={config.format === 'png' ? 'Compression (Lossless PNG)' : 'Quality'}
        min={10}
        max={100}
        unit="%"
        disabled={config.format === 'png'}
        value={config.quality}
        onChange={(quality) => onChange({ ...config, quality })}
      />

      {/* Scale Multiplier */}
      <div className="space-y-1.5">
        <span className="text-[11.5px] font-medium text-[#60605E] dark:text-[#9898A3]">
          Resolution Scale
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {([0.5, 1, 2, 3] as const).map((scale) => (
            <button
              key={scale}
              type="button"
              onClick={() => onChange({ ...config, scale })}
              className={`sq-btn-sm py-1.5 font-tabular text-[11.5px] font-semibold cursor-pointer ${
                config.scale === scale
                  ? 'bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#121216]'
                  : 'surface-card bg-[#F7F7F5] dark:bg-[#1B1B22] text-[#60605E] dark:text-[#9898A3]'
              }`}
            >
              {scale}×
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <Select
          label="Color Profile"
          value={config.colorProfile}
          onChange={(v) => onChange({ ...config, colorProfile: v as 'srgb' | 'display-p3' })}
          options={[
            { value: 'srgb', label: 'sRGB (Standard Web)' },
            { value: 'display-p3', label: 'Display P3 (Wide)' },
          ]}
        />
        <div className="pt-2">
          <Switch
            size="sm"
            checked={config.transparent}
            disabled={config.format === 'jpg'}
            onChange={(transparent) => onChange({ ...config, transparent })}
            label="Transparency alpha"
          />
        </div>
      </div>

      {/* Dimensions & File Summary */}
      <div className="sq-in-block-lg surface-card bg-[#F7F7F5] dark:bg-[#111116] p-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
        <div>
          <div className="font-semibold text-[#141416] dark:text-[#F5F5F7] font-tabular">
            {outWidth} × {outHeight} px
          </div>
          <div className="text-[#60605E] dark:text-[#9898A3]">
            {config.format.toUpperCase()} · {config.colorProfile.toUpperCase()} ·{' '}
            {config.transparent ? 'Alpha' : 'Opaque'}
          </div>
        </div>
        <Button
          size="sm"
          variant="pastel"
          onClick={() => {
            setPreviewOpen(true);
            onToast?.(`Prepared ${config.format.toUpperCase()} export preview`);
          }}
        >
          <DownloadMinimalisticIcon className="h-3.5 w-3.5" />
          <span>Export Preview</span>
        </Button>
      </div>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Export Preview (Frontend Demo)"
        description="Frontend render preview showing target dimensions, format & estimated file size."
        size="md"
      >
        <div className="space-y-3">
          <div className="sq-card overflow-hidden aspect-[4/3] photo-checker-bg flex items-center justify-center p-3">
            <img
              src={imageSrc}
              alt="Export preview"
              style={{ filter: filterCss }}
              className="max-h-full max-w-full sq-in-block-lg object-contain shadow"
            />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center sq-in-block-lg surface-card bg-[#F7F7F5] dark:bg-[#18181F] p-2.5">
            <div>
              <div className="text-[10.5px] text-[#60605E] dark:text-[#9898A3]">Dimensions</div>
              <div className="font-tabular text-[12px] font-semibold">
                {outWidth}×{outHeight}
              </div>
            </div>
            <div>
              <div className="text-[10.5px] text-[#60605E] dark:text-[#9898A3]">Format</div>
              <div className="text-[12px] font-semibold uppercase">{config.format}</div>
            </div>
            <div>
              <div className="text-[10.5px] text-[#60605E] dark:text-[#9898A3]">Est. Size</div>
              <div className="font-tabular text-[12px] font-semibold">{estKb} KB</div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ==========================================================================
 * INTEGRATED RESPONSIVE PHOTO EDITING WORKBENCH
 * ========================================================================== */

export interface PhotoEditingWorkbenchProps {
  imageSrc: string;
  referenceOptions?: { label: string; src: string }[];
  compactPreview?: boolean;
  onToast?: (msg: string) => void;
}

export function PhotoEditingWorkbench({
  imageSrc,
  referenceOptions = [],
  compactPreview = false,
  onToast,
}: PhotoEditingWorkbenchProps) {
  const [activeTool, setActiveTool] = useState<PhotoToolId>('select');
  const [inspectorTab, setInspectorTab] = useState('adjust');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const [zoom, setZoom] = useState(100);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [background, setBackground] = useState<CanvasBgMode>('checker');
  const [showRulers, setShowRulers] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const [cropResize, setCropResize] = useState<CropResizeState>(DEFAULT_CROP_RESIZE);
  const [adjustments, setAdjustments] = useState<PhotoAdjustments>(DEFAULT_PHOTO_ADJUSTMENTS);
  const [brush, setBrush] = useState<BrushSettings>(DEFAULT_BRUSH_SETTINGS);
  const [mask, setMask] = useState<MaskState>(DEFAULT_MASK_STATE);
  const [strokes, setStrokes] = useState<PaintStroke[]>([]);
  const [exportCfg, setExportCfg] = useState<PhotoExportConfig>(DEFAULT_EXPORT_CONFIG);

  const [layers, setLayers] = useState<PhotoLayer[]>([
    {
      id: 'layer-text',
      name: 'Title Badge',
      kind: 'text',
      visible: true,
      locked: false,
      opacity: 100,
      blendMode: 'normal',
      previewTint: '#EDF485',
    },
    {
      id: 'layer-grade',
      name: 'Studio Color Pass',
      kind: 'adjustment',
      visible: true,
      locked: false,
      opacity: 100,
      blendMode: 'normal',
      previewTint: '#F7C6EE',
    },
    {
      id: 'layer-base',
      name: 'Base Photo',
      kind: 'image',
      visible: true,
      locked: false,
      opacity: 100,
      blendMode: 'normal',
    },
  ]);
  const [activeLayerId, setActiveLayerId] = useState('layer-grade');

  const handleSelectTool = (tool: PhotoToolId) => {
    setActiveTool(tool);
    if (tool === 'crop' || tool === 'resize') setInspectorTab('crop');
    if (tool === 'brush' || tool === 'eraser') setInspectorTab('brush');
  };

  const textLayerVisible = layers.find((l) => l.kind === 'text')?.visible ?? false;
  const inspectorContent = (
    <div className="space-y-4">
      <Tabs
        value={inspectorTab}
        onChange={setInspectorTab}
        items={[
          { id: 'adjust', label: 'Adjust', icon: <Tuning2Icon className="h-3.5 w-3.5" /> },
          { id: 'crop', label: 'Crop', icon: <CropIcon className="h-3.5 w-3.5" /> },
          { id: 'layers', label: 'Layers', icon: <LayersIcon className="h-3.5 w-3.5" /> },
          { id: 'brush', label: 'Brush', icon: <Palette2Icon className="h-3.5 w-3.5" /> },
          { id: 'ai', label: 'AI', icon: <StarsMinimalisticIcon className="h-3.5 w-3.5" /> },
          { id: 'export', label: 'Export', icon: <DownloadMinimalisticIcon className="h-3.5 w-3.5" /> },
        ]}
      />

      {inspectorTab === 'adjust' && (
        <ColorAdjustmentPanel
          value={adjustments}
          onChange={setAdjustments}
          onReset={() => setAdjustments(DEFAULT_PHOTO_ADJUSTMENTS)}
        />
      )}
      {inspectorTab === 'crop' && (
        <CropAndResizePanel
          value={cropResize}
          onChange={setCropResize}
          onReset={() => setCropResize(DEFAULT_CROP_RESIZE)}
        />
      )}
      {inspectorTab === 'layers' && (
        <PhotoLayerManager
          layers={layers}
          activeLayerId={activeLayerId}
          onSelectLayer={setActiveLayerId}
          onChangeLayers={setLayers}
          previewImageSrc={imageSrc}
        />
      )}
      {inspectorTab === 'brush' && (
        <div className="space-y-5">
          <BrushAndEraserPanel
            value={brush}
            onChange={(next) => {
              setBrush(next);
              setActiveTool(next.isEraser ? 'eraser' : 'brush');
            }}
            strokeCount={strokes.length}
            onClearStrokes={() => setStrokes([])}
          />
          <div className="surface-divider-t pt-4">
            <MaskingControlsPanel value={mask} onChange={setMask} />
          </div>
        </div>
      )}
      {inspectorTab === 'ai' && (
        <AIPhotoEditingPanel
          imageSrc={imageSrc}
          maskActive={mask.enabled}
          selectionActive={activeTool === 'select'}
          currentAdjustments={adjustments}
          onApplyPreviewAdjustments={setAdjustments}
          referenceOptions={referenceOptions}
          onToast={onToast}
        />
      )}
      {inspectorTab === 'export' && (
        <ImageExportPanel
          config={exportCfg}
          onChange={setExportCfg}
          baseWidth={cropResize.width}
          baseHeight={cropResize.height}
          imageSrc={imageSrc}
          filterCss={buildPhotoFilterCss(adjustments)}
          onToast={onToast}
        />
      )}
    </div>
  );

  return (
    <div className="w-full space-y-3">
      <CanvasToolbar
        zoom={zoom}
        onZoomChange={setZoom}
        onFit={() => {
          setZoom(100);
          setPan({ x: 0, y: 0 });
        }}
        background={background}
        onBackgroundChange={setBackground}
        showRulers={showRulers}
        onToggleRulers={() => setShowRulers((v) => !v)}
        showGuides={showGuides}
        onToggleGuides={() => setShowGuides((v) => !v)}
        onResetView={() => {
          setZoom(100);
          setPan({ x: 0, y: 0 });
        }}
        onToggleFullscreen={() => setFullscreenOpen(true)}
      />

      <div className={`grid gap-3 ${compactPreview ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
        {/* Left/Top Canvas + Tool Strip */}
        <div className={`${compactPreview ? '' : 'lg:col-span-7'} space-y-2.5`}>
          <PhotoEditingToolbar activeTool={activeTool} onSelectTool={handleSelectTool} />
          <PhotoCanvas
            imageSrc={imageSrc}
            activeTool={activeTool}
            zoom={zoom}
            pan={pan}
            onPanChange={setPan}
            background={background}
            showRulers={showRulers}
            showGuides={showGuides}
            adjustments={adjustments}
            cropResize={cropResize}
            brush={brush}
            mask={mask}
            strokes={strokes}
            onAddStroke={(s) => setStrokes((prev) => [...prev, s])}
            textOverlay={{ text: 'STUDIO EDITORIAL', color: '#EDF485', visible: textLayerVisible }}
            shapeOverlay={{ visible: activeTool === 'shape', color: '#F7C6EE' }}
          />
        </div>

        {/* Desktop Inspector Rail or Compact Mobile Trigger */}
        {compactPreview ? (
          <div className="space-y-2.5">
            <Button
              variant="pink"
              className="w-full"
              onClick={() => setMobileSheetOpen(true)}
            >
              <SliderHorizontalIcon className="h-4 w-4" />
              <span>Open Inspector Controls ({inspectorTab})</span>
            </Button>
            <div className="sq-card surface-card bg-white dark:bg-[#141418] p-3.5">
              {inspectorContent}
            </div>
          </div>
        ) : (
          <div className="lg:col-span-5 sq-card surface-card bg-white dark:bg-[#141418] p-4 max-h-[620px] overflow-y-auto scroll-adaptive">
            {inspectorContent}
          </div>
        )}
      </div>

      {/* Mobile Bottom Sheet Drawer */}
      <Sheet
        open={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        title="Photo Studio Controls"
      >
        {inspectorContent}
      </Sheet>

      {/* Fullscreen Preview Modal */}
      <Modal
        open={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        title="Fullscreen Canvas Preview"
        size="lg"
      >
        <PhotoCanvas
          imageSrc={imageSrc}
          activeTool={activeTool}
          zoom={zoom}
          pan={pan}
          onPanChange={setPan}
          background={background}
          showRulers={showRulers}
          showGuides={showGuides}
          adjustments={adjustments}
          cropResize={cropResize}
          brush={brush}
          mask={mask}
          strokes={strokes}
          className="min-h-[420px]"
        />
      </Modal>
    </div>
  );
}
