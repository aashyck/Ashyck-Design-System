import { useState } from 'react';
import {
  PaletteIcon,
  PenNewSquareIcon,
  ShieldCheckIcon,
  StarsMinimalisticIcon,
} from '@solar-icons/react/linear';
import type { BrollClip } from '../../data/studioData';
import {
  AIInsightCard,
  ApprovalIndicator,
  ApprovalRequest,
  ApprovalStatus,
  AssetCategory,
  AssetCollection,
  AssetQuickView,
  AssetSearchResult,
  AssetSelectionBar,
  BeforeAfterComparison,
  BrandActivity,
  BrandColorPalette,
  BrandColorSpec,
  BrandConsistencyResult,
  BrandDoDont,
  BrandKitPicker,
  BrandOverviewCard,
  BrandProfile,
  BrandRuleCard,
  BrandVersionHistory,
  ColorExtractionPreview,
  ColorTokenPicker,
  CompositionAnalysis,
  CreativeAssetCard,
  CreativeAssetGrid,
  CreativeAssetInspector,
  CreativeAssetItem,
  CreativeAssetListItem,
  CreativeAssetPicker,
  CreativeMetadata,
  CreativeNotes,
  CreativeReference,
  CreativeVersionHistory,
  DesignPatternPreview,
  DocCard,
  FontFamilyCard,
  FontPicker,
  GradientEditorUI,
  GuidelineCard,
  IconPreview,
  IllustrationPreview,
  IncorrectLogoUsageExamples,
  InspirationBoard,
  LayoutTokenPreview,
  LineHeightAndTrackingPreview,
  LogoClearSpacePreview,
  LogoMinimumSizePreview,
  LogoPicker,
  LogoPreview,
  LogoUsageRules,
  LogoVariantId,
  LogoVariantSelector,
  MockupPreview,
  ReferenceCollection,
  ReferenceComparison,
  ReferencePicker,
  SourceAttribution,
  SpacingTokenPreview,
  TemplatePicker,
  TypographyDetectionPreview,
  TypographyScale,
} from './index';
import { Button } from './Button';

export type Phase5Filter =
  | 'all'
  | 'inspiration'
  | 'creative-assets'
  | 'brand'
  | 'creative-shared'
  | 'pickers';

const BRAND_COLORS: BrandColorSpec[] = [
  { id: 'c1', token: '--studio-pink', name: 'Pastel Pink', hex: '#F7C6EE', role: 'primary', usage: 'Active tabs, highlights, and selected state accents.' },
  { id: 'c2', token: '--studio-yellow', name: 'Pastel Yellow', hex: '#EDF485', role: 'secondary', usage: 'Reserved quietly for the primary action CTA.' },
  { id: 'c3', token: '--studio-mint', name: 'Soft Mint', hex: '#BDE7C8', role: 'semantic', usage: 'Approved status, saved items, and completed indicators.' },
  { id: 'c4', token: '--studio-sky', name: 'Airy Sky', hex: '#B0E0F7', role: 'accent', usage: 'Informational badges, audio/video tags, and neutral charts.' },
  { id: 'c5', token: '--studio-ink', name: 'Ink Dark', hex: '#141416', role: 'neutral', usage: 'Primary legible text and dark-mode surface anchors.' },
  { id: 'c6', token: '--studio-paper', name: 'Warm Paper', hex: '#F7F7F5', role: 'neutral', usage: 'Light-mode outer canvas and calm card surfaces.' },
];

const VERSION_HISTORY = [
  { id: 'v3', version: 'v2.4', date: 'Dec 28', author: 'Maya Lin', summary: 'Refined matte button contrast and concentric corner tokens.', status: 'approved' as ApprovalStatus },
  { id: 'v2', version: 'v2.3', date: 'Dec 19', author: 'AI Assistant', summary: 'Proposed softer mobile cover typography spacing for narrow viewports.', status: 'ai-suggested' as ApprovalStatus },
  { id: 'v1', version: 'v2.2', date: 'Dec 04', author: 'Maya Lin', summary: 'Initial pastel palette and Outfit display font pairing.', status: 'outdated' as ApprovalStatus },
];

