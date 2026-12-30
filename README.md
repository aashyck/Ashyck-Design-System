# Ashyck Design System (`Studio Pastel` / Muse Space)

A hybrid dark obsidian and gallery alabaster **React + TypeScript + Tailwind CSS v4** design system and creative workstation application featuring **iOS-style continuous concentric squircles**, disciplined **Studio Pastel** accents, dual **Borderless / Outlined** surface modes, a 10-module **Photo Studio**, a **Multi-Track Timeline Editor**, a **Creative Library** (Inspiration, 17-format Assets, Brand Governance), and a reusable **AI Agent Skill**.

- **Repository:** [github.com/aashyck/Ashyck-Design-System](https://github.com/aashyck/Ashyck-Design-System)
- **Releases:** [GitHub Releases](https://github.com/aashyck/Ashyck-Design-System/releases)
- **Live Preview (AI Studio Shared App):** [Open Shared Preview](https://ais-pre-sbh6lddlfhvsum7jnjhdzz-777633540209.asia-southeast1.run.app)
- **AI Agent Skill:** [`skills/ashyck-design-system/SKILL.md`](./skills/ashyck-design-system/SKILL.md)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Key Features](#2-key-features)
3. [Screenshots and Preview](#3-screenshots-and-preview)
4. [Installation and Setup](#4-installation-and-setup)
5. [Project Structure](#5-project-structure)
6. [Design System Architecture](#6-design-system-architecture)
7. [Component Documentation](#7-component-documentation)
8. [Design Tokens](#8-design-tokens)
9. [Responsive Design](#9-responsive-design)
10. [Theming and Customization](#10-theming-and-customization)
11. [Animation and Gradient System](#11-animation-and-gradient-system)
12. [Muse Space Integration](#12-muse-space-integration)
13. [Agent Skill](#13-agent-skill)
14. [Development Guidelines](#14-development-guidelines)
15. [Contributing](#15-contributing)
16. [Versioning and Releases](#16-versioning-and-releases)
17. [License](#17-license)
18. [Roadmap](#18-roadmap)
19. [Useful Links](#19-useful-links)

---

## 1. Project Overview

### What It Is
**Ashyck Design System** (internally built as **Studio Pastel — AI Video Editor & Design System** and running the **Muse Space** workstation) combines:
1. **A reusable Bento Design System (`src/components/ds/` & `src/index.css`)** spanning foundational UI primitives, responsive overlays, task/scheduler telemetry, media players, a photo editor, and creative library components.
2. **Living Showcases (`#/components`, `#/design-system`)** (`ComponentsView`, `DesignSystemView`, `Phase1Showcase`–`Phase5Showcase`, `DesignSystemEnhancementShowcase`, and `ResponsiveGuide`) for interactive visual QA and code snippet inspection.
3. **Muse Space (`src/components/muse/`)**, the reference multi-workspace application integrating Media, Creative Library, and Timeline Editing.

### Design Philosophy & Core Principles
- **Architectural Monochrome Base (~90%):** Obsidian dark panels (`#08080a` / `#111116`) paired cleanly with flat alabaster light surfaces (`#f2f2ef` / `#ffffff`) using strictly isolated CSS variable scopes.
- **10% Pastel Accent Restraint:** Six calibrated pastel hues (`#F7C6EE` Pink, `#EDF485` Yellow, `#B0E0F7` Blue, `#BDE7C8` Mint, `#FCD5B5` Peach, `#DCC9F7` Lavender) reserved for primary CTAs, active tabs, selection outlines, badges, and timeline clips.
- **Continuous Concentric Squircles:** Progressive `corner-shape: squircle` styling (`@supports (corner-shape: squircle)`) paired with concentric `outer_radius - padding` fallbacks across nested containers.
- **Tactile Matte Discipline:** Whisper-soft inset top hairlines and micro press feedback (`.btn-tactile-*`) instead of noisy multi-stop bevels or decorative chrome.

### Who Should Use It
- **Frontend Developers** building calm dark/light studio web tools, media browsers, or timeline editors in React + Tailwind CSS v4.
- **Product Designers** inspecting live token contrast, squircle geometry, responsive touch breakpoints, and creative workflow patterns.
- **AI Coding Agents** using the bundled `ashyck-design-system` skill to generate UI cleanly without inventing tokens, props, or non-existent backends.

---

## 2. Key Features

- **Design Foundations & Tokens:** Full CSS variable system in [`src/index.css`](./src/index.css) covering surfaces, hairline borders, concentric squircle classes (`.sq-inspector` down to `.sq-mini`), responsive clamp spacing, and motion tokens.
- **Component Library (`src/components/ds/`):** 21 public barrel modules exporting buttons, recessed inputs, cards, sortable tables, modals, bottom sheets, command palette, toasts with undo, media players, asset browsers, and task monitors, plus 6 showcase/guide modules.
- **Typography & Color System:** Google Fonts **Outfit** (`400`–`700`) for display and body text, monospace tokens for code/timecodes, `.font-tabular` (`tabular-nums`) for numeric alignment, and calibrated pastel + ink contrast pairs.
- **Themes & Surface Modes:** Instant Light/Dark switching (`html.dark`) plus independent **Borderless** vs. **Outlined** surface edge modes (`data-surface="borderless" | "outlined"`) with flash-free pre-paint hydration in [`index.html`](./index.html).
- **Responsive Design:** Adaptive 7-tier architecture (`320px` Small Mobile to `1600px+` Large Desktop) with 44px coarse-pointer touch targets, horizontal swipe strips (`.no-scrollbar`), bottom-anchored mobile modals, and fixed mobile bottom navigation.
- **Layout & Interaction Patterns:** Left desktop icon rail + floating top toolbar (`MuseShell`), `SplitView`, `ResizablePanel`, hover card lift/zoom gated behind `@media (hover: hover) and (pointer: fine)`, Undo/Redo history stack, and `isEditableTarget` shortcut guards.
- **Animation & Gradient System (`AnimatedGradients.tsx`):** Opt-in GPU animated background, living border, halo glow, washed surface, and 6-state `AIActivityAnimation` (`idle`, `thinking`, `processing`, `waiting`, `success`, `error`) with `mode="static"`, `paused`, and `prefers-reduced-motion` fallbacks, plus CSS shimmer bars (`.ds-progress-gradient`) and play-hover rings (`.ds-play-ring-pulse`).
- **Media & Photo Studio (`Media.tsx`, `Sources.tsx`, `PhotoEditor.tsx`):** Multi-aspect media cards (`16:9`, `9:16`, `1:1`, `4:5`) with source domain/favicon & cloud-saved indicators, local drag-and-drop file ingestion (`MediaUploadZone`), real SSRF-guarded URL inspection (`/api/media-inspect`), video/audio players, waveform viewer, A/B comparison, and a 10-module `PhotoEditingWorkbench` (8 tools, 14 tonal/color adjustments, layers, brush/masking, comparison, plus UI-only AI/Export panels).
- **Creative Library (`Inspiration.tsx`, `CreativeAssets.tsx`, `Brand.tsx`, `ResourcePickers.tsx`):** Interactive moodboard canvas with annotations and analysis cards, 17-format asset browser (`image`, `video`, `audio`, `svg`, `font`, `doc`, `psd`, `ai`, `eps`, `cdr`, `fig`, `pdf`, `mockup`, `texture`, `icon`, `illustration`, `template`, `other`) with honest non-renderable binary fallbacks, and brand governance (`LogoMarkSvg` 5 variants, clear-space rules, palette/type scales, compliance approvals).
- **Multi-Track Timeline (`src/components/muse/timeline/`):** `MuseTimelineEditor` with 8-tab draggable resource catalog + Web Audio preview, live composed canvas preview (`TimelinePreviewMonitor`), per-clip Video/Audio/Text/FX inspector, synchronized script cues, zoomable ruler, pointer drag/trim/split, snapping, magnetic gap compaction, `.srt`/`.vtt`/`.muse.json` export/import, and browser visual WebM capture (`timelineExport.ts`).
- **Muse Space Persistence & Project Management:** Auto-save in `localStorage` + binary media storage in IndexedDB (`workspaceStorage.ts`) and multi-project Create/Rename/Duplicate/Delete via `ProjectSwitcher`.

---

## 3. Screenshots and Preview

Showcase screenshots are not yet stored in a dedicated `docs/screenshots/` folder in the repository. Add verified captures below once generated:

| View | Preview Placeholder | Recommended Path |
|---|---|---|
| **Media & Download Workspace** | *Placeholder: Add screenshot showing `MuseMediaWorkspace` Collection + animated Download Queue* | `docs/screenshots/media-workspace.png` |
| **Creative Library (Inspiration / Assets / Brand)** | *Placeholder: Add screenshot showing `MoodboardCanvas`, `CreativeAssetGrid`, and `BrandOverviewCard`* | `docs/screenshots/creative-library.png` |
| **Multi-Track Timeline Editor** | *Placeholder: Add screenshot showing `MuseTimelineEditor` tracks, preview monitor, and inspector* | `docs/screenshots/timeline-editor.png` |
| **Photo Studio Workbench** | *Placeholder: Add screenshot showing `PhotoEditingWorkbench` desktop & 375px mobile sheet* | `docs/screenshots/photo-studio.png` |
| **Design System Showcase (`#/design-system`)** | *Placeholder: Add screenshot showing Light vs Dark & Outlined vs Borderless token specimens* | `docs/screenshots/design-system-tokens.png` |

### How to Add Screenshots
1. Start the local server (`npm run dev`), open `http://localhost:3000`, and capture PNG screenshots across Light/Dark and Mobile/Desktop viewports.
2. Save PNG files inside `docs/screenshots/` matching the paths above.
3. Replace the italic placeholder text in the table with standard Markdown image syntax pointing to `./docs/screenshots/timeline-editor.png` (e.g., an alt label `Timeline Editor` linked to that path).

---

## 4. Installation and Setup

### Prerequisites
- **Node.js** `>= 20` (repo devDependencies include `@types/node ^22.14.0`)
- **npm** (or **Bun** — `bun.lock` is present in the repository root)

### 1. Clone the Repository
```bash
git clone https://github.com/aashyck/Ashyck-Design-System.git
cd Ashyck-Design-System
```

### 2. Install Dependencies
```bash
npm install
# or, if using Bun:
# bun install
```

### 3. Configure Environment Variables (Optional)
```bash
cp .env.example .env
```
`.env.example` defines `GEMINI_API_KEY=` for optional server-side extension. All current frontend workspaces and `/api/media-inspect` run without configuring an API key.

### 4. Run the Development Server
```bash
npm run dev
```
Starts `tsx server.ts` on **`http://localhost:3000`**, serving Express API routes (`/api/health`, `/api/media-inspect`) alongside Vite middleware.

### 5. Build, Lint & Preview Production
```bash
# Type-check with TypeScript
npm run lint

# Build client bundle into dist/ (and copy src/assets into dist/src/assets)
npm run build

# Run Vite static preview (or `npm run start` for production Express server)
npm run preview
```

---

## 5. Project Structure

```text
Ashyck-Design-System/
├── index.html                          # Entry HTML, Outfit Google Font, pre-paint theme/surface script
├── metadata.json                       # AI Studio app metadata
├── package.json                        # Scripts (dev, start, build, preview, lint, clean) & dependencies
├── tsconfig.json                       # TypeScript configuration (ES2022, react-jsx, bundler resolution)
├── vite.config.ts                      # Vite 8 + Tailwind CSS v4 + src/assets production copy plugin
├── server.ts                           # Express server (port 3000): /api/health & SSRF-guarded /api/media-inspect
├── .env.example                        # GEMINI_API_KEY placeholder
├── docs/
│   └── MUSE_INTEGRATION_HANDOFF.md     # Frontend integration architecture & mock-to-real handoff plan
├── skills/
│   └── ashyck-design-system/           # Packaged AI Agent Skill (SKILL.md, 18 references, 6 examples, tokens.json)
└── src/
    ├── index.css                       # @theme tokens, Light/Dark variables, outlined overrides, .sq-* squircles, animations
    ├── main.tsx                        # React 19 root mount
    ├── App.tsx                         # Hash routing, global state, undo/redo, shortcuts, persistence sync, MuseShell host
    ├── assets/images/                  # Bundled sample photography (matcha, laptop desk, pilates, inventory, etc.)
    ├── data/
    │   ├── studioData.ts               # Core Studio Pastel swatches, sample B-roll clips, script cues, color specs
    │   ├── museMockData.ts             # Download jobs, inspiration boards, brand profiles, tasks, notifications, mock AI
    │   └── timelineDemoData.ts         # TimelineDocumentState, resource library, pure split/trim/move/snap/gap helpers
    ├── utils/
    │   ├── workspaceStorage.ts         # localStorage auto-persistence + IndexedDB media blob storage & file ingest
    │   └── timelineExport.ts           # .srt, .vtt, .muse.json export & canvas-based WebM video capture
    └── components/
        ├── ds/
        │   ├── index.ts                # Public barrel exporting 21 core DS modules
        │   ├── Button.tsx              # Button, IconButton, ButtonGroup, Kbd
        │   ├── Layout.tsx              # WorkspaceContainer, Toolbar, Tabs, SplitView, ResizablePanel, Breadcrumb, Divider
        │   ├── Inputs.tsx              # Input, Textarea, SearchInput, Select, Combobox, Checkbox, RadioGroup, Switch, Sliders, Pickers
        │   ├── DataDisplay.tsx         # Card, List, Grid, Table, Badge, Avatar, Tooltip, Popover, Accordion, Progress, States
        │   ├── Overlays.tsx            # Modal, Drawer, Sheet, DropdownMenu, ContextMenu, CommandPalette, ConfirmDialog, Toast, NotificationCenter
        │   ├── DocCard.tsx             # Interactive specimen card with code drawer & a11y docs
        │   ├── Media.tsx               # MediaCard, MediaGrid, MediaList, VideoPlayer, AudioPlayer, WaveformViewer, ABMediaComparison
        │   ├── Sources.tsx             # MediaSourceCard, SourceSelector, DownloadProgress, DownloadQueueItem
        │   ├── Assets.tsx              # 6-format AssetCard/Grid/List, FolderTree, FileDropzone, ImportDialog, previewers
        │   ├── CreativeAssets.tsx      # 17-format CreativeAssetCard/Grid/ListItem, AssetSelectionBar, AssetQuickView, Inspector
        │   ├── References.tsx          # ColorSwatch, TypographySpecimen, Moodboard, ReferenceBoard
        │   ├── Inspiration.tsx         # ReferenceToolbar, ReferenceAnnotation, AIInsightCard, MoodboardCanvas, InspirationBoard
        │   ├── Brand.tsx               # BrandOverviewCard, LogoMarkSvg, LogoUsageRules, BrandColorPalette, ApprovalRequest
        │   ├── CreativeShared.tsx      # ApprovalIndicator, ConfidenceIndicator, GradientEditorUI, CreativeNotes, VersionHistory
        │   ├── ResourcePickers.tsx     # CreativeAssetPicker, ReferencePicker, BrandKitPicker, LogoPicker, ColorTokenPicker, FontPicker
        │   ├── Tasks.tsx               # 10-state TaskQueue, TaskCard, TaskStepTracker, TaskControlsBar, TaskDetailsPanel
        │   ├── Scheduler.tsx           # SchedulerOverview, TaskDependencyView, ConcurrentTaskView, TaskExecutionTimeline
        │   ├── ToolsAndResources.tsx   # ToolStatusCard & optional CpuUsage, RamUsage, StorageUsage, ResourceMonitorPanel
        │   ├── Logs.tsx                # ExecutionLog, ErrorLog, FilterLogs, SearchLogs, TaskLogViewer
        │   ├── AnimatedGradients.tsx   # AnimatedGradientBackground/Border/Glow/Surface, AIActivityAnimation
        │   ├── PhotoEditor.tsx         # PhotoEditingWorkbench + 10 modular photo tools & helpers (55 exports)
        │   ├── ResponsiveGuide.tsx     # Screen tier & responsive component matrix (direct import; not in ds/index.ts)
        │   ├── Phase*Showcase.tsx      # Interactive DS showcase tabs (Phase1, Phase2, Phase4, Phase5)
        │   └── DesignSystemEnhancementShowcase.tsx # Viewport switcher (375px/768px/Desktop) + Photo & Motion playground
        ├── muse/
        │   ├── MuseShell.tsx           # Primary workspace shell (rail, mobile nav, top bar, system view toggles)
        │   ├── MuseMediaWorkspace.tsx  # Download, Collection & Player tabs
        │   ├── MuseLibraryWorkspace.tsx# Inspiration, Assets & Brand tabs
        │   ├── MuseEditorWorkspace.tsx # Analyze, Plan, Timeline & Export tabs
        │   ├── MuseContextualSheets.tsx# MuseAiSheet & MuseTasksSheet slide-overs
        │   ├── MuseGlobalModals.tsx    # MuseGlobalSearchModal, MuseShortcutsModal, isEditableTarget
        │   ├── MuseStateNotice.tsx     # 11 standardized state notices (empty, loading, offline, error, denied, etc.)
        │   ├── MuseErrorBoundary.tsx   # React ErrorBoundary with scope reset
        │   ├── ProjectSwitcher.tsx     # Multi-project Create/Rename/Duplicate/Delete menu
        │   ├── MediaUploadZone.tsx     # Local drag-and-drop & file picker ingestion
        │   └── timeline/               # MuseTimelineEditor, TopToolbar, ResourcePanel, PreviewMonitor, PropertiesPanel, ScriptsPanel, TracksPanel
        └── *.tsx                       # Living Showcase views (ComponentsView, DesignSystemView) & earlier specimen modules
```

---

## 6. Design System Architecture

1. **CSS Layer (`src/index.css`):** Defines `@theme` palette variables, strictly isolated Light (`:root:not(.dark)`) and Dark (`:root.dark`) variables, `[data-surface="outlined"]` overrides, surface depth helpers (`.surface-block`, `.surface-stage`, `.surface-inspector`, `.surface-card`, `.surface-track`, `.surface-media`, `.surface-divider-*`), tactile button rules (`.btn-tactile-*`, `.btn-recessed`, `.input-recessed`), and progressive concentric squircles (`.sq-*`).
2. **Design System Primitives (`src/components/ds/`):** Consume `.sq-*`, `.surface-*`, and `@solar-icons/react` icons exclusively, rendering identical Light and Dark contrast without native unstyled form popups.
3. **Export Boundaries:**
   - **Public Barrel (`src/components/ds/index.ts`)**: Re-exports **21** core modules (`Button` through `PhotoEditor`). Import either from `'@/src/components/ds'` (or `'../components/ds'`) or from specific module files (`'../components/ds/Button'`).
   - **Direct-Import Modules (NOT in `ds/index.ts`)**: `ResponsiveGuide.tsx`, `Phase1Showcase.tsx`, `Phase2Showcase.tsx`, `Phase4Showcase.tsx`, `Phase5Showcase.tsx`, `DesignSystemEnhancementShowcase.tsx`, all files under `src/components/muse/*`, and root legacy/specimen files (`ComponentsView.tsx`, `DesignSystemView.tsx`, etc.) must be imported directly by file path.

---

## 7. Component Documentation

| Category | Module(s) | Key Exports | Import Boundary |
|---|---|---|---|
| **Actions & Hotkeys** | `Button.tsx` | `Button` (`pastel \| pink \| dark \| soft \| recessed \| ghost \| danger`), `IconButton`, `ButtonGroup`, `Kbd` | Barrel (`ds/index.ts`) |
| **Layout & Navigation** | `Layout.tsx` | `WorkspaceContainer`, `Toolbar`, `Tabs` (`segmented \| underline`), `SplitView`, `ResizablePanel`, `ScrollArea`, `Breadcrumb`, `Divider`, `EmptyLayout` | Barrel (`ds/index.ts`) |
| **Form Inputs** | `Inputs.tsx` | `Input`, `Textarea`, `SearchInput`, `Select`, `Combobox`, `Checkbox`, `Radio`, `RadioGroup`, `Switch`, `Slider`, `RangeSlider`, `NumberInput`, `ColorPicker`, `DatePicker` | Barrel (`ds/index.ts`) |
| **Data Display** | `DataDisplay.tsx`, `DocCard.tsx` | `Card`, `List`, `ListItem`, `Grid`, `Table<T>`, `Badge`, `Avatar`, `Tooltip`, `Popover`, `Accordion`, `ProgressBar`, `ProgressRing`, `Skeleton`, `EmptyState`, `ErrorState`, `DocCard` | Barrel (`ds/index.ts`) |
| **Overlays & Feedback** | `Overlays.tsx` | `Modal`, `Drawer`, `Sheet`, `DropdownMenu`, `ContextMenu`, `CommandPalette`, `ConfirmDialog`, `AlertDialog`, `Toast`, `NotificationCenter` | Barrel (`ds/index.ts`) |
| **Media & Sources** | `Media.tsx`, `Sources.tsx` | `MediaCard`, `MediaGrid`, `MediaList`, `VideoPlayer`, `AudioPlayer`, `TimelineScrubber`, `WaveformViewer`, `ABMediaComparison`, `MediaSourceCard`, `DownloadQueueItem` | Barrel (`ds/index.ts`) |
| **Photo Studio** | `PhotoEditor.tsx` | `PhotoEditingWorkbench`, `PhotoCanvas`, `PhotoEditingToolbar`, `CanvasToolbar`, `CropAndResizePanel`, `ColorAdjustmentPanel`, `PhotoLayerManager`, `BrushAndEraserPanel`, `MaskingControlsPanel`, `PhotoComparisonView`, `AIPhotoEditingPanel`, `ImageExportPanel` | Barrel (`ds/index.ts`) |
| **Creative Library** | `Assets.tsx`, `CreativeAssets.tsx`, `References.tsx`, `Inspiration.tsx`, `CreativeShared.tsx`, `ResourcePickers.tsx` | `CreativeAssetCard/Grid/ListItem`, `AssetQuickView`, `FolderTree`, `FileDropzone`, `MoodboardCanvas`, `InspirationBoard`, `AIInsightCard`, `ApprovalIndicator`, `GradientEditorUI`, `CreativeAssetPicker`, `ReferencePicker` | Barrel (`ds/index.ts`) |
| **Brand System** | `Brand.tsx` | `BrandOverviewCard`, `LogoMarkSvg`, `LogoVariantSelector`, `LogoUsageRules`, `BrandColorPalette`, `TypographyScale`, `BrandRuleCard`, `BrandIssueCard`, `ApprovalRequest`, `BrandVersionHistory` | Barrel (`ds/index.ts`) |
| **Tasks, Scheduler & Logs** | `Tasks.tsx`, `Scheduler.tsx`, `ToolsAndResources.tsx`, `Logs.tsx` | `TaskQueue`, `TaskCard`, `TaskDetailsPanel`, `SchedulerOverview`, `TaskDependencyView`, `ToolStatusCard`, `ResourceMonitorPanel`, `TaskLogViewer` | Barrel (`ds/index.ts`) |
| **Animated Gradients** | `AnimatedGradients.tsx` | `AnimatedGradientBackground`, `AnimatedGradientBorder`, `AnimatedGradientGlow`, `AnimatedGradientSurface`, `AIActivityAnimation` | Barrel (`ds/index.ts`) |
| **Guides & Showcases** | `ResponsiveGuide.tsx`, `Phase*Showcase.tsx`, `DesignSystemEnhancementShowcase.tsx` | `ResponsiveGuide`, `Phase1Showcase`, `Phase2Showcase`, `Phase4Showcase`, `Phase5Showcase`, `DesignSystemEnhancementShowcase` | Direct import |
| **Muse & Timeline** | `muse/*`, `muse/timeline/*` | `MuseShell`, `MuseMediaWorkspace`, `MuseLibraryWorkspace`, `MuseEditorWorkspace`, `MuseTimelineEditor`, `ProjectSwitcher`, `MediaUploadZone`, `MuseStateNotice` | Direct import |

### Basic Usage Example
```tsx
import { useState } from 'react';
import { AddIcon } from '@solar-icons/react/bold';
import { Button, Kbd } from './components/ds/Button';
import { Badge, Card } from './components/ds/DataDisplay';
import { Input, Select } from './components/ds/Inputs';
import { Toast } from './components/ds/Overlays';

export function QuickPresetCard() {
  const [title, setTitle] = useState('Daylight Studio Opener');
  const [aspect, setAspect] = useState('16:9');
  const [toast, setToast] = useState<string | null>(null);

  return (
    <Card
      title="Render Preset"
      description="Uses Studio Pastel tokens and concentric squircles."
      action={<Badge tone="pink">10% Pastel</Badge>}
      interactive
    >
      <div className="space-y-3 mt-2">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Select
          label="Aspect Ratio"
          value={aspect}
          onChange={setAspect}
          options={[
            { value: '16:9', label: '16:9 Widescreen' },
            { value: '9:16', label: '9:16 Vertical' },
            { value: '1:1', label: '1:1 Square' },
          ]}
        />
        <div className="flex items-center justify-between pt-2 surface-divider-t">
          <Kbd keys={['⌘', 'S']} />
          <Button
            variant="pastel"
            size="sm"
            leftIcon={<AddIcon className="h-3.5 w-3.5" />}
            onClick={() => setToast(`Saved "${title}" (${aspect})`)}
          >
            Save Preset
          </Button>
        </div>
      </div>

      {toast && <Toast message={toast} tone="success" onDismiss={() => setToast(null)} />}
    </Card>
  );
}
```
Full working examples live in [`skills/ashyck-design-system/examples/`](./skills/ashyck-design-system/examples/).

---

## 8. Design Tokens

All tokens are defined in [`src/index.css`](./src/index.css) (and exported as JSON in [`skills/ashyck-design-system/assets/tokens.json`](./skills/ashyck-design-system/assets/tokens.json)).

### Representative Theme & Accent Tokens
| Token | Light Mode (`:not(.dark)`) | Dark Mode (`.dark`) | Role |
|---|---|---|---|
| `--bg-page` | `#f2f2ef` (`outlined`: `#f4f4f1`) | `#08080a` (`outlined`: `#070709`) | Outer shell canvas |
| `--surface-block-bg` | `#ffffff` | `#111116` (`outlined`: `#101014`) | Major workspace cards (`.surface-block`) |
| `--surface-stage-bg` | `#f7f7f4` (`outlined`: `#fafaf8`) | `#0c0c10` (`outlined`: `#0b0b0f`) | Sunken preview stage wells (`.surface-stage`) |
| `--surface-inspector-bg` | `#ffffff` | `#16161c` (`outlined`: `#15151b`) | Floating drawers & inspectors |
| `--color-pastel-yellow` | `#edf485` | `#edf485` | Primary CTA buttons (with `#141410` dark ink) |
| `--color-pastel-pink` | `#f7c6ee` | `#f7c6ee` | Active tabs, focus/selection highlights (with `#160C15` ink) |
| `--color-pastel-blue` | `#b0e0f7` | `#b0e0f7` | Info badges & audio/clip accents (`#0C1821` ink) |
| `--color-pastel-mint` | `#bde7c8` | `#bde7c8` | Success / verified / cloud-saved (`#0D1A12` ink) |
| `--color-pastel-peach` | `#fcd5b5` | `#fcd5b5` | Warning / attention-needed (`#1C130C` ink) |
| `--color-pastel-lavender` | `#dcc9f7` | `#dcc9f7` | AI / motion / script overlays (`#161020` ink) |

### Concentric Squircle Classes
Pair outer containers with calibrated inner classes (`outer_radius - padding`):
- `.sq-inspector` (`22px` / `34px` squircle) -> `.sq-in-inspector` (`11px` / `18px`)
- `.sq-block` (`20px` / `30px` squircle) -> `.sq-card` (`12px` / `18px`) or `.sq-in-block-lg` (`11px` / `16px`) -> `.sq-in-card-sm` (`7px` / `11px`)
- `.sq-topbar` (`18px` / `28px`) -> `.sq-track` (`12px` / `19px`) -> `.sq-tab` (`9px` / `16px`)
- `.sq-btn` (`10px` / `16px`), `.sq-btn-sm` (`8px` / `13px`), `.sq-control` (`10px` / `16px`), `.sq-round` (`9999px` avatars only)

Avoid hardcoding arbitrary borders, gray shades, or `rounded-full` capsules on buttons/tabs—compose `.sq-*` + `.surface-*` utilities instead. For the full reference, see [`references/design-tokens.md`](./skills/ashyck-design-system/references/design-tokens.md).

---

## 9. Responsive Design

Ashyck Design System adapts cleanly across **7 viewport tiers** (`320px` Small Mobile through `1600px+` Large Desktop), documented interactively inside [`ResponsiveGuide.tsx`](./src/components/ds/ResponsiveGuide.tsx):

- **Mobile (`320px–599px`):** `MuseShell` switches the desktop left icon rail to a fixed bottom nav bar (`--mobile-nav-height: 64px` + `env(safe-area-inset-bottom)`), `Modal` anchors as a touch bottom sheet (`items-end sm:items-center`), inputs enforce `text-[16px] sm:text-[13px]` to stop iOS zoom, filter chips scroll horizontally via `.no-scrollbar`, and `.touch-target` guarantees `44px` minimum targets on `pointer: coarse` screens.
- **Photo Studio & Timeline on Mobile:** `PhotoEditingWorkbench` (`compactPreview` or mobile width) collapses parameter inspectors into a bottom `Sheet`; `MuseTimelineEditor` switches to single-pane tabs (`Preview | Resources | Inspector | Scripts`) while keeping track drag/trim handles `touch-none` with expanded hit zones (`before:-inset-x-1.5`).
- **Tablet (`600px–899px`) & Desktop (`900px–1640px+`):** Renders the `76px` left icon rail, centered segmented top switcher, multi-column Bento splits (`SplitView`, `ResizablePanel`), and full multi-track timeline workspace capped at `--container-max: 1640px`.

```tsx
export function ResponsiveFilterStrip({ items }: { items: { id: string; label: string }[] }) {
  return (
    <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className="sq-btn-sm min-h-[38px] sm:min-h-0 px-3 whitespace-nowrap shrink-0"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
```

---

## 10. Theming and Customization

Theme and edge depth operate along two independent axes controlled by root DOM attributes and bootstrapped before React hydration in [`index.html`](./index.html):

1. **Color Theme (`ThemeMode = 'dark' | 'light'`):** Controlled exclusively by the `.dark` class on `<html>` (`@custom-variant dark (&:where(.dark, .dark *));` in `src/index.css`) and persisted under `localStorage['studio-pastel-theme']` (plus inside Muse workspace state).
2. **Surface Style (`SurfaceStyle = 'borderless' | 'outlined'`):** Controlled via `document.documentElement.dataset.surface` and persisted under `localStorage['studio-pastel-surface']`:
   - `'borderless'` (default): Soft translucent hairlines and subtle elevation shadows.
   - `'outlined'`: Crisp solid borders (`#dcdcd6` light / `#25252e` dark) with flattened block/stage shadows.

Unsupported claims avoided: arbitrary runtime theme builders or multi-tenant skin generators are not currently built—customizing brand accents should follow the CSS tokens in `src/index.css` or `BrandColorPalette` in `Brand.tsx`.

---

## 11. Animation and Gradient System

Implemented faithfully via [`src/components/ds/AnimatedGradients.tsx`](./src/components/ds/AnimatedGradients.tsx) and CSS keyframes in [`src/index.css`](./src/index.css):

- **Opt-In Gradient Motion Primitives (`AnimatedGradients.tsx`):**
  - `AnimatedGradientBackground`, `AnimatedGradientBorder`, `AnimatedGradientGlow`, `AnimatedGradientSurface`.
  - Controls: `speed` (`'slow' | 'normal' | 'fast'`), `intensity` (`'subtle' | 'balanced' | 'vivid'`), `direction` (`'forward' | 'reverse' | 'alternate'`), `mode` (`'animated' | 'static'`), `paused`, and `loop`.
  - `AIActivityAnimation`: Displays `idle`, `thinking`, `processing` (progress bar), `waiting`, `success`, and `error` states with pause and retry hooks.
- **CSS Micro-Motion & Card Lift (`src/index.css`):**
  - `.card-lift` / `.card-lift-subtle` / `.card-lift-img`: Smooth transform/shadow lift & `1.06` image zoom gated inside `@media (hover: hover) and (pointer: fine)` to prevent mobile sticky hover.
  - `.ds-progress-gradient`: Shimmering yellow-pink-blue gradient fill (`ds-progress-shimmer`) used on active `DownloadQueueItem` bars.
  - `.ds-play-ring-pulse` + `.ds-play-preview-btn`: Expanding pulse halo over `MediaThumbnail` play triggers on hover.
  - `.tl-play-active`, `.tl-play-icon-pop`, `.tl-eq-bar`: Timeline transport ring pulse, icon swap pop, and 3-bar audio equalizer.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` freezes `.ds-anim-grad`, `.ds-anim-pulse`, `.card-lift*`, `.ds-progress-gradient`, and `.ds-play-ring-pulse`.

---

## 12. Muse Space Integration

Muse Space (`src/components/muse/` + `src/App.tsx`) demonstrates full integration of the Design System into a persistent creative app. Developers and AI agents integrating Muse with a backend or companion service must respect current **Implemented vs. Simulated** boundaries:

### What Works Today (Real Client & Express Behavior)
- **Workspace Persistence (`src/utils/workspaceStorage.ts`):** Debounced auto-save to `localStorage['muse-space-workspace-v1']` and binary media `File`/`Blob` storage inside **IndexedDB** (`muse-space-media-db`), re-hydrated on page reload.
- **Local Media Ingestion (`MediaUploadZone.tsx`):** Drag-and-drop and file picker ingestion for local `video/*`, `audio/*`, and `image/*` files with poster frame capture and duration probing.
- **Multi-Project Switcher (`ProjectSwitcher.tsx`):** Real Create, Rename, Duplicate, and Delete across isolated per-project `TimelineDocumentState` records.
- **URL Metadata Inspection (`server.ts`):** `POST /api/media-inspect` performs SSRF-guarded server fetches (blocking loopback, RFC1918, link-local, CGNAT, ULA, and multicast IPs via DNS/IP checks) to extract oEmbed + OpenGraph/Twitter metadata, falling back gracefully if offline/blocked.
- **Timeline Editing & Captions/WebM Export (`timelineExport.ts`):** Real pointer timeline editing (move, trim, split, snap, magnetic close gaps, undo/redo), `.srt`/`.vtt`/`.muse.json` export & import, and browser canvas-to-WebM video recording (**video visuals & overlays only—no audio track muxing yet**).

### What Is Simulated / UI-Only (Handoff Targets)
- **URL Download Queue:** Animated client progress (`setInterval`); does not download remote MP4/MOV media streams to disk.
- **AI Assistant & Photo AI (`MuseAiSheet`, `AIPhotoEditingPanel`):** Uses `buildMockAiResponse()` and curated `PhotoAdjustments` recipes with simulated delays; `@google/genai` is in `package.json` but no server Gemini endpoint is wired yet.
- **Tasks Monitor (`MuseTasksSheet`) & Photo Export (`ImageExportPanel`):** Timer-driven task states and client KB size estimation + modal preview without encoded PNG/JPG/WebP file export or OS system telemetry (`ToolsAndResources` metrics stay optional/empty unless provided).

See [`docs/MUSE_INTEGRATION_HANDOFF.md`](./docs/MUSE_INTEGRATION_HANDOFF.md) for data contracts and replacement tables.

---

## 13. Agent Skill

This repository includes a complete, TypeScript-verified **AI Agent Skill** at [`skills/ashyck-design-system/`](./skills/ashyck-design-system/):

- **Entry Point:** [`skills/ashyck-design-system/SKILL.md`](./skills/ashyck-design-system/SKILL.md) (YAML frontmatter `name: ashyck-design-system`, architectural rules, barrel vs. direct import boundary table, and truth boundaries).
- **18 Deep-Dive References ([`references/`](./skills/ashyck-design-system/references/)):** Foundation, tokens, typography/color, full component catalog, usage guide, layout/navigation, responsive system, interaction patterns, animated gradients, media, photo editor, creative library, brand governance, timeline editor, accessibility, theming, Muse integration, and anti-patterns.
- **6 Type-Checked TSX Examples ([`examples/`](./skills/ashyck-design-system/examples/)):** Verified with `tsc --noEmit` directly against `src/`.
- **Machine-Readable Assets:** [`manifest.json`](./skills/ashyck-design-system/manifest.json) and [`assets/tokens.json`](./skills/ashyck-design-system/assets/tokens.json).

AI coding agents (Claude Code, Codex, Gemini/AI Studio agents, Cursor, etc.) can load `SKILL.md` on demand—or install the portable archive `ashyck-design-system-skill-v1.0.0.zip`—to scaffold compliant components, extend Muse workspaces, and avoid un-themed pills or invented APIs.

---

## 14. Development Guidelines

1. **Module Placement & Exports:** Add generic reusable UI controls under `src/components/ds/<Domain>.tsx` and re-export them in `src/components/ds/index.ts`. Keep Muse-specific multi-panel workflows in `src/components/muse/`.
2. **Tokens Over Hardcoded Values:** Use `.sq-*`, `.surface-*`, `--surface-*`, and explicit Light + Dark utility pairs (`text-[#141416] dark:text-[#F5F5F7]`). Never write single-theme colors or use native `<select>` popups inside dark containers.
3. **Icons:** Use `@solar-icons/react` (`linear`, `bold`, `outline`) in `ds/` and `muse/` components (`lucide-react` remains installed for legacy root views only).
4. **Accessibility:** Bind labels with `useId()`, expose `role="dialog"` / `role="tablist"` / `aria-pressed`, guard single-key shortcuts with `isEditableTarget(e.target)`, and honor `@media (prefers-reduced-motion: reduce)`.
5. **Responsiveness:** Test layouts from `320px` to `1640px`, enforce `text-[16px] sm:text-[13px]` on text inputs, avoid hover-only primary controls, and leave padding around `.card-lift` / `ring-2` cards so outlines never clip.
6. **Verification:** Before committing changes, run both `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build`).

---

## 15. Contributing

No standalone `CONTRIBUTING.md` policy file exists yet; follow this practical workflow when contributing changes:

1. Fork or branch from `main`:
   ```bash
   git checkout -b feat/your-feature
   ```
2. Follow the conventions in [Development Guidelines](#14-development-guidelines) and check [`references/anti-patterns.md`](./skills/ashyck-design-system/references/anti-patterns.md).
3. Update relevant documentation or Skill references under `skills/ashyck-design-system/` if you add or change public `ds/` exports or tokens.
4. Run verification checks locally:
   ```bash
   npm run lint
   npm run build
   ```
5. Commit concise, focused changes and open a Pull Request against `aashyck/Ashyck-Design-System` with before/after screenshots for UI changes.

---

## 16. Versioning and Releases

- **`package.json` Version:** Currently `"0.0.0"` (`"private": true`), representing the active prototype application baseline.
- **Agent Skill Release Target:** Tagged at **`v1.0.0`** (`ashyck-design-system-skill-v1.0.0.zip`) alongside initial repository publication.
- Track published versions, tarballs, and release notes on [GitHub Releases](https://github.com/aashyck/Ashyck-Design-System/releases).

---

## 17. License

Licensing information has **not yet been formally provided** in this repository (no root `LICENSE` file exists, and `package.json` does not declare a `"license"` field, though `src/App.tsx` contains a single `@license SPDX-License-Identifier: Apache-2.0` file header).

Before distributing or embedding this repository in third-party projects, please confirm or add an explicit root `LICENSE` file with the repository owner.

---

## 18. Roadmap

### Completed / Currently Implemented
- Dual-mode Light/Dark & Borderless/Outlined token architecture (`src/index.css`)
- 21 barrel DS modules + 6 showcase/responsive modules (`src/components/ds/`)
- 10-module Photo Studio Workbench (`PhotoEditor.tsx`) & Opt-In Animated Gradients (`AnimatedGradients.tsx`)
- Muse Space workspaces (`Media`, `Library`, `Editor`) with `localStorage` + IndexedDB persistence, local drag-and-drop media ingest, `ProjectSwitcher`, SSRF-guarded `/api/media-inspect`, and multi-track timeline + `.srt`/`.vtt`/`.muse.json`/visual-WebM export
- Complete TypeScript-validated AI Agent Skill (`skills/ashyck-design-system/`)

### Planned / Future Integration Targets
*(Documented in [`docs/MUSE_INTEGRATION_HANDOFF.md`](./docs/MUSE_INTEGRATION_HANDOFF.md) & `.env.example`)*
- Wire server-side AI routes using `@google/genai` (`GEMINI_API_KEY`) for real media analysis, prompt photo edits, and `MuseAiSheet` workflows with human approval gates
- Connect a real media download/transcoding worker & audio-muxed server/companion video encoder (upgrading simulated queue progress and visual-only WebM export)
- Replace `ImageExportPanel` KB estimation modal with real PNG/JPG/WebP canvas raster encoding & file downloads
- Add real WebSocket/SSE task streaming, cloud object storage sync, and companion filesystem bridge
- Add automated Playwright visual regression screenshots across all 7 responsive screen tiers and formalize a root `LICENSE` + `CONTRIBUTING.md`

---

## 19. Useful Links

- **GitHub Repository:** [https://github.com/aashyck/Ashyck-Design-System](https://github.com/aashyck/Ashyck-Design-System)
- **GitHub Releases:** [https://github.com/aashyck/Ashyck-Design-System/releases](https://github.com/aashyck/Ashyck-Design-System/releases)
- **Shared Live Preview:** [https://ais-pre-sbh6lddlfhvsum7jnjhdzz-777633540209.asia-southeast1.run.app](https://ais-pre-sbh6lddlfhvsum7jnjhdzz-777633540209.asia-southeast1.run.app)
- **Integration Handoff Documentation:** [`docs/MUSE_INTEGRATION_HANDOFF.md`](./docs/MUSE_INTEGRATION_HANDOFF.md)
- **AI Agent Skill Entry Point:** [`skills/ashyck-design-system/SKILL.md`](./skills/ashyck-design-system/SKILL.md)
- **Skill Component Catalog:** [`skills/ashyck-design-system/references/component-catalog.md`](./skills/ashyck-design-system/references/component-catalog.md)
- **Skill Type-Checked Examples:** [`skills/ashyck-design-system/examples/`](./skills/ashyck-design-system/examples/)
