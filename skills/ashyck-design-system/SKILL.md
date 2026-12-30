---
name: ashyck-design-system
description: Authoritative engineering skill for the Ashyck Design System ("Studio Pastel" / Muse Space). Teaches AI coding agents how to inspect, import, compose, extend, theme, and debug components across src/components/ds/, src/components/muse/, src/components/muse/timeline/, and src/index.css using only verified exports, CSS variables, squircle tokens, and real-vs-demo boundaries.
---

# Ashyck Design System Skill

Use this skill whenever an AI coding agent builds, extends, reviews, or integrates interfaces for **Ashyck Design System** (`Studio Pastel — AI Video Editor & Design System` / **Muse Space**). Every token, component name, prop, export boundary, CSS class, and behavioral note in this skill is grounded directly in the repository source code (`src/index.css`, `src/components/ds/*`, `src/components/muse/*`, `src/data/*`, `src/utils/*`, and `server.ts`).

---

## 1. Purpose & Design Philosophy

Ashyck Design System is a **hybrid dark obsidian & gallery alabaster bento studio UI** accented with restrained **Studio Pastel** semantic highlights (~10% visual budget).

- **Core Aesthetic:** Calm architectural surfaces (`#08080A` obsidian dark shell / `#F2F2EF` alabaster light shell) with hairline depth (`rgba(..., 0.06–0.085)` in `'borderless'` mode, crisp `#DCDCD6` / `#25252E` borders in `'outlined'` mode) and **iOS-style continuous concentric squircles** (`corner-shape: squircle` behind `@supports`, with matching crisp `border-radius` fallbacks).
- **Signature Accents:**
  - **Yellow (`#EDF485`)**: Primary `pastel` CTA buttons (`btn-tactile-pastel` with `#141410` dark ink), active playhead ring highlight, audio play state, creative/AI highlight.
  - **Pink (`#F7C6EE` / `#F9B4ED`)**: Active tab pills (`btn-tactile-pink` with `#160C15` ink), active selection rings (`#E16DCE` / `#F9B4ED` / `#F7C6EE`), playhead vertical line & cap (`#E16DCE`), primary active borders.
  - **Blue (`#B0E0F7`)**, **Mint (`#BDE7C8`)**, **Peach (`#FCD5B5`)**, **Lavender (`#DCC9F7`)**: Categorical status badges, source states, track/asset color coding, and AI states.
- **Tactile & Matte Discipline:** Buttons use `.btn-tactile`, `.btn-tactile-pastel`, `.btn-tactile-pink`, `.btn-tactile-dark`, `.btn-tactile-soft`, and `.btn-recessed` / `.input-recessed`—silky matte inset hairlines and subtle `0.985` active press scale without heavy bevels or multi-stop neon glare.

---

## 2. Source-of-Truth Inventory & Import Rules

Never guess module paths. Distinguish **public barrel re-exports** from **direct module imports**:

1. **Public Barrel (`src/components/ds/index.ts`) — 21 Modules Re-Exported (`413`+ symbols):**
   - Foundation & Chrome: `Button`, `Layout`, `Inputs`, `DataDisplay`, `Overlays`, `DocCard`
   - Media & Ingestion: `Media`, `Sources`
   - Assets & Knowledge: `Assets`, `CreativeAssets`, `References`, `Inspiration`, `CreativeShared`, `ResourcePickers`
   - Brand & Workflow: `Brand`, `Tasks`, `Scheduler`, `ToolsAndResources`, `Logs`
   - Motion & Studio: `AnimatedGradients`, `PhotoEditor`
   - Import either from the module (`import { Button } from '../components/ds/Button'`) or barrel (`import { Button, Card, Modal } from '../components/ds'`). Note: existing codebase files predominantly import directly from `../components/ds/<Module>`.