export function Phase5Showcase({
  section,
  query,
  brollClips,
  onToast,
}: {
  section: Phase5Filter;
  query: string;
  brollClips: BrollClip[];
  onToast: (msg: string) => void;
}) {
  const imgA = brollClips[0]?.image ?? '';
  const imgB = brollClips[1]?.image ?? imgA;
  const imgC = brollClips[2]?.image ?? imgA;
  const imgD = brollClips[3]?.image ?? imgA;

  const sampleRefs: CreativeReference[] = [
    {
      id: 'ref-1',
      title: 'Minimal Daylight Desk Setup',
      src: imgA,
      category: 'Workspace',
      tags: ['lighting', 'minimal', 'desk'],
      liked: true,
      cardSize: 'lg',
      source: {
        platform: 'Studio Archive',
        author: 'Maya Lin',
        license: 'Studio owned',
        importDate: 'Dec 26, 2026',
        verified: true,
      },
      notes: [
        { id: 'rn1', text: 'Match this soft side-window contrast for talking-head intros.', author: 'Maya', timestamp: '2d ago', pinned: true },
      ],
      annotations: [
        { id: 'ra1', xPct: 38, yPct: 42, note: 'Keep background highlight below 85% white.' },
      ],
      analysis: {
        confidence: 88,
        insight: 'Low-contrast warm neutrals pair cleanly with pastel pink and yellow caption overlays.',
        extractedColors: [
          { name: 'Cream', hex: '#F3EFEA' },
          { name: 'Blush', hex: '#F7C6EE' },
          { name: 'Sage', hex: '#C7DEC8' },
          { name: 'Charcoal', hex: '#2B2B30' },
        ],
        detectedFonts: [{ family: 'Geometric Sans', role: 'Suggested pairing for titles' }],
        styleTags: ['airy', 'editorial', 'soft daylight'],
        compositionNote: 'Off-center subject leaves generous negative space on the top third for captions.',
        patternLabel: 'Rule of thirds',
      },
    },
    {
      id: 'ref-2',
      title: 'Warm Ceramic Pour Motion Study',
      src: imgB,
      category: 'B-roll',
      tags: ['warm', 'texture', 'motion'],
      source: {
        platform: 'Manual upload',
        verified: false,
        attributionNote: 'Source URL not provided yet.',
      },
    },
    {
      id: 'ref-3',
      title: 'Editorial Product Framing',
      src: imgC,
      category: 'Framing',
      tags: ['minimal', 'framing', 'editorial'],
      liked: true,
      source: {
        platform: 'Muse Collection',
        author: 'Alex Rivera',
        license: 'CC BY 4.0',
        importDate: 'Dec 20, 2026',
        verified: true,
      },
    },
    {
      id: 'ref-4',
      title: 'Cozy Evening Studio Mood',
      src: imgD,
      category: 'Mood',
      tags: ['warm', 'lighting', 'evening'],
      source: {
        verified: false,
        attributionNote: 'Awaiting license verification.',
      },
    },
  ];

  const sampleAssets: CreativeAssetItem[] = [
    { id: 'a1', name: 'hero-desk-daylight.jpg', kind: 'image', size: '4.2 MB', dimensions: '3840 × 2160', resolution: '300 DPI', colorProfile: 'sRGB', lastModified: '2h ago', importDate: 'Dec 28', source: 'Camera roll', license: 'Owned', tags: ['hero', 'daylight'], src: imgA, relatedNames: ['reel-intro.mp4'] },
    { id: 'a2', name: 'creator-broll-cut.mp4', kind: 'video', size: '38.4 MB', dimensions: '1080 × 1920', duration: '00:18', lastModified: '1d ago', tags: ['vertical', 'reel'], src: imgB },
    { id: 'a3', name: 'studio-voiceover.wav', kind: 'audio', size: '12.1 MB', duration: '00:38', lastModified: '3h ago', tags: ['voiceover'] },
    { id: 'a4', name: 'Outfit-Variable.woff2', kind: 'font', size: '186 KB', fontFamily: 'Outfit (400–700)', license: 'OFL 1.1', lastModified: 'Dec 12' },
    { id: 'a5', name: 'muse-brand-mark.svg', kind: 'svg', size: '8 KB', dimensions: '64 × 64', lastModified: 'Dec 18' },
    { id: 'a6', name: 'cover-master.psd', kind: 'psd', size: '84.5 MB', dimensions: '2160 × 3840', colorProfile: 'Display P3', lastModified: 'Dec 22' },
    { id: 'a7', name: 'sticker-pack.ai', kind: 'ai', size: '14.2 MB', lastModified: 'Dec 15' },
    { id: 'a8', name: 'component-kit.fig', kind: 'fig', size: '22.8 MB', lastModified: 'Dec 29' },
    { id: 'a9', name: 'brand-guidelines.pdf', kind: 'pdf', size: '5.4 MB', lastModified: 'Dec 27' },
    { id: 'a10', name: 'pastel-swatches.json', kind: 'other', size: '2 KB', palette: ['#F7C6EE', '#EDF485', '#B0E0F7', '#BDE7C8'], lastModified: 'Today' },
  ];

  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>(['a1']);
  const [quickViewAsset, setQuickViewAsset] = useState<CreativeAssetItem | null>(null);
  const [assetCategory, setAssetCategory] = useState<'all' | 'media' | 'design'>('all');
  const [logoVariant, setLogoVariant] = useState<LogoVariantId>('primary');
  const [pickerTab, setPickerTab] = useState<'asset' | 'ref' | 'brand' | 'logo' | 'color' | 'font' | 'template'>('asset');
  const [pickerState, setPickerState] = useState<'ready' | 'loading' | 'error'>('ready');
  const [pickedIds, setPickedIds] = useState<string[]>(['a1']);
  const [pickedColors, setPickedColors] = useState<string[]>(['c1']);
  const [pickedFont, setPickedFont] = useState<string[]>(['f1']);
  const [pickedLogo, setPickedLogo] = useState<LogoVariantId>('primary');
  const [reviewIssues, setReviewIssues] = useState([
    {
      id: 'i1',
      title: 'Cover contrast below studio target',
      detail: 'Yellow headline sits over a bright highlight in frame 1 (estimated contrast 3.1:1).',
      suggestion: 'Shift headline ink to #141416 or apply a subtle warm scrim behind text.',
      confidence: 86,
      status: 'ai-suggested' as ApprovalStatus,
    },
    {
      id: 'i2',
      title: 'Secondary font pairing review',
      detail: 'Draft card uses monospace body copy instead of Outfit Regular.',
      suggestion: 'Switch body copy to Outfit 400 and keep monospace strictly for timestamps and hex codes.',
      confidence: 92,
      status: 'pending-review' as ApprovalStatus,
    },
  ]);

  const q = query.trim().toLowerCase();
  const match = (cat: Exclude<Phase5Filter, 'all'>, kw: string) => {
    if (section !== 'all' && section !== cat) return false;
    if (!q) return true;
    return kw.toLowerCase().includes(q);
  };

  const showInspiration = match(
    'inspiration',
    'inspiration board moodboard canvas reference card grid list preview details group collection note annotation source attribution tag filter search toolbar color extraction typography detection composition ai insight comparison',
  );
  const showAssets = match(
    'creative-assets',
    'asset card grid list preview inspector detail quick view selection group collection category tag search psd ai eps cdr fig pdf svg font mockup texture icon illustration template',
  );
  const showBrand = match(
    'brand',
    'brand overview identity profile status version activity logo variant clear space minimum size color swatch hex rgb hsl typography scale line height letter spacing guideline voice tone do dont rule consistency compliance issue approval history',
  );
  const showShared = match(
    'creative-shared',
    'shared creative color gradient editor spacing layout token pattern icon illustration mockup before after notes metadata source attribution version history approval indicator confidence',
  );
  const showPickers = match(
    'pickers',
    'picker resource asset reference brand kit logo color token font template modal select multi select loading error empty',
  );

  if (!showInspiration && !showAssets && !showBrand && !showShared && !showPickers) return null;

  const filteredAssets =
    assetCategory === 'all'
      ? sampleAssets
      : assetCategory === 'media'
        ? sampleAssets.filter((a) => ['image', 'video', 'audio', 'svg', 'font'].includes(a.kind))
        : sampleAssets.filter((a) => ['psd', 'ai', 'fig', 'pdf', 'other'].includes(a.kind));

  const complianceScore =
    reviewIssues.every((i) => i.status === 'approved') ? 98 : 82;

  return (
    <div className="space-y-4">
      {/* 1. Inspiration Components */}
      {showInspiration && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Inspiration Components
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Interactive moodboard canvas, drag-and-drop &amp; touch reordering, annotations, source attribution, and clearly labeled AI analysis.
            </p>
          </div>

          <DocCard
            title="Inspiration Board & Moodboard Canvas"
            description="Supports search, tag filters, sort, Board/Grid/List views, zoom, multi-select grouping, and bottom-sheet details."
            code={`<InspirationBoard title="Autumn Editorial" initialItems={refs} onToast={onToast} />`}
            docs={{
              props: 'title, initialItems: CreativeReference[], onToast?',
              usage: 'Switch between Board, Grid, and List layouts; click any reference to open notes, attribution, and AI analysis.',
              a11y: 'Provides keyboard/touch reorder arrows alongside drag-and-drop, plus ARIA checkboxes on cards.',
            }}
            onToast={onToast}
          >
            <InspirationBoard title="Autumn Studio Editorial" initialItems={sampleRefs} onToast={onToast} />
          </DocCard>

          <DocCard
            title="Collections, AI Analysis & Comparison"
            description="Clearly separates verified attribution from AI-analyzed color, typography, and composition insights."
            code={`<ColorExtractionPreview src={img} colors={extracted} />\n<AIInsightCard insight="..." confidence={88} />`}
            docs={{
              props: 'colors?, fonts?, note?, insight, confidence?, left, right',
              usage: 'Gracefully renders unanalyzed notices when analysis data has not been generated yet.',
              a11y: 'AI status is communicated via explicit text labels ("AI Analyzed", "Unverified"), never color alone.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <ReferenceCollection name="Daylight Framing" count={14} covers={[imgA, imgB, imgC]} onOpen={() => onToast('Opened Daylight Framing collection')} />
                <ReferenceCollection name="Warm Textures" count={9} covers={[imgB, imgD, imgA]} onOpen={() => onToast('Opened Warm Textures collection')} />
              </div>
              <ColorExtractionPreview src={imgA} colors={sampleRefs[0].analysis?.extractedColors} onPick={(hex) => onToast(`Copied ${hex}`)} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <TypographyDetectionPreview fonts={sampleRefs[0].analysis?.detectedFonts} />
                <CompositionAnalysis note={sampleRefs[0].analysis?.compositionNote} patternLabel={sampleRefs[0].analysis?.patternLabel} />
              </div>
              <AIInsightCard insight={sampleRefs[0].analysis?.insight ?? ''} confidence={88} />
              <ReferenceComparison left={sampleRefs[0]} right={sampleRefs[2]} />
            </div>
          </DocCard>
        </section>
      )}

      {/* 2. Asset Components */}
      {showAssets && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Asset Components
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Supports images, video, audio, fonts, SVG, PSD, AI, EPS, CDR, FIG, PDF, mockups, textures, icons, illustrations, and templates with honest fallback previews.
            </p>
          </div>

          <DocCard
            title="Multi-Format Asset Grid, Selection & Quick View"
            description="Only displays metadata actually present on each asset. Unsupported design formats show clear fallback cards."
            code={`<CreativeAssetGrid assets={assets} selectedIds={ids} onToggleSelect={toggle} onQuickView={open} />`}
            docs={{
              props: 'assets: CreativeAssetItem[], selectedIds?, onToggleSelect?, onQuickView?',
              usage: 'Combine category chips, multi-select action bar, and Quick View modal for Library asset workflows.',
              a11y: 'Selection checkboxes remain visible on touch devices without hover dependencies.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <AssetCategory label="All formats" count={sampleAssets.length} active={assetCategory === 'all'} onClick={() => setAssetCategory('all')} />
                <AssetCategory label="Media & Web" count={5} active={assetCategory === 'media'} onClick={() => setAssetCategory('media')} />
                <AssetCategory label="Design & Docs" count={5} active={assetCategory === 'design'} onClick={() => setAssetCategory('design')} />
              </div>

              <AssetSelectionBar
                count={selectedAssetIds.length}
                onAddToCollection={() => onToast(`Added ${selectedAssetIds.length} assets to collection`)}
                onAddToBoard={() => onToast(`Added ${selectedAssetIds.length} assets to Inspiration Board`)}
                onMove={() => onToast('Move dialog ready')}
                onRemove={() => {
                  onToast(`Confirmed removal of ${selectedAssetIds.length} items (demo only)`);
                  setSelectedAssetIds([]);
                }}
                onClear={() => setSelectedAssetIds([])}
              />

              <CreativeAssetGrid
                assets={filteredAssets}
                selectedIds={selectedAssetIds}
                onToggleSelect={(id) =>
                  setSelectedAssetIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
                }
                onQuickView={setQuickViewAsset}
              />
            </div>
          </DocCard>

          <DocCard
            title="Asset List, Collections & Inspector"
            description="Compact list rows, search results, folder collections, and side-by-side detail inspector."
            code={`<CreativeAssetInspector asset={asset} onRename={...} onUse={...} />`}
            docs={{
              props: 'asset: CreativeAssetItem, onRename?, onCopy?, onUse?',
              usage: 'Use inside desktop inspector panels or mobile sheets.',
              a11y: 'All actions are real interactive buttons with accessible labels.',
            }}
            onToast={onToast}
          >
            <div className="w-full grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-3 items-start">
              <div className="space-y-2.5 min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <AssetCollection name="Campaign Stills" count={24} onOpen={() => onToast('Opened Campaign Stills')} />
                  <AssetCollection name="Brand Source Files" count={12} onOpen={() => onToast('Opened Brand Source Files')} />
                </div>
                <div className="sq-card surface-card bg-white dark:bg-[#141418] p-1.5 space-y-0.5">
                  {sampleAssets.slice(0, 4).map((a) => (
                    <CreativeAssetListItem
                      key={a.id}
                      asset={a}
                      selected={selectedAssetIds.includes(a.id)}
                      onToggleSelect={(id) =>
                        setSelectedAssetIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
                      }
                      onQuickView={setQuickViewAsset}
                    />
                  ))}
                </div>
                <div className="sq-card surface-card bg-white dark:bg-[#141418] p-1.5">
                  <AssetSearchResult asset={sampleAssets[5]} onSelect={setQuickViewAsset} />
                </div>
              </div>
              <CreativeAssetInspector
                asset={sampleAssets[0]}
                onRename={(name) => onToast(`Renamed to ${name}`)}
                onCopy={() => onToast(`Copied ${sampleAssets[0].name}`)}
                onUse={() => onToast(`Inserted ${sampleAssets[0].name}`)}
              />
            </div>
          </DocCard>

          <AssetQuickView
            asset={quickViewAsset}
            open={Boolean(quickViewAsset)}
            onClose={() => setQuickViewAsset(null)}
            onCopy={() => quickViewAsset && onToast(`Copied ${quickViewAsset.name}`)}
            onUse={() => {
              if (quickViewAsset) onToast(`Added ${quickViewAsset.name} to project`);
              setQuickViewAsset(null);
            }}
            onRename={(next) => onToast(`Renamed to ${next}`)}
          />
        </section>
      )}

      {/* 3. Brand Components */}
      {showBrand && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Brand Components
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Compact, Library-native Brand Knowledge System covering identity, logo rules, color tokens, typography, guidelines, and AI review approvals.
            </p>
          </div>

          <DocCard
            title="Brand Overview, Profile & Activity"
            description="Lightweight summary card designed to sit naturally inside the Library workspace."
            code={`<BrandOverviewCard name="Muse Space" version="v2.4" status="approved" stats={stats} />`}
            docs={{
              props: 'name, tagline, voiceSummary, version, updated, status, stats',
              usage: 'Display current Brand status, version, asset counts, and recent approval activity.',
              a11y: 'High-contrast labels across Light Mode and Dark Studio.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <BrandOverviewCard
                name="Muse Space"
                tagline="Calm, tactile creative studio for modern storytellers."
                voiceSummary="Warm, clear, encouraging, and effortlessly concise."
                version="v2.4"
                updated="2 days ago"
                status="approved"
                stats={[
                  { label: 'Logos', count: 4 },
                  { label: 'Colors', count: 6 },
                  { label: 'Fonts', count: 2 },
                  { label: 'Rules', count: 14 },
                ]}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <BrandProfile name="Muse Space" tagline="Studio Pastel Edition" audience="Video creators & designers" />
                <BrandActivity
                  events={[
                    { id: 'ba1', text: 'Updated button contrast token', time: '2d ago', status: 'approved' },
                    { id: 'ba2', text: 'Cover spacing proposal', time: 'Today', status: 'ai-suggested' },
                  ]}
                />
              </div>
            </div>
          </DocCard>

          <DocCard
            title="Logo System & Usage Rules"
            description="Variant switcher, light/dark backgrounds, clear space, minimum size, and incorrect usage examples."
            code={`<LogoVariantSelector value={variant} onChange={setVariant} />\n<LogoPreview variant={variant} />`}
            docs={{
              variants: 'primary, secondary, symbol, monochrome',
              usage: 'Always verify legibility across both Light and Dark surfaces.',
              a11y: 'Variant selector implements radiogroup semantics.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <LogoVariantSelector value={logoVariant} onChange={setLogoVariant} />
              <LogoPreview variant={logoVariant} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <LogoClearSpacePreview />
                <LogoMinimumSizePreview />
              </div>
              <IncorrectLogoUsageExamples />
              <LogoUsageRules
                rules={[
                  'Use the primary lockup in top bars and presentation headers.',
                  'Switch to the monochrome mark on single-ink print or high-contrast badges.',
                ]}
              />
            </div>
          </DocCard>

          <DocCard
            title="Color System & Typography Scale"
            description="HEX, RGB, and HSL tokens with one-tap copy, interactive font weight preview, and spacing specs."
            code={`<BrandColorPalette colors={colors} onCopy={...} />\n<FontFamilyCard family="Outfit" role="Display" sample="..." />`}
            docs={{
              props: 'colors: BrandColorSpec[], family, role, sample',
              usage: 'Copy any brand color value cleanly without leaving the Library.',
              a11y: 'Displays exact values alongside role badges.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <BrandColorPalette colors={BRAND_COLORS} onCopy={(hex) => onToast(`Copied ${hex}`)} />
              <FontFamilyCard family="Outfit" role="Display & Headlines" sample="Quietly expressive studio typography" />
              <TypographyScale />
              <LineHeightAndTrackingPreview />
            </div>
          </DocCard>

          <DocCard
            title="Guidelines, AI Consistency Review & Approvals"
            description="Clearly separates Approved rules from AI Suggested proposals until reviewed by a human."
            code={`<BrandConsistencyResult score={82} checkedCount={14} issues={issues} onApproveIssue={...} />`}
            docs={{
              variants: 'approved, pending-review, ai-suggested, rejected, outdated',
              usage: 'Require explicit Approve / Reject actions before promoting AI suggestions to official brand rules.',
              a11y: 'Status badges pair icon + text for unambiguous state communication.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <GuidelineCard title="Brand Voice" body="Friendly, grounded, and practical. Avoid jargon or hype." tag="Voice" />
                <GuidelineCard title="Visual Style" body="Soft pastel accents on airy matte surfaces with concentric corners." tag="Style" />
                <GuidelineCard title="Iconography" body="Single-tone Solar Icons at consistent 1.8px linear weight." tag="Icons" />
              </div>
              <BrandDoDont
                doText="Reserve pastel yellow for the single main action on each view."
                dontText="Repeat bright yellow CTAs across secondary cards or toolbars."
              />
              <BrandRuleCard title="Concentric Corner Harmony" explanation="Inner radii derive from outer radius minus padding so edges feel evenly cushioned." status="approved" />
              <BrandConsistencyResult
                score={complianceScore}
                checkedCount={14}
                issues={reviewIssues}
                onApproveIssue={(id) => {
                  setReviewIssues((prev) => prev.map((x) => (x.id === id ? { ...x, status: 'approved' } : x)));
                  onToast('Approved brand improvement');
                }}
                onRejectIssue={(id) => {
                  setReviewIssues((prev) => prev.map((x) => (x.id === id ? { ...x, status: 'rejected' } : x)));
                  onToast('Rejected AI suggestion');
                }}
              />
              <ApprovalRequest
                title="Promote mobile caption spacing to v2.5"
                summary="Increases line height from 1.25 to 1.35 on narrow 320–374px screens."
                status="pending-review"
                onApprove={() => onToast('Promoted to v2.5 draft')}
                onReject={() => onToast('Request declined')}
              />
              <BrandVersionHistory entries={VERSION_HISTORY} onRestore={(v) => onToast(`Queued restore to ${v.version}`)} />
            </div>
          </DocCard>
        </section>
      )}

      {/* 4. Shared Creative Components */}
      {showShared && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Shared Creative Components
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Reusable primitives shared across Inspiration, Assets, and Brand without duplicating logic.
            </p>
          </div>

          <DocCard
            title="Approval States, Gradient Editor, Tokens & Previews"
            description="Every approval badge, gradient builder, spacing scale, layout grid, pattern, note, metadata, and comparison block."
            code={`<ApprovalIndicator status="ai-suggested" />\n<GradientEditorUI onToast={onToast} />`}
            docs={{
              props: 'status, spec, tokens, entries, data',
              usage: 'Compose these primitives across any Library or future workspace.',
              a11y: 'Interactive sliders and swatch buttons expose explicit ARIA labels.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <div className="flex flex-wrap gap-2">
                {(['approved', 'pending-review', 'ai-suggested', 'rejected', 'outdated'] as const).map((st) => (
                  <ApprovalIndicator key={st} status={st} />
                ))}
              </div>
              <GradientEditorUI onToast={onToast} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <SpacingTokenPreview
                  tokens={[
                    { name: 'space-1', px: 4, usage: 'Tight icon gaps' },
                    { name: 'space-2', px: 8, usage: 'Button groups' },
                    { name: 'space-3', px: 12, usage: 'Card gutters' },
                    { name: 'space-4', px: 16, usage: 'Panel padding' },
                    { name: 'space-6', px: 24, usage: 'Section breaks' },
                  ]}
                />
                <LayoutTokenPreview />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <DesignPatternPreview kind="dots" label="Soft Dots" />
                <DesignPatternPreview kind="grid" label="Studio Grid" />
                <DesignPatternPreview kind="diagonal" label="Draft Stripe" />
                <DesignPatternPreview kind="aura" label="Pastel Aura" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <IconPreview label="Palette" icon={<PaletteIcon className="h-5 w-5" strokeWidth={1.8} />} />
                <IconPreview label="Edit" icon={<PenNewSquareIcon className="h-5 w-5" strokeWidth={1.8} />} />
                <IconPreview label="Trust" icon={<ShieldCheckIcon className="h-5 w-5" strokeWidth={1.8} />} />
                <IconPreview label="Insight" icon={<StarsMinimalisticIcon className="h-5 w-5" strokeWidth={1.8} />} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <IllustrationPreview title="Layered Squircle" />
                <MockupPreview title="Mobile Cover Frame" aspect="phone" />
                <MockupPreview title="Social Share Card" aspect="card" accent="#EDF485" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <CreativeNotes
                  notes={[
                    { id: 'cn1', text: 'Keep border opacity under 10% in Dark Studio.', author: 'Maya', timestamp: 'Today', pinned: true },
                  ]}
                />
                <SourceAttribution
                  data={{
                    platform: 'Studio Archive',
                    author: 'Maya Lin',
                    license: 'Internal commercial use',
                    importDate: 'Dec 28, 2026',
                    verified: true,
                  }}
                />
              </div>
              <CreativeMetadata
                columns={3}
                entries={[
                  { label: 'System', value: 'Studio Pastel' },
                  { label: 'Version', value: 'v2.4', mono: true },
                  { label: 'Surface', value: 'Matte Squircle' },
                ]}
              />
              <BeforeAfterComparison
                before="Hard 3px shadows and bright white rim highlights across every button."
                after="Whisper-soft matte surfaces with crisp dark ink and quiet pastel accents."
                status="approved"
              />
              <CreativeVersionHistory entries={VERSION_HISTORY} onRestore={(e) => onToast(`Restored ${e.version}`)} />
            </div>
          </DocCard>
        </section>
      )}

      {/* 5. Resource Picker Components */}
      {showPickers && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
                Resource Picker Components
              </h2>
              <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                Reusable cross-workspace pickers supporting search, filters, single/multi-select, empty, loading, and error states.
              </p>
            </div>
            <div className="flex items-center gap-1">
              {(['ready', 'loading', 'error'] as const).map((st) => (
                <Button key={st} size="sm" variant={pickerState === st ? 'pink' : 'soft'} onClick={() => setPickerState(st)}>
                  {st}
                </Button>
              ))}
            </div>
          </div>

          <DocCard
            title="Cross-Workspace Library Pickers"
            description="Single unified ResourcePickerShell powers Asset, Reference, Brand Kit, Logo, Color Token, Font, and Template pickers."
            code={`<ColorTokenPicker tokens={tokens} selectedIds={ids} onChange={setIds} onConfirm={...} />`}
            docs={{
              props: 'items, selectedIds, onChange, multi?, loading?, error?, onConfirm?, onCancel?',
              usage: 'Embed inside modals, sheets, or drawers across any Muse Space workspace.',
              a11y: 'Every card button exposes aria-pressed state and keyboard focus.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5">
                {(
                  [
                    ['asset', 'Asset'],
                    ['ref', 'Reference'],
                    ['brand', 'Brand Kit'],
                    ['logo', 'Logo'],
                    ['color', 'Color Token'],
                    ['font', 'Font'],
                    ['template', 'Template'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={pickerTab === id}
                    onClick={() => setPickerTab(id)}
                    className={`sq-btn-sm min-h-[36px] sm:min-h-0 px-3 py-1.5 text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      pickerTab === id
                        ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                        : 'btn-tactile-soft bg-white dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {pickerTab === 'asset' && (
                <CreativeAssetPicker
                  multi
                  categories={['media', 'design']}
                  loading={pickerState === 'loading'}
                  error={pickerState === 'error' ? 'Network timeout while reading Library index.' : undefined}
                  onRetry={() => setPickerState('ready')}
                  selectedIds={pickedIds}
                  onChange={setPickedIds}
                  onConfirm={(ids) => onToast(`Selected ${ids.length} assets`)}
                  items={sampleAssets.slice(0, 6).map((a) => ({
                    id: a.id,
                    label: a.name,
                    subtitle: a.size,
                    category: ['image', 'video', 'audio', 'svg', 'font'].includes(a.kind) ? 'media' : 'design',
                  }))}
                />
              )}
              {pickerTab === 'ref' && (
                <ReferencePicker
                  loading={pickerState === 'loading'}
                  error={pickerState === 'error' ? 'Unable to sync references right now.' : undefined}
                  onRetry={() => setPickerState('ready')}
                  selectedIds={pickedIds}
                  onChange={setPickedIds}
                  onConfirm={(ids) => onToast(`Picked reference ${ids.join(', ')}`)}
                  items={sampleRefs.map((r) => ({ id: r.id, label: r.title, subtitle: r.category }))}
                />
              )}
              {pickerTab === 'brand' && (
                <BrandKitPicker
                  loading={pickerState === 'loading'}
                  error={pickerState === 'error' ? 'Brand Kits failed to load.' : undefined}
                  onRetry={() => setPickerState('ready')}
                  selectedIds={pickedIds}
                  onChange={setPickedIds}
                  onConfirm={() => onToast('Applied Brand Kit')}
                  items={[
                    { id: 'bk1', label: 'Muse Space — Core', subtitle: 'v2.4 · Approved' },
                    { id: 'bk2', label: 'Editorial Reels Pack', subtitle: 'v1.2 · Pending review' },
                  ]}
                />
              )}
              {pickerTab === 'logo' && (
                <LogoPicker value={pickedLogo} onChange={setPickedLogo} onConfirm={() => onToast(`Selected ${pickedLogo} logo`)} />
              )}
              {pickerTab === 'color' && (
                <ColorTokenPicker
                  tokens={BRAND_COLORS}
                  selectedIds={pickedColors}
                  onChange={setPickedColors}
                  onConfirm={(ids) => onToast(`Selected ${ids.length} color tokens`)}
                />
              )}
              {pickerTab === 'font' && (
                <FontPicker
                  fonts={[
                    { id: 'f1', family: 'Outfit', role: 'Display & Headings' },
                    { id: 'f2', family: 'Inter', role: 'UI Body' },
                    { id: 'f3', family: 'JetBrains Mono', role: 'Tokens & Timecodes' },
                  ]}
                  selectedIds={pickedFont}
                  onChange={setPickedFont}
                  onConfirm={() => onToast('Selected font family')}
                />
              )}
              {pickerTab === 'template' && (
                <TemplatePicker
                  loading={pickerState === 'loading'}
                  error={pickerState === 'error' ? 'Templates unavailable.' : undefined}
                  onRetry={() => setPickerState('ready')}
                  selectedIds={pickedIds}
                  onChange={setPickedIds}
                  onConfirm={() => onToast('Loaded template')}
                  items={[
                    { id: 'tp1', label: '9:16 Creator Reel', subtitle: '1080 × 1920' },
                    { id: 'tp2', label: 'Square Carousel Cover', subtitle: '1080 × 1080' },
                    { id: 'tp3', label: 'Brand One-Pager', subtitle: '1920 × 1080' },
                  ]}
                />
              )}
            </div>
          </DocCard>
        </section>
      )}
    </div>
  );
}
