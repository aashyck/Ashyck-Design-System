# Design Tokens

All tokens originate in `src/index.css` (`@theme`, `:root:not(.dark)`, `:root.dark`, and `[data-surface='outlined']`) and `src/data/studioData.ts`.

---

## 1. Tailwind `@theme` Tokens (`src/index.css`)

```css
/* Dark Studio Shell — Architectural Obsidian */
--color-shell-outer: #08080a;
--color-shell-canvas: #0c0c10;
--color-shell-panel: #111116;
--color-shell-inspector: #16161c;
--color-shell-track: #09090c;
--color-shell-hover: #1d1d25;
--color-shell-border: #23232c;

/* Light Studio Shell — Gallery Alabaster */
--color-light-outer: #f2f2ef;
--color-light-canvas: #f7f7f4;
--color-light-panel: #ffffff;
--color-light-track: #ecece7;
--color-light-hover: #e5e5df;
--color-light-border: #e1e1db;

/* Signature Pastel Accents */
--color-pastel-pink: #f7c6ee;
--color-pastel-pink-hover: #f2b0e5;
--color-pastel-yellow: #edf485;
--color-pastel-yellow-hover: #e3ec6b;
--color-pastel-blue: #b0e0f7;
--color-pastel-mint: #bde7c8;
--color-pastel-peach: #fcd5b5;
--color-pastel-lavender: #dcc9f7;

/* Text Tokens */
--color-ink-dark-primary: #f4f4f6;
--color-ink-dark-muted: #9393a0;
--color-ink-light-primary: #141416;
--color-ink-light-muted: #5f5f5c;

/* Typography */
--font-sans: "Outfit", -apple-system, BlinkMacSystemFont, sans-serif;
--font-display: "Outfit", -apple-system, BlinkMacSystemFont, sans-serif;
--font-body: "Outfit", -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
```

---

## 2. Mode & Surface Semantic Tokens

### Light Mode — Borderless (Default `:root:not(.dark)`)
| Variable | Value |
|---|---|
| `--bg-page` | `#f2f2ef` |
| `--ink-page` | `#141416` |
| `--scroll-thumb` / `--scroll-thumb-hover` | `#d2d2cc` / `#b4b4ad` |
| `--surface-block-bg` | `#ffffff` |
| `--surface-stage-bg` | `#f7f7f4` |
| `--surface-inspector-bg` | `#ffffff` |
| `--surface-divider-color` | `rgba(20, 20, 22, 0.075)` |
| `--surface-block-border` | `rgba(20, 20, 22, 0.07)` |
| `--surface-stage-border` | `rgba(20, 20, 22, 0.06)` |
| `--surface-inspector-border` | `rgba(20, 20, 22, 0.085)` |
| `--surface-card-border` | `rgba(20, 20, 22, 0.075)` |
| `--surface-track-border` | `rgba(20, 20, 22, 0.06)` |
| `--surface-media-border` | `rgba(20, 20, 22, 0.075)` |
| `--surface-block-shadow` | `0 1px 2px rgba(20, 20, 22, 0.03)` |
| `--surface-stage-shadow` | `none` |
| `--surface-inspector-shadow` | `0 8px 24px rgba(20, 20, 22, 0.06)` |

### Light Mode — Outlined (`:root:not(.dark)[data-surface='outlined']`)
| Variable | Override |
|---|---|
| `--bg-page` | `#f4f4f1` |
| `--surface-stage-bg` | `#fafaf8` |
| `--surface-block-border` / `--surface-stage-border` | `#dcdcd6` |
| `--surface-inspector-border` | `#d2d2cb` |
| `--surface-card-border` | `#e0e0da` |
| `--surface-track-border` | `#d8d8d2` |
| `--surface-media-border` | `rgba(20, 20, 22, 0.11)` |
| `--surface-divider-color` | `#e4e4de` |
| `--surface-block-shadow` / `--surface-stage-shadow` / `--surface-inspector-shadow` | `none` |

### Dark Mode — Borderless (`:root.dark`)
| Variable | Value |
|---|---|
| `--bg-page` | `#08080a` |
| `--ink-page` | `#f4f4f6` |
| `--scroll-thumb` / `--scroll-thumb-hover` | `#272730` / `#3a3a47` |
| `--surface-block-bg` | `#111116` |
| `--surface-stage-bg` | `#0c0c10` |
| `--surface-inspector-bg` | `#16161c` |
| `--surface-divider-color` | `rgba(255, 255, 255, 0.065)` |
| `--surface-block-border` | `rgba(255, 255, 255, 0.065)` |
| `--surface-stage-border` | `rgba(255, 255, 255, 0.05)` |
| `--surface-inspector-border` | `rgba(255, 255, 255, 0.085)` |
| `--surface-card-border` | `rgba(255, 255, 255, 0.075)` |
| `--surface-track-border` | `rgba(255, 255, 255, 0.06)` |
| `--surface-media-border` | `rgba(255, 255, 255, 0.08)` |
| `--surface-block-shadow` | `0 2px 10px rgba(0, 0, 0, 0.28)` |
| `--surface-stage-shadow` | `none` |
| `--surface-inspector-shadow` | `0 12px 32px rgba(0, 0, 0, 0.44)` |

### Dark Mode — Outlined (`:root.dark[data-surface='outlined']`)
| Variable | Override |
|---|---|
| `--bg-page` | `#070709` |
| `--surface-block-bg` | `#101014` |
| `--surface-stage-bg` | `#0b0b0f` |
| `--surface-inspector-bg` | `#15151b` |
| `--surface-block-border` | `#25252e` |
| `--surface-stage-border` | `#202028` |
| `--surface-inspector-border` | `#2d2d37` |
| `--surface-card-border` | `#262630` |
| `--surface-track-border` | `#24242d` |
| `--surface-media-border` | `#2b2b36` |
| `--surface-divider-color` | `#21212a` |
| `--surface-block-shadow` / `--surface-stage-shadow` | `none` |
| `--surface-inspector-shadow` | `0 10px 24px rgba(0, 0, 0, 0.34)` |

---

## 3. Responsive Layout & Spacing Tokens (`src/index.css`)

```css
:root {
  --touch-target-min: 44px;
  --touch-target-sm: 36px;
  --space-page-x: clamp(10px, 2.2vw, 18px);
  --space-page-y: clamp(10px, 2vw, 16px);
  --space-panel-pad: clamp(12px, 2.4vw, 20px);
  --mobile-nav-height: 64px;
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --container-max: 1640px;
}
```

A portable JSON snapshot of these tokens is bundled at [`../assets/tokens.json`](../assets/tokens.json).