2. **Design System Files NOT Re-Exported by `src/components/ds/index.ts` (Import Directly):**
   - `src/components/ds/ResponsiveGuide.tsx` (`ResponsiveGuide`)
   - `src/components/ds/Phase1Showcase.tsx` (`Phase1Showcase`, `Phase1Filter`)
   - `src/components/ds/Phase2Showcase.tsx` (`Phase2Showcase`, `Phase2Filter`)
   - `src/components/ds/Phase4Showcase.tsx` (`Phase4Showcase`, `Phase4Filter`)
   - `src/components/ds/Phase5Showcase.tsx` (`Phase5Showcase`, `Phase5Filter`)
   - `src/components/ds/DesignSystemEnhancementShowcase.tsx` (`DesignSystemEnhancementShowcase`, `DesignSystemEnhancementShowcaseProps`)
3. **Muse Workspace & Timeline Components (`src/components/muse/*`, Not in `ds/index.ts`):**
   - Shell & Navigation: `MuseShell`, `ProjectSwitcher`, `MuseStateNotice`, `MuseErrorBoundary`, `MuseGlobalModals` (`MuseGlobalSearchModal`, `MuseShortcutsModal`, `isEditableTarget`), `MuseContextualSheets` (`MuseAiSheet`, `MuseTasksSheet`)
   - Workspaces: `MuseMediaWorkspace`, `MuseLibraryWorkspace`, `MuseEditorWorkspace`, `MediaUploadZone`
   - Timeline Suite (`src/components/muse/timeline/*`): `MuseTimelineEditor`, `TimelineTopToolbar`, `TimelineResourcePanel`, `TimelinePreviewMonitor`, `TimelinePropertiesPanel`, `TimelineScriptsPanel`, `TimelineTracksPanel`
4. **Data, Storage & Export Utilities:**
   - `src/data/studioData.ts`, `src/data/museMockData.ts`, `src/data/timelineDemoData.ts`
   - `src/utils/workspaceStorage.ts` (`localStorage` + IndexedDB media persistence)
   - `src/utils/timelineExport.ts` (`.srt`, `.vtt`, `.muse.json`, WebM canvas recording)
   - `server.ts` (`/api/media-inspect` SSRF-guarded URL inspector + `/api/health`)

See [`references/component-catalog.md`](./references/component-catalog.md) for the complete module-by-module symbol index.

---

## 3. Core Rules When Using the Design System

1. **Always isolate Light and Dark tokens:** Use `:root:not(.dark)` and `:root.dark` via `html.dark` class + `document.documentElement.dataset.surface` (`'borderless'` | `'outlined'`). Never rely on browser `prefers-color-scheme` alone; Tailwind uses `@custom-variant dark (&:where(.dark, .dark *));`.
2. **Use `surface-*` + `sq-*` pairs:** Combine structural shape (`.sq-block`, `.sq-card`, `.sq-btn`, `.sq-in-block-*`, `.sq-in-card-sm`) with surface tokens (`.surface-block`, `.surface-stage`, `.surface-inspector`, `.surface-card`, `.surface-track`, `.surface-media`, `.surface-divider-b/t`).
3. **Preserve Concentric Radii:** Inner elements MUST use a smaller radius than their parent (`outer_radius - padding`): `.sq-block` -> `.sq-in-block-lg` / `.sq-card` -> `.sq-in-card-sm`. See [`references/design-foundation.md`](./references/design-foundation.md).
4. **Solar Icons Only in New UI (`@solar-icons/react`):** Use `@solar-icons/react/linear`, `@solar-icons/react/bold`, or `@solar-icons/react/outline` with high-contrast single-tone inherits. (Legacy root specimen files imported some `lucide-react` icons, which remains installed in `package.json`, while `ds/` and `muse/` use `@solar-icons/react`.)
5. **Respect Form & Touch Geometry:** Inputs use `.input-recessed` + `sq-control`, prevent mobile iOS zoom (`text-[16px] sm:text-[13px]` inside `Inputs.tsx`), and enforce 44px touch targets on coarse pointers (`--touch-target-min: 44px`, `.touch-target`).
6. **Honest Real vs Demo/UI-Only States:** Never present UI-only preview panels (`AIPhotoEditingPanel`, `MuseAiSheet`, `DownloadMedia` mock fallback, `ImageExportPanel` KB estimator) as wired cloud backends unless connected. Check [`references/muse-integration.md`](./references/muse-integration.md) and [`references/anti-patterns.md`](./references/anti-patterns.md).

