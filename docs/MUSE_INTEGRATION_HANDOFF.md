# Muse Space — Frontend Integration Handoff (Phase 9)

This document prepares the stabilized, frontend-only **Muse Space** application for future Muse / PC-companion / backend integration. **No backend, external AI calls, real media downloads, filesystem access, or video rendering are implemented in this repository.**

---

## A. Frontend Architecture

### Application Structure
- **Framework:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 (`@tailwindcss/vite`).
- **Entry & Routing:** `src/App.tsx` owns hash-based client routing (`#/media/{download|collection|player}`, `#/library/{inspiration|assets|brand}`, `#/editor/{analyze|plan|timeline|export}`, `#/system/{components|tokens}`), browser history sync (`hashchange`), invalid-route fallback (`MuseStateNotice`), theme (`studio-pastel-theme`), and surface mode (`studio-pastel-surface`).
- **Error Isolation:** `src/components/muse/MuseErrorBoundary.tsx` wraps both the application root and each active workspace tab key.
- **Design System Layer (`src/components/ds/`):**
  - Core primitives: `Button.tsx`, `Inputs.tsx`, `DataDisplay.tsx`, `Layout.tsx`, `Overlays.tsx`, `DocCard.tsx`.
  - Feature DS modules: `Media.tsx`, `Sources.tsx`, `Assets.tsx`, `CreativeAssets.tsx`, `Inspiration.tsx`, `Brand.tsx`, `CreativeShared.tsx`, `References.tsx`, `ResourcePickers.tsx`, `Tasks.tsx`, `Scheduler.tsx`, `Logs.tsx`, `ToolsAndResources.tsx`.
  - Living Showcases (preserved): `ComponentsView.tsx` & `DesignSystemView.tsx` (lazy-loaded), plus `Phase1Showcase.tsx`, `Phase2Showcase.tsx`, `Phase4Showcase.tsx`, `Phase5Showcase.tsx`, `ResponsiveGuide.tsx`.
- **Application Assembly Layer (`src/components/muse/`):**
  - `MuseShell.tsx` — responsive desktop rail (`sm+`), mobile bottom bar (`<sm`), semantic `<h1>` header, global search/command/undo/redo/notifications/shortcuts triggers, warning banner slot, and secondary tabs (`lg:flex` centered, `<lg` horizontal scroll strip).
  - `MuseMediaWorkspace.tsx` — `download`, `collection`, `player`.
  - `MuseLibraryWorkspace.tsx` — `inspiration`, `assets`, `brand`.
  - `MuseEditorWorkspace.tsx` — `analyze`, `plan`, `timeline` (UI Presentation Shell), `export` (Settings & Preview Only).
  - `MuseContextualSheets.tsx` — `MuseAiSheet` & `MuseTasksSheet`.
  - `MuseGlobalModals.tsx` — `MuseGlobalSearchModal`, `MuseShortcutsModal`, `isEditableTarget`.
  - `MuseStateNotice.tsx` — standardized empty/loading/error/offline/disconnected/permission/unsupported/processing states.
- **Mock Data Layer (`src/data/`):**
  - `studioData.ts` — baseline Studio Pastel clips, collections, duplicates, script lines, timeline clips, waveform bars, and project catalog (`PROJECTS_LIBRARY`).
  - `museMockData.ts` — `DemoDownloadJob`, `DemoInspirationBoard`, `DemoBrandProfile`, `DemoCreativeAsset`, `MockAiResult`, `EXPORT_PRESETS`, `KEYBOARD_SHORTCUT_GROUPS`, initial notifications, and initial tasks.

### State Management
All state is currently managed in React inside `src/App.tsx` (with UI-local filters/modals inside each workspace component) and synced through controlled props:
- **Shared Cross-Workspace Resources:** `brollClips`, `libraryAssets`, `boards`, `brands`, `activeBrandId`, `selectedMediaId`, `selectedAssetId`, `activeBoardId`, `attachedMediaIds`, `attachedAssetNames`, `editorRefs`, `logoVariant`, `editorColors`.
- **Undo / Redo:** `undoStack` / `redoStack` (capped at 20 `WorkspaceSnapshot` records) triggered via `recordUndoSnapshot(label)` on reversible mutations (`handleRemoveClips`, `handleDuplicateClip`, `handleOpenCompletedDownload`, attach actions, Library board/asset/brand mutations, Editor plan/timeline changes).
- **Simulated Queues:** Safe frontend `setInterval` tickers advance `downloading` jobs and `running`/`retrying` tasks; `handleTaskAction` appends timestamped `TaskTimelineEvent` entries for `pause`, `resume`, `cancel`, `retry`, `restart`, and `approve`.
- **Demo Reset:** `MuseTasksSheet` → `Reset Demo` restores initial `tasks`, `downloadJobs`, `notifications`, clears `alertDismissed`, and clears Undo/Redo stacks.

