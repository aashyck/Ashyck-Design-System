import React, { useEffect, useMemo, useState } from 'react';
import {
  AddCircleIcon,
  Folder2Icon,
  ListIcon,
  Pen2Icon,
  TransferHorizontalIcon,
  UploadMinimalisticIcon,
  Widget4Icon,
} from '@solar-icons/react/linear';
import type { BrollClip } from '../../data/studioData';
import {
  ASSET_FOLDERS,
  AssetFolderId,
  DemoBrandProfile,
  DemoCreativeAsset,
  DemoInspirationBoard,
  createInitialAssets,
  createInitialBrandProfiles,
  createInitialInspirationBoards,
} from '../../data/museMockData';
import { Badge } from '../ds/DataDisplay';
import { Button, IconButton } from '../ds/Button';
import { Input, SearchInput, Select } from '../ds/Inputs';
import { Tabs } from '../ds/Layout';
import { ConfirmDialog, Modal } from '../ds/Overlays';
import { ImportDialog } from '../ds/Assets';
import {
  AIInsightCard,
  ColorExtractionPreview,
  CreativeReference,
  InspirationBoard,
  ReferenceComparison,
  ReferenceCollection,
  TypographyDetectionPreview,
} from '../ds/Inspiration';
import {
  AssetCategory,
  AssetCollection,
  AssetMenuActionKind,
  AssetQuickView,
  AssetSelectionBar,
  CreativeAssetGrid,
  CreativeAssetInspector,
  CreativeAssetItem,
  CreativeAssetListItem,
  CreativeAssetPreview,
  EXTENDED_ASSET_META,
} from '../ds/CreativeAssets';
import {
  BrandActivity,
  BrandBeforeAfterPreview,
  BrandColorPalette,
  BrandConsistencyResult,
  BrandDoDont,
  BrandOverviewCard,
  BrandProfile,
  BrandRuleCard,
  BrandVersionHistory,
  FontFamilyCard,
  GuidelineCard,
  IncorrectLogoUsageExamples,
  LineHeightAndTrackingPreview,
  LogoClearSpacePreview,
  LogoMinimumSizePreview,
  LogoPreview,
  LogoUsageRules,
  LogoVariantId,
  LogoVariantSelector,
  TypographyScale,
  ApprovalRequest,
} from '../ds/Brand';
import { ApprovalIndicator, ApprovalStatus, CreativeMetadata, CreativeVersionEntry } from '../ds/CreativeShared';
import { MuseStateNotice } from './MuseStateNotice';
import { isEditableTarget } from './MuseGlobalModals';

export type LibraryTab = 'inspiration' | 'assets' | 'brand';

function detectAssetKind(fileName: string): CreativeAssetItem['kind'] {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'].includes(ext)) return 'image';
  if (['mp4', 'mov', 'webm', 'mkv'].includes(ext)) return 'video';
  if (['wav', 'mp3', 'm4a', 'aac', 'flac'].includes(ext)) return 'audio';
  if (['woff', 'woff2', 'ttf', 'otf'].includes(ext)) return 'font';
  if (ext === 'svg') return 'svg';
  if (ext === 'psd') return 'psd';
  if (ext === 'ai') return 'ai';
  if (ext === 'fig') return 'fig';
  if (ext === 'pdf') return 'pdf';
  return 'other';
}

function parseApproxBytes(size?: string): number {
  if (!size) return 0;
  const m = size.match(/([\d.]+)\s*(KB|MB|GB)/i);
  if (!m) return 0;
  const n = Number.parseFloat(m[1]);
  const unit = m[2].toUpperCase();
  if (unit === 'GB') return n * 1024 * 1024;
  if (unit === 'MB') return n * 1024;
  return n;
}

function validateReferenceUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return 'Please enter an image URL.';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'Only http:// and https:// URLs are supported.';
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return 'Enter a valid web hostname (e.g. https://images.unsplash.com/...).';
    }
    return null;
  } catch {
    return 'Enter a valid URL starting with https:// or http://.';
  }
}