---

## 4. Visual & Structural Token Quick Reference

| Token / Class | Light Value (`:not(.dark)`) | Dark Value (`.dark`) | Usage |
|---|---|---|---|
| `--bg-page` | `#f2f2ef` (`outlined`: `#f4f4f1`) | `#08080a` (`outlined`: `#070709`) | Viewport outer canvas |
| `--surface-block-bg` | `#ffffff` | `#111116` (`outlined`: `#101014`) | Major cards & panel blocks (`.surface-block`) |
| `--surface-stage-bg` | `#f7f7f4` (`outlined`: `#fafaf8`) | `#0c0c10` (`outlined`: `#0b0b0f`) | Nested preview stages (`.surface-stage`) |
| `--surface-inspector-bg` | `#ffffff` | `#16161c` (`outlined`: `#15151b`) | Floating drawers/inspectors (`.surface-inspector`) |
| `--color-pastel-pink` | `#f7c6ee` (hover `#f2b0e5`) | `#f7c6ee` | Active tabs, selection outlines, pink buttons |
| `--color-pastel-yellow` | `#edf485` (hover `#e3ec6b`) | `#edf485` | Primary pastel CTAs, active audio/playhead highlights |
| `--color-pastel-blue` | `#b0e0f7` | `#b0e0f7` | Info / queued / audio badges |
| `--color-pastel-mint` | `#bde7c8` | `#bde7c8` | Available / success / verified badges |
| `--color-pastel-peach` | `#fcd5b5` | `#fcd5b5` | Warning / attention-needed badges |
| `--color-pastel-lavender` | `#dcc9f7` | `#dcc9f7` | AI / script / FX accents |
| Font Stack | `"Outfit", -apple-system, ...` | `"Outfit", -apple-system, ...` | Display, Sans & Body (`--font-sans`), Mono (`--font-mono`) |

---

## 5. Layout, Surface & Navigation Rules

- **Primary App Architecture (`MuseShell`):** Desktop uses a left 68px/76px icon rail (`Media`, `Library`, `Editor` + bottom `UI Kit` system view toggles and Light/Dark toggle) plus a top contextual bar (`--surface-block-bg`) with secondary tabs, search trigger, command palette trigger, undo/redo, notification center, tasks sheet button, and AI assistant sheet button. Mobile (`< 768px` / `md:hidden`) collapses into a fixed bottom bar (`--mobile-nav-height: 64px` + `env(safe-area-inset-bottom)`) with `.safe-pb-nav` bottom clearance.
- **Secondary Navigation (`Tabs`):** Use `variant="segmented"` inside `.sq-track.surface-track` tracks or `variant="underline"` for subtle sub-filters (`TabsProps.variant: 'segmented' | 'underline'`). Use `.sq-btn-sm` chips via native buttons or `Button size="sm"` when building horizontal filter strips (avoid pill `rounded-full` capsules in Bento surfaces).
- **Split & Resizable Layouts:** `SplitView` and `ResizablePanel` handle side-by-side preview + inspector compositions and stack vertically on small screens.

---

## 6. Component Architecture Map

