# Muse Space Integration & Real vs Demo Boundaries

Verified against `src/App.tsx`, `src/utils/workspaceStorage.ts`, `src/utils/timelineExport.ts`, `server.ts`, `docs/MUSE_INTEGRATION_HANDOFF.md`, and `src/components/muse/*`.

---

## 1. Application Routing & Global State (`src/App.tsx`)

- **Hash Navigation:** Routes hash URLs `#/<primary>/<tab>` (`#/media/collection`, `#/media/download`, `#/media/player`, `#/library/inspiration`, `#/library/assets`, `#/library/brand`, `#/editor/analyze`, `#/editor/plan`, `#/editor/timeline`, `#/editor/export`, `#/components`, `#/design-system`). Invalid routes render `<MuseStateNotice kind="error" />` without breaking state.
- **Workspaces Integrated with DS Modules:**
  - `MuseMediaWorkspace`: Uses `Sources`, `Media`, `MediaUploadZone`, `Overlays`, and `Inputs`.
  - `MuseLibraryWorkspace`: Uses `Inspiration`, `CreativeAssets`, `Brand`, `Assets`, `CreativeShared`, and `Overlays`.
  - `MuseEditorWorkspace`: Uses `MuseTimelineEditor`, `ResourcePickers`, `Tasks`, `CreativeShared`, `Brand`, `Inspiration`, and `timelineExport`.
- **Global Error Recovery:** Wrapped in outer and per-route `<MuseErrorBoundary />` instances.

---

## 2. Persistence (`src/utils/workspaceStorage.ts`)

1. **`localStorage['muse-space-workspace-v1']` (`PersistedWorkspaceState`):**
   - Stores `version: 1`, `theme`, `primary`, `mediaTab`, `libraryTab`, `editorTab`, `projects: MuseProject[]`, `activeProjectId`, `uploadedClips` (sanitized—blob URLs stripped via `sanitizeClipForStorage()` and re-hydrated via `hasLocalBlob`), `removedSeedClipIds`, `favoriteClipIds`, `recentMediaIds`, `clipEdits`, `bookmarksByClip`, `cloudMap`, `downloadJobs`, `libraryAssets`, `boards`, `brands`, and `attachedAssetNames`.
   - Debounced automatic save (`~260ms`) in `src/App.tsx` with visual fallback safety if quota exceeds.
2. **IndexedDB (`muse-space-media-db`, store `'mediaBlobs'`):**
   - Stores raw binary `File`/`Blob` objects dropped into `MediaUploadZone` (`saveLocalMediaBlob`, `getLocalMediaBlob`, `deleteLocalMediaBlob`).
   - On reload, `App.tsx` re-hydrates fresh `URL.createObjectURL(blob)` references for clips with `hasLocalBlob: true`.
3. **Media Ingestion (`ingestLocalMediaFile`):**
   - Probes real `<video>` duration, pixel resolution, and extracts first-frame JPEG poster `posterDataUrl`; probes real `<audio>` duration and builds SVG waveform placeholder (`buildAudioPlaceholderDataUrl`); probes real `<img>` dimensions.

---

## 3. Express Backend (`server.ts`)

- Runs Express on `PORT = 3000` (mounting `vite.middlewares` in dev and serving `dist/` in production).
- **`GET /api/health`**: Returns `{ status: 'ok' }`.
- **`POST /api/media-inspect`**: Accepts `{ url }`, validates `http:`/`https:`, runs SSRF checks (`isBlockedIp` blocking IPv4/IPv6 loopback, link-local, RFC1918 private, CGNAT,ULA, multicast + `dns.lookup` verification), fetches HTML (`8s` timeout, `1.5MB` cap), and extracts real oEmbed + OpenGraph / Twitter meta tags + favicon.

---

## 4. Truthfulness Table: Real vs UI-Only / Simulated

| Feature | Status | Implementation Detail |
|---|---|---|
| Local file drag-and-drop & playback | **REAL** | `MediaUploadZone` + IndexedDB + `<video>`/`<audio>` blob URLs |
| Workspace auto-save & reload recovery | **REAL** | `localStorage['muse-space-workspace-v1']` + IndexedDB |
| Multi-project Create/Rename/Duplicate/Delete | **REAL** | `ProjectSwitcher` + per-project `TimelineDocumentState` |
| Paste-URL metadata fetch (`Inspect URL`) | **REAL (with fallback)** | Hits `POST /api/media-inspect`; gracefully degrades to demo URL inspect if network/target blocks scraping |
| Timeline editing (drag/trim/split/snap/undo) | **REAL** | `TimelineTracksPanel` + `timelineDemoData` pure transforms |
| Captions `.srt` / `.vtt` / `.muse.json` export & import | **REAL** | Pure client serialization + blob file download |
| Browser WebM timeline render export | **REAL (Visual only)** | `canvas.captureStream` + `MediaRecorder`; does **not** mix audio tracks yet |
| URL Download Queue progress (`0% -> 100%`) | **UI-ONLY / MOCK** | `setInterval` ticker animating state; no remote video bytes downloaded |
| `MuseAiSheet` chat responses | **UI-ONLY / MOCK** | `buildMockAiResponse()` context-aware template responses (no LLM API call) |
| `AIPhotoEditingPanel` | **UI-ONLY / MOCK** | Applies curated `PhotoAdjustments` recipes after simulated timer |
| `ImageExportPanel` | **UI-ONLY / MOCK** | Estimates file size (`estimateExportKb`) + modal preview; does not encode downloadable PNG/JPG/WebP files yet |
| `MuseTasksSheet` jobs | **UI-ONLY / MOCK** | Client-side timer progress simulation |
| `ToolsAndResources` telemetry | **UI-ONLY (Optional Props)** | Renders neutral unavailable notices unless host supplies a real `ResourceSnapshot` |
