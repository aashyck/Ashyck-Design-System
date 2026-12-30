# Complete Component Catalog

This catalog maps every module and exported symbol across the Ashyck Design System repository, explicitly marking whether a module is re-exported by the public barrel (`src/components/ds/index.ts`) or requires a direct import.

---

## 1. Public Barrel (`src/components/ds/index.ts` — 21 Re-Exported Modules)

Import from `'../components/ds'` OR `'../components/ds/<Module>'`.

| Module | Purpose | Exported Components & Values | Exported Types |
|---|---|---|---|
| `Button.tsx` | Tactile buttons, icon actions, groups, hotkeys | `Button`, `IconButton`, `ButtonGroup`, `Kbd` | `ButtonVariant`, `ButtonSize`, `ButtonProps`, `IconButtonProps`, `ButtonGroupProps`, `KbdProps` |
| `Layout.tsx` | App workspace shell primitives & navigation | `WorkspaceContainer`, `Toolbar`, `Tabs`, `TabItem`, `SplitView`, `ResizablePanel`, `ScrollArea`, `Breadcrumb`, `Divider`, `EmptyLayout` | `WorkspaceContainerProps`, `ToolbarProps`, `TabItemOption`, `TabsProps`, `TabItemProps`, `SplitViewProps`, `ResizablePanelProps`, `ScrollAreaProps`, `BreadcrumbItem`, `BreadcrumbProps`, `DividerProps`, `EmptyLayoutProps` |
| `Inputs.tsx` | Recessed form controls, pickers, sliders | `Input`, `Textarea`, `SearchInput`, `Select`, `Combobox`, `Checkbox`, `Radio`, `RadioGroup`, `Switch`, `Slider`, `RangeSlider`, `NumberInput`, `ColorPicker`, `DatePicker` | `ControlSize`, `InputProps`, `TextareaProps`, `SearchInputProps`, `SelectOption`, `SelectProps`, `ComboboxProps`, `CheckboxProps`, `RadioOption`, `RadioGroupProps`, `SwitchProps`, `SliderProps`, `RangeSliderProps`, `NumberInputProps`, `ColorPickerProps`, `DatePickerProps` |
| `DataDisplay.tsx` | Cards, lists, sortable table, badges, overlays | `Card`, `List`, `ListItem`, `Grid`, `Table`, `Badge`, `Avatar`, `Tooltip`, `Popover`, `Accordion`, `ProgressBar`, `ProgressRing`, `Skeleton`, `EmptyState`, `ErrorState` | `CardProps`, `ListItemProps`, `TableColumn`, `TableProps`, `BadgeTone`, `AvatarProps`, `AccordionItem` |
| `Overlays.tsx` | Modals, drawers, mobile sheets, menus, command palette, toasts | `Modal`, `Drawer`, `Sheet`, `DropdownMenu`, `ContextMenu`, `CommandPalette`, `ConfirmDialog`, `AlertDialog`, `Toast`, `NotificationCenter` | `ModalProps`, `DrawerProps`, `SheetProps`, `MenuAction`, `CommandItem`, `NotificationItem` |
| `DocCard.tsx` | Interactive specimen documentation container | `DocCard` | `DocMeta`, `DocCardProps` |
| `Media.tsx` | Media library cards, grids/lists, video/audio players, scrubbing, A/B preview | `MediaThumbnail`, `MediaMetadata`, `MediaCard`, `MediaGrid`, `MediaList`, `MediaPreview`, `MediaInfoPanel`, `MediaInspector`, `TimelineScrubber`, `VolumeControl`, `PlaybackSpeedSelector`, `SubtitleControl`, `QualitySelector`, `PlayerControls`, `WaveformViewer`, `VideoPlayer`, `AudioPlayer`, `FrameViewer`, `ABMediaComparison`, `OriginalVsEditedPreview`, `MediaVariantSelector` | `MediaItemData` |
| `Sources.tsx` | Connected media sources & URL download queue UI | `SourceAvailabilityIndicator`, `MediaSourceCard`, `SourceSelector`, `SourceInformation`, `SourceHistory`, `DownloadStatus`, `DownloadProgress`, `DownloadQueueItem` | `AvailabilityStatus`, `MediaSource`, `SourceHistoryEntry`, `DownloadState` |
| `Assets.tsx` | Core 6-format asset cards, folder tree, dropzone, previewers | `FileTypeIcon`, `DuplicateAssetIndicator`, `AssetCard`, `AssetGrid`, `AssetList`, `FileProperties`, `LicenseInformation`, `AssetDetailsPanel`, `AssetInspector`, `FolderTree`, `FileBrowser`, `FileDropzone`, `ImportDialog`, `FontPreview`, `ColorPalette`, `SvgPreview`, `ImagePreview`, `AssetPicker` | `AssetKind`, `AssetItem`, `FolderNode` |
| `References.tsx` | Moodboards, color swatches, type specimens, style previews | `ColorSwatch`, `ColorPalettePreview`, `TypographySpecimen`, `DesignStylePreview`, `BrandReferencePreview`, `ReferenceCard`, `ReferenceGrid`, `Moodboard`, `ReferenceBoard` | `ReferenceItem` |
| `Tasks.tsx` | 10-state background job queues, controls, timelines & summaries | `TASK_STATE_CONFIG`, `TaskStatusBadge`, `TaskStateIndicator`, `TaskProgressBar`, `TaskCircularProgress`, `TaskEtaDisplay`, `TaskSpeedIndicator`, `TaskStepTracker`, `TaskTimeline`, `TaskCompletionSummary`, `PauseButton`, `ResumeButton`, `RetryButton`, `RestartButton`, `CancelButton`, `PrioritySelector`, `TaskSettingsButton`, `ExpandTaskDetailsButton`, `TaskActionMenu`, `TaskControlsBar`, `BulkTaskActions`, `TaskDashboardSummary`, `TaskRow`, `TaskCard`, `TaskList`, `TaskQueue`, `ActiveTasks`, `PendingTasks`, `CompletedTasks`, `FailedTasks`, `CancelledTasks`, `TaskHistory`, `TaskDetailsPanel` | `TaskState`, `TaskPriority`, `TaskStep`, `TaskTimelineEvent`, `TaskItem`, `TaskStateConfig` |
| `Scheduler.tsx` | Priority queues, dependency DAG cards, concurrency & timeline | `TaskPriorityIndicator`, `WaitingReasonIndicator`, `TaskSchedulingExplanation`, `SchedulerOverview`, `TaskDependencyView`, `ConcurrentTaskView`, `ResourceAllocationView`, `TaskExecutionTimeline` | `DependencyNode`, `AllocationSlice`, `ExecutionBar` |
| `ToolsAndResources.tsx` | Tool health status & optional system telemetry widgets | `ToolAvailabilityIndicator`, `ToolHealthStatus`, `ToolVersionInformation`, `ToolUpdateStatus`, `ToolCompatibilityIndicator`, `ToolErrorDetails`, `ActiveToolDisplay`, `ToolExecutionDetails`, `ToolStatusCard`, `CpuUsage`, `RamUsage`, `StorageUsage`, `NetworkActivity`, `ResourceWarning`, `ResourceHistoryChart`, `ResourceMonitorPanel` | `ToolAvailability`, `ToolHealth`, `ToolInfo`, `ResourceSnapshot` |
| `Logs.tsx` | Filterable, searchable, copyable diagnostic task log viewers | `CopyLogAction`, `FilterLogs`, `SearchLogs`, `ExpandableLogEntry`, `ExecutionLog`, `ErrorLog`, `WarningLog`, `DiagnosticDetails`, `RetryExplanation`, `TaskLogViewer` | `LogLevel`, `TaskLogEntry` |
| `CreativeShared.tsx` | Approval badges, gradients, spacing/layout tokens, creative notes, versions | `APPROVAL_META`, `ApprovalIndicator`, `ConfidenceIndicator`, `GradientPreview`, `GradientEditorUI`, `SpacingTokenPreview`, `LayoutTokenPreview`, `DesignPatternPreview`, `IconPreview`, `IllustrationPreview`, `MockupPreview`, `CreativeNotes`, `CreativeMetadata`, `SourceAttribution`, `CreativeVersionHistory`, `BeforeAfterComparison` | `ApprovalStatus`, `GradientSpec`, `SpacingToken`, `LayoutTokenPreview` (inferred), `PatternKind`, `CreativeNoteItem`, `MetadataEntry`, `SourceAttributionData`, `CreativeVersionEntry` |
| `Inspiration.tsx` | Interactive moodboard canvas, pinning/annotations, AI visual analysis cards | `ReferenceTag`, `ReferenceFilter`, `ReferenceSearch`, `ReferenceToolbar`, `ReferenceList`, `ReferenceAnnotation`, `ReferencePreview`, `ReferenceNote`, `ReferenceSourceInformation`, `ReferenceGroup`, `ReferenceCollection`, `ExtractedColorPalette`, `ColorExtractionPreview`, `TypographyDetectionPreview`, `VisualStyleTags`, `CompositionAnalysis`, `AIInsightCard`, `ReferenceAnalysisResult`, `ReferenceComparison`, `ReferenceDetailsPanel`, `MoodboardCanvas`, `InspirationBoard` | `ReferenceAnnotationItem`, `CreativeAnalysisData`, `CreativeReference`, `ReferenceLayoutMode`, `ReferenceSortMode` |
| `CreativeAssets.tsx` | Extended 17-format creative assets browser, inspector, quick-view modal | `EXTENDED_ASSET_META`, `CreativeAssetTypeBadge`, `CreativeAssetPreview`, `AssetCategory`, `AssetTag`, `AssetGroup`, `AssetCollection`, `AssetSearchResult`, `CreativeAssetCard`, `CreativeAssetGrid`, `CreativeAssetListItem`, `AssetSelectionBar`, `CreativeAssetDetailPanel`, `CreativeAssetInspector`, `AssetQuickView` | `ExtendedAssetKind`, `CreativeAssetItem`, `AssetMenuActionKind` |
| `Brand.tsx` | Brand identity cards, SVG logo rules, color/type systems, compliance approval | `BrandOverviewCard`, `LogoMarkSvg`, `LogoVariantSelector`, `LogoPreview`, `LogoClearSpacePreview`, `LogoMinimumSizePreview`, `IncorrectLogoUsageExamples`, `LogoUsageRules`, `BrandColorToken`, `BrandColorPalette`, `FontWeightSelector`, `FontFamilyCard`, `TypographyScale`, `LineHeightAndTrackingPreview`, `GuidelineCard`, `BrandDoDont`, `BrandRuleCard`, `BrandGuidelineSection`, `BrandComplianceIndicator`, `BrandIssueCard`, `BrandConsistencyResult`, `ApprovalRequest`, `BrandBeforeAfterPreview`, `BrandVersionHistory` | `BrandStatus`, `BrandVersion`, `BrandLastUpdated`, `BrandIdentitySummary`, `BrandProfile`, `BrandAssetSummary`, `BrandActivity`, `LogoVariantId`, `BrandColorRole`, `BrandColorSpec` |
| `ResourcePickers.tsx` | Selectors to attach assets, references, brand kits, logos, colors, fonts, templates | `ResourcePickerShell`, `CreativeAssetPicker`, `ReferencePicker`, `BrandKitPicker`, `LogoPicker`, `ColorTokenPicker`, `FontPicker`, `TemplatePicker` | `PickerOption` |
| `AnimatedGradients.tsx` | Opt-in GPU animated gradients & 6-state AI activity surfaces | `AnimatedGradientBackground`, `AnimatedGradientBorder`, `AnimatedGradientGlow`, `AnimatedGradientSurface`, `AIActivityAnimation` | `AnimationSpeed`, `AnimationDirection`, `AnimationIntensity`, `AnimationMode`, `AIActivityState`, `AnimatedGradientOptions`, `*Props` |
| `PhotoEditor.tsx` | Complete photo studio: 8 tools, canvas, crop/resize, 14 adjustments, layers, brush/masking, A/B, UI-only AI/Export | `DEFAULT_CROP_RESIZE`, `RESIZE_PRESETS`, `DEFAULT_PHOTO_ADJUSTMENTS`, `COLOR_PRESETS`, `DEFAULT_BRUSH_SETTINGS`, `BRUSH_PRESETS`, `DEFAULT_MASK_STATE`, `DEFAULT_EXPORT_CONFIG`, `buildPhotoFilterCss`, `estimateExportKb`, `CanvasZoomControls`, `CanvasBackgroundPicker`, `CanvasToolbar`, `PhotoCanvas`, `PHOTO_TOOLS`, `PhotoEditingToolbar`, `CropAndResizePanel`, `ColorAdjustmentPanel`, `PhotoLayerManager`, `BrushCursorPreview`, `BrushAndEraserPanel`, `MaskingControlsPanel`, `PhotoComparisonView`, `AIPhotoEditingPanel`, `ImageExportPanel`, `PhotoEditingWorkbench` | `PhotoToolId`, `CanvasBgMode`, `CropAspectId`, `CropResizeState`, `ResizePreset`, `PhotoAdjustments`, `ColorPreset`, `BlendMode`, `PhotoLayer`, `BrushSettings`, `BrushPreset`, `MaskState`, `PaintStroke`, `PhotoExportConfig`, `ComparisonMode`, `*Props` |