| Domain | Module(s) | Key Components | Reference |
|---|---|---|---|
| **Actions & Hotkeys** | `Button.tsx` | `Button`, `IconButton`, `ButtonGroup`, `Kbd` | [`references/component-usage.md`](./references/component-usage.md) |
| **Layout & Nav** | `Layout.tsx` | `WorkspaceContainer`, `Toolbar`, `Tabs`, `SplitView`, `ResizablePanel`, `ScrollArea`, `Breadcrumb`, `Divider`, `EmptyLayout` | [`references/layout-and-navigation.md`](./references/layout-and-navigation.md) |
| **Form Inputs** | `Inputs.tsx` | `Input`, `Textarea`, `SearchInput`, `Select`, `Combobox`, `Checkbox`, `Radio`, `RadioGroup`, `Switch`, `Slider`, `RangeSlider`, `NumberInput`, `ColorPicker`, `DatePicker` | [`references/component-usage.md`](./references/component-usage.md) |
| **Data Display** | `DataDisplay.tsx`, `DocCard.tsx` | `Card`, `List`, `ListItem`, `Grid`, `Table<T>`, `Badge`, `Avatar`, `Tooltip`, `Popover`, `Accordion`, `ProgressBar`, `ProgressRing`, `Skeleton`, `EmptyState`, `ErrorState`, `DocCard` | [`references/component-usage.md`](./references/component-usage.md) |
| **Overlays & Modals** | `Overlays.tsx` | `Modal`, `Drawer`, `Sheet`, `DropdownMenu`, `ContextMenu`, `CommandPalette`, `ConfirmDialog`, `AlertDialog`, `Toast`, `NotificationCenter` | [`references/interaction-patterns.md`](./references/interaction-patterns.md) |
| **Media & Playback** | `Media.tsx`, `Sources.tsx` | `MediaCard`, `MediaGrid`, `MediaList`, `VideoPlayer`, `AudioPlayer`, `TimelineScrubber`, `WaveformViewer`, `ABMediaComparison`, `MediaSourceCard`, `DownloadProgress`, `DownloadQueueItem` | [`references/media-components.md`](./references/media-components.md) |
| **Photo Studio** | `PhotoEditor.tsx` | `PhotoEditingWorkbench`, `PhotoCanvas`, `PhotoEditingToolbar`, `CanvasToolbar`, `CropAndResizePanel`, `ColorAdjustmentPanel`, `PhotoLayerManager`, `BrushAndEraserPanel`, `MaskingControlsPanel`, `PhotoComparisonView`, `AIPhotoEditingPanel`, `ImageExportPanel` | [`references/photo-editing-components.md`](./references/photo-editing-components.md) |
| **Creative Library** | `Assets.tsx`, `CreativeAssets.tsx`, `References.tsx`, `Inspiration.tsx`, `CreativeShared.tsx`, `ResourcePickers.tsx` | 17-format `CreativeAssetCard` / `CreativeAssetPreview`, `FolderTree`, `FileDropzone`, `MoodboardCanvas`, `InspirationBoard`, `GradientEditorUI`, `CreativeAssetPicker`, `ReferencePicker` | [`references/creative-library-components.md`](./references/creative-library-components.md) |
| **Brand System** | `Brand.tsx` | `BrandOverviewCard`, `LogoMarkSvg`, `LogoUsageRules`, `BrandColorPalette`, `TypographyScale`, `BrandRuleCard`, `BrandIssueCard`, `ApprovalRequest`, `BrandVersionHistory` | [`references/brand-system.md`](./references/brand-system.md) |
| **Tasks, Scheduler & Telemetry** | `Tasks.tsx`, `Scheduler.tsx`, `ToolsAndResources.tsx`, `Logs.tsx` | `TaskQueue`, `TaskCard`, `TaskDetailsPanel`, `SchedulerOverview`, `TaskDependencyView`, `ToolStatusCard`, `ResourceMonitorPanel`, `TaskLogViewer` | [`references/component-catalog.md`](./references/component-catalog.md) |
| **Motion & Gradients** | `AnimatedGradients.tsx` | `AnimatedGradientBackground`, `AnimatedGradientBorder`, `AnimatedGradientGlow`, `AnimatedGradientSurface`, `AIActivityAnimation` | [`references/animation-and-gradients.md`](./references/animation-and-gradients.md) |
| **Muse Timeline & Workspaces** | `muse/*`, `muse/timeline/*` | `MuseShell`, `MuseMediaWorkspace`, `MuseLibraryWorkspace`, `MuseEditorWorkspace`, `MuseTimelineEditor`, `TimelineTracksPanel`, `TimelinePreviewMonitor`, `TimelinePropertiesPanel`, `TimelineResourcePanel`, `TimelineScriptsPanel` | [`references/timeline-components.md`](./references/timeline-components.md) |

