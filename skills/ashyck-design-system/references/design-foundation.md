# Design Foundation

The **Ashyck Design System** (internally titled **Studio Pastel**) is engineered as a calm, neutral creative workstation paired with disciplined pastel accents.

---

## 1. Visual Philosophy

1. **Architectural Monochrome Base (~90% of pixels):**
   - **Dark Mode:** Architectural obsidian canvas (`#08080a`) layered with elevated charcoal panels (`#111116`), sunken preview stages (`#0c0c10`), and floating inspectors (`#16161c`).
   - **Light Mode:** Gallery alabaster canvas (`#f2f2ef`) with crisp white panels (`#ffffff`) and subtle alabaster stage wells (`#f7f7f4`). Zero muddy warm-beige bleed; Light Mode keeps flat, hairline-separated cards (`box-shadow: 0 1px 2px rgba(20, 20, 22, 0.03)` in borderless mode, `none` in outlined mode).
2. **10% Pastel Accent Restraint:**
   - Pastels (`#F7C6EE` Pink, `#EDF485` Yellow, `#B0E0F7` Blue, `#BDE7C8` Mint, `#FCD5B5` Peach, `#DCC9F7` Lavender) are strictly reserved for primary CTAs, active navigation states, timeline/task clips, status badges, and focal outlines—never full-page wallpapers.
3. **Zero Decorative Chrome:**
   - Do not add heavy radial background gradients (`.studio-backdrop` intentionally evaluates to `background-color: var(--bg-page)`), multi-stop glossy bevels, or noisy telemetry tickers.

---

## 2. Concentric Squircle Geometry

Every surface uses continuous corners (`corner-shape: squircle` inside `@supports (corner-shape: squircle)` in `src/index.css`, with calibrated circular `border-radius` fallbacks for browsers without CSS `corner-shape`).

### Concentricity Formula
```text
inner_radius = max(outer_radius - padding, min_radius)
```

### Nested Surface Hierarchy
| Outer Container | Class | Fallback Radius | Squircle Radius | Expected Child Class |
|---|---|---|---|---|
| Floating Inspector / Modal | `.sq-inspector` | `22px` | `34px` | `.sq-in-inspector` (`11px` / `18px`) |
| Workspace Block / Card Group | `.sq-block` | `20px` | `30px` | `.sq-in-block-sm/md/lg` or `.sq-card` |
| Floating Top Bar | `.sq-topbar` | `18px` | `28px` | `.sq-track` (`12px` / `19px`) -> `.sq-tab` (`9px` / `16px`) |
| Media Thumbnail / Stage | `.sq-media` | `14px` | `22px` | `.sq-chip` (`6px` / `10px`) |
| Standard Card / Modal Panel | `.sq-card` | `12px` | `18px` | `.sq-in-card-sm` (`7px` / `11px`) |
| Prompt Composer | `.sq-composer` | `12px` | `18px` | `.sq-in-composer` (`8px` / `11px`) |
| Form Inputs / Controls | `.sq-control` | `10px` | `16px` | — |
| Primary Buttons | `.sq-btn` / `.sq-btn-sm` | `10px` / `8px` | `16px` / `13px` | `.sq-chip` |
| Icon Buttons | `.sq-icon-btn` | `9px` | `15px` | — |
| Timeline Clips / Badges / Micro | `.sq-clip` / `.sq-chip` / `.sq-mini` | `7px` / `6px` / `5px` | `12px` / `10px` / `8px` | — |
| Avatar / True Circle | `.sq-round` | `9999px` | `9999px` (`corner-shape: round`) | — |

> **Note:** Even `.sq-pill` maps to `10px` fallback / `16px` squircle (`corner-shape: squircle`), NOT `9999px` capsules. True `rounded-full` is reserved strictly for avatars (`.sq-round`), circular progress rings, tiny notification dots, and waveform bars.

---

## 3. Architectural Depth & Hairline Layering

Instead of heavy drop shadows on every element, containers pair shape classes (`.sq-*`) with semantic surface classes defined inside `@layer components` in `src/index.css`:

- `.surface-block`: Main modular bento panels (`--surface-block-bg`, `--surface-block-border`, `--surface-block-shadow`).
- `.surface-topbar`: Top command bar chrome.
- `.surface-stage`: Nested sunken stage/preview canvas (`--surface-stage-bg`).
- `.surface-inspector`: High-elevation drawers/sheets/inspectors (`--surface-inspector-bg`, `--surface-inspector-shadow`).
- `.surface-card`: Inner nested cards (`--surface-card-border`).
- `.surface-track`: Segmented tab tracks and slider rails (`--surface-track-border`).
- `.surface-media`: Image/video aspect frames (`--surface-media-border`).
- `.surface-divider-b`, `.surface-divider-t`, `.surface-divide-y`: Hairline `1px` dividers (`--surface-divider-color`).