---

## 2. DS Guide & Showcase Modules (NOT in `src/components/ds/index.ts` — Direct Import)

| File Path | Exports | Purpose |
|---|---|---|
| `src/components/ds/ResponsiveGuide.tsx` | `ResponsiveGuide` | Interactive table switching 7 screen tiers & responsive component matrix |
| `src/components/ds/Phase1Showcase.tsx` | `Phase1Filter`, `Phase1Showcase` | Showcase for Layout, Basic UI, Data Display, Overlays, Media & Sources |
| `src/components/ds/Phase2Showcase.tsx` | `Phase2Filter`, `Phase2Showcase` | Showcase for Assets & References |
| `src/components/ds/Phase4Showcase.tsx` | `Phase4Filter`, `Phase4Showcase` | Showcase for Tasks, Scheduler, Tools, Resources & Logs |
| `src/components/ds/Phase5Showcase.tsx` | `Phase5Filter`, `Phase5Showcase` | Showcase for Inspiration, Creative Assets, Brand, Creative Shared & Pickers |
| `src/components/ds/DesignSystemEnhancementShowcase.tsx` | `DesignSystemEnhancementShowcase`, `DesignSystemEnhancementShowcaseProps` | Viewport switcher (`375px` / `768px` / `Desktop`) + Animated Gradients & Photo Studio showcase |