---

## 7. Interactive Workflows & Patterns

- **Toast Feedback with Undo:** `Muse` state changes push snapshots via `recordUndoSnapshot(label)` (`Cmd/Ctrl+Z`, `Cmd/Ctrl+Shift+Z`) and surface `<Toast onUndo={...} />` anchored above the mobile bottom bar (`bottom-[calc(var(--mobile-nav-height)+var(--safe-bottom)+14px)] sm:bottom-6`).
- **Keyboard Safety:** Global single-key shortcuts (`Space` play/pause, `S` split, `Delete`/`Backspace` delete clips, `?` shortcuts, `Cmd/Ctrl+K` command palette) MUST guard with `isEditableTarget(e.target)` from `MuseGlobalModals.tsx` or `modalOpen` checks so typing inside inputs, textareas, selects, or `[contenteditable]` is never hijacked.
- **Hover Lift & Card Zoom:** `.card-lift` (`scale(1.018)` + lift `-2.5px`), `.card-lift-subtle` (`scale(1.01)`), and `.card-lift-img` (`scale(1.06)`) are strictly gated behind `@media (hover: hover) and (pointer: fine)` and disabled under `@media (prefers-reduced-motion: reduce)`.
- **Play Preview & Gradient Shimmer:** `.ds-progress-gradient` and `.ds-play-ring-pulse` + `.ds-play-preview-btn` power the Download Queue active progress bar and MediaCard play-hover ring.

---

## 8. Responsive Strategy & Mobile Discipline

- Support viewports from **320px Small Mobile** (`flex-nowrap overflow-x-auto no-scrollbar` horizontal chip strips, bottom sheet dialogs, 44px touch targets) through **600px–899px Tablet** (76px icon rail + stacked/split panels) up to **1600px+ Desktop** (`--container-max: 1640px`).
- `Modal` automatically anchors to the bottom (`items-end sm:items-center`) as a rounded bottom sheet on mobile screens (`sq-inspector` / `rounded-t-[24px] sm:sq-inspector`).
- `PhotoEditingWorkbench` switches between a desktop/tablet split inspector and a CapCut-style mobile bottom tool rail + bottom drawer (or forced compact preview via `compactPreview={true}`).
- Timeline enforces `touch-none` on scrubber/trim handles and `before:absolute before:inset-y-0 before:-inset-x-1.5` hit slop expansion while scrolling tracks cleanly inside overflow containers.

See [`references/responsive-system.md`](./references/responsive-system.md).

---

## 9. Accessibility & Motion Rules

