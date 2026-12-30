# Media & Sources Components (`Media.tsx`, `Sources.tsx`, `MediaUploadZone.tsx`)

---

## 1. Media Data Model (`MediaItemData` in `src/components/ds/Media.tsx`)

```ts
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
  description?: string;
  sourceName?: string;
  sourceDomain?: string;
  sourceColor?: string;
  cloudSaved?: boolean;
}
```
Notice the source & cloud attribution fields (`sourceName`, `sourceDomain`, `sourceColor`, `cloudSaved`) displayed as favicons/domain chips and cloud badges below cards.

---

## 2. Media Cards, Grids, Lists & Inspectors (`src/components/ds/Media.tsx`)

| Component | Key Props | Highlights |
|---|---|---|
| `MediaThumbnail` | `src`, `alt`, `aspectRatio?`, `duration?`, `badge?`, `playing?`, `onClick?`, `onPlayClick?` | Uses `.card-lift-img` zoom on hover; `.ds-play-ring-pulse` + `.ds-play-preview-btn` animated play overlay; supports `16:9`, `9:16`, `1:1`, `4:5` |
| `MediaMetadata` | `resolution?`, `size?`, `aspectRatio?`, `createdAt?`, `tags?` | Compact tabular-num specs strip |
| `MediaCard` | `item: MediaItemData`, `selected?`, `selectable?`, `onSelect?`, `onOpen?`, `onPlay?`, `onEdit?`, `onToggleFavorite?`, `onToggleCloud?` | `.card-lift` surface with favicon/domain pill, cloud-saved toggle, edit button, favorite heart, and multi-select toggle |
| `MediaGrid` | `items`, `columns?`, `renderEmpty?`, plus card callbacks | Responsive Bento grid accommodating mixed `16:9`, `9:16`, `1:1` aspect cards |
| `MediaList` | `items`, `selectedIds?`, `onSelect?`, `onOpen?`, `onToggleFavorite?` | High-density list rows with mini thumbnails and actions |
| `MediaPreview` | `item`, `playing?`, `muted?`, `aspectRatio?` | Stage container previewing image, animated clip, or audio wave poster |
| `MediaInfoPanel` / `MediaInspector` | `item`, `onRename?`, `onToggleCloud?`, `onAttach?`, `onOpenPlayer?` | Inspector sidebar displaying dimensions, aspect, source origin, cloud sync status & quick actions |

---

## 3. Playback, Waveform & A/B Comparison (`Media.tsx`)

- **`TimelineScrubber`**: Interactive seek slider (`currentTime`, `duration`, `bookmarks?: { time: number; label?: string }[]`, `onSeek`) displaying bookmark pins and tabular timecode.
- **`VolumeControl`**: Mute toggle + smooth inline slider (`volume: 0..1`, `muted`, `onVolumeChange`, `onToggleMute`).
- **`PlaybackSpeedSelector`**: Dropdown/segmented `0.5× | 0.75× | 1× | 1.25× | 1.5× | 2×`.
- **`SubtitleControl`** & **`QualitySelector`**: Subtitle toggle/track switcher and adaptive quality switcher (`Auto`, `2160p 4K`, `1080p HD`, `720p`).
- **`PlayerControls`**: Full transport bar uniting Play/Pause, `-5s` / `+5s` skip, `TimelineScrubber`, `VolumeControl`, `PlaybackSpeedSelector`, `SubtitleControl`, `QualitySelector`, and Fullscreen toggle.
- **`WaveformViewer`**: Multi-bar SVG/flex waveform (`bars: number[]`, `progress: number` `0..1`, `onSeek?`, `accentColor?`).
- **`VideoPlayer`**: Real `<video>` player when `src` is present (e.g. uploaded local blob URL), falling back gracefully to poster frame + synthetic playback timer preview for bundled `.jpg` mock items.
- **`AudioPlayer`**: Supports real HTML `<audio>` for local audio blobs or synthetic timer scrubbing with `WaveformViewer`.
- **`FrameViewer`**: Frame-by-frame stepping (`fps`, `currentFrame`, `totalFrames`, `-1f` / `+1f`).
- **`ABMediaComparison`** & **`OriginalVsEditedPreview`** & **`MediaVariantSelector`**: Split handle / side-by-side / variant comparison stages (`leftSrc`, `rightSrc`, `leftFilter?`, `rightFilter?`, `leftLabel?`, `rightLabel?`).

---

## 4. Sources, Download Queue UI & Local Upload (`Sources.tsx`, `MediaUploadZone.tsx`)

- **`Sources.tsx`:**
  - `SourceAvailabilityIndicator`: `available` (`mint`), `slow` (`peach`), `offline` (`danger`).
  - `MediaSourceCard`: Provider card showing domain/protocol, synced asset count, latency/availability badge, and manual Sync trigger.
  - `SourceSelector`: Multi-chip destination picker (`Studio Camera Roll`, `YouTube Reference Feed`, `Desktop Archive Volume`).
  - `SourceInformation` & `SourceHistory`: Tabular sync metadata & historical sync log rows.
  - `DownloadStatus`, `DownloadProgress`, `DownloadQueueItem`: Download queue card featuring thumbnail preview, URL, quality/format specs, **animated gradient `.ds-progress-gradient` progress bar**, Play/Pause/Retry/Delete/Open-in-Collection buttons.
- **`MediaUploadZone.tsx` (`src/components/muse/MediaUploadZone.tsx`):**
  - Genuine HTML5 Drag-and-Drop + `<input type="file" accept="video/*,audio/*,image/*" multiple />` ingestion zone. Supports `compact` mode (used directly inside `TimelineResourcePanel`) and standard card mode (used inside `MuseMediaWorkspace` Collection/Download views).
  - Feeds `ingestLocalMediaFile()` in `src/utils/workspaceStorage.ts` which writes raw `File` blobs into **IndexedDB** (`muse-space-media-db`) and probes real duration/dimensions/poster frame.
- **URL Inspection Endpoint (`server.ts` `POST /api/media-inspect`):**
  - Fetches real oEmbed / OpenGraph / Twitter Card metadata for pasted `http://` / `https://` URLs with SSRF protection (blocks loopback/private/link-local CIDRs and DNS lookups). If network fetch is blocked or unavailable, `MuseMediaWorkspace` degrades cleanly to an offline demo inspection fallback.
  - Note: Queue download timers (`Active` -> `0%..100%`) are simulated UI previews—remote video bytes are not downloaded or transcoded in `server.ts`.
