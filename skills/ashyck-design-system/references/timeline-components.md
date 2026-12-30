# Timeline Components (`src/components/muse/timeline/*` & `timelineDemoData.ts`)

Not re-exported by `src/components/ds/index.ts`; import directly from `src/components/muse/timeline/*` and `src/data/timelineDemoData`.

---

## 1. Architecture Overview

`MuseTimelineEditor` orchestrates 5 dedicated child panels sharing a `TimelineDocumentState`:

1. **`TimelineTopToolbar.tsx`**: Project title badge, save status pill (`Saved` / `Unsaved`), preset loader (`TimelineDemoPresetId`: `'travel-film' | 'blank'`), Undo/Redo, Settings trigger, and Export trigger.
2. **`TimelineResourcePanel.tsx`**: Left collapsible panel with drag-to-scroll 8-tab category switcher (`media`, `audio`, `text`, `stickers`, `effects`, `transitions`, `filters`, `overlays`), live search (`SearchInput`), compact `MediaUploadZone` for local drops, Web Audio preview synthesis with live waveform sweep (`audio` tab), and draggable + click-to-insert (`+`) cards.
3. **`TimelinePreviewMonitor.tsx`**: Center stage rendering live composed canvas (`aspectRatio`, zoom fit, active clips at `playhead` with CSS filter/opacity/transform, animated text overlays & caption cues), transport play/pause/step buttons with `.tl-play-active` / `.tl-play-icon-pop` / `.tl-eq-bar`, and full-screen modal preview toggle.
4. **`TimelinePropertiesPanel.tsx`**: Right inspector adapting to current selection:
   - **Clip General**: Start time, duration, trim offsets, lock/duplicate/split/delete.
   - **Video / Image (`VideoClipProperties`)**: Opacity, scale, X/Y offset, rotation, speed (`0.25×`–`4×`), brightness/contrast/saturation/warmth/blur filters.
   - **Audio (`AudioClipProperties`)**: Volume (`0–200%`), fade in/out, mute toggle, pitch/ducking controls.
   - **Text (`TextClipProperties`)**: Caption copy, font size, fill/bg color, alignment, animation preset.
   - **FX (`FxClipProperties`)**: Effect intensity, blend/tint parameters, badge text.
   - **No Selection -> Project Settings (`TimelineProjectSettings`)**: Resolution (`1920x1080`, `1080x1920`, `1080x1080`, `3840x2160`), FPS (`24 | 30 | 60`), preview quality, timecode mode (`seconds | frames`), snap, magnetic timeline, waveforms/thumbnails toggles.
5. **`TimelineScriptsPanel.tsx`**: Synced script cue list (`TimelineScriptCue[]`) with click-to-seek, add/edit/delete cue controls, and empty-state recovery.
6. **`TimelineTracksPanel.tsx`**: Full coordinate-accurate timeline (`width = totalDuration * pxPerSecond`):
   - **Sticky Time Ruler & Playback Range:** Click/drag playhead scrubber (`#E16DCE`), draggable Range In/Out handles, and adaptive tick formatting (`formatTimecode`).
   - **Track Header Column:** Track type icon, Mute/Hide toggle, Lock toggle, and Floating `position: fixed; z-index: 120` options menu (Rename, Height `compact | default | expanded`, Move Up/Down, Duplicate Track, Delete Track).
   - **Clip Interactions:** Pointer drag move across compatible tracks (`isTrackCompatibleWithClip`), left/right trim (`trim-left` / `trim-right` with widened `before:-inset-x-1.5` hit targets), Snap toggle (`snapTimelineValue`), Magnetic gap closing (`closeTrackGaps`), Split tool (`S` or click when `tool === 'split'`), Multi-select (`Shift`/`Cmd`/`Ctrl` or `'multi'` tool), Drag-and-drop from `TimelineResourcePanel` (`application/x-muse-resource`), and Right-click floating context menu.
   - **Media Visuals:** Filmstrip thumbnail arrays for video/overlay clips (`showThumbnails`) and sampled bar waveforms for audio clips (`showWaveforms`).

---

## 2. Document Helpers (`src/data/timelineDemoData.ts`)

Pure immutable helpers used by `MuseTimelineEditor` and `TimelineTracksPanel`:
- `nextTimelineId(prefix)`
- `roundTime(val)` (precision rounding to prevent float drift)
- `formatTimecode(sec, fps, mode)`
- `getTimelineTotalDuration(doc)` (`Math.max(TIMELINE_MIN_DURATION, ...)`)
- `clampPlaybackRange(doc)`
- `isTrackCompatibleWithClip(trackType, clipKind)`
- `snapTimelineValue(value, targets, threshold)`
- `closeTrackGaps(clips, trackId)` (Magnetic ripple compaction)
- `splitClipAtTime(doc, clipId, time)`
- `trimClipBounds(clip, side, deltaSec)`
- `moveClipPosition(clip, targetStart, targetTrackId)`
- `deleteSelectedClips(doc, clipIds)`

---

## 3. Import & Export (`src/utils/timelineExport.ts`)

- **Real Browser Exports:**
  - `buildSrtFromTimeline` / `downloadSrtCaptions`: Generates real `.srt` caption file from `text` clips + script cues.
  - `buildVttFromTimeline` / `downloadVttCaptions`: Generates real `.vtt` WebVTT caption file.
  - `downloadProjectJson`: Downloads full `.muse.json` portable project snapshot (and `MuseTimelineEditor` also supports importing `.srt`/`.vtt`/`.muse.json` via File picker).
  - `exportTimelineToWebm`: Real offscreen `<canvas>` render loop using `canvas.captureStream(fps)` + `MediaRecorder` (`video/webm`) across all active video/image/overlay/text clips. **Limitation:** Visual tracks and captions only—does NOT mux audio streams yet.