- **Focus & Keyboard:** All interactive controls expose `:focus-visible` `2px` rings (`#F7C6EE` or `#EDF485`), `role="dialog"` + `aria-modal="true"` + `Escape` dismissal on `Modal`/`Drawer`/`Sheet`/`ConfirmDialog`/`CommandPalette`, `role="tablist"` + `role="tab"` + `aria-selected` on `Tabs`, and explicit `aria-label` on every `IconButton` and icon-only track action.
- **Form Labels & Errors:** `Input`, `Textarea`, `Select`, `NumberInput`, `ColorPicker`, and `DatePicker` generate/link `htmlFor` + `id` and render explicit error/hint text.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` collapses transitions/animations to `0.01ms` and disables `.ds-anim-grad`, `.ds-anim-pulse`, `.card-lift`, `.card-lift-img`, `.ds-progress-gradient`, and `.ds-play-ring-pulse`. `AnimatedGradient*` and `AIActivityAnimation` also expose `mode="static"` and `paused={true}`.

See [`references/accessibility.md`](./references/accessibility.md).

---

## 10. Real vs Demo/Mock Implementation Boundaries

Agents modifying or extending this codebase MUST preserve accurate truthfulness about what is real vs simulated:

- **Real Implemented Capabilities:**
  - `workspaceStorage.ts`: Auto-persists projects, active routes, clip edits, bookmarks, boards, brands, download jobs, and theme in `localStorage['muse-space-workspace-v1']`; stores uploaded File blobs in **IndexedDB** (`muse-space-media-db`).
  - `MediaUploadZone.tsx` + `ingestLocalMediaFile`: Genuine browser drag-and-drop & file-picker ingestion for local `video/*`, `audio/*`, and `image/*` files with video poster frame extraction and audio/video metadata duration probing.
  - `server.ts`: Express server exposing `POST /api/media-inspect` (with hostname/DNS/IPv4/IPv6 SSRF protection, 8s timeout, 1.5MB HTML cap, oEmbed + OpenGraph/Twitter card metadata extraction) and `GET /api/health`.
  - `timelineExport.ts`: Real client-side `.srt` / `.vtt` caption export & import, `.muse.json` timeline JSON export/import, and browser WebM video canvas export (`canvas.captureStream(fps)` + `MediaRecorder` — renders visual video/overlay/text layers, **without** audio track muxing).
  - `TimelineTracksPanel.tsx` & `PhotoEditor.tsx`: Real pointer-driven clip move/trim/split/snap/magnetic ripple/undo-redo and live CSS filter + SVG paint canvas editing.
- **Simulated / UI-Only Capabilities (Never Claim Real Execution):**
  - `Download Queue` timer ticks (`setInterval`) animate download progress percentages for URL queue entries without downloading remote MP4 bytes to disk.
  - `MuseAiSheet` (`buildMockAiResponse`) returns deterministic pre-authored responses tailored to current workspace context; it does **not** call `@google/genai` yet. (`@google/genai` is in `package.json` and `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` is declared in `metadata.json`, ready for server-side wiring in `server.ts`, but no Gemini route exists yet.)
  - `AIPhotoEditingPanel` applies curated adjustment presets after a simulated timeout; `ImageExportPanel` estimates file size in KB and previews via Modal without encoding/downloading raster bytes; `MuseTasksSheet` runs client timers.

---

## 11. Extension & Maintenance Workflow for AI Agents

When adding a new component or feature to the Ashyck Design System:
1. Place generic reusable UI primitives in `src/components/ds/<Domain>.tsx` and re-export from `src/components/ds/index.ts`. Place Muse-specific workflow orchestrations in `src/components/muse/`.
2. Reuse `Inputs`, `Button`, `DataDisplay`, `Overlays`, and `.sq-*` / `.surface-*` classes instead of ad-hoc inline rounded pills or un-themed Tailwind zinc/slate colors.
3. Add explicit Light AND Dark color classes (`text-[#141416] dark:text-[#F5F5F7]`, `text-[#60605E] dark:text-[#9898A3]`) and verify `'borderless'` vs `'outlined'` surface modes (`[data-surface="outlined"]`).
4. Respect mobile-first widths (`min-w-0`, `flex-wrap` or horizontal `no-scrollbar` scroll, bottom sheet `Sheet`/`Modal`) and `isEditableTarget` keyboard guards.
5. Verify with `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build`).

---

## 12. Full Documentation Index

### References (`./references/`)
- [`design-foundation.md`](./references/design-foundation.md) — Aesthetic principles, Bento architecture, concentric squircles, surface hierarchy
- [`design-tokens.md`](./references/design-tokens.md) — CSS custom properties, `@theme` tokens, `--surface-*`, radii, shadows, responsive variables
- [`typography-and-color.md`](./references/typography-and-color.md) — Outfit font hierarchy, tabular numbers, Light/Dark palettes, 6 Studio Pastels & contrast ink pairs
- [`component-catalog.md`](./references/component-catalog.md) — Complete inventory of all 21 barrel modules, 6 DS guide/showcase modules, 18 Muse/Timeline modules, 14 root modules & data utilities
- [`component-usage.md`](./references/component-usage.md) — Props, variants, sizes, and patterns for `Button`, `Inputs`, `DataDisplay`, `DocCard`, and `Overlays`
- [`layout-and-navigation.md`](./references/layout-and-navigation.md) — `MuseShell`, `WorkspaceContainer`, `Toolbar`, `Tabs`, `SplitView`, `ResizablePanel`, `Breadcrumb`, `ProjectSwitcher`
- [`responsive-system.md`](./references/responsive-system.md) — 7 screen tiers (`320px` to `1600px+`), 44px touch targets, bottom nav, bottom sheets, mobile timeline & photo studio
- [`interaction-patterns.md`](./references/interaction-patterns.md) — `.btn-tactile-*`, `.card-lift`, focus rings, modals/drawers/sheets, command palette, notifications, toasts with Undo, keyboard shortcuts
- [`animation-and-gradients.md`](./references/animation-and-gradients.md) — `AnimatedGradients.tsx` primitives, `AIActivityAnimation`, `.ds-progress-gradient`, `.ds-play-ring-pulse`, timeline EQ bars
- [`media-components.md`](./references/media-components.md) — `Media.tsx`, `Sources.tsx`, `MediaUploadZone`, `/api/media-inspect`, video/audio players, scrubber, waveform, A/B comparison
- [`photo-editing-components.md`](./references/photo-editing-components.md) — `PhotoEditor.tsx` 10-module workbench, 8 tools, 14 adjustments, layers, brush/masking, comparison, UI-only AI/Export panels
- [`creative-library-components.md`](./references/creative-library-components.md) — `Assets.tsx`, `CreativeAssets.tsx` (17 formats), `References.tsx`, `Inspiration.tsx`, `CreativeShared.tsx`, `ResourcePickers.tsx`
- [`brand-system.md`](./references/brand-system.md) — `Brand.tsx` overview, `LogoMarkSvg` variants, clear space/min size/do-don't rules, color & typography specs, compliance approvals & versioning
- [`timeline-components.md`](./references/timeline-components.md) — `MuseTimelineEditor` architecture, `TimelineDocumentState`, tracks/clips/tools/snap/magnetic/keyframing, preview canvas, scripts, WebM/SRT/VTT/JSON export
- [`accessibility.md`](./references/accessibility.md) — ARIA patterns, dialog traps, keyboard navigation, contrast pairs, screen reader labels, reduced-motion compliance
- [`theme-system.md`](./references/theme-system.md) — Light/Dark switching, `data-surface="borderless" | "outlined"`, `localStorage` flash-prevention bootstrap in `index.html`
- [`muse-integration.md`](./references/muse-integration.md) — Integrating into Muse Space (`MuseShell`, `workspaceStorage.ts`, IndexedDB media, `server.ts`), Real vs Mock boundary table
- [`anti-patterns.md`](./references/anti-patterns.md) — Forbidden visual/architectural mistakes (pills inside squircles, dark-mode bleed, broken imports, hijacked shortcuts, overstated AI mocks)

### Examples (`./examples/`)
- [`basic-component-usage.md`](./examples/basic-component-usage.md) — Typed React examples using `Button`, `Input`, `Select`, `Card`, `Badge`, `Modal`, and `Toast`
- [`page-composition.md`](./examples/page-composition.md) — Full Bento studio page using `WorkspaceContainer`, `Toolbar`, `Tabs`, `SplitView`, and `DocCard`
- [`responsive-layout.md`](./examples/responsive-layout.md) — Adaptive mobile-to-desktop layout with `Drawer`/`Sheet`, touch rails, and `ResponsiveGuide` patterns
- [`media-workspace.md`](./examples/media-workspace.md) — Media ingestion + playback flow using `MediaUploadZone`, `MediaCard`, `VideoPlayer`, `DownloadQueueItem`, and `ABMediaComparison`
- [`creative-workspace.md`](./examples/creative-workspace.md) — Library + Brand + Photo Editing flow using `CreativeAssetGrid`, `MoodboardCanvas`, `BrandOverviewCard`, and `PhotoEditingWorkbench`
- [`timeline-workspace.md`](./examples/timeline-workspace.md) — Multi-track timeline + WebM/SRT export flow using `MuseTimelineEditor` and `timelineDemoData` helpers
