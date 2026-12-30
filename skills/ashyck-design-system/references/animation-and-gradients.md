# Animation & Gradients

---

## 1. Opt-In Animated Gradient Primitives (`src/components/ds/AnimatedGradients.tsx`)

Animated gradients are **strictly opt-in** for focal hero banners and active AI states—never applied blindly to everyday forms, inputs, or bulk card grids.

### Configuration Types
- `AnimationSpeed`: `'slow' | 'normal' | 'fast'` (`14s` / `8s` / `4s`)
- `AnimationDirection`: `'forward' | 'reverse' | 'alternate'`
- `AnimationIntensity`: `'subtle' | 'balanced' | 'vivid'` (controls pastel opacity)
- `AnimationMode`: `'animated' | 'static'`
- `AIActivityState`: `'idle' | 'thinking' | 'processing' | 'waiting' | 'success' | 'error'`

### Shared Options (`AnimatedGradientOptions`)
- `speed?: AnimationSpeed` (default `'normal'`)
- `direction?: AnimationDirection` (default `'alternate'`)
- `intensity?: AnimationIntensity` (default `'balanced'`)
- `mode?: AnimationMode` (default `'animated'`)
- `paused?: boolean` (default `false`)
- `loop?: boolean` (default `true`; `false` plays 1 iteration cleanly)
- `colors?: string[]` (defaults to calibrated pastel pink/yellow/blue/lavender stops)

### Components Exported
| Component | Key Extra Props | Visual Effect |
|---|---|---|
| `AnimatedGradientBackground` | `children`, `className` | Full `.sq-block` linear-gradient backdrop animating `background-position` via `@keyframes ds-gradient-pan` |
| `AnimatedGradientBorder` | `borderWidth?: number` (default `2`), `innerClassName?` | Living gradient frame wrapping an opaque `--surface-block-bg` inner stage |
| `AnimatedGradientGlow` | `blur?: number` (default `20`), `className` | Blurred ambient halo underneath children |
| `AnimatedGradientSurface` | `children`, `className` | Low-opacity washed surface card blending smoothly into Light & Dark backgrounds |
| `AIActivityAnimation` | `state`, `progress?`, `title?`, `subtitle?`, `compact?`, `onTogglePause?`, `onRetry?` | Unified 6-state AI activity banner (`idle`, `thinking`, `processing` progress bar, `waiting`, `success`, `error` + Retry button) |

### Accessibility & Motion Safety
- CSS `@media (prefers-reduced-motion: reduce)` freezes `.ds-anim-grad` and `.ds-anim-pulse` at static `background-position: 50% 50%`.
- Components explicitly expose `paused` and `mode="static"` props so users can halt motion at runtime without OS settings.

---

## 2. CSS Keyframe Utilities (`src/index.css`)

| Class / Keyframe | Animation | Purpose |
|---|---|---|
| `.ds-progress-gradient` / `ds-progress-shimmer` | `2.2s linear infinite` sweeping `#edf485 -> #f7c6ee -> #b0e0f7 -> #edf485` | Active progress bar fill in `DownloadQueueItem` and transfer bars |
| `.ds-play-ring-pulse` / `ds-play-pulse-ring` & `.ds-play-preview-btn` | On `.group:hover`, pulses expanding ring (`scale(0.92 -> 1.48)`) while `.ds-play-preview-btn` scales to `1.08` | Play button hover preview affordance on `MediaCard` thumbnails |
| `.tl-play-active` / `tl-play-ring` | `1.9s` outward `#EDF485` pulse ring | Timeline preview active playing transport state |
| `.tl-play-icon-pop` / `tl-play-icon-in` | `200ms` spring rotate-in | Play <-> Pause icon transition |
| `.tl-eq-bar` / `tl-eq-bar` | Staggered `0.72s / 0.58s / 0.68s` Y-scale | Mini 3-bar active sound equalizer indicator |
| `.ds-anim-pulse` | `2.2s ease-in-out infinite` `scale(1 -> 1.05 -> 1)` | Calm ambient AI badge pulse |

All keyframe utilities are explicitly zeroed (`animation: none !important; transform: none !important;`) inside `@media (prefers-reduced-motion: reduce)`.
