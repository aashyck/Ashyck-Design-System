# Typography & Color System

---

## 1. Typography Architecture

`index.html` loads Google Fonts **Outfit** weights `400`, `500`, `600`, `700` with `display=swap`.

### Font Stacks & Helper Classes
- **Display & Headings (`.font-display`):** `"Outfit", -apple-system, BlinkMacSystemFont, sans-serif`
- **Body (`html, body, #root`):** `var(--font-body)` with `letter-spacing: -0.005em`
- **Monospace (`font-mono`):** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` (timecodes, CSS tokens, JSON, logs)
- **Tabular Figures (`.font-tabular`):** `font-variant-numeric: tabular-nums` — mandatory on timestamps (`0:12 / 1:18`), file sizes, frame dimensions, counts, and progress percentages to prevent layout jitter.

### Typographic Scale in Production Components
| Role | Classes | Notes |
|---|---|---|
| Workspace Header Title | `font-display text-[17px] sm:text-[18px] font-semibold tracking-[-0.015em]` | `MuseShell` / showcase section titles |
| Panel / Card Heading | `font-display text-[14px] sm:text-[15px] font-semibold tracking-[-0.01em]` | Inspector panels, `Modal` titles, bento blocks |
| Body / Control Label | `text-[12.5px]` or `text-[13px] font-medium` | Standard reading and form labels |
| Secondary / Helper Copy | `text-[11px]` or `text-[12px] text-[#60605E] dark:text-[#9898A3]` | Captions, metadata subtitles |
| Micro Badge / Chip | `text-[10px] sm:text-[10.5px] font-semibold` | Timeline clip durations, `<Badge>`, `<Kbd>` |
| Touch Input Override | `text-[16px] sm:text-[13px]` | Prevents Safari iOS auto-zoom on `<input>` / `<textarea>` |

---

## 2. Studio Pastel Palette (`PASTEL_SWATCHES` in `src/data/studioData.ts`)

Every pastel accent is paired with a calibrated dark ink hex to guarantee readable foreground contrast across both Light and Dark themes:

| Swatch | Background Hex | Paired Ink Hex | Semantic Meaning |
|---|---|---|---|
| **Pink** | `#F7C6EE` (also `#F9B4ED` on Light tabs/buttons; hover `#F2B0E5`) | `#160C15` | Active navigation tabs, selection outlines (`#E16DCE` playhead/border), `pink` buttons |
| **Yellow** | `#EDF485` (hover `#E3EC6B`) | `#141410` | Primary CTA (`Button variant="pastel"`), timeline active audio play button, AI action focus |
| **Blue** | `#B0E0F7` | `#0C1821` | Info badges, audio waveform backdrop, queued downloads |
| **Mint** | `#BDE7C8` | `#0D1A12` | Available/verified source status, cloud-saved badges, completed jobs |
| **Peach** | `#FCD5B5` | `#1C130C` | Attention-needed banners, warnings, slow-sync indicators |
| **Lavender** | `#DCC9F7` | `#161020` | Script/AI highlights, layer groups, creative overlays |

Also present in `ALL_PASTEL_ROW` (`studioData.ts`): `Magenta` (`#F3C2EA` / `#160C15`), `Yellow` (`#F4F288` / `#141410`), `Green` (`#BDE7C8` / `#0D1A12`), `Blue` (`#B0E0F7` / `#0C1821`).

---

## 3. Semantic Ink & State Colors

- **Primary Text:** `text-[#141416] dark:text-[#F5F5F7]` (or `#f4f4f6` via `--ink-page`).
- **Muted / Metadata Text:** `text-[#60605E] dark:text-[#9898A3]` (or `#5f5f5c` / `#9393a0`).
- **Danger / Error Accent:**
  - Light surface: `bg-[#FCE8E6] text-[#9A2C26]` / `text-[#B3261E]` / border `#F6B8B3`
  - Dark surface: `dark:bg-[#3A1E20] dark:text-[#F8B4AE]` / `dark:border-[#6A2B2E]`
- **Button Ink Overrides (`src/index.css`):**
  - `.btn-tactile` / `.btn-tactile-pastel` -> `#141410`
  - `.btn-tactile-pink` -> `#160C15`
  - `.btn-tactile-dark` -> Light mode `#ffffff`, Dark mode `#121216`
  - `.btn-tactile-soft` -> Light mode `#161618`, Dark mode `#f2f2f6`
