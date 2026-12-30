import React from 'react';
import {
  CheckCircleIcon,
  ClockCircleIcon,
  DangerTriangleIcon,
  PauseIcon,
  PlayIcon,
  RestartIcon,
  StarsMinimalisticIcon,
} from '@solar-icons/react/linear';
import { Button, IconButton } from './Button';
import { Badge } from './DataDisplay';

/* ==========================================================================
 * ANIMATED GRADIENT SYSTEM — Opt-in, Smooth GPU Transitions & AI Activity
 * ========================================================================== */

export type AnimationSpeed = 'slow' | 'normal' | 'fast';
export type AnimationDirection = 'forward' | 'reverse' | 'alternate';
export type AnimationIntensity = 'subtle' | 'balanced' | 'vivid';
export type AnimationMode = 'animated' | 'static';
export type AIActivityState =
  | 'idle'
  | 'thinking'
  | 'processing'
  | 'waiting'
  | 'success'
  | 'error';

export interface AnimatedGradientOptions {
  speed?: AnimationSpeed;
  intensity?: AnimationIntensity;
  direction?: AnimationDirection;
  colorTransition?: string[];
  loop?: boolean;
  paused?: boolean;
  mode?: AnimationMode;
}

const SPEED_SECONDS: Record<AnimationSpeed, number> = {
  slow: 12,
  normal: 6.5,
  fast: 3.2,
};

const INTENSITY_OPACITY: Record<AnimationIntensity, number> = {
  subtle: 0.45,
  balanced: 0.78,
  vivid: 1,
};

function buildAnimatedMotionStyle(opts: AnimatedGradientOptions): React.CSSProperties {
  const colors = opts.colorTransition?.length
    ? opts.colorTransition
    : ['#F7C6EE', '#DCC9F7', '#B0E0F7', '#EDF485'];
  const gradient = `linear-gradient(125deg, ${colors.join(', ')})`;
  const isStatic = opts.mode === 'static';
  const duration = SPEED_SECONDS[opts.speed ?? 'normal'];
  const animDirection =
    opts.direction === 'reverse'
      ? 'reverse'
      : opts.direction === 'alternate'
        ? 'alternate'
        : 'normal';

  return {
    backgroundImage: gradient,
    backgroundSize: isStatic ? '100% 100%' : '260% 260%',
    animationName: isStatic ? 'none' : 'ds-gradient-pan',
    animationDuration: `${duration}s`,
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: opts.loop === false ? 1 : 'infinite',
    animationDirection: animDirection,
    animationPlayState: opts.paused || isStatic ? 'paused' : 'running',
    opacity: INTENSITY_OPACITY[opts.intensity ?? 'balanced'],
  };
}

export interface AnimatedGradientBackgroundProps extends AnimatedGradientOptions {
  children?: React.ReactNode;
  className?: string;
}

