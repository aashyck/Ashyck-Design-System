import { useMemo, useState } from 'react';
import { SortVerticalIcon } from '@solar-icons/react/linear';
import { BrollClip, PASTEL_SWATCHES } from '../../data/studioData';
import {
  ABMediaComparison,
  AssetDetailsPanel,
  AssetGrid,
  AssetInspector,
  AssetItem,
  AssetList,
  AssetPicker,
  AudioPlayer,
  BrandReferencePreview,
  Button,
  ColorPalette,
  ColorPalettePreview,
  DesignStylePreview,
  DownloadProgress,
  DownloadQueueItem,
  DuplicateAssetIndicator,
  FileBrowser,
  FileDropzone,
  FileTypeIcon,
  FolderNode,
  FontPreview,
  FrameViewer,
  ImagePreview,
  ImportDialog,
  MediaGrid,
  MediaInfoPanel,
  MediaInspector,
  MediaItemData,
  MediaList,
  MediaPreview,
  MediaSource,
  MediaSourceCard,
  MediaVariantSelector,
  Moodboard,
  OriginalVsEditedPreview,
  ReferenceBoard,
  ReferenceItem,
  SourceHistory,
  SourceInformation,
  SourceSelector,
  SvgPreview,
  TypographySpecimen,
  VideoPlayer,
} from './index';
import { DocCard } from './DocCard';

export type Phase2Filter = 'all' | 'media' | 'playback' | 'sources' | 'assets' | 'references';

interface Phase2ShowcaseProps {
  section: Phase2Filter;
  query: string;
  brollClips: BrollClip[];
  onToast: (msg: string) => void;
}

const SOURCES: MediaSource[] = [
  { id: 'src-1', name: 'Studio Drive', type: 'Cloud storage', url: 'drive.studiopastel.app/broll', status: 'online', lastSynced: '2m ago', itemCount: 142 },
  { id: 'src-2', name: 'iPhone Camera Roll', type: 'Direct sync', url: 'local://camera-roll', status: 'degraded', lastSynced: '24m ago', itemCount: 68 },
  { id: 'src-3', name: 'Archive Vault', type: 'Cold backup', url: 'vault.studiopastel.app/2025', status: 'offline', lastSynced: '3d ago', itemCount: 410 },
];

const SOURCE_HISTORY = [
  { id: 'h1', event: 'Synced 12 new clips', detail: 'Studio Drive → B-roll Bank', time: '2m ago' },
  { id: 'h2', event: 'Detected 2 duplicate takes', detail: 'Flagged for review in Duplicates queue', time: '18m ago' },
  { id: 'h3', event: 'Metadata refreshed', detail: 'Updated 4K durations and aspect ratios', time: '1h ago' },
];

const FOLDERS: FolderNode[] = [
  {
    id: 'all',
    label: 'All Assets',
    count: 6,
    children: [
      { id: 'footage', label: 'B-roll Footage', count: 2 },
      { id: 'brand', label: 'Brand & SVG', count: 2 },
      { id: 'audio', label: 'Audio & Type', count: 2 },
    ],
  },
];