---

## B. Data Contracts (From Actual Source Code)

### Media (`src/data/studioData.ts` & `src/components/ds/Media.tsx`)
```ts
export interface BrollClip {
  id: string;
  title: string;
  description: string;
  duration: string;
  tags: Exclude<BrollTagId, 'all'>[];
  image: string;
  imageClass?: string;
  usedCount: number;
  favorite: boolean;
  accountId: string;
  resolution: string;
  fileSize: string;
  recorded: string;
}

export interface MediaItemData {
  id: string;
  title: string;
  src?: string;
  preview?: React.ReactNode;
  duration: string;
  resolution: string;
  fileSize: string;
  fps?: string;
  aspect?: string;
  recorded?: string;
  status?: { label: string; tone: BadgeTone };
  favorite?: boolean;
  tags?: string[];
}
```
Note: Media Variants are represented via `MediaVariantSelector` inside `src/components/ds/Media.tsx` (no standalone backend variant interface yet).

### Media Sources & Downloads (`src/components/ds/Sources.tsx` & `src/data/museMockData.ts`)
```ts
export interface MediaSource {
  id: string;
  name: string;
  type: string;
  url: string;
  status: AvailabilityStatus;
  lastSynced: string;
  itemCount: number;
}

export interface SourceHistoryEntry {
  id: string;
  event: string;
  time: string;
  detail: string;
}

export interface DemoDownloadJob {
  id: string;
  title: string;
  url: string;
  quality: string;
  format: string;
  size: string;
  progress: number;
  state: DownloadState;
  speed?: string;
  eta?: string;
  errorReason?: string;
  createdAt: string;
}
```

### Assets (`src/components/ds/CreativeAssets.tsx` & `src/data/museMockData.ts`)
```ts
export interface CreativeAssetItem {
  id: string;
  name: string;
  kind: ExtendedAssetKind;
  size?: string;
  dimensions?: string;
  resolution?: string;
  colorProfile?: string;
  duration?: string;
  fontFamily?: string;
  lastModified?: string;
  importDate?: string;
  source?: string;
  license?: string;
  tags?: string[];
  palette?: string[];
  src?: string;
  relatedNames?: string[];
  favorite?: boolean;
}

export interface DemoCreativeAsset extends CreativeAssetItem {
  folder: Exclude<AssetFolderId, 'all'>;
  duplicateOf?: string;
  favorite?: boolean;
}
```

### Inspiration Boards & References (`src/components/ds/Inspiration.tsx` & `src/data/museMockData.ts`)
```ts
export interface CreativeReference {
  id: string;
  title: string;
  src: string;
  category: string;
  tags: string[];
  groupId?: string;
  liked?: boolean;
  cardSize?: 'sm' | 'md' | 'lg';
  source: SourceAttributionData;
  notes?: CreativeNoteItem[];
  annotations?: ReferenceAnnotationItem[];
  analysis?: CreativeAnalysisData;
}

export interface DemoInspirationBoard {
  id: string;
  title: string;
  description: string;
  items: CreativeReference[];
}
```

### Brands & Brand Guidelines (`src/components/ds/Brand.tsx`, `CreativeShared.tsx` & `museMockData.ts`)
```ts
export interface BrandColorSpec {
  id: string;
  token: string;
  name: string;
  hex: string;
  role: BrandColorRole;
  usage: string;
}

export interface CreativeVersionEntry {
  id: string;
  version: string;
  date: string;
  author: string;
  summary: string;
  status: ApprovalStatus;
}

export interface DemoBrandIssue {
  id: string;
  title: string;
  detail: string;
  suggestion: string;
  confidence: number;
  status: ApprovalStatus;
}

export interface DemoBrandProfile {
  id: string;
  name: string;
  tagline: string;
  voiceSummary: string;
  audience: string;
  version: string;
  updated: string;
  status: ApprovalStatus;
  logoVariant: LogoVariantId;
  colors: BrandColorSpec[];
  issues: DemoBrandIssue[];
  versions: CreativeVersionEntry[];
}
```

### Projects (`src/data/studioData.ts`)
`PROJECTS_LIBRARY` entries currently have shape: `{ id, title, duration, updated, variant: PortraitVariant, accent, aspect, active }`.