---

## 3. Muse Application & Timeline Modules (NOT in `src/components/ds/index.ts`)

| File Path | Exports | Purpose |
|---|---|---|
| `src/components/muse/MuseShell.tsx` | `MuseShell`, `SystemViewMode` | Responsive left icon rail + top bar + mobile bottom nav + project switcher slot |
| `src/components/muse/MuseMediaWorkspace.tsx` | `MuseMediaWorkspace`, `MediaTab` | `Download` (with `/api/media-inspect`), `Collection` (paginated, filterable), and `Player` |
| `src/components/muse/MuseLibraryWorkspace.tsx` | `MuseLibraryWorkspace`, `LibraryTab` | `Inspiration`, `Assets`, and `Brand` interactive workspaces |
| `src/components/muse/MuseEditorWorkspace.tsx` | `MuseEditorWorkspace`, `EditorTab` | `Analyze`, `Plan`, `Timeline` (`MuseTimelineEditor`), and `Export` workspaces |
| `src/components/muse/MuseContextualSheets.tsx` | `MusePrimarySection`, `MuseWorkspaceContext`, `MuseAiSheet`, `MuseTasksSheet` | Slide-over AI Assistant (demo responses) & Tasks monitor drawer |
| `src/components/muse/MuseGlobalModals.tsx` | `isEditableTarget`, `GlobalSearchCategory`, `GlobalSearchResultItem`, `MuseGlobalSearchModal`, `MuseShortcutsModal` | Cross-workspace search dialog (`Cmd/Ctrl+P` / `/`) & shortcuts cheatsheet (`?`) |
| `src/components/muse/MuseStateNotice.tsx` | `MuseStateNotice`, `MuseStateKind` | 11 standard state views (`empty`, `no-results`, `loading`, `queued`, `uploading`, `processing`, `retrying`, `offline`, `error`, `denied`, `not-found`) |
| `src/components/muse/MuseErrorBoundary.tsx` | `MuseErrorBoundary` | React ErrorBoundary wrapping sections with reset fallback |
| `src/components/muse/ProjectSwitcher.tsx` | `ProjectSwitcher` | Persistent workspace project selector with Create, Rename, Duplicate, Delete |
| `src/components/muse/MediaUploadZone.tsx` | `MediaUploadZone` | Drag-and-drop & file-picker local media ingestion zone |
| `src/components/muse/timeline/MuseTimelineEditor.tsx` | `MuseTimelineEditor` | Main multi-track editor coordinator, shortcuts, presets, WebM/SRT/JSON export |
| `src/components/muse/timeline/TimelineTopToolbar.tsx` | `TimelineTopToolbar`, `TimelineDemoPresetId` | Save state, undo/redo, layout preset, settings & export triggers |
| `src/components/muse/timeline/TimelineResourcePanel.tsx` | `TimelineResourcePanel` | 8-tab draggable resource catalog + Web Audio preview |
| `src/components/muse/timeline/TimelinePreviewMonitor.tsx` | `TimelinePreviewMonitor` | Real-time layered preview canvas + caption overlay + aspect selector |
| `src/components/muse/timeline/TimelinePropertiesPanel.tsx` | `TimelinePropertiesPanel` | Clip, Video/Color, Audio, Text, FX & Project Settings inspector |
| `src/components/muse/timeline/TimelineScriptsPanel.tsx` | `TimelineScriptsPanel`, `TimelineScriptCue` | Transcript cues with cue delete & click-to-seek |
| `src/components/muse/timeline/TimelineTracksPanel.tsx` | `TimelineTracksPanel` | Zoomable ruler, multi-track drag/trim/split, snapping, ripple, waveforms, filmstrips |

---

## 4. Legacy / Prototype & Specimen Root Modules (`src/components/*.tsx`)

Used primarily inside the `ComponentsView` / `DesignSystemView` UI Kit routes or earlier studio layout demos (NOT re-exported from `ds/`):
- `DesignSystemView.tsx` (`DesignSystemView`, `ThemeSurfaceToggle`, `NavTileExample`, `metadata`)
- `ComponentsView.tsx` (`ComponentsView` — hosts `Phase1/2/4/5Showcase`, `ResponsiveGuide`, `DesignSystemEnhancementShowcase`)
- `StudioShell.tsx`, `ComponentSpecimenCard.tsx`, `BrollClipCard.tsx`, `BrollLibraryView.tsx` (`BrollLibraryView`, `DuplicatesView`), `CollectionsView.tsx`, `CoverModeView.tsx`, `CreatorPortrait.tsx`, `EditModeView.tsx`, `ExportModeView.tsx`, `FolderCollectionCard.tsx`, `PromptComposer.tsx`, `SecondaryViews.tsx` (`ProjectsView`, `StylesView`, `AssetsView`).