export function MuseLibraryWorkspace({
  tab,
  brollClips,
  selectedAssetId,
  sharedAssets,
  onSharedAssetsChange,
  boards: controlledBoards,
  onBoardsChange,
  activeBoardId: controlledBoardId,
  onActiveBoardChange,
  brands: controlledBrands,
  onBrandsChange,
  activeBrandId: controlledBrandId,
  onActiveBrandChange,
  brandProfile: controlledBrand,
  onBrandProfileChange,
  logoVariant: controlledLogoVariant,
  onLogoVariantChange,
  onSelectAsset,
  onUseAssetInEditor,
  onRecordUndoSnapshot,
  shortcutsDisabled = false,
  onToast,
}: {
  tab: LibraryTab;
  brollClips: BrollClip[];
  selectedAssetId: string | null;
  sharedAssets?: DemoCreativeAsset[];
  onSharedAssetsChange?: React.Dispatch<React.SetStateAction<DemoCreativeAsset[]>>;
  boards?: DemoInspirationBoard[];
  onBoardsChange?: React.Dispatch<React.SetStateAction<DemoInspirationBoard[]>>;
  activeBoardId?: string;
  onActiveBoardChange?: (id: string) => void;
  brands?: DemoBrandProfile[];
  onBrandsChange?: React.Dispatch<React.SetStateAction<DemoBrandProfile[]>>;
  activeBrandId?: string;
  onActiveBrandChange?: (id: string) => void;
  brandProfile?: DemoBrandProfile;
  onBrandProfileChange?: React.Dispatch<React.SetStateAction<DemoBrandProfile>>;
  logoVariant?: LogoVariantId;
  onLogoVariantChange?: (v: LogoVariantId) => void;
  onSelectAsset: (id: string | null) => void;
  onUseAssetInEditor: (name: string) => void;
  onRecordUndoSnapshot?: (label: string) => void;
  shortcutsDisabled?: boolean;
  onToast: (msg: string) => void;
}) {
  /* Inspiration state */
  const [localBoards, setLocalBoards] = useState<DemoInspirationBoard[]>(() =>
    createInitialInspirationBoards(brollClips),
  );
  const boards = controlledBoards ?? localBoards;
  const setBoards = onBoardsChange ?? setLocalBoards;

  const [localBoardId, setLocalBoardId] = useState(boards[0]?.id ?? 'board-autumn');
  const activeBoardId = controlledBoardId ?? localBoardId;
  const setActiveBoardId = onActiveBoardChange ?? setLocalBoardId;

  const [groupedRefIdsByBoard, setGroupedRefIdsByBoard] = useState<Record<string, string[]>>({});
  const [newBoardOpen, setNewBoardOpen] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [renameBoardOpen, setRenameBoardOpen] = useState(false);
  const [renameBoardTitle, setRenameBoardTitle] = useState('');
  const [inspoViewState, setInspoViewState] = useState<'ready' | 'loading' | 'empty'>('ready');
  const [addRefOpen, setAddRefOpen] = useState(false);
  const [addRefMode, setAddRefMode] = useState<'studio' | 'url'>('studio');
  const [addRefPresetClipId, setAddRefPresetClipId] = useState<string>(brollClips[0]?.id ?? '');
  const [addRefTitle, setAddRefTitle] = useState('');
  const [addRefCategory, setAddRefCategory] = useState('Framing');
  const [addRefTags, setAddRefTags] = useState('daylight, editorial');
  const [addRefUrl, setAddRefUrl] = useState('');
  const [addRefUrlError, setAddRefUrlError] = useState<string | null>(null);
  const [compareRefs, setCompareRefs] = useState<[CreativeReference, CreativeReference] | null>(null);

  /* Assets state */
  const [localAssets, setLocalAssets] = useState<DemoCreativeAsset[]>(() =>
    createInitialAssets(brollClips),
  );
  const assets = sharedAssets ?? localAssets;
  const setAssets = onSharedAssetsChange ?? setLocalAssets;

  const [assetFolder, setAssetFolder] = useState<AssetFolderId>('all');
  const [assetSearch, setAssetSearch] = useState('');
  const [assetCat, setAssetCat] = useState<'all' | 'media' | 'design' | 'favorites' | 'duplicates'>('all');
  const [assetSort, setAssetSort] = useState<'name' | 'kind' | 'size'>('name');
  const [assetView, setAssetView] = useState<'grid' | 'list'>('grid');
  const [assetViewState, setAssetViewState] = useState<'ready' | 'loading' | 'error'>('ready');
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([]);
  const [quickAsset, setQuickAsset] = useState<DemoCreativeAsset | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [collectionPickerOpen, setCollectionPickerOpen] = useState(false);
  const [moveTargetIds, setMoveTargetIds] = useState<string[]>([]);
  const [moveDestination, setMoveDestination] = useState<Exclude<AssetFolderId, 'all'>>('brand-media');
  const [singleRemoveAssetTarget, setSingleRemoveAssetTarget] = useState<DemoCreativeAsset | null>(null);
  const [compareAssets, setCompareAssets] = useState<[DemoCreativeAsset, DemoCreativeAsset] | null>(null);
  const [assetCollections, setAssetCollections] = useState([
    { id: 'col-launch', name: 'Launch Campaign', count: 4 },
    { id: 'col-social', name: 'Vertical Reels Kit', count: 3 },
    { id: 'col-brand', name: 'Brand Masters', count: 5 },
  ]);

  /* Brand state */
  const [localBrands, setLocalBrands] = useState<DemoBrandProfile[]>(createInitialBrandProfiles);
  const brands = controlledBrands ?? (controlledBrand ? [controlledBrand] : localBrands);
  const [localBrandId, setLocalBrandId] = useState(brands[0]?.id ?? 'brand-muse-v24');
  const activeBrandId = controlledBrandId ?? localBrandId;
  const setActiveBrandId = onActiveBrandChange ?? setLocalBrandId;

  const activeBrand = brands.find((b) => b.id === activeBrandId) ?? brands[0];
  const updateActiveBrand = (updater: (prev: DemoBrandProfile) => DemoBrandProfile) => {
    if (onBrandsChange) {
      onBrandsChange((prev) => prev.map((b) => (b.id === activeBrand.id ? updater(b) : b)));
    } else if (onBrandProfileChange && controlledBrand) {
      onBrandProfileChange(updater);
    } else {
      setLocalBrands((prev) => prev.map((b) => (b.id === activeBrand.id ? updater(b) : b)));
    }
  };

  const [localLogoVariant, setLocalLogoVariant] = useState<LogoVariantId>('primary');
  const logoVariant = controlledLogoVariant ?? localLogoVariant;
  const setLogoVariant = onLogoVariantChange ?? setLocalLogoVariant;
  const [brandApprovalStatus, setBrandApprovalStatus] = useState<ApprovalStatus>('pending-review');
  const [compareVersionEntry, setCompareVersionEntry] = useState<CreativeVersionEntry | null>(null);

  const duplicateCount = assets.filter((a) => Boolean(a.duplicateOf)).length;
  const favoriteAssetCount = assets.filter((a) => Boolean(a.favorite)).length;

  const visibleAssets = useMemo(() => {
    const q = assetSearch.trim().toLowerCase();
    const list = assets.filter((a) => {
      const okFolder = assetFolder === 'all' || a.folder === assetFolder;
      const okQ =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.kind.toLowerCase().includes(q) ||
        (a.tags ?? []).some((t) => t.toLowerCase().includes(q));
      const okCat =
        assetCat === 'all'
          ? true
          : assetCat === 'favorites'
            ? Boolean(a.favorite)
            : assetCat === 'duplicates'
              ? Boolean(a.duplicateOf)
              : assetCat === 'media'
                ? ['image', 'video', 'audio', 'svg', 'font', 'texture'].includes(a.kind)
                : ['psd', 'ai', 'fig', 'pdf', 'other'].includes(a.kind);
      return okFolder && okQ && okCat;
    });

    if (assetSort === 'kind') return [...list].sort((a, b) => a.kind.localeCompare(b.kind));
    if (assetSort === 'size') return [...list].sort((a, b) => parseApproxBytes(b.size) - parseApproxBytes(a.size));
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [assets, assetFolder, assetSearch, assetCat, assetSort]);

  const inspectedAsset = assets.find((a) => a.id === selectedAssetId) ?? visibleAssets[0] ?? assets[0];

  /* Keyboard navigation for Assets tab */
  useEffect(() => {
    if (tab !== 'assets' || shortcutsDisabled) return;
    if (quickAsset || importOpen || collectionPickerOpen || moveTargetIds.length > 0 || compareAssets || singleRemoveAssetTarget) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setSelectedAssetIds(visibleAssets.map((a) => a.id));
        onToast(`Selected ${visibleAssets.length} visible asset(s)`);
      } else if (e.key === 'Escape' && selectedAssetIds.length > 0) {
        setSelectedAssetIds([]);
      } else if ((e.key.toLowerCase() === 'i' || e.key.toLowerCase() === 'p') && inspectedAsset) {
        e.preventDefault();
        setQuickAsset(inspectedAsset);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    tab,
    shortcutsDisabled,
    quickAsset,
    importOpen,
    collectionPickerOpen,
    moveTargetIds.length,
    compareAssets,
    singleRemoveAssetTarget,
    visibleAssets,
    selectedAssetIds.length,
    inspectedAsset,
    onToast,
  ]);

  /* --------------------------------------------------------------------------
   * TAB 1: Library -> Inspiration
   * -------------------------------------------------------------------------- */
  if (tab === 'inspiration') {
    const activeBoard = boards.find((b) => b.id === activeBoardId) ?? boards[0];
    const leadRef = activeBoard?.items[0];
    const extractedColors = leadRef?.analysis?.extractedColors ?? [
      { name: 'Cream', hex: '#F3EFEA' },
      { name: 'Blush', hex: '#F7C6EE' },
      { name: 'Mint', hex: '#BDE7C8' },
      { name: 'Ink', hex: '#141416' },
    ];

    const handleCreateBoard = () => {
      const clean = newBoardTitle.trim();
      if (!clean) return;
      onRecordUndoSnapshot?.(`Create board "${clean}"`);
      const sampleItem = boards[0]?.items[0];
      const created: DemoInspirationBoard = {
        id: `board-${Date.now()}`,
        title: clean,
        description: 'Custom inspiration moodboard created in this session (Demo Preview).',
        items: sampleItem
          ? [{ ...sampleItem, id: `mr-${Date.now()}`, title: `${clean} · Seed Reference` }]
          : [],
      };
      setBoards((prev) => [created, ...prev]);
      setActiveBoardId(created.id);
      setNewBoardTitle('');
      setNewBoardOpen(false);
      setInspoViewState('ready');
      onToast(`Created board "${clean}"`);
    };

    const handleRenameBoard = () => {
      const clean = renameBoardTitle.trim();
      if (!clean || !activeBoard) return;
      onRecordUndoSnapshot?.(`Rename board "${activeBoard.title}"`);
      setBoards((prev) => prev.map((b) => (b.id === activeBoard.id ? { ...b, title: clean } : b)));
      setRenameBoardOpen(false);
      onToast(`Renamed board to "${clean}"`);
    };

    const handleActiveBoardItemsChange: React.Dispatch<React.SetStateAction<CreativeReference[]>> = (updater) => {
      if (!activeBoard) return;
      setBoards((prev) =>
        prev.map((b) => {
          if (b.id !== activeBoard.id) return b;
          const nextItems = typeof updater === 'function' ? updater(b.items) : updater;
          return { ...b, items: nextItems };
        }),
      );
    };

    const handleAddCustomReference = () => {
      if (!activeBoard) return;
      const presetClip = brollClips.find((c) => c.id === addRefPresetClipId) ?? brollClips[0];
      let resolvedSrc = presetClip?.image ?? '';
      let resolvedTitle = addRefTitle.trim() || presetClip?.title || 'Studio Reference';
      let platform = 'Studio Capture';
      let sourceUrl: string | undefined;

      if (addRefMode === 'url') {
        const err = validateReferenceUrl(addRefUrl);
        if (err) {
          setAddRefUrlError(err);
          return;
        }
        resolvedSrc = addRefUrl.trim();
        sourceUrl = resolvedSrc;
        platform = 'Web Reference';
        if (!addRefTitle.trim()) resolvedTitle = 'Custom Web Reference';
      }

      const tags = addRefTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      onRecordUndoSnapshot?.(`Add reference "${resolvedTitle}"`);
      const nextRef: CreativeReference = {
        id: `ref-${Date.now().toString(36)}`,
        title: resolvedTitle,
        src: resolvedSrc,
        category: addRefCategory.trim() || 'Framing',
        tags: tags.length > 0 ? tags : ['editorial'],
        source: {
          platform,
          sourceUrl,
          verified: addRefMode === 'studio',
          attributionNote: addRefMode === 'url' ? 'Added manually via validated HTTPS URL.' : 'From local Studio captures.',
        },
      };

      setBoards((prev) =>
        prev.map((b) => (b.id === activeBoard.id ? { ...b, items: [nextRef, ...b.items] } : b)),
      );
      setAddRefOpen(false);
      setAddRefTitle('');
      setAddRefUrl('');
      setAddRefUrlError(null);
      onToast(`Added "${resolvedTitle}" to ${activeBoard.title}`);
    };

    const openCompareWithItem = (item: CreativeReference) => {
      if (!activeBoard) return;
      const other = activeBoard.items.find((x) => x.id !== item.id) ?? item;
      setCompareRefs([item, other]);
    };

    return (
      <div className="flex-1 overflow-y-auto scroll-adaptive pb-6">
        <div className="max-w-[1280px] mx-auto space-y-4">
          {/* Board Switcher & QA State Controls */}
          <div className="sq-block surface-block p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <Badge tone="blue">Demo Preview</Badge>
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5">
                {boards.map((b) => {
                  const active = b.id === activeBoard?.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setActiveBoardId(b.id);
                        setInspoViewState('ready');
                        setRenameBoardOpen(false);
                      }}
                      className={`inline-flex items-center gap-1.5 sq-btn-sm min-h-[34px] px-3 py-1 text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                          : 'btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0]'
                      }`}
                    >
                      <span>{b.title}</span>
                      <span className="font-tabular opacity-75">{b.items.length}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Tabs
                variant="segmented"
                size="sm"
                ariaLabel="Inspiration view state"
                value={inspoViewState}
                onChange={setInspoViewState}
                items={[
                  { id: 'ready', label: 'Board' },
                  { id: 'loading', label: 'Loading' },
                  { id: 'empty', label: 'Empty' },
                ]}
              />
              {activeBoard && (
                <IconButton
                  size="sm"
                  variant="ghost"
                  aria-label="Rename active board"
                  title="Rename Board"
                  onClick={() => {
                    setRenameBoardTitle(activeBoard.title);
                    setRenameBoardOpen((v) => !v);
                    setNewBoardOpen(false);
                  }}
                >
                  <Pen2Icon className="h-3.5 w-3.5" />
                </IconButton>
              )}
              <Button
                size="sm"
                variant="soft"
                leftIcon={<AddCircleIcon className="h-3.5 w-3.5" />}
                onClick={() => {
                  setNewBoardOpen((v) => !v);
                  setRenameBoardOpen(false);
                }}
              >
                New Board
              </Button>
            </div>
          </div>

          {newBoardOpen && (
            <div className="sq-card surface-card bg-white dark:bg-[#111116] p-3.5 flex flex-wrap items-center gap-2">
              <div className="flex-1 min-w-[200px]">
                <Input
                  value={newBoardTitle}
                  onChange={(e) => setNewBoardTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateBoard();
                  }}
                  placeholder="Board name (e.g. Spring Product Launch)"
                  aria-label="New inspiration board name"
                  controlSize="sm"
                />
              </div>
              <Button size="sm" variant="pastel" disabled={!newBoardTitle.trim()} onClick={handleCreateBoard}>
                Create Board
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setNewBoardOpen(false)}>
                Cancel
              </Button>
            </div>
          )}

          {renameBoardOpen && activeBoard && (
            <div className="sq-card surface-card bg-white dark:bg-[#111116] p-3.5 flex flex-wrap items-center gap-2">
              <div className="flex-1 min-w-[200px]">
                <Input
                  value={renameBoardTitle}
                  onChange={(e) => setRenameBoardTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRenameBoard();
                  }}
                  placeholder="Updated board title"
                  aria-label="Rename active inspiration board"
                  controlSize="sm"
                />
              </div>
              <Button size="sm" variant="pastel" disabled={!renameBoardTitle.trim()} onClick={handleRenameBoard}>
                Save Name
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setRenameBoardOpen(false)}>
                Cancel
              </Button>
            </div>
          )}

          {inspoViewState === 'loading' ? (
            <MuseStateNotice kind="loading" title="Loading moodboard references..." />
          ) : inspoViewState === 'empty' || !activeBoard ? (
            <MuseStateNotice
              kind="empty"
              title="No references in this moodboard"
              description="Add visual references or switch back to the curated Autumn Studio Editorial board."
              actionLabel="Load Curated Board"
              onAction={() => setInspoViewState('ready')}
            />
          ) : (
            <>
              <div className="sq-block surface-block p-4 sm:p-5 space-y-4">
                <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">{activeBoard.description}</p>
                <InspirationBoard
                  key={activeBoard.id}
                  title={activeBoard.title}
                  initialItems={activeBoard.items}
                  items={activeBoard.items}
                  onItemsChange={handleActiveBoardItemsChange}
                  groupIds={groupedRefIdsByBoard[activeBoard.id] ?? []}
                  onGroupIdsChange={(ids) =>
                    setGroupedRefIdsByBoard((prev) => ({ ...prev, [activeBoard.id]: ids }))
                  }
                  onAddCustom={() => setAddRefOpen(true)}
                  onCompareSelected={(picked) => {
                    if (picked.length >= 2) setCompareRefs([picked[0], picked[1]]);
                  }}
                  onCompareWith={openCompareWithItem}
                  onToast={onToast}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                <div className="sq-block surface-block p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-[14.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                      Extracted Palette &amp; Typography
                    </h3>
                    <Badge tone="pink">AI Analyzed (Demo)</Badge>
                  </div>
                  {leadRef && (
                    <ColorExtractionPreview
                      src={leadRef.src}
                      colors={extractedColors}
                      onPick={(hex) => onToast(`Copied extracted color ${hex}`)}
                    />
                  )}
                  <TypographyDetectionPreview
                    fonts={[
                      { family: 'Outfit Bold', role: 'Display hook & cover headline' },
                      { family: 'Outfit Regular', role: 'Editorial body & tabular timestamps' },
                    ]}
                  />
                </div>

                <div className="space-y-3">
                  <div className="sq-block surface-block p-4 space-y-3">
                    <h3 className="font-display text-[14.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                      Curated Reference Collections
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {boards.slice(0, 2).map((b) => (
                        <ReferenceCollection
                          key={b.id}
                          name={b.title}
                          count={b.items.length}
                          covers={b.items.map((x) => x.src)}
                          onOpen={() => {
                            setActiveBoardId(b.id);
                            onToast(`Switched to "${b.title}"`);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <AIInsightCard
                    insight={
                      leadRef?.analysis?.insight ??
                      'References with low-contrast cream backgrounds pair best with Muse Space pastel pink tabs and dark ink headlines.'
                    }
                    confidence={leadRef?.analysis?.confidence ?? 88}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Add Custom Reference Modal */}
        <Modal
          open={addRefOpen}
          onClose={() => setAddRefOpen(false)}
          title="Add Reference to Board"
          description={activeBoard ? `Adding to "${activeBoard.title}" (session preview).` : undefined}
          size="md"
          footer={
            <>
              <Button variant="ghost" size="sm" onClick={() => setAddRefOpen(false)}>
                Cancel
              </Button>
              <Button variant="pastel" size="sm" onClick={handleAddCustomReference}>
                Add Reference
              </Button>
            </>
          }
        >
          <div className="space-y-3">
            <Tabs
              variant="segmented"
              size="sm"
              ariaLabel="Reference source mode"
              value={addRefMode}
              onChange={(m) => {
                setAddRefMode(m);
                setAddRefUrlError(null);
              }}
              items={[
                { id: 'studio', label: 'Studio Captures' },
                { id: 'url', label: 'Web Image URL' },
              ]}
            />

            {addRefMode === 'studio' ? (
              <Select
                label="Choose Studio Capture"
                value={addRefPresetClipId}
                onChange={setAddRefPresetClipId}
                options={brollClips.map((c) => ({
                  value: c.id,
                  label: `${c.title} (${c.tags[0] ?? c.resolution})`,
                }))}
              />
            ) : (
              <Input
                label="Image URL (https://)"
                value={addRefUrl}
                onChange={(e) => {
                  setAddRefUrl(e.target.value);
                  if (addRefUrlError) setAddRefUrlError(null);
                }}
                error={addRefUrlError ?? undefined}
                placeholder="https://images.unsplash.com/photo-..."
                controlSize="sm"
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Input
                label="Reference Title"
                value={addRefTitle}
                onChange={(e) => setAddRefTitle(e.target.value)}
                placeholder="Soft Morning Rim Light"
                controlSize="sm"
              />
              <Input
                label="Category"
                value={addRefCategory}
                onChange={(e) => setAddRefCategory(e.target.value)}
                placeholder="Lighting, Framing, Mood..."
                controlSize="sm"
              />
            </div>

            <Input
              label="Style Tags (comma separated)"
              value={addRefTags}
              onChange={(e) => setAddRefTags(e.target.value)}
              placeholder="daylight, warm, desk"
              controlSize="sm"
            />
          </div>
        </Modal>

        {/* Side-by-Side Reference Comparison Modal */}
        <Modal
          open={Boolean(compareRefs)}
          onClose={() => setCompareRefs(null)}
          title="Compare Visual References"
          description="Side-by-side framing, style tags, and source verification."
          size="lg"
        >
          {compareRefs && <ReferenceComparison left={compareRefs[0]} right={compareRefs[1]} />}
        </Modal>
      </div>
    );
  }

  /* --------------------------------------------------------------------------
   * TAB 3: Library -> Brand
   * -------------------------------------------------------------------------- */
  if (tab === 'brand') {
    const brandMasterAssets = assets.filter((a) =>
      ['svg', 'font', 'pdf', 'fig'].includes(a.kind),
    );
    const activeScore = activeBrand.issues.every((i) => i.status === 'approved') ? 98 : 84;
    const pendingIssuesCount = activeBrand.issues.filter((i) => i.status !== 'approved').length;

    return (
      <div className="flex-1 overflow-y-auto scroll-adaptive pb-6">
        <div className="max-w-[1180px] mx-auto space-y-4">
          {/* Multi-brand Kit Selector */}
          <div className="sq-block surface-block p-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {brands.map((b) => {
                const active = b.id === activeBrand.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setActiveBrandId(b.id);
                      setLogoVariant(b.logoVariant);
                      onToast(`Switched brand kit to "${b.name}"`);
                    }}
                    className={`inline-flex items-center gap-1.5 sq-btn-sm min-h-[34px] px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                      active
                        ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                        : 'btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0]'
                    }`}
                  >
                    <span>{b.name}</span>
                    <span className="font-mono text-[10.5px] opacity-75">{b.version}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {pendingIssuesCount > 0 ? (
                <Badge tone="yellow">Requires Approval · {pendingIssuesCount}</Badge>
              ) : (
                <Badge tone="mint">All Guidelines Approved</Badge>
              )}
              {activeBrand.versions.length > 1 && (
                <Button
                  size="sm"
                  variant="soft"
                  leftIcon={<TransferHorizontalIcon className="h-3.5 w-3.5" />}
                  onClick={() => setCompareVersionEntry(activeBrand.versions[1])}
                >
                  Compare Versions
                </Button>
              )}
            </div>
          </div>

          <BrandProfile
            name={activeBrand.name}
            tagline={activeBrand.tagline}
            audience={activeBrand.audience}
            primaryHex={activeBrand.colors[0]?.hex}
            secondaryHex={activeBrand.colors[1]?.hex}
          />

          <BrandOverviewCard
            name={activeBrand.name}
            tagline={activeBrand.tagline}
            voiceSummary={activeBrand.voiceSummary}
            version={activeBrand.version}
            updated={activeBrand.updated}
            status={activeBrand.status}
            stats={[
              { label: 'Logos', count: 4 },
              { label: 'Colors', count: activeBrand.colors.length },
              { label: 'Fonts', count: 2 },
              { label: 'Rules', count: 14 },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <div className="sq-block surface-block p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-[15px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                  Logo Library
                </h3>
                <LogoVariantSelector value={logoVariant} onChange={setLogoVariant} />
              </div>
              <LogoPreview variant={logoVariant} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <LogoClearSpacePreview />
                <LogoMinimumSizePreview />
              </div>
              <IncorrectLogoUsageExamples />
              <LogoUsageRules
                rules={[
                  'Keep 1× corner-radius clear space around the stacked squircle mark.',
                  'Use Ink Dark wordmark on warm cream surfaces and crisp white on dark studio canvases.',
                ]}
              />
            </div>

            <div className="space-y-4">
              <div className="sq-block surface-block p-4 space-y-3">
                <h3 className="font-display text-[15px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                  Typography System
                </h3>
                <FontFamilyCard
                  family="Outfit"
                  role="Display & UI Headings"
                  sample="Balanced creative clarity"
                />
                <TypographyScale />
                <LineHeightAndTrackingPreview />
              </div>

              <div className="sq-block surface-block p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-[14.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                    Linked Brand Assets
                  </h3>
                  <Badge tone="neutral">{brandMasterAssets.length} masters</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {brandMasterAssets.map((a) => (
                    <div
                      key={a.id}
                      className="sq-in-card-sm bg-[#F7F7F5] dark:bg-[#1B1B22] px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
                          {a.name}
                        </div>
                        <div className="text-[10.5px] font-tabular text-[#60605E] dark:text-[#9898A3]">
                          {a.kind.toUpperCase()} · {a.size}
                        </div>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => onUseAssetInEditor(a.name)}>
                        Use
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="sq-block surface-block p-4 space-y-3">
            <h3 className="font-display text-[15px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
              Color Tokens
            </h3>
            <BrandColorPalette colors={activeBrand.colors} onCopy={(hex) => onToast(`Copied ${hex}`)} />
          </div>

          <div className="sq-block surface-block p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-[15px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                Guidelines &amp; Human-Reviewed AI Consistency
              </h3>
              <Badge tone="blue">Demo Review Flow</Badge>
            </div>
            <BrandDoDont
              doText="Reserve pastel yellow for the single main action on each view."
              dontText="Auto-promote AI-suggested brand edits without explicit creator approval."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <BrandRuleCard
                title="Concentric Corner Harmony"
                explanation="Every nested container derives its corner radius from its parent minus padding."
                status="approved"
              />
              <GuidelineCard
                title="Matte Tactile Hierarchy"
                body="Only the single primary call to action per screen uses Pastel Yellow; active tabs and pills stay Pastel Pink."
                tag="Core Rule"
              />
            </div>

            <BrandBeforeAfterPreview
              before={<p>Yellow cover title placed directly on sunlit footage (3.2:1 contrast).</p>}
              after={<p>Ink Dark (#141416) or 24% bottom scrim preserving 7.4:1 contrast.</p>}
              status={activeBrand.issues[0]?.status ?? 'ai-suggested'}
            />

            <BrandConsistencyResult
              score={activeScore}
              checkedCount={14}
              issues={activeBrand.issues}
              onApproveIssue={(id) => {
                onRecordUndoSnapshot?.('Approve brand rule update');
                updateActiveBrand((prev) => ({
                  ...prev,
                  issues: prev.issues.map((x) => (x.id === id ? { ...x, status: 'approved' } : x)),
                }));
                onToast('Approved brand rule update');
              }}
              onRejectIssue={(id) => {
                onRecordUndoSnapshot?.('Decline AI brand suggestion');
                updateActiveBrand((prev) => ({
                  ...prev,
                  issues: prev.issues.map((x) => (x.id === id ? { ...x, status: 'rejected' } : x)),
                }));
                onToast('Declined AI suggestion');
              }}
            />

            <ApprovalRequest
              title="Adopt v2.5 Bright-Frame Contrast Safeguard?"
              summary="Requires creator confirmation before making the 24% bottom scrim mandatory across cover templates."
              status={brandApprovalStatus}
              onApprove={() => {
                setBrandApprovalStatus('approved');
                onToast('Approved v2.5 Brand safeguard (Demo)');
              }}
              onReject={() => {
                setBrandApprovalStatus('rejected');
                onToast('Declined v2.5 safeguard proposal');
              }}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
              <BrandActivity
                events={[
                  { id: 'e1', text: 'Matte button contrast token updated', time: '2d ago', status: 'approved' },
                  { id: 'e2', text: 'Mobile caption weight proposal', time: 'Today', status: activeBrand.issues[0]?.status ?? 'pending-review' },
                ]}
              />
              <BrandVersionHistory
                entries={activeBrand.versions}
                onRestore={(v) => {
                  onRecordUndoSnapshot?.(`Restore ${v.version}`);
                  updateActiveBrand((prev) => ({
                    ...prev,
                    version: v.version,
                    updated: 'Restored just now (Demo)',
                  }));
                  onToast(`Restored ${v.version} in demo session`);
                }}
              />
            </div>
          </div>
        </div>

        {/* Brand Version Comparison Modal */}
        <Modal
          open={Boolean(compareVersionEntry)}
          onClose={() => setCompareVersionEntry(null)}
          title="Compare Brand Kit Versions"
          description={`${activeBrand.name} — active ${activeBrand.version} vs ${compareVersionEntry?.version ?? ''}`}
          size="lg"
          footer={
            compareVersionEntry && (
              <>
                <Button variant="ghost" size="sm" onClick={() => setCompareVersionEntry(null)}>
                  Close
                </Button>
                <Button
                  variant="pastel"
                  size="sm"
                  onClick={() => {
                    onRecordUndoSnapshot?.(`Restore ${compareVersionEntry.version}`);
                    updateActiveBrand((prev) => ({
                      ...prev,
                      version: compareVersionEntry.version,
                      updated: 'Restored from comparison (Demo)',
                    }));
                    onToast(`Restored ${compareVersionEntry.version}`);
                    setCompareVersionEntry(null);
                  }}
                >
                  Restore {compareVersionEntry.version}
                </Button>
              </>
            )
          }
        >
          {compareVersionEntry && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-bold text-[#141416] dark:text-[#F5F5F7]">
                    Active · {activeBrand.version}
                  </span>
                  <ApprovalIndicator status={activeBrand.status} />
                </div>
                <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">{activeBrand.voiceSummary}</p>
                <CreativeMetadata
                  columns={1}
                  entries={[
                    { label: 'Updated', value: activeBrand.updated },
                    { label: 'Color Tokens', value: `${activeBrand.colors.length} defined` },
                    { label: 'Logo Variant', value: activeBrand.logoVariant },
                  ]}
                />
              </div>

              <div className="sq-card surface-card bg-[#FDF0FA] dark:bg-[#231B24] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-bold text-[#141416] dark:text-[#F5F5F7]">
                    Revision · {compareVersionEntry.version}
                  </span>
                  <ApprovalIndicator status={compareVersionEntry.status} />
                </div>
                <p className="text-[12px] text-[#141416] dark:text-[#F5F5F7]">{compareVersionEntry.summary}</p>
                <CreativeMetadata
                  columns={1}
                  entries={[
                    { label: 'Author', value: compareVersionEntry.author },
                    { label: 'Snapshot Date', value: compareVersionEntry.date },
                    { label: 'Notes', value: 'Requires explicit human review if marked AI Suggested' },
                  ]}
                />
              </div>
            </div>
          )}
        </Modal>
      </div>
    );
  }

  /* --------------------------------------------------------------------------
   * TAB 2 (Default): Library -> Assets
   * -------------------------------------------------------------------------- */
  const handleToggleAssetFavorite = (assetId: string) => {
    const target = assets.find((a) => a.id === assetId);
    if (!target) return;
    onRecordUndoSnapshot?.(target.favorite ? `Unfavorite ${target.name}` : `Favorite ${target.name}`);
    const nextFav = !target.favorite;
    setAssets((prev) => prev.map((a) => (a.id === assetId ? { ...a, favorite: nextFav } : a)));
    onToast(nextFav ? `Starred "${target.name}"` : `Removed "${target.name}" from favorites`);
  };

  const handleAssetMenuAction = (action: AssetMenuActionKind, asset: CreativeAssetItem) => {
    const demoAsset = assets.find((a) => a.id === asset.id) ?? (asset as DemoCreativeAsset);
    if (action === 'quick-view') {
      onSelectAsset(asset.id);
      setQuickAsset(demoAsset);
      return;
    }
    if (action === 'use') {
      onUseAssetInEditor(asset.name);
      return;
    }
    if (action === 'compare') {
      const other =
        assets.find((a) => a.id !== demoAsset.id && a.id === selectedAssetId) ??
        visibleAssets.find((a) => a.id !== demoAsset.id) ??
        demoAsset;
      setCompareAssets([demoAsset, other]);
      return;
    }
    if (action === 'move') {
      setMoveDestination(demoAsset.folder ?? 'brand-media');
      setMoveTargetIds([demoAsset.id]);
      return;
    }
    if (action === 'copy') {
      try {
        navigator.clipboard?.writeText(asset.name);
      } catch {
        // Ignore iframe clipboard restriction
      }
      onToast(`Copied filename "${asset.name}"`);
      return;
    }
    if (action === 'remove') {
      setSingleRemoveAssetTarget(demoAsset);
    }
  };

  const handleConfirmMoveAssets = () => {
    if (moveTargetIds.length === 0) return;
    const idSet = new Set(moveTargetIds);
    const destLabel = ASSET_FOLDERS.find((f) => f.id === moveDestination)?.label ?? moveDestination;
    onRecordUndoSnapshot?.(`Move ${moveTargetIds.length} asset(s) to ${destLabel}`);
    setAssets((prev) =>
      prev.map((a) => (idSet.has(a.id) ? { ...a, folder: moveDestination } : a)),
    );
    setSelectedAssetIds((prev) => prev.filter((id) => !idSet.has(id)));
    setMoveTargetIds([]);
    onToast(`Moved ${idSet.size} asset(s) to ${destLabel}`);
  };

  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive pb-6">
      <div className="max-w-[1340px] mx-auto grid grid-cols-1 xl:grid-cols-[1fr_310px] gap-4 items-start">
        <div className="space-y-3 min-w-0">
          <div className="sq-block surface-block p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex-1 min-w-[180px] max-w-[300px]">
                <SearchInput value={assetSearch} onChange={setAssetSearch} placeholder="Search Library assets..." controlSize="sm" />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Tabs
                  variant="segmented"
                  size="sm"
                  ariaLabel="Assets view state"
                  value={assetViewState}
                  onChange={setAssetViewState}
                  items={[
                    { id: 'ready', label: 'Ready' },
                    { id: 'loading', label: 'Loading' },
                    { id: 'error', label: 'Error' },
                  ]}
                />

                <div className="w-[126px]">
                  <Select
                    value={assetSort}
                    onChange={(v) => setAssetSort(v as 'name' | 'kind' | 'size')}
                    options={[
                      { value: 'name', label: 'Sort: Name' },
                      { value: 'kind', label: 'Sort: Type' },
                      { value: 'size', label: 'Sort: Size' },
                    ]}
                  />
                </div>

                <div className="inline-flex items-center sq-track surface-track bg-[#ECECE8] dark:bg-[#0B0B0E] p-0.5 gap-0.5">
                  <IconButton
                    size="sm"
                    variant={assetView === 'grid' ? 'pink' : 'ghost'}
                    aria-label="Grid view"
                    onClick={() => setAssetView('grid')}
                  >
                    <Widget4Icon className="h-3.5 w-3.5" />
                  </IconButton>
                  <IconButton
                    size="sm"
                    variant={assetView === 'list' ? 'pink' : 'ghost'}
                    aria-label="List view"
                    onClick={() => setAssetView('list')}
                  >
                    <ListIcon className="h-3.5 w-3.5" />
                  </IconButton>
                </div>

                <Button
                  size="sm"
                  variant="pastel"
                  leftIcon={<UploadMinimalisticIcon className="h-3.5 w-3.5" />}
                  onClick={() => setImportOpen(true)}
                >
                  Import
                </Button>
              </div>
            </div>

            {/* Folder navigation strip */}
            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5">
              {ASSET_FOLDERS.map((folder) => {
                const active = assetFolder === folder.id;
                const count =
                  folder.id === 'all'
                    ? assets.length
                    : assets.filter((a) => a.folder === folder.id).length;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAssetFolder(folder.id)}
                    className={`inline-flex items-center gap-1.5 sq-btn-sm min-h-[34px] sm:min-h-0 px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                        : 'btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0]'
                    }`}
                  >
                    <Folder2Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>{folder.label}</span>
                    <span className="font-tabular opacity-75">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Format, Favorites & duplicate category chips */}
            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center justify-between gap-2">
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5">
                <AssetCategory label="All Formats" count={assets.length} active={assetCat === 'all'} onClick={() => setAssetCat('all')} />
                <AssetCategory label="Favorites" count={favoriteAssetCount} active={assetCat === 'favorites'} onClick={() => setAssetCat('favorites')} />
                <AssetCategory
                  label="Media & Web"
                  count={assets.filter((a) => ['image', 'video', 'audio', 'svg', 'font', 'texture'].includes(a.kind)).length}
                  active={assetCat === 'media'}
                  onClick={() => setAssetCat('media')}
                />
                <AssetCategory
                  label="Design & Docs"
                  count={assets.filter((a) => ['psd', 'ai', 'fig', 'pdf', 'other'].includes(a.kind)).length}
                  active={assetCat === 'design'}
                  onClick={() => setAssetCat('design')}
                />
                <AssetCategory
                  label="Duplicates"
                  count={duplicateCount}
                  active={assetCat === 'duplicates'}
                  onClick={() => setAssetCat('duplicates')}
                />
              </div>

              {selectedAssetIds.length >= 2 && (
                <Button
                  size="sm"
                  variant="soft"
                  leftIcon={<TransferHorizontalIcon className="h-3.5 w-3.5" />}
                  onClick={() => {
                    const picked = assets.filter((a) => selectedAssetIds.includes(a.id));
                    if (picked.length >= 2) setCompareAssets([picked[0], picked[1]]);
                  }}
                >
                  Compare ({selectedAssetIds.length})
                </Button>
              )}
            </div>
          </div>

          <AssetSelectionBar
            count={selectedAssetIds.length}
            onAddToCollection={() => setCollectionPickerOpen(true)}
            onAddToBoard={() => {
              onToast(`Staged ${selectedAssetIds.length} asset(s) to Inspiration`);
              setSelectedAssetIds([]);
            }}
            onMove={() => {
              setMoveDestination('brand-media');
              setMoveTargetIds(selectedAssetIds);
            }}
            onRemove={() => {
              const removed = new Set(selectedAssetIds);
              onRecordUndoSnapshot?.(`Remove ${removed.size} asset(s)`);
              setAssets((prev) => prev.filter((a) => !removed.has(a.id)));
              if (selectedAssetId && removed.has(selectedAssetId)) onSelectAsset(null);
              setSelectedAssetIds([]);
              onToast('Removed selected assets from session');
            }}
            onClear={() => setSelectedAssetIds([])}
          />

          {assetViewState === 'loading' ? (
            <MuseStateNotice kind="loading" title="Indexing creative assets..." />
          ) : assetViewState === 'error' ? (
            <MuseStateNotice
              kind="error"
              title="Asset metadata check failed"
              description="Simulated catalog error for Assets QA. Click Retry to restore view."
              actionLabel="Retry"
              onAction={() => setAssetViewState('ready')}
            />
          ) : visibleAssets.length === 0 ? (
            <MuseStateNotice
              kind="no-results"
              actionLabel="Reset filters"
              onAction={() => {
                setAssetSearch('');
                setAssetFolder('all');
                setAssetCat('all');
              }}
            />
          ) : assetView === 'grid' ? (
            <CreativeAssetGrid
              assets={visibleAssets}
              selectedIds={selectedAssetIds}
              onToggleSelect={(id) =>
                setSelectedAssetIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
              }
              onToggleFavorite={handleToggleAssetFavorite}
              onQuickView={(a) => {
                onSelectAsset(a.id);
                setQuickAsset(a as DemoCreativeAsset);
              }}
              onMenuAction={handleAssetMenuAction}
            />
          ) : (
            <div className="sq-block surface-block p-1.5 space-y-0.5">
              {visibleAssets.map((a) => (
                <CreativeAssetListItem
                  key={a.id}
                  asset={a}
                  selected={selectedAssetIds.includes(a.id)}
                  onToggleSelect={(id) =>
                    setSelectedAssetIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
                  }
                  onToggleFavorite={handleToggleAssetFavorite}
                  onQuickView={(item) => {
                    onSelectAsset(item.id);
                    setQuickAsset(item as DemoCreativeAsset);
                  }}
                  onMenuAction={handleAssetMenuAction}
                />
              ))}
            </div>
          )}

          {/* Asset Collections Strip */}
          <div className="sq-block surface-block p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                Asset Collections
              </h3>
              <span className="text-[11px] text-[#60605E] dark:text-[#9898A3]">Select assets to assign</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {assetCollections.map((col) => (
                <AssetCollection
                  key={col.id}
                  name={col.name}
                  count={col.count}
                  onOpen={() => onToast(`Opened collection "${col.name}" (${col.count} items)`)}
                />
              ))}
            </div>
          </div>
        </div>

        {inspectedAsset && (
          <div className="space-y-3">
            {inspectedAsset.duplicateOf && (
              <div className="sq-card bg-[#FEF6EC] dark:bg-[#2C2117] border border-[#F6D5B0] dark:border-[#4D3420] p-3 text-[11.5px] text-[#8F4D12] dark:text-[#FCD5B5] space-y-1">
                <div className="font-semibold">Potential Duplicate Detected</div>
                <div>Matches "{inspectedAsset.duplicateOf}". Safe to archive if unused.</div>
              </div>
            )}
            <CreativeAssetInspector
              asset={inspectedAsset}
              onRename={(next) => {
                onRecordUndoSnapshot?.(`Rename ${inspectedAsset.name}`);
                setAssets((prev) => prev.map((a) => (a.id === inspectedAsset.id ? { ...a, name: next } : a)));
                onToast(`Renamed to ${next}`);
              }}
              onCopy={() => onToast(`Copied ${inspectedAsset.name}`)}
              onUse={() => onUseAssetInEditor(inspectedAsset.name)}
            />
          </div>
        )}
      </div>

      <AssetQuickView
        asset={quickAsset}
        open={Boolean(quickAsset)}
        onClose={() => setQuickAsset(null)}
        onCopy={() => quickAsset && onToast(`Copied ${quickAsset.name}`)}
        onRename={(next) => {
          if (!quickAsset) return;
          onRecordUndoSnapshot?.(`Rename ${quickAsset.name}`);
          setAssets((prev) => prev.map((a) => (a.id === quickAsset.id ? { ...a, name: next } : a)));
          setQuickAsset((prev) => (prev ? { ...prev, name: next } : null));
          onToast(`Renamed to ${next}`);
        }}
        onUse={() => {
          if (quickAsset) onUseAssetInEditor(quickAsset.name);
          setQuickAsset(null);
        }}
      />

      <ImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={(names) => {
          onRecordUndoSnapshot?.(`Import ${names.length} file(s)`);
          const added: DemoCreativeAsset[] = names.map((name, i) => ({
            id: `imp-${Date.now()}-${i}`,
            name,
            kind: detectAssetKind(name),
            folder: 'brand-media',
            license: 'Session Staged (Demo)',
            lastModified: 'Staged locally',
          }));
          setAssets((prev) => [...added, ...prev]);
          onToast(`Staged ${names.length} file(s) in Demo Library`);
        }}
      />

      {/* Move Assets to Folder Modal */}
      <Modal
        open={moveTargetIds.length > 0}
        onClose={() => setMoveTargetIds([])}
        title="Move Assets to Folder"
        description={`Choose a destination folder for ${moveTargetIds.length} asset(s).`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setMoveTargetIds([])}>
              Cancel
            </Button>
            <Button variant="pastel" size="sm" onClick={handleConfirmMoveAssets}>
              Move Assets
            </Button>
          </>
        }
      >
        <div className="space-y-1.5">
          {ASSET_FOLDERS.filter((f) => f.id !== 'all').map((f) => {
            const active = moveDestination === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMoveDestination(f.id as Exclude<AssetFolderId, 'all'>)}
                className={`w-full flex items-center justify-between sq-in-card-sm px-3 py-2.5 text-left text-[12.5px] font-semibold cursor-pointer transition ${
                  active
                    ? 'bg-[#FDF0FA] dark:bg-[#231B24] text-[#141416] dark:text-[#F5F5F7] ring-1 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]/60'
                    : 'bg-[#F7F7F5] dark:bg-[#1B1B22] text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Folder2Icon className="h-4 w-4" />
                  <span>{f.label}</span>
                </span>
                <span className="font-tabular text-[11px]">
                  {assets.filter((a) => a.folder === f.id).length} items
                </span>
              </button>
            );
          })}
        </div>
      </Modal>

      {/* Compare Two Creative Assets Side-by-Side */}
      <Modal
        open={Boolean(compareAssets)}
        onClose={() => setCompareAssets(null)}
        title="Compare Creative Assets"
        description="Side-by-side preview, dimensions, format, and license comparison."
        size="lg"
      >
        {compareAssets && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {compareAssets.map((a) => (
              <div key={a.id} className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-3 space-y-2.5">
                <CreativeAssetPreview asset={a} className="aspect-[16/10]" />
                <div className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{a.name}</div>
                <CreativeMetadata
                  columns={1}
                  entries={[
                    { label: 'Format', value: EXTENDED_ASSET_META[a.kind].label },
                    { label: 'Size', value: a.size, mono: true },
                    { label: 'Dimensions', value: a.dimensions ?? a.duration, mono: true },
                    { label: 'License', value: a.license },
                  ]}
                />
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(singleRemoveAssetTarget)}
        onClose={() => setSingleRemoveAssetTarget(null)}
        onConfirm={() => {
          if (!singleRemoveAssetTarget) return;
          onRecordUndoSnapshot?.(`Remove ${singleRemoveAssetTarget.name}`);
          setAssets((prev) => prev.filter((a) => a.id !== singleRemoveAssetTarget.id));
          if (selectedAssetId === singleRemoveAssetTarget.id) onSelectAsset(null);
          setSelectedAssetIds((prev) => prev.filter((id) => id !== singleRemoveAssetTarget.id));
          onToast(`Removed "${singleRemoveAssetTarget.name}" from session`);
        }}
        title={singleRemoveAssetTarget ? `Remove "${singleRemoveAssetTarget.name}"?` : 'Remove asset?'}
        description="Removes this asset from the current Library session view. You can restore it anytime using Undo."
        confirmLabel="Remove"
        destructive
      />

      <Modal
        open={collectionPickerOpen}
        onClose={() => setCollectionPickerOpen(false)}
        title="Add Selected Assets to Collection"
        description={`Assign ${selectedAssetIds.length} asset(s) to a workspace collection.`}
        size="sm"
      >
        <div className="space-y-2">
          {assetCollections.map((col) => (
            <AssetCollection
              key={col.id}
              name={col.name}
              count={col.count}
              onOpen={() => {
                setAssetCollections((prev) =>
                  prev.map((c) => (c.id === col.id ? { ...c, count: c.count + selectedAssetIds.length } : c)),
                );
                onToast(`Added ${selectedAssetIds.length} asset(s) to "${col.name}"`);
                setSelectedAssetIds([]);
                setCollectionPickerOpen(false);
              }}
            />
          ))}
        </div>
      </Modal>
    </div>
  );
}

