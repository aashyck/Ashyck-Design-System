# Creative Library Components

Covers `Assets.tsx`, `CreativeAssets.tsx`, `References.tsx`, `Inspiration.tsx`, `CreativeShared.tsx`, and `ResourcePickers.tsx`.

---

## 1. Core vs Extended Creative Assets (`Assets.tsx` & `CreativeAssets.tsx`)

### `Assets.tsx` (6 Core Formats)
- `AssetKind = 'image' | 'video' | 'audio' | 'svg' | 'font' | 'doc'`
- Components: `FileTypeIcon`, `DuplicateAssetIndicator`, `AssetCard`, `AssetGrid`, `AssetList`, `FileProperties`, `LicenseInformation`, `AssetDetailsPanel`, `AssetInspector`, `FolderTree`, `FileBrowser`, `FileDropzone`, `ImportDialog`, `FontPreview`, `ColorPalette`, `SvgPreview`, `ImagePreview`, `AssetPicker`.

### `CreativeAssets.tsx` (17 Extended Formats)
- `ExtendedAssetKind` adds `'psd' | 'ai' | 'eps' | 'cdr' | 'fig' | 'pdf' | 'mockup' | 'texture' | 'icon' | 'illustration' | 'template' | 'other'`.
- `EXTENDED_ASSET_META`: Icon, extension badge, color tone, and description for all 17 formats.
- **Honest Non-Renderable Fallback:** `CreativeAssetPreview` renders real images/SVGs/swatches when available, and displays clean structured format badges + metadata placeholders for proprietary binary formats (`.psd`, `.ai`, `.eps`, `.cdr`, `.fig`, `.pdf`) without faking native file parsing.
- **Full Browser Workflow:**
  - Filtering & Organization: `AssetCategory`, `AssetTag`, `AssetGroup`, `AssetCollection`, `AssetSearchResult`.
  - Views & Selection: `CreativeAssetCard`, `CreativeAssetGrid`, `CreativeAssetListItem`, `AssetSelectionBar` (sticky bulk action bar for `Add to Collection`, `Add to Board`, `Move`, `Remove`).
  - Inspection: `CreativeAssetDetailPanel`, `CreativeAssetInspector` (inline rename, folder, license, tags, Use action), `AssetQuickView` (modal preview).

---

## 2. Moodboards & Creative Inspiration (`References.tsx` & `Inspiration.tsx`)

### `References.tsx`
Simple foundational reference cards & specimens: `ColorSwatch`, `ColorPalettePreview`, `TypographySpecimen`, `DesignStylePreview`, `BrandReferencePreview`, `ReferenceCard`, `ReferenceGrid`, `Moodboard`, `ReferenceBoard`.

### `Inspiration.tsx`
Rich interactive creative board & AI analysis components:
- Toolbar & Organization: `ReferenceTag`, `ReferenceFilter`, `ReferenceSearch`, `ReferenceToolbar` (`layout: 'canvas' | 'grid' | 'list'`, `sort: 'recent' | 'name' | 'category'`), `ReferenceList`, `ReferenceGroup`, `ReferenceCollection`.
- Annotations & Details: `ReferenceAnnotation` (numbered canvas/preview pin markers), `ReferencePreview`, `ReferenceNote`, `ReferenceSourceInformation`, `ReferenceDetailsPanel`.
- Visual Analysis Cards: `ExtractedColorPalette`, `ColorExtractionPreview`, `TypographyDetectionPreview`, `VisualStyleTags`, `CompositionAnalysis`, `AIInsightCard`, `ReferenceAnalysisResult`, `ReferenceComparison`.
- **Interactive Moodboard Canvas:** `MoodboardCanvas` & `InspirationBoard` supporting freeform canvas item positioning/dragging, grid/list layout switching, pinning/annotations, filtering, and clicking items to open `ReferenceDetailsPanel`.

---

## 3. Shared Creative Tokens & Workflows (`CreativeShared.tsx`)

- **Approvals & Confidence:** `ApprovalIndicator` (`approved | pending-review | ai-suggested | rejected | outdated` via `APPROVAL_META`) and `ConfidenceIndicator` (tabular score bar, e.g. `89%`). Note: AI suggestions in `MuseEditorWorkspace` and `Inspiration` explicitly carry `(Unverified)` or simulated tags until user approval.
- **Visual Token Helpers:** `GradientPreview`, `GradientEditorUI`, `SpacingTokenPreview`, `LayoutTokenPreview`, `DesignPatternPreview`, `IconPreview`, `IllustrationPreview`, `MockupPreview`.
- **Audit & Provenance:** `CreativeNotes`, `CreativeMetadata`, `SourceAttribution`, `CreativeVersionHistory`, `BeforeAfterComparison`.

---

## 4. Resource Pickers (`ResourcePickers.tsx`)

Composable modal/drawer pickers built on `ResourcePickerShell`:
- `CreativeAssetPicker` (attach creative library files)
- `ReferencePicker` (attach inspiration references)
- `BrandKitPicker` (switch active brand kit)
- `LogoPicker` (select logo variant `'primary' | 'mono-dark' | 'mono-light' | 'icon-only' | 'horizontal'`)
- `ColorTokenPicker` (pick brand palette tokens)
- `FontPicker` (select font families)
- `TemplatePicker` (pick reusable studio/export templates)

Used heavily in `MuseEditorWorkspace` (`Analyze`, `Plan`, `Export` tabs) to bind cross-workspace context chips.
