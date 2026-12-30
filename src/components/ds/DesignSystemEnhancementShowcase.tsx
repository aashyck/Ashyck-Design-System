import { useMemo, useState } from 'react';
import { MoonStarsIcon, Sun2Icon } from '@solar-icons/react/bold';
import {
  MonitorIcon,
  PauseIcon,
  PlayIcon,
  SmartphoneIcon,
  TabletIcon,
} from '@solar-icons/react/linear';
import brollMatchaImg from '../../assets/images/broll_food_matcha_1798575516732.jpg';
import brollLaptopImg from '../../assets/images/broll_laptop_desk_1798575515478.jpg';
import brollOutImg from '../../assets/images/broll_out_and_about_1798575516682.jpg';
import { BrollClip, ThemeMode } from '../../data/studioData';
import { Button } from './Button';
import { Badge } from './DataDisplay';
import { DocCard } from './DocCard';
import {
  AIActivityAnimation,
  AIActivityState,
  AnimatedGradientBackground,
  AnimatedGradientBorder,
  AnimatedGradientGlow,
  AnimatedGradientSurface,
  AnimationDirection,
  AnimationIntensity,
  AnimationMode,
  AnimationSpeed,
} from './AnimatedGradients';
import {
  AIPhotoEditingPanel,
  BrushAndEraserPanel,
  BrushSettings,
  buildPhotoFilterCss,
  CanvasBgMode,
  CanvasToolbar,
  ColorAdjustmentPanel,
  CropAndResizePanel,
  CropResizeState,
  DEFAULT_BRUSH_SETTINGS,
  DEFAULT_CROP_RESIZE,
  DEFAULT_EXPORT_CONFIG,
  DEFAULT_MASK_STATE,
  DEFAULT_PHOTO_ADJUSTMENTS,
  ImageExportPanel,
  MaskingControlsPanel,
  MaskState,
  PhotoAdjustments,
  PhotoCanvas,
  PhotoComparisonView,
  PhotoEditingToolbar,
  PhotoEditingWorkbench,
  PhotoExportConfig,
  PhotoLayer,
  PhotoLayerManager,
  PhotoToolId,
} from './PhotoEditor';