export function Phase2Showcase({ section, query, brollClips, onToast }: Phase2ShowcaseProps) {
  const q = query.trim().toLowerCase();
  const match = (cat: Exclude<Phase2Filter, 'all'>, kw: string) => {
    if (section !== 'all' && section !== cat) return false;
    if (!q) return true;
    return kw.toLowerCase().includes(q);
  };

  const mediaItems: MediaItemData[] = useMemo(
    () =>
      brollClips.slice(0, 3).map((c, idx) => ({
        id: c.id,
        title: c.title,
        src: c.image,
        duration: c.duration,
        resolution: c.resolution,
        fileSize: c.fileSize,
        fps: '30 fps',
        aspect: idx === 1 ? '4:5' : '9:16',
        recorded: c.recorded,
        favorite: c.favorite,
        status:
          idx === 0
            ? { label: 'Synced', tone: 'mint' as const }
            : idx === 1
              ? { label: 'Never used', tone: 'yellow' as const }
              : { label: 'In edit', tone: 'pink' as const },
      })),
    [brollClips],
  );

  const assetItems: AssetItem[] = useMemo(
    () => [
      { id: 'a1', name: 'matcha-cheers.mp4', kind: 'video', size: '42 MB', updated: '2m ago', dimensions: '1080×1920', src: brollClips[0]?.image, folderId: 'footage', license: 'Commercial · Studio original' },
      { id: 'a2', name: 'balcony-sunset.jpg', kind: 'image', size: '3.4 MB', updated: '18m ago', dimensions: '2400×1800', src: brollClips[2]?.image, duplicateCount: 2, folderId: 'footage', license: 'Commercial · Studio original' },
      { id: 'a3', name: 'studio-mark.svg', kind: 'svg', size: '12 KB', updated: '1h ago', dimensions: '64×64', folderId: 'brand', license: 'Internal brand asset' },
      { id: 'a4', name: 'Outfit-Variable.woff2', kind: 'font', size: '148 KB', updated: '2d ago', folderId: 'audio', license: 'SIL Open Font License' },
      { id: 'a5', name: 'lofi-intro-bed.wav', kind: 'audio', size: '8.2 MB', updated: '4d ago', folderId: 'audio', license: 'Royalty-free · Unlimited' },
      { id: 'a6', name: 'brand-palette.json', kind: 'doc', size: '4 KB', updated: 'Yesterday', folderId: 'brand', license: 'Internal design tokens' },
    ],
    [brollClips],
  );

  const referenceItems: ReferenceItem[] = useMemo(
    () =>
      brollClips.slice(0, 3).map((c, idx) => ({
        id: `ref-${c.id}`,
        title: idx === 0 ? 'Soft Daylight Framing' : idx === 1 ? 'Flat Studio Palette' : 'Editorial Desk Angle',
        source: idx === 0 ? 'Saved Reel' : idx === 1 ? 'Mood Collection' : 'FlyteSocial',
        src: c.image,
        tag: idx === 0 ? 'Lighting' : idx === 1 ? 'Color' : 'Composition',
        liked: idx === 0,
      })),
    [brollClips],
  );

  // Interactive states
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([mediaItems[0]?.id ?? '']);
  const [favMediaIds, setFavMediaIds] = useState<string[]>([mediaItems[0]?.id ?? '']);
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedFrame, setSelectedFrame] = useState(1);
  const [variantId, setVariantId] = useState('v-4k');
  const [selectedSourceId, setSelectedSourceId] = useState('src-1');
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>(['a1']);
  const [pickerIds, setPickerIds] = useState<string[]>(['a1', 'a3']);
  const [importOpen, setImportOpen] = useState(false);
  const [activeStyleId, setActiveStyleId] = useState('pastel');

  const toggleMediaSelect = (item: MediaItemData) => {
    setSelectedMediaIds((prev) => (prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]));
  };
  const toggleMediaFav = (id: string) => {
    setFavMediaIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const displayMedia = useMemo(() => {
    const withFav = mediaItems.map((m) => ({ ...m, favorite: favMediaIds.includes(m.id) }));
    return sortAsc ? withFav : [...withFav].reverse();
  }, [mediaItems, favMediaIds, sortAsc]);

  const activeSource = SOURCES.find((s) => s.id === selectedSourceId) ?? SOURCES[0];
  const activeAsset = assetItems.find((a) => selectedAssetIds.includes(a.id)) ?? assetItems[0];

  const hasMedia =
    match('media', 'media card grid list thumbnail preview metadata info inspector') ||
    match('media', 'comparison a/b original edited variant selector');
  const hasPlayback =
    match('playback', 'video player audio player controls timeline scrubber volume speed subtitle quality frame waveform');
  const hasSources =
    match('sources', 'source card selector information availability history download status progress queue');
  const hasAssets =
    match('assets', 'asset card grid list inspector file browser folder tree type icon dropzone import dialog properties font color palette svg image license duplicate picker details');
  const hasRefs =
    match('references', 'reference card grid moodboard board color swatch palette preview typography specimen design style brand');

  if (!hasMedia && !hasPlayback && !hasSources && !hasAssets && !hasRefs) return null;

  return (
    <div className="space-y-6">
      {/* 1. Media */}
      {hasMedia && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Media Display &amp; Comparison
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Composable thumbnails, multi-select grids, list rows, info inspectors, and interactive A/B comparison.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {match('media', 'media card grid list thumbnail preview metadata info inspector') && (
              <DocCard
                title="Media Card & Multi-Select Media Grid"
                description="Composes MediaThumbnail, Badge, MediaMetadata, Favorite action, and right-click ContextMenu."
                code={`<MediaGrid\n  items={mediaItems}\n  selectable\n  selectedIds={selectedIds}\n  onSelect={toggleSelect}\n  onToggleFavorite={toggleFav}\n/>`}
                docs={{
                  variants: 'MediaCard standalone or arranged inside MediaGrid / MediaList.',
                  sizes: 'Fluid responsive 1–3 column grid.',
                  props: 'items, selectedIds, selectable, onSelect, onToggleFavorite, onAction',
                  usage: 'Click any card to toggle multi-selection; right-click for quick actions.',
                  a11y: 'Keyboard selectable (Enter/Space) with aria-label on favorite toggles.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="flex-col items-stretch gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12px] text-[#60605E] dark:text-[#9898A3] font-tabular">
                    {selectedMediaIds.length} selected
                  </span>
                  <Button
                    size="sm"
                    variant="soft"
                    leftIcon={<SortVerticalIcon className="h-3.5 w-3.5" strokeWidth={1.8} />}
                    onClick={() => setSortAsc((v) => !v)}
                  >
                    Sort {sortAsc ? 'A–Z' : 'Z–A'}
                  </Button>
                </div>
                <MediaGrid
                  items={displayMedia}
                  selectable
                  selectedIds={selectedMediaIds}
                  onSelect={toggleMediaSelect}
                  onToggleFavorite={toggleMediaFav}
                  onAction={(action, item) => onToast(`${action}: "${item.title}"`)}
                />
              </DocCard>
            )}

            {match('media', 'media card grid list thumbnail preview metadata info inspector') && (
              <DocCard
                title="Media List, Preview & Inspector"
                description="Compact row layout paired with MediaPreview, MediaInfoPanel, and full MediaInspector."
                code={`<MediaList items={items} selectedIds={ids} onSelect={select} />\n<MediaInspector item={activeItem} onAction={handleAction} />`}
                docs={{
                  variants: 'MediaList row view, MediaPreview stage, MediaInspector sidebar.',
                  sizes: 'Responsive single-column stacking below lg.',
                  props: 'items, selectedIds, item, onSelect, onAction',
                  usage: 'Pair MediaList with MediaInspector in review workflows.',
                  a11y: 'Semantic <dl>/<dt>/<dd> metadata definitions with tabular numerals.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="items-stretch"
              >
                <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.9fr] gap-3.5 w-full">
                  <div className="space-y-3 min-w-0">
                    <MediaPreview item={displayMedia[0]} />
                    <MediaList
                      items={displayMedia}
                      selectedIds={selectedMediaIds.slice(0, 1)}
                      onSelect={(item) => setSelectedMediaIds([item.id])}
                    />
                    <MediaInfoPanel item={displayMedia[0]} />
                  </div>
                  <MediaInspector
                    item={displayMedia.find((m) => m.id === selectedMediaIds[0]) ?? displayMedia[0]}
                    onAction={(act) => onToast(`${act} triggered`)}
                  />
                </div>
              </DocCard>
            )}

            {match('media', 'comparison a/b original edited variant selector') && (
              <DocCard
                title="A/B Media Comparison, Original vs Edited & Variants"
                description="Drag the split line to compare grades live, view side-by-side frames, or swap export variants."
                code={`<ABMediaComparison originalSrc={src} />\n<OriginalVsEditedPreview src={src} />\n<MediaVariantSelector variants={variants} value={id} onChange={setId} />`}
                docs={{
                  variants: 'Interactive split-slider overlay, side-by-side comparison, radio variant selector.',
                  sizes: '16:9 / 4:3 fluid aspect containers.',
                  props: 'originalSrc, editedSrc, originalLabel, editedLabel, variants, value, onChange',
                  usage: 'Use A/B slider for subtle color/crop tweaks; side-by-side for major layout shifts.',
                  a11y: 'Slider backed by native <input type="range"> with descriptive aria-label.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="flex-col items-stretch gap-4"
              >
                <ABMediaComparison originalSrc={brollClips[0]?.image ?? ''} />
                <OriginalVsEditedPreview src={brollClips[2]?.image ?? brollClips[0]?.image ?? ''} />
                <MediaVariantSelector
                  value={variantId}
                  onChange={setVariantId}
                  variants={[
                    { id: 'v-4k', label: '4K Master', meta: '1080×1920 · 48 MB' },
                    { id: 'v-1080', label: 'Social HD', meta: '1080×1920 · 22 MB' },
                    { id: 'v-45', label: 'Feed Crop', meta: '1080×1350 · 19 MB' },
                  ]}
                />
              </DocCard>
            )}
          </div>
        </section>
      )}

      {/* 2. Playback */}
      {hasPlayback && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Playback &amp; Audio
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Video/audio players, scrubber, volume, playback speed, subtitles, quality selector, waveform, and frame strip.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <DocCard
              title="Video Player & Controls"
              description="Interactive player composing TimelineScrubber, VolumeControl, Speed, CC, and Quality selectors."
              code={`<VideoPlayer src={clip.image} title={clip.title} duration={38} />`}
              docs={{
                variants: 'Includes skip, play/pause, mute/volume, 0.5×–2× speed, CC toggle, 720p/1080p/4K.',
                sizes: '16:9 max-h-[250px] preview container.',
                props: 'src, title, duration',
                usage: 'Reuses IconButton, TimelineScrubber, VolumeControl, and compact segmented pickers.',
                a11y: 'aria-label on every control, aria-pressed on CC toggle, tabular timestamps.',
              }}
              onToast={onToast}
              className="lg:col-span-2"
              stageClassName="items-stretch"
            >
              <VideoPlayer src={brollClips[0]?.image ?? ''} title={brollClips[0]?.title ?? 'Preview'} />
            </DocCard>

            <DocCard
              title="Audio Player & Waveform Viewer"
              description="Playable track card with clickable pastel-pink progress waveform."
              code={`<AudioPlayer title="Lo-fi Intro Bed" artist="Studio Audio" duration={38} />`}
              docs={{
                variants: 'Interactive scrub bars with smooth elapsed/total time readout.',
                sizes: 'Full-width card, 56px waveform track.',
                props: 'title, artist, duration',
                usage: 'Use inside sound library previews and voiceover tracks.',
                a11y: 'Every waveform bar carries an accessible seek label.',
              }}
              onToast={onToast}
              stageClassName="items-stretch"
            >
              <AudioPlayer title="Lo-fi Intro Bed" artist="Studio Library · WAV" duration={38} />
            </DocCard>

            <DocCard
              title="Frame Viewer"
              description="Selectable horizontal strip of extracted video frames with timestamp chips."
              code={`<FrameViewer frames={frames} selectedIndex={idx} onSelect={setIdx} />`}
              docs={{
                variants: 'Active pastel-pink focus ring with tabular frame labels.',
                sizes: '96px thumbnails in horizontal scroll strip.',
                props: 'frames, selectedIndex, onSelect',
                usage: 'Ideal for cover-frame picking and scrub inspection.',
                a11y: 'Each frame is a focusable button element with descriptive alt text.',
              }}
              onToast={onToast}
              stageClassName="items-stretch"
            >
              <FrameViewer
                selectedIndex={selectedFrame}
                onSelect={(i) => {
                  setSelectedFrame(i);
                  onToast(`Selected frame #${i + 1}`);
                }}
                frames={brollClips.slice(0, 5).map((c, i) => ({
                  id: c.id,
                  label: `0:0${i * 2 + 1}`,
                  src: c.image,
                }))}
              />
            </DocCard>
          </div>
        </section>
      )}

      {/* 3. Source Management */}
      {hasSources && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Source Management
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Connected media providers, sync status indicators, activity history, and download queue items.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <DocCard
              title="Media Source Cards, Selector & Availability"
              description="Displays connected sources with online, slow sync, and offline indicators plus quick sync button."
              code={`<SourceSelector sources={sources} value={id} onChange={setId} />\n<MediaSourceCard source={source} selected onSync={sync} />`}
              docs={{
                variants: 'Availability: online, degraded, offline.',
                sizes: 'Fluid responsive card stack.',
                props: 'sources, value, onChange, source, selected, onSelect, onSync',
                usage: 'Pair status colors with clear text labels and icons for color-blind accessibility.',
                a11y: 'Uses role="radiogroup"/"radio" for SourceSelector.',
              }}
              onToast={onToast}
              className="lg:col-span-2"
              stageClassName="flex-col items-stretch gap-3"
            >
              <SourceSelector sources={SOURCES} value={selectedSourceId} onChange={setSelectedSourceId} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {SOURCES.map((src) => (
                  <MediaSourceCard
                    key={src.id}
                    source={src}
                    selected={src.id === selectedSourceId}
                    onSelect={setSelectedSourceId}
                    onSync={() => onToast(`Syncing ${src.name}...`)}
                  />
                ))}
              </div>
              <SourceInformation source={activeSource} />
            </DocCard>

            <DocCard
              title="Source History"
              description="Chronological sync and duplicate audit trail."
              code={`<SourceHistory entries={history} />`}
              docs={{
                variants: 'Compact divider-separated event list.',
                sizes: 'Full-width card container.',
                props: 'entries (id, event, detail, time)',
                usage: 'Keep entries crisp and human-readable.',
                a11y: 'Clear text contrast and tabular timestamps.',
              }}
              onToast={onToast}
              stageClassName="items-stretch"
            >
              <SourceHistory entries={SOURCE_HISTORY} />
            </DocCard>

            <DocCard
              title="Download Status, Progress & Queue"
              description="Queued, downloading, complete, and retryable failed transfer states."
              code={`<DownloadQueueItem title="hook-4k.mp4" size="48 MB" progress={64} state="downloading" />`}
              docs={{
                variants: 'queued, downloading, done, failed (with Retry action).',
                sizes: 'Compact full-width queue rows.',
                props: 'title, size, progress, state, onRetry',
                usage: 'Show inline progress bar only on active transfers.',
                a11y: 'Reuses ProgressBar with role="progressbar".',
              }}
              onToast={onToast}
              stageClassName="flex-col items-stretch gap-2.5"
            >
              <DownloadProgress label="Batch import (2 of 3)" percent={66} sizeLabel="112 MB / 168 MB" />
              <DownloadQueueItem title="matcha-cheers-4k.mp4" size="42 MB" progress={64} state="downloading" />
              <DownloadQueueItem title="balcony-sunset.mov" size="28 MB" progress={100} state="done" />
              <DownloadQueueItem title="archive-raw.zip" size="98 MB" progress={0} state="failed" onRetry={() => onToast('Retrying download...')} />
            </DocCard>
          </div>
        </section>
      )}

      {/* 4. Asset Management */}
      {hasAssets && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Asset Management
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Reusable asset cards, folder tree browser, dropzone, import dialog, previews, license info, and picker.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <DocCard
              title="Asset Card, Grid, List & Duplicate Indicator"
              description="Multi-type creative asset grid with FileTypeIcon, duplicate badge, selection, and ContextMenu."
              code={`<AssetGrid assets={assets} selectedIds={ids} onSelect={toggle} />\n<AssetList assets={assets} selectedIds={ids} onSelect={toggle} />`}
              docs={{
                variants: 'AssetCard, AssetGrid, AssetList, FileTypeIcon (image/video/audio/svg/font/doc).',
                sizes: '2–4 column responsive grid.',
                props: 'assets, selectedIds, onSelect, onAction',
                usage: 'Toggle between Grid for visual browsing and List for quick metadata scanning.',
                a11y: 'Every card is a focusable button with keyboard and right-click context actions.',
              }}
              onToast={onToast}
              className="lg:col-span-2"
              stageClassName="flex-col items-stretch gap-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                {(['image', 'video', 'audio', 'svg', 'font', 'doc'] as const).map((k) => (
                  <FileTypeIcon key={k} kind={k} />
                ))}
                <DuplicateAssetIndicator count={3} />
              </div>
              <AssetGrid
                assets={assetItems.slice(0, 4)}
                selectedIds={selectedAssetIds}
                onSelect={(a) => setSelectedAssetIds((p) => (p.includes(a.id) ? p.filter((x) => x !== a.id) : [...p, a.id]))}
                onAction={(act, a) => onToast(`${act}: ${a.name}`)}
              />
              <AssetList
                assets={assetItems.slice(0, 3)}
                selectedIds={selectedAssetIds}
                onSelect={(a) => setSelectedAssetIds([a.id])}
              />
            </DocCard>

            <DocCard
              title="File Browser, Folder Tree & Asset Inspector"
              description="Expandable folder hierarchy paired with searchable file list, properties, and license panel."
              code={`<FileBrowser folders={folders} assets={assets} onSelectAsset={setActive} />\n<AssetInspector asset={active} />`}
              docs={{
                variants: 'Nested expandable FolderTree + AssetInspector + AssetDetailsPanel.',
                sizes: '210px sidebar + fluid browser pane.',
                props: 'folders, assets, onSelectAsset, asset, onUse',
                usage: 'Keep folder nesting shallow (2–3 levels max).',
                a11y: 'Expand/collapse buttons expose clear aria-label descriptions.',
              }}
              onToast={onToast}
              className="lg:col-span-2"
              stageClassName="items-stretch"
            >
              <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.85fr] gap-3.5 w-full">
                <div className="space-y-3 min-w-0">
                  <FileBrowser
                    folders={FOLDERS}
                    assets={assetItems}
                    onSelectAsset={(a) => setSelectedAssetIds([a.id])}
                  />
                  <AssetDetailsPanel asset={activeAsset} />
                </div>
                <AssetInspector asset={activeAsset} onUse={(a) => onToast(`Inserted ${a.name}`)} />
              </div>
            </DocCard>

            <DocCard
              title="File Dropzone & Import Dialog"
              description="Drag-and-drop upload surface plus modal import workflow."
              code={`<FileDropzone onFiles={(names) => stage(names)} />\n<ImportDialog open={open} onClose={close} onImport={handleImport} />`}
              docs={{
                variants: 'Inline FileDropzone and modal ImportDialog.',
                sizes: 'Full-width dashed drop target.',
                props: 'onFiles, open, onClose, onImport',
                usage: 'Provide both click-to-browse and drag-and-drop affordances.',
                a11y: 'Keyboard accessible dropzone (Enter/Space triggers file chooser).',
              }}
              onToast={onToast}
              stageClassName="flex-col items-stretch gap-3"
            >
              <FileDropzone onFiles={(names) => onToast(`Staged ${names.length} file(s)`)} />
              <Button variant="pastel" size="sm" onClick={() => setImportOpen(true)}>
                Open Import Dialog
              </Button>
            </DocCard>

            <DocCard
              title="Font, Color Palette, SVG & Image Previews"
              description="Specialized preview cards for non-video creative assets."
              code={`<FontPreview family="Outfit" />\n<ColorPalette name="Pastel Brand" colors={hexes} />\n<SvgPreview />\n<ImagePreview src={src} alt="Cover" />`}
              docs={{
                variants: 'Typography, color strip, vector SVG mark, and image frame previews.',
                sizes: 'Responsive card layouts.',
                props: 'family, sample, name, colors, onPick, label, src, alt',
                usage: 'Keep previews crisp and free of unnecessary overlays.',
                a11y: 'Color swatches expose copy aria-labels; SVG and images include labels/alt text.',
              }}
              onToast={onToast}
              stageClassName="flex-col items-stretch gap-3"
            >
              <FontPreview />
              <ColorPalette
                name="Studio Pastel Accents"
                colors={PASTEL_SWATCHES.map((s) => s.hex)}
                onPick={(hex) => onToast(`Picked ${hex}`)}
              />
              <div className="flex flex-wrap items-center gap-3">
                <SvgPreview />
                <ImagePreview src={brollClips[0]?.image ?? ''} alt="Desk Take" />
              </div>
            </DocCard>

            <DocCard
              title="Asset Picker"
              description="Filterable multi-select asset chooser by file kind."
              code={`<AssetPicker assets={assets} selectedIds={ids} onToggle={toggle} />`}
              docs={{
                variants: 'Kind filters: all, image, video, audio, svg, font.',
                sizes: '4-column compact grid on desktop.',
                props: 'assets, selectedIds, onToggle',
                usage: 'Embed inside modals or inspector panels when attaching assets.',
                a11y: 'Selected state signaled by pastel ring and check icon.',
              }}
              onToast={onToast}
              className="lg:col-span-2"
              stageClassName="items-stretch"
            >
              <AssetPicker
                assets={assetItems.slice(0, 4)}
                selectedIds={pickerIds}
                onToggle={(id) => setPickerIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))}
              />
            </DocCard>
          </div>
        </section>
      )}

      {/* 5. Creative References */}
      {hasRefs && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Creative References
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Moodboards, reference boards, color palettes, typography specimens, style previews, and brand locks.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <DocCard
              title="Color Palette Preview & Swatches"
              description="Named pastel swatch cards with hex readouts and active selection feedback."
              code={`<ColorPalettePreview title="Studio Pastel" swatches={PASTEL_SWATCHES} onPick={copy} />`}
              docs={{
                variants: 'Individual ColorSwatch tiles or grouped ColorPalettePreview.',
                sizes: '96px × 56px squircle swatch chips.',
                props: 'title, swatches, onPick',
                usage: 'Reuse exact tokens from studioData.ts to stay strictly aligned.',
                a11y: 'All swatches are interactive buttons with high-contrast hex text.',
              }}
              onToast={onToast}
              className="lg:col-span-2"
              stageClassName="items-stretch"
            >
              <ColorPalettePreview
                title="Studio Pastel Brand Tokens"
                swatches={[...PASTEL_SWATCHES]}
                onPick={(hex) => onToast(`Copied ${hex}`)}
              />
            </DocCard>

            <DocCard
              title="Typography Specimen, Style & Brand Preview"
              description="Editorial type scale card, selectable visual preset card, and brand lockup card."
              code={`<TypographySpecimen label="Display" spec="Outfit · 24px / 700" sample="Studio Pastel" />\n<DesignStylePreview name="Soft Daylight" colors={hexes} />\n<BrandReferencePreview brand="Studio Pastel" tagline="..." />`}
              docs={{
                variants: 'Static specimen cards and selectable DesignStylePreview.',
                sizes: 'Full-width responsive stacking.',
                props: 'label, spec, sample, name, description, colors, brand, tagline',
                usage: 'Group together when presenting project art direction.',
                a11y: 'Strong contrast ratios across both Light and Dark themes.',
              }}
              onToast={onToast}
              className="lg:col-span-2"
              stageClassName="flex-col items-stretch gap-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <TypographySpecimen label="Display Heading" spec="Outfit · 24px / Bold" sample="Calm, crisp studio clarity" />
                <BrandReferencePreview brand="Studio Pastel" tagline="Soft pastel editorial video & UI system" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <DesignStylePreview
                  name="Soft Daylight"
                  description="Pure white flat cards on warm off-white backdrop."
                  colors={['#EFEFED', '#FFFFFF', '#F9B4ED', '#EAF468']}
                  selected={activeStyleId === 'pastel'}
                  onSelect={() => setActiveStyleId('pastel')}
                />
                <DesignStylePreview
                  name="Dark Studio"
                  description="Low-glare charcoal panels with luminous pastel keys."
                  colors={['#070709', '#141418', '#F7C6EE', '#EDF485']}
                  selected={activeStyleId === 'dark'}
                  onSelect={() => setActiveStyleId('dark')}
                />
              </div>
            </DocCard>

            <DocCard
              title="Moodboard & Reference Board"
              description="Collage moodboard with palette strip and saveable ReferenceCard grid."
              code={`<Moodboard title="Spring Launch" images={imgs} palette={hexes} />\n<ReferenceBoard title="Saved Inspo" items={items} />`}
              docs={{
                variants: 'Asymmetric 3-photo Moodboard + interactive ReferenceBoard with heart save.',
                sizes: 'Responsive 1–3 column reference grid.',
                props: 'title, images, palette, items, onSelect',
                usage: 'Keep moodboards focused on 3 curated hero frames per board.',
                a11y: 'Keyboard-accessible cards and descriptive save button labels.',
              }}
              onToast={onToast}
              className="lg:col-span-2"
              stageClassName="flex-col items-stretch gap-3"
            >
              <Moodboard
                title="Morning Studio Direction"
                images={brollClips.slice(0, 3).map((c) => c.image)}
                palette={['#F7C6EE', '#EDF485', '#BDE7C8', '#B0E0F7']}
              />
              <ReferenceBoard
                title="Visual Reference Board"
                items={referenceItems}
                onSelect={(r) => onToast(`Opened "${r.title}"`)}
              />
            </DocCard>
          </div>
        </section>
      )}

      <ImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={(names) => onToast(`Imported ${names.length} asset(s)`)}
      />
    </div>
  );
}