### Tasks (`src/components/ds/Tasks.tsx`)
```ts
export interface TaskStep {
  id: string;
  label: string;
  status: 'done' | 'active' | 'pending' | 'failed';
  duration?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  subtitle?: string;
  tool?: string;
  state: TaskState;
  priority: TaskPriority;
  progress: number;
  eta?: string;
  speed?: string;
  elapsed?: string;
  completedAt?: string;
  waitingReason?: string;
  errorSummary?: string;
  retryAttempt?: number;
  maxRetries?: number;
  dependsOn?: string[];
  steps?: TaskStep[];
  timeline?: TaskTimelineEvent[];
  summary?: string;
  schedulingReason?: string;
  supportedStates?: TaskState[];
}
```

### AI Responses & Notifications (`src/data/museMockData.ts` & `src/components/ds/Overlays.tsx`)
```ts
export type AiContextDomain =
  | 'media-analysis'
  | 'reference-analysis'
  | 'asset-discovery'
  | 'brand-review'
  | 'creative-planning';

export interface MockAiResult {
  id: string;
  domain: AiContextDomain;
  prompt: string;
  headline: string;
  summary: string;
  recommendationTitle: string;
  recommendationDetail: string;
  confidence: number;
  beforeLabel: string;
  beforeText: string;
  afterLabel: string;
  afterText: string;
  decisionTitle: string;
  decisionSummary: string;
  status: ApprovalStatus;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread?: boolean;
  tone?: 'info' | 'warning' | 'error' | 'success';
  actionLabel?: string;
}
```

---

## C. UI Integration Boundaries

| UI Area | Component / Handler | Future Integration Point |
|---|---|---|
| Media Download | `MuseMediaWorkspace` (`onDownloadJobsChange`, `onOpenCompletedDownload`) | Download service / queue worker + media metadata probe |
| Media Playback | `VideoPlayer` & `WaveformViewer` in `MuseMediaWorkspace` | Streaming URL / local media proxy + real waveform & captions |
| Asset Import | `ImportDialog` in `MuseLibraryWorkspace` | File picker / cloud upload / EXIF & palette extractor |
| File Access | `INITIAL_MEDIA_SOURCES` (`src-nas`), `Download` | Authenticated companion / storage adapter |
| AI Processing | `MuseAiSheet`, `buildMockAiResponse` | Server-side AI orchestration with human approval gate |
| Task Execution | `MuseTasksSheet`, `handleTaskAction`, `handleAddTask` | Real job scheduler / event stream (WebSocket or SSE) |
| PC Companion | Disconnected notice in `Sources` | Status heartbeat & capability discovery (never assumed) |
| Cache Management | Local `localStorage` (`studio-pastel-theme`, `studio-pastel-surface`) | Asset thumbnail/waveform cache manager |
| Export Processing | `MuseEditorWorkspace` Export tab (`startDemoExport`) | Server/companion encoding job + downloadable artifact |

---

## D. Mock-to-Real Replacement Plan

| Feature | Current Mock Implementation | Expected Real Capability | Required Integration | Input → Output | Loading / Error / Cancel Behavior | Dependencies |
|---|---|---|---|---|---|---|
| Media Download | `validateMediaUrl` + `setInterval` ticker in `App.tsx` | Validated fetch/transcode queue with real progress | Download API + Queue | `{ url, quality, format }` → `DemoDownloadJob` + `BrollClip` | Shows queued/downloading states, `errorReason` + Retry, Cancel removes/stops job | Queue worker, media probe |
| Media Playback | Simulated `playerPlaying`/`playerTime` + static `WAVEFORM_BARS` | Real `<video>`/`<audio>` playback, captions, real peaks | Media streaming URL + Web Audio / peak JSON | `clip.id` → stream URL, VTT tracks, waveform array | Buffering indicator, fallback `unsupported-format` notice, pause on unmount | Codec support, CDN/proxy |
| Asset Import | `detectAssetKind` creating in-memory `DemoCreativeAsset` | Upload/index real images, videos, fonts, PSD/FIG/PDF | Multipart upload + metadata extractor | `File[]` → persisted `DemoCreativeAsset[]` | Per-file progress, mime/size errors, abort controller cancel | Storage bucket / companion |
| Contextual AI | `buildMockAiResponse` with `setTimeout(420)` | Context-aware analysis & creative planning | Backend AI API route | `{ domain, prompt, context }` → `MockAiResult` | Thinking notice, error notice with Retry, human `Approve`/`Reject` gate | Auth + server AI route |
| Task Execution | `tasks` state + `setInterval` ticker | Real distributed/local task lifecycle | Job API + push stream | `{ title, tool, priority }` → live `TaskItem` stream | Queued/preparing/running/retrying, `errorSummary`, pause/resume/cancel API calls | Scheduler + event stream |
| Brand Approval | Local `brands` array state | Persisted versioned brand kits & audit trail | Database API | `{ brandId, issueId, decision }` → new `CreativeVersionEntry` | Saving indicator, conflict error notice, undo/version rollback | Persistence & RBAC |
| Export Preview | `startDemoExport` `setInterval` (`no file written`) | Real composition encode & artifact link | Render pipeline / companion | `{ preset, res, fps, format, quality, dest, clips }` → artifact URL / task | Progress bar + `ConfirmDialog`, failed encode state, cancel stops job | Video encoder service |