export interface DesignSystemEnhancementShowcaseProps {
  section: 'all' | 'animated-gradients' | 'photo-editing';
  query: string;
  brollClips: BrollClip[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onToast: (msg: string) => void;
}

type ViewportFrame = 'desktop' | 'tablet' | 'mobile';

export function DesignSystemEnhancementShowcase({
  section,
  query,
  brollClips,
  theme,
  onToggleTheme,
  onToast,
}: DesignSystemEnhancementShowcaseProps) {
  const normalizedQuery = query.trim().toLowerCase();
  const [viewport, setViewport] = useState<ViewportFrame>('desktop');

  // Animated Gradient Controls state
  const [animSpeed, setAnimSpeed] = useState<AnimationSpeed>('normal');
  const [animIntensity, setAnimIntensity] = useState<AnimationIntensity>('balanced');
  const [animDirection, setAnimDirection] = useState<AnimationDirection>('alternate');
  const [animMode, setAnimMode] = useState<AnimationMode>('animated');
  const [animPaused, setAnimPaused] = useState(false);
  const [animLoop, setAnimLoop] = useState(true);
  const [activeAiState, setActiveAiState] = useState<AIActivityState>('thinking');

  // Photo Editing standalone card states
  const heroPhoto = brollClips[0]?.image || brollMatchaImg;
  const referenceOptions = useMemo(
    () => [
      { label: 'Matcha Studio', src: brollMatchaImg },
      { label: 'Desk Light', src: brollLaptopImg },
      { label: 'Daylight Walk', src: brollOutImg },
    ],
    [],
  );

  const [demoTool, setDemoTool] = useState<PhotoToolId>('brush');
  const [demoZoom, setDemoZoom] = useState(100);
  const [demoPan, setDemoPan] = useState({ x: 0, y: 0 });
  const [demoBg, setDemoBg] = useState<CanvasBgMode>('checker');
  const [demoRulers, setDemoRulers] = useState(true);
  const [demoGuides, setDemoGuides] = useState(true);

  const [demoCrop, setDemoCrop] = useState<CropResizeState>(DEFAULT_CROP_RESIZE);
  const [demoAdjust, setDemoAdjust] = useState<PhotoAdjustments>({
    ...DEFAULT_PHOTO_ADJUSTMENTS,
    exposure: 8,
    contrast: 12,
    vibrance: 16,
  });
  const [demoBrush, setDemoBrush] = useState<BrushSettings>(DEFAULT_BRUSH_SETTINGS);
  const [demoMask, setDemoMask] = useState<MaskState>({ ...DEFAULT_MASK_STATE, visible: true });
  const [demoExport, setDemoExport] = useState<PhotoExportConfig>(DEFAULT_EXPORT_CONFIG);
  const [demoLayers, setDemoLayers] = useState<PhotoLayer[]>([
    {
      id: 'dl-1',
      name: 'Editorial Grade',
      kind: 'adjustment',
      visible: true,
      locked: false,
      opacity: 92,
      blendMode: 'soft-light',
      previewTint: '#F7C6EE',
    },
    {
      id: 'dl-2',
      name: 'Retouch Strokes',
      kind: 'group',
      visible: true,
      locked: false,
      opacity: 100,
      blendMode: 'normal',
      previewTint: '#DCC9F7',
    },
    {
      id: 'dl-3',
      name: 'Original Photo',
      kind: 'image',
      visible: true,
      locked: false,
      opacity: 100,
      blendMode: 'normal',
    },
  ]);
  const [activeDemoLayerId, setActiveDemoLayerId] = useState('dl-1');

  const matches = (
    targetSec: 'animated-gradients' | 'photo-editing',
    keywords: string,
  ) => {
    if (section !== 'all' && section !== targetSec) return false;
    if (!normalizedQuery) return true;
    return keywords.toLowerCase().includes(normalizedQuery);
  };

  const frameWrapperClass =
    viewport === 'mobile'
      ? 'w-full max-w-[375px] mx-auto sq-block surface-card p-3 bg-[#EFEFED] dark:bg-[#0B0B0E]'
      : viewport === 'tablet'
        ? 'w-full max-w-[768px] mx-auto sq-block surface-card p-3.5 bg-[#EFEFED] dark:bg-[#0B0B0E]'
        : 'w-full';

  const showAnimatedSection =
    matches('animated-gradients', 'animated gradient background border glow surface speed intensity direction pause loop static') ||
    matches('animated-gradients', 'ai activity animation idle thinking processing waiting success error reduced motion');

  const showPhotoSection =
    matches('photo-editing', 'photo editing workbench studio responsive mobile tablet desktop canvas inspector') ||
    matches('photo-editing', 'photo canvas toolbar zoom pan fit fullscreen background checker rulers guides 8 tools select crop resize brush eraser text shape hand') ||
    matches('photo-editing', 'crop aspect ratio free crop rotate flip straighten dimensions dpi resize presets') ||
    matches('photo-editing', 'color adjustment brightness contrast exposure saturation temperature tint highlights shadows whites blacks hue vibrance sharpen blur') ||
    matches('photo-editing', 'layer manager groups thumbnail visibility lock opacity rename reorder blend mode') ||
    matches('photo-editing', 'brush eraser size hardness opacity flow color presets cursor preview') ||
    matches('photo-editing', 'mask masking thumbnail invert feather density overlay spotlight gradient') ||
    matches('photo-editing', 'before after comparison split side by side original edited') ||
    matches('photo-editing', 'ai photo editing prompt reference suggestions mask selection activity preview accept reject') ||
    matches('photo-editing', 'export png jpg webp quality scale dimensions transparency color profile file size');

  if (!showAnimatedSection && !showPhotoSection) return null;

  return (
    <div className="space-y-6">
      {/* Global Showcase Viewport & Theme Preview Switcher */}
      <div className="sq-block surface-block p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-[16px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Design System Enhancement Showcase
            </h2>
            <Badge tone="pink">
              Motion · Photo Studio
            </Badge>
          </div>
          <p className="text-[12px] text-[#60605E] dark:text-[#9898A3] mt-0.5">
            Test Light/Dark theme isolation and preview responsive frames (375px Mobile · 768px Tablet · Desktop).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Preview viewport width"
            className="inline-flex items-center gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#0B0B0E] p-1"
          >
            {(
              [
                { id: 'mobile', label: '375px', icon: <SmartphoneIcon className="h-3.5 w-3.5" /> },
                { id: 'tablet', label: '768px', icon: <TabletIcon className="h-3.5 w-3.5" /> },
                { id: 'desktop', label: 'Desktop', icon: <MonitorIcon className="h-3.5 w-3.5" /> },
              ] as const
            ).map((vp) => {
              const active = viewport === vp.id;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setViewport(vp.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 sq-tab px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                      : 'text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  {vp.icon}
                  <span>{vp.label}</span>
                </button>
              );
            })}
          </div>

          <Button size="sm" variant="soft" onClick={onToggleTheme}>
            {theme === 'dark' ? (
              <>
                <Sun2Icon className="h-3.5 w-3.5" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <MoonStarsIcon className="h-3.5 w-3.5" />
                <span>Dark Mode</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* =================================================================
       * 1. ANIMATED GRADIENT SYSTEM
       * ================================================================= */}
      {showAnimatedSection && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Animated Gradient System
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Opt-in GPU gradient motion primitives with live speed, intensity, direction, pause/resume, static mode, and reduced-motion fallbacks.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {matches(
              'animated-gradients',
              'animated gradient background border glow surface speed intensity direction pause loop static',
            ) && (
              <DocCard
                title="Animated Gradient Primitives (Opt-In)"
                description="Live playground for AnimatedGradientBackground, AnimatedGradientBorder, AnimatedGradientGlow, and AnimatedGradientSurface."
                code={`<AnimatedGradientBorder
  speed="${animSpeed}"
  intensity="${animIntensity}"
  direction="${animDirection}"
  mode="${animMode}"
  paused={${animPaused}}
  loop={${animLoop}}
>
  <YourActiveSurface />
</AnimatedGradientBorder>`}
                docs={{
                  variants: 'AnimatedGradientBackground · AnimatedGradientBorder · AnimatedGradientGlow · AnimatedGradientSurface',
                  props: 'speed: "slow"|"normal"|"fast" · intensity: "subtle"|"balanced"|"vivid" · direction: "forward"|"reverse"|"alternate" · mode: "animated"|"static" · paused · loop',
                  usage: 'Reserve animated gradients exclusively for active AI thinking/processing surfaces or spotlight hero banners—never animate standard forms or cards.',
                  a11y: 'Honors OS prefers-reduced-motion: reduce via CSS media override and provides explicit static mode + pause controls.',
                }}
                onToast={onToast}
                stageClassName="flex-col items-stretch"
              >
                {/* Live Motion Parameter Controls */}
                <div className="sq-in-block-lg surface-card bg-white dark:bg-[#141418] p-3.5 flex flex-wrap items-center gap-3 w-full">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-[#60605E] dark:text-[#9898A3]">Speed:</span>
                    {(['slow', 'normal', 'fast'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setAnimSpeed(s)}
                        className={`sq-mini px-2 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                          animSpeed === s
                            ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                            : 'bg-[#F2F2EF] dark:bg-[#1E1E25] text-[#60605E] dark:text-[#9898A3]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-[#60605E] dark:text-[#9898A3]">Intensity:</span>
                    {(['subtle', 'balanced', 'vivid'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setAnimIntensity(lvl)}
                        className={`sq-mini px-2 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                          animIntensity === lvl
                            ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                            : 'bg-[#F2F2EF] dark:bg-[#1E1E25] text-[#60605E] dark:text-[#9898A3]'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-[#60605E] dark:text-[#9898A3]">Direction:</span>
                    {(['forward', 'reverse', 'alternate'] as const).map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setAnimDirection(dir)}
                        className={`sq-mini px-2 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                          animDirection === dir
                            ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                            : 'bg-[#F2F2EF] dark:bg-[#1E1E25] text-[#60605E] dark:text-[#9898A3]'
                        }`}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 ml-auto">
                    <Button
                      size="sm"
                      variant={animMode === 'static' ? 'pink' : 'soft'}
                      onClick={() => setAnimMode((m) => (m === 'animated' ? 'static' : 'animated'))}
                    >
                      {animMode === 'static' ? 'Static Fallback' : 'Animated Mode'}
                    </Button>
                    <Button size="sm" variant="soft" onClick={() => setAnimPaused((p) => !p)}>
                      {animPaused ? <PlayIcon className="h-3.5 w-3.5" /> : <PauseIcon className="h-3.5 w-3.5" />}
                      <span>{animPaused ? 'Resume' : 'Pause'}</span>
                    </Button>
                    <Button
                      size="sm"
                      variant={animLoop ? 'soft' : 'ghost'}
                      onClick={() => setAnimLoop((l) => !l)}
                    >
                      {animLoop ? 'Loop On' : 'Play Once'}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
                  <AnimatedGradientBackground
                    speed={animSpeed}
                    intensity={animIntensity}
                    direction={animDirection}
                    mode={animMode}
                    paused={animPaused}
                    loop={animLoop}
                    className="p-4 min-h-[126px]"
                  >
                    <div className="space-y-1 text-[#141410]">
                      <span className="sq-mini inline-block bg-white/85 px-2 py-0.5 text-[10px] font-bold">
                        Background
                      </span>
                      <div className="font-display text-[13.5px] font-semibold">Ambient Pan</div>
                      <p className="text-[11px] opacity-80">Spotlight banner backdrop</p>
                    </div>
                  </AnimatedGradientBackground>

                  <AnimatedGradientBorder
                    speed={animSpeed}
                    intensity={animIntensity}
                    direction={animDirection}
                    mode={animMode}
                    paused={animPaused}
                    loop={animLoop}
                    borderWidth={2}
                    innerClassName="p-4 min-h-[122px] flex flex-col justify-between"
                  >
                    <span className="sq-mini self-start bg-[#F7C6EE]/45 px-2 py-0.5 text-[10px] font-bold text-[#141416] dark:text-[#F7C6EE]">
                      Border
                    </span>
                    <div>
                      <div className="font-display text-[13.5px] font-semibold">Living Frame</div>
                      <p className="text-[11px] text-[#60605E] dark:text-[#9898A3]">Active AI focus container</p>
                    </div>
                  </AnimatedGradientBorder>

                  <AnimatedGradientGlow
                    speed={animSpeed}
                    intensity={animIntensity}
                    direction={animDirection}
                    mode={animMode}
                    paused={animPaused}
                    loop={animLoop}
                    blur={20}
                  >
                    <div className="sq-card surface-card bg-white dark:bg-[#141418] p-4 min-h-[126px] flex flex-col justify-between">
                      <span className="sq-mini self-start bg-[#EDF485] px-2 py-0.5 text-[10px] font-bold text-[#141410]">
                        Glow
                      </span>
                      <div>
                        <div className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                          Soft Halo
                        </div>
                        <p className="text-[11px] text-[#60605E] dark:text-[#9898A3]">Understated luminance</p>
                      </div>
                    </div>
                  </AnimatedGradientGlow>

                  <AnimatedGradientSurface
                    speed={animSpeed}
                    intensity={animIntensity}
                    direction={animDirection}
                    mode={animMode}
                    paused={animPaused}
                    loop={animLoop}
                    className="p-4 min-h-[126px]"
                  >
                    <div className="flex flex-col justify-between min-h-[94px]">
                      <span className="sq-mini self-start bg-[#B0E0F7]/50 px-2 py-0.5 text-[10px] font-bold text-[#141416] dark:text-[#B0E0F7]">
                        Surface
                      </span>
                      <div>
                        <div className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                          Tinted Card
                        </div>
                        <p className="text-[11px] text-[#60605E] dark:text-[#9898A3]">Gentle motion wash</p>
                      </div>
                    </div>
                  </AnimatedGradientSurface>
                </div>
              </DocCard>
            )}

            {matches(
              'animated-gradients',
              'ai activity animation idle thinking processing waiting success error reduced motion',
            ) && (
              <DocCard
                title="AIActivityAnimation (6 Configurable States)"
                description="Communicates AI lifecycle states (Idle, Thinking, Processing, Waiting, Success, Error) with automatic static/reduced-motion fallbacks."
                code={`<AIActivityAnimation
  state="${activeAiState}"
  progress={${activeAiState === 'processing' ? 68 : 'undefined'}}
  speed="${animSpeed}"
  paused={${animPaused}}
  mode="${animMode}"
/>`}
                docs={{
                  variants: 'idle · thinking · processing · waiting · success · error',
                  props: 'state · progress? · speed? · intensity? · paused? · mode? · onTogglePause? · onRetry?',
                  usage: 'Render inside AI Photo Editing or Task Inspection panels to give calm visual feedback without noisy spinners.',
                  a11y: 'Explicit state badge, readable subtitle, pause button with aria-label, and zero rapid flashing.',
                }}
                onToast={onToast}
                stageClassName="flex-col items-stretch"
              >
                <div className="flex flex-wrap items-center gap-1.5 w-full">
                  {(['idle', 'thinking', 'processing', 'waiting', 'success', 'error'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setActiveAiState(st)}
                      className={`sq-btn-sm px-2.5 py-1 text-[11.5px] font-semibold capitalize cursor-pointer ${
                        activeAiState === st
                          ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                          : 'surface-card bg-white dark:bg-[#18181F] text-[#60605E] dark:text-[#9898A3]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <AIActivityAnimation
                  state={activeAiState}
                  progress={activeAiState === 'processing' ? 68 : activeAiState === 'thinking' ? 35 : undefined}
                  speed={animSpeed}
                  intensity={animIntensity}
                  direction={animDirection}
                  paused={animPaused}
                  mode={animMode}
                  onTogglePause={() => setAnimPaused((p) => !p)}
                  onRetry={() => {
                    setActiveAiState('processing');
                    onToast('Retrying AI task');
                  }}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 w-full">
                  <AIActivityAnimation state="idle" compact />
                  <AIActivityAnimation state="waiting" compact />
                  <AIActivityAnimation state="success" compact />
                </div>
              </DocCard>
            )}
          </div>
        </section>
      )}

      {/* =================================================================
       * 3. PHOTO EDITING COMPONENT LIBRARY
       * ================================================================= */}
      {showPhotoSection && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Photo Editing Component Library
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Ten modular photo editing toolgroups built on existing Studio Pastel tokens, concentric squircles, and mobile-first touch drawers.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {matches(
              'photo-editing',
              'photo editing workbench studio responsive mobile tablet desktop canvas inspector',
            ) && (
              <DocCard
                title="Integrated Photo Studio Workbench (Responsive Demo)"
                description="Full interactive composition combining Canvas, 8-tool rail, Crop/Resize, 14 Color Adjustments, Layers, Brush & Masking, AI UI Preview, and Export."
                code={`<PhotoEditingWorkbench
  imageSrc={heroPhoto}
  referenceOptions={referenceOptions}
  compactPreview={viewport === 'mobile'}
  onToast={onToast}
/>`}
                docs={{
                  variants: 'Desktop/Tablet split inspector · Mobile compact Canvas + Bottom Sheet Drawer',
                  props: 'imageSrc · referenceOptions? · compactPreview? · onToast?',
                  usage: 'Switch the Viewport bar above between 375px Mobile and Desktop to inspect CapCut-inspired mobile touch controls vs multi-panel studio layout.',
                  a11y: 'Minimum 44px touch targets on mobile tool strips, keyboard modals/sheets, labeled sliders & icon buttons.',
                }}
                onToast={onToast}
                stageClassName="flex-col items-stretch"
              >
                <div className={frameWrapperClass}>
                  <PhotoEditingWorkbench
                    imageSrc={heroPhoto}
                    referenceOptions={referenceOptions}
                    compactPreview={viewport === 'mobile'}
                    onToast={onToast}
                  />
                </div>
              </DocCard>
            )}

            {matches(
              'photo-editing',
              'photo canvas toolbar zoom pan fit fullscreen background checker rulers guides 8 tools select crop resize brush eraser text shape hand',
            ) && (
              <DocCard
                title="Photo Canvas, Canvas Toolbar & 8-Tool Editing Strip"
                description="Interactive zoom, Hand tool pan drag, Fit-to-screen, Checker/Dark/Light/Transparent backgrounds, Rulers, Guides, and Brush/Eraser SVG stroke preview."
                code={`<CanvasToolbar zoom={zoom} onZoomChange={setZoom} onFit={fit} background={bg} onBackgroundChange={setBg} showRulers={rulers} onToggleRulers={toggleRulers} showGuides={guides} onToggleGuides={toggleGuides} />
<PhotoEditingToolbar activeTool={tool} onSelectTool={setTool} />
<PhotoCanvas imageSrc={src} activeTool={tool} zoom={zoom} pan={pan} onPanChange={setPan} background={bg} showRulers={rulers} showGuides={guides} adjustments={adj} cropResize={crop} />`}
                docs={{
                  variants: '8 tools: select, crop, resize, brush, eraser, text, shape, hand · 4 canvas backgrounds: checker, studio-dark, studio-light, transparent',
                  sizes: 'Scrollable horizontal rail on mobile (>=44px buttons) · optional vertical rail on desktop',
                  usage: 'Select Hand to drag-pan the canvas, or select Brush to paint directly onto the preview.',
                  a11y: 'Toolbar uses role="toolbar" with aria-pressed states and clear icon button aria-labels.',
                }}
                onToast={onToast}
                stageClassName="flex-col items-stretch"
              >
                <CanvasToolbar
                  zoom={demoZoom}
                  onZoomChange={setDemoZoom}
                  onFit={() => {
                    setDemoZoom(100);
                    setDemoPan({ x: 0, y: 0 });
                  }}
                  background={demoBg}
                  onBackgroundChange={setDemoBg}
                  showRulers={demoRulers}
                  onToggleRulers={() => setDemoRulers((v) => !v)}
                  showGuides={demoGuides}
                  onToggleGuides={() => setDemoGuides((v) => !v)}
                  onResetView={() => {
                    setDemoZoom(100);
                    setDemoPan({ x: 0, y: 0 });
                  }}
                />
                <PhotoEditingToolbar activeTool={demoTool} onSelectTool={setDemoTool} />
                <PhotoCanvas
                  imageSrc={heroPhoto}
                  activeTool={demoTool}
                  zoom={demoZoom}
                  pan={demoPan}
                  onPanChange={setDemoPan}
                  background={demoBg}
                  showRulers={demoRulers}
                  showGuides={demoGuides}
                  adjustments={demoAdjust}
                  cropResize={demoCrop}
                  brush={demoBrush}
                  mask={demoMask}
                />
              </DocCard>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {matches(
                'photo-editing',
                'crop aspect ratio free crop rotate flip straighten dimensions dpi resize presets',
              ) && (
                <DocCard
                  title="Crop & Resize Controls"
                  description="Aspect presets, free-crop insets, ±90° rotate, straighten angle, H/V flip, aspect-locked W×H inputs & DPI selector."
                  code={`<CropAndResizePanel
  value={cropResize}
  onChange={setCropResize}
  onReset={() => setCropResize(DEFAULT_CROP_RESIZE)}
/>`}
                  docs={{
                    variants: 'Aspects: Free, 1:1, 4:5, 3:4, 16:9, 9:16 · DPI: 72, 150, 300',
                    usage: 'Pair with PhotoCanvas so crop insets and rotation reflect non-destructively in real time.',
                    a11y: 'NumberInput steppers and sliders expose explicit min/max bounds and accessible labels.',
                  }}
                  onToast={onToast}
                  stageClassName="flex-col items-stretch"
                >
                  <CropAndResizePanel
                    value={demoCrop}
                    onChange={setDemoCrop}
                    onReset={() => setDemoCrop(DEFAULT_CROP_RESIZE)}
                  />
                </DocCard>
              )}

              {matches(
                'photo-editing',
                'color adjustment brightness contrast exposure saturation temperature tint highlights shadows whites blacks hue vibrance sharpen blur',
              ) && (
                <DocCard
                  title="Color Adjustment Panel (14 Parameters)"
                  description="All 14 tonal, color & detail controls with paired numeric inputs, curated presets, individual click-to-reset labels & global Reset All."
                  code={`<ColorAdjustmentPanel
  value={adjustments}
  onChange={setAdjustments}
  onReset={() => setAdjustments(DEFAULT_PHOTO_ADJUSTMENTS)}
/>`}
                  docs={{
                    props: 'brightness, contrast, exposure, saturation, temperature, tint, highlights, shadows, whites, blacks, hue, vibrance, sharpen, blur',
                    usage: 'Click any individual parameter label to zero that control, or choose a curated grade preset.',
                    a11y: 'Every parameter has both a range slider and a synchronized numeric field.',
                  }}
                  onToast={onToast}
                  stageClassName="flex-col items-stretch"
                >
                  <div className="max-h-[430px] overflow-y-auto pr-1 scroll-adaptive w-full">
                    <ColorAdjustmentPanel
                      value={demoAdjust}
                      onChange={setDemoAdjust}
                      onReset={() => setDemoAdjust(DEFAULT_PHOTO_ADJUSTMENTS)}
                    />
                  </div>
                </DocCard>
              )}

              {matches(
                'photo-editing',
                'layer manager groups thumbnail visibility lock opacity rename reorder blend mode',
              ) && (
                <DocCard
                  title="Layer Manager & Groups"
                  description="Thumbnails, layer groups, inline double-click rename, move up/down reorder, visibility/lock toggles, opacity & blend modes."
                  code={`<PhotoLayerManager
  layers={layers}
  activeLayerId={activeId}
  onSelectLayer={setActiveId}
  onChangeLayers={setLayers}
  previewImageSrc={heroPhoto}
/>`}
                  docs={{
                    variants: 'Layer kinds: image, adjustment, paint, text, shape, group · Blend modes: normal, multiply, screen, overlay, soft-light',
                    usage: 'Double-click any layer title to rename inline; locked layers disable blend mode and opacity edits.',
                    a11y: 'Reorder, visibility, lock, and delete buttons include layer-specific aria-labels.',
                  }}
                  onToast={onToast}
                  stageClassName="flex-col items-stretch"
                >
                  <PhotoLayerManager
                    layers={demoLayers}
                    activeLayerId={activeDemoLayerId}
                    onSelectLayer={setActiveDemoLayerId}
                    onChangeLayers={setDemoLayers}
                    previewImageSrc={heroPhoto}
                  />
                </DocCard>
              )}

              {matches(
                'photo-editing',
                'brush eraser size hardness opacity flow color presets cursor preview mask masking thumbnail invert feather density',
              ) && (
                <DocCard
                  title="Brush, Eraser & Layer Masking"
                  description="Nib cursor preview reacting to size/hardness/opacity, Brush/Eraser toggle, presets, and Masking controls with thumbnail, invert, feather & density."
                  code={`<BrushAndEraserPanel value={brush} onChange={setBrush} />
<MaskingControlsPanel value={mask} onChange={setMask} />`}
                  docs={{
                    variants: 'Brush presets · Mask presets (spotlight, gradient, full) · Reveal / Conceal modes',
                    usage: 'Combines tactile nib feedback with non-destructive grayscale mask visualization.',
                    a11y: 'Clear active mode indicators and accessible slider/swatch controls.',
                  }}
                  onToast={onToast}
                  stageClassName="flex-col items-stretch"
                >
                  <div className="space-y-4 w-full">
                    <BrushAndEraserPanel value={demoBrush} onChange={setDemoBrush} />
                    <div className="surface-divider-t pt-4">
                      <MaskingControlsPanel value={demoMask} onChange={setDemoMask} />
                    </div>
                  </div>
                </DocCard>
              )}

              {matches(
                'photo-editing',
                'before after comparison split side by side original edited',
              ) && (
                <DocCard
                  title="Before / After Comparison"
                  description="Interactive comparison supporting Split slider, Side-by-Side cards, Original-only, and Edited-only views."
                  code={`<PhotoComparisonView
  imageSrc={heroPhoto}
  editedFilterCss={buildPhotoFilterCss(adjustments)}
/>`}
                  docs={{
                    variants: 'split · side-by-side · original · edited',
                    usage: 'Use inside Photo Studio or AI Edit Review panels to verify tonal edits safely.',
                    a11y: 'Split position is controlled via an accessible range slider as well as mode switcher tabs.',
                  }}
                  onToast={onToast}
                  stageClassName="flex-col items-stretch"
                >
                  <PhotoComparisonView
                    imageSrc={heroPhoto}
                    editedFilterCss={buildPhotoFilterCss(demoAdjust)}
                  />
                </DocCard>
              )}

              {matches(
                'photo-editing',
                'ai photo editing prompt reference suggestions mask selection activity preview accept reject',
              ) && (
                <DocCard
                  title="AI Photo Editing Panel (Frontend UI Preview)"
                  description="Prompt input, validated Reference Look URL, contextual recipes, Mask/Selection badges, AIActivityAnimation state, and Accept/Reject flow."
                  code={`<AIPhotoEditingPanel
  imageSrc={heroPhoto}
  maskActive={mask.enabled}
  selectionActive
  currentAdjustments={adjustments}
  onApplyPreviewAdjustments={setAdjustments}
  referenceOptions={referenceOptions}
  onToast={onToast}
/>`}
                  docs={{
                    props: 'Completely independent of backend AI services; demonstrates stateful UI preview workflow.',
                    usage: 'Pick a quick AI suggestion or write a prompt, generate the preview, inspect Before/After, then Accept or Reject.',
                    a11y: 'Validates reference image URLs client-side and clearly marks preview-only state.',
                  }}
                  onToast={onToast}
                  stageClassName="flex-col items-stretch"
                >
                  <AIPhotoEditingPanel
                    imageSrc={heroPhoto}
                    maskActive={demoMask.enabled}
                    selectionActive
                    currentAdjustments={demoAdjust}
                    onApplyPreviewAdjustments={setDemoAdjust}
                    referenceOptions={referenceOptions}
                    onToast={onToast}
                  />
                </DocCard>
              )}
            </div>

            {matches(
              'photo-editing',
              'export png jpg webp quality scale dimensions transparency color profile file size',
            ) && (
              <DocCard
                title="Image Export Controls"
                description="PNG/JPG/WebP selector, quality slider, scale multiplier (0.5×–3×), color profile, transparency toggle, dynamic size estimate & preview dialog."
                code={`<ImageExportPanel
  config={exportCfg}
  onChange={setExportCfg}
  baseWidth={cropResize.width}
  baseHeight={cropResize.height}
  imageSrc={heroPhoto}
  filterCss={buildPhotoFilterCss(adjustments)}
/>`}
                docs={{
                  variants: 'Formats: PNG (lossless), JPG, WebP · Scale: 0.5×, 1×, 2×, 3× · Profiles: sRGB, Display P3',
                  usage: 'Automatically disables transparency and enables lossy compression controls when JPG is chosen.',
                  a11y: 'Tabular dimensions and file size readout paired with an accessible modal preview.',
                }}
                onToast={onToast}
                stageClassName="flex-col items-stretch"
              >
                <div className="max-w-xl w-full">
                  <ImageExportPanel
                    config={demoExport}
                    onChange={setDemoExport}
                    baseWidth={demoCrop.width}
                    baseHeight={demoCrop.height}
                    imageSrc={heroPhoto}
                    filterCss={buildPhotoFilterCss(demoAdjust)}
                    onToast={onToast}
                  />
                </div>
              </DocCard>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