export function AnimatedGradientBackground({
  children,
  className = '',
  ...opts
}: AnimatedGradientBackgroundProps) {
  const style = buildAnimatedMotionStyle(opts);
  return (
    <div className={`relative overflow-hidden sq-block ${className}`}>
      <div
        aria-hidden="true"
        style={style}
        className="ds-anim-grad pointer-events-none absolute inset-0"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export interface AnimatedGradientBorderProps extends AnimatedGradientOptions {
  borderWidth?: number;
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}

export function AnimatedGradientBorder({
  borderWidth = 2,
  children,
  className = '',
  innerClassName = '',
  ...opts
}: AnimatedGradientBorderProps) {
  const style = buildAnimatedMotionStyle(opts);
  return (
    <div
      style={{ ...style, padding: `${borderWidth}px` }}
      className={`ds-anim-grad sq-card ${className}`}
    >
      <div
        className={`sq-in-block-lg bg-white dark:bg-[#141418] text-[#141416] dark:text-[#F5F5F7] h-full w-full ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
}

export interface AnimatedGradientGlowProps extends AnimatedGradientOptions {
  blur?: number;
  children: React.ReactNode;
  className?: string;
}

export function AnimatedGradientGlow({
  blur = 22,
  children,
  className = '',
  ...opts
}: AnimatedGradientGlowProps) {
  const style = buildAnimatedMotionStyle({
    ...opts,
    intensity: opts.intensity ?? 'balanced',
  });
  return (
    <div className={`relative ${className}`}>
      <div
        aria-hidden="true"
        style={{
          ...style,
          filter: `blur(${blur}px)`,
        }}
        className="ds-anim-grad pointer-events-none absolute -inset-2 sq-block"
      />
      <div className="relative">{children}</div>
    </div>
  );
}

export interface AnimatedGradientSurfaceProps extends AnimatedGradientOptions {
  children?: React.ReactNode;
  className?: string;
}

export function AnimatedGradientSurface({
  children,
  className = '',
  ...opts
}: AnimatedGradientSurfaceProps) {
  const motionStyle = buildAnimatedMotionStyle({
    ...opts,
    intensity: opts.intensity ?? 'subtle',
  });
  return (
    <div className={`relative overflow-hidden sq-card surface-card bg-white dark:bg-[#141418] ${className}`}>
      <div
        aria-hidden="true"
        style={{ ...motionStyle, opacity: INTENSITY_OPACITY[opts.intensity ?? 'subtle'] * 0.35 }}
        className="ds-anim-grad pointer-events-none absolute inset-0"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/* ---------- AI Activity Animation Component ---------- */

const AI_STATE_META: Record<
  AIActivityState,
  {
    label: string;
    detail: string;
    colors: string[];
    badgeTone: 'neutral' | 'pink' | 'blue' | 'yellow' | 'mint' | 'danger';
    defaultSpeed: AnimationSpeed;
    defaultMode: AnimationMode;
  }
> = {
  idle: {
    label: 'Idle',
    detail: 'Ready for prompt or preset selection',
    colors: ['#DCC9F7', '#B0E0F7', '#F2F2EF'],
    badgeTone: 'neutral',
    defaultSpeed: 'slow',
    defaultMode: 'static',
  },
  thinking: {
    label: 'Thinking',
    detail: 'Analyzing lighting, skin tones & mask bounds',
    colors: ['#F7C6EE', '#DCC9F7', '#B0E0F7'],
    badgeTone: 'pink',
    defaultSpeed: 'normal',
    defaultMode: 'animated',
  },
  processing: {
    label: 'Processing',
    detail: 'Applying non-destructive color & tone pass',
    colors: ['#F9B4ED', '#EDF485', '#B0E0F7'],
    badgeTone: 'yellow',
    defaultSpeed: 'fast',
    defaultMode: 'animated',
  },
  waiting: {
    label: 'Waiting for Review',
    detail: 'Preview prepared — accept or adjust changes',
    colors: ['#FCD5B5', '#F7C6EE', '#DCC9F7'],
    badgeTone: 'blue',
    defaultSpeed: 'slow',
    defaultMode: 'animated',
  },
  success: {
    label: 'Completed',
    detail: 'Changes applied to active layer stack',
    colors: ['#BDE7C8', '#B0E0F7', '#EDF485'],
    badgeTone: 'mint',
    defaultSpeed: 'slow',
    defaultMode: 'static',
  },
  error: {
    label: 'Needs Attention',
    detail: 'Preview failed — adjust prompt or retry',
    colors: ['#F7B2BD', '#FCD5B5', '#E57B8C'],
    badgeTone: 'danger',
    defaultSpeed: 'slow',
    defaultMode: 'static',
  },
};

export interface AIActivityAnimationProps extends AnimatedGradientOptions {
  state: AIActivityState;
  label?: string;
  subtitle?: string;
  progress?: number;
  compact?: boolean;
  onTogglePause?: () => void;
  onRetry?: () => void;
  className?: string;
}

export function AIActivityAnimation({
  state,
  label,
  subtitle,
  progress,
  compact = false,
  speed,
  intensity = 'balanced',
  direction = 'alternate',
  colorTransition,
  loop = true,
  paused = false,
  mode,
  onTogglePause,
  onRetry,
  className = '',
}: AIActivityAnimationProps) {
  const meta = AI_STATE_META[state];
  const resolvedMode = mode ?? meta.defaultMode;
  const resolvedSpeed = speed ?? meta.defaultSpeed;
  const resolvedColors = colorTransition ?? meta.colors;

  const icon =
    state === 'success' ? (
      <CheckCircleIcon className="h-4 w-4 text-[#1E6A42] dark:text-[#BDE7C8]" />
    ) : state === 'error' ? (
      <DangerTriangleIcon className="h-4 w-4 text-[#9B2938] dark:text-[#F7B2BD]" />
    ) : state === 'waiting' ? (
      <ClockCircleIcon className="h-4 w-4 text-[#175572] dark:text-[#B0E0F7]" />
    ) : (
      <StarsMinimalisticIcon className="h-4 w-4 text-[#141416] dark:text-[#141416]" />
    );

  return (
    <AnimatedGradientBorder
      borderWidth={state === 'idle' ? 1 : 2}
      speed={resolvedSpeed}
      intensity={intensity}
      direction={direction}
      colorTransition={resolvedColors}
      loop={loop}
      paused={paused}
      mode={resolvedMode}
      className={className}
      innerClassName={compact ? 'p-2.5' : 'p-3.5'}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            style={{
              background: `linear-gradient(135deg, ${resolvedColors[0]}, ${resolvedColors[1] ?? resolvedColors[0]})`,
            }}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center sq-swatch ${
              resolvedMode === 'animated' && !paused ? 'ds-anim-pulse' : ''
            }`}
          >
            {icon}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                {label ?? meta.label}
              </span>
              <Badge tone={meta.badgeTone}>
                {resolvedMode === 'static' ? 'Static' : paused ? 'Paused' : resolvedSpeed}
              </Badge>
            </div>
            <p className="text-[11.5px] text-[#60605E] dark:text-[#9898A3] truncate">
              {subtitle ?? meta.detail}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {typeof progress === 'number' && (
            <span className="font-tabular text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
              {Math.round(progress)}%
            </span>
          )}
          {onTogglePause && resolvedMode === 'animated' && (
            <IconButton
              size="sm"
              variant="soft"
              aria-label={paused ? 'Resume animation' : 'Pause animation'}
              onClick={onTogglePause}
            >
              {paused ? <PlayIcon className="h-3.5 w-3.5" /> : <PauseIcon className="h-3.5 w-3.5" />}
            </IconButton>
          )}
          {onRetry && state === 'error' && (
            <Button size="sm" variant="soft" onClick={onRetry}>
              <RestartIcon className="h-3.5 w-3.5" />
              <span>Retry</span>
            </Button>
          )}
        </div>
      </div>

      {/* Motion progress ribbon */}
      {(state === 'thinking' || state === 'processing') && (
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#ECECE8] dark:bg-[#22222B] overflow-hidden">
          <div
            style={{
              ...buildAnimatedMotionStyle({
                speed: resolvedSpeed,
                intensity: 'vivid',
                direction: 'forward',
                colorTransition: resolvedColors,
                loop,
                paused,
                mode: resolvedMode,
              }),
              width: typeof progress === 'number' ? `${Math.max(12, Math.min(100, progress))}%` : '100%',
            }}
            className="ds-anim-grad h-full rounded-full transition-[width] duration-200"
          />
        </div>
      )}
    </AnimatedGradientBorder>
  );
}