---

## E. Technical Limitations & Items Requiring Verification
- **No direct OS/PC execution assumed:** Browser code cannot execute scripts, read arbitrary local filesystem paths, monitor PC resources, or run local FFmpeg processes without an explicit companion bridge or backend service.
- **Persistence:** Currently only theme (`studio-pastel-theme`) and surface style (`studio-pastel-surface`) persist in `localStorage`; workspace data resets on page reload.
- **Legacy packages present in `package.json`:** `@google/genai`, `dotenv`, `express`, `framer-motion`, and `lucide-react` are currently unimported inside `src/` (left untouched per policy not to remove/upgrade dependencies without justification during stabilization).
- **Bundle chunk size:** `vite build` reports a single main chunk (`~1.1 MB` un-gzipped) due to eagerly bundled workspaces; lazy-loading `MuseLibraryWorkspace` and `MuseEditorWorkspace` or manual chunk splitting can be evaluated during the integration phase once real SDKs are added.
- **Headless browser verification:** Playwright/Chromium is not installed in this container; visual layout verification relied on Tailwind breakpoint math, code inspection, TypeScript validation, production Vite build, and Vite SSR rendering across all 10 workspaces and overlays.

---

## F. Final Release Checklist
- [x] All primary workspaces open correctly (`Media`, `Library`, `Editor`).
- [x] All secondary workspaces are complete (`Download`, `Collection`, `Player`, `Inspiration`, `Assets`, `Brand`, `Analyze`, `Plan`, `Timeline`, `Export`).
- [x] Navigation works (rail, mobile bottom nav, secondary tabs, hash routes, back/forward, invalid route recovery).
- [x] No dead buttons remain in Muse workspaces.
- [x] All important frontend interactions work (`DropdownMenu`, Compare modals, Bookmarks, Rename/Add Ref, Multi-brand switcher, Plan reordering, Timeline split/trim/playhead).
- [x] Mock workflows are consistent (IDs, collections, attached assets/refs/brands verified via script).
- [x] Search and filters work (Global Search `/`, Collection filters/recent searches, Assets folders/favorites, Shortcuts filter empty state).
- [x] AI demo interface works (context inference, thinking, result preview, approve/reject, error/retry preview).
- [x] Task demo interface works (create, priority, pause, resume, cancel, retry, approve, timeline event history, reset demo).
- [x] Undo / Redo works where implemented (`Cmd/Ctrl+Z`, `Cmd/Ctrl+Shift+Z`, toast Undo button).
- [x] Accessibility issues addressed (semantic `<h1>` header landmark, `aria-label` on icon controls, focus restoration, Escape trapping, `prefers-reduced-motion`).
- [x] No critical console errors (only DEV-guarded `console.error` in `MuseErrorBoundary`).
- [x] TypeScript checks pass (`tsc --noEmit`).
- [x] Lint passes (`npm run lint` runs `tsc --noEmit`).
- [x] Production build passes (`npm run build`, zero `vite.config.ts` warnings).
- [x] Mock data relationships are valid (automated uniqueness & reference integrity check passed).
- [x] Existing Design System is preserved (tokens, `Outfit`, `font-tabular`, concentric squircles, pastel yellow CTA hierarchy, `Borderless`/`Outlined` & Light/Dark).
- [x] Handoff documentation is prepared (`docs/MUSE_INTEGRATION_HANDOFF.md`).
- [ ] **Responsive layouts visually screenshotted in a real browser** — breakpoints audited mathematically and header overflow bug (`768px–1023px`) fixed in `MuseShell.tsx`, **but no headless Chromium binary is installed here for screenshot capture across all 13 exact pixel widths**.
