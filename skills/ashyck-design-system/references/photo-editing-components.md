# Photo Editing Components (`src/components/ds/PhotoEditor.tsx`)

All 55 exports live inside `src/components/ds/PhotoEditor.tsx` (2,541 lines), re-exported through `src/components/ds/index.ts`. Designed for responsive touch and desktop workflows, using Studio Pastel tokens and concentric squircles.

---

## 1. Defaults, Presets & Helpers

- **`PHOTO_TOOLS`**: 8 editing tools (`PhotoToolId = 'select' | 'crop' | 'resize' | 'brush' | 'eraser' | 'text' | 'shape' | 'hand'`).
- **`DEFAULT_CROP_RESIZE` & `RESIZE_PRESETS`**: Aspects `'free' | '1:1' | '4:5' | '3:4' | '16:9' | '9:16'`, insets (`top`, `right`, `bottom`, `left`), `rotateDeg` (`0 | 90 | 180 | 270`), `straightenDeg` (`-45..45`), `flipX`, `flipY`, `width`, `height`, `lockAspect`, `dpi` (`72 | 150 | 300`).
- **`DEFAULT_PHOTO_ADJUSTMENTS` & `COLOR_PRESETS`**: 14 controls: `brightness`, `contrast`, `exposure`, `saturation`, `temperature`, `tint`, `highlights`, `shadows`, `whites`, `blacks`, `hue`, `vibrance`, `sharpen`, `blur`.
- **`DEFAULT_BRUSH_SETTINGS` & `BRUSH_PRESETS`**: `mode: 'brush' | 'eraser'`, `size`, `hardness`, `opacity`, `flow`, `color`.
- **`DEFAULT_MASK_STATE`**: `enabled`, `visible`, `inverted`, `feather`, `density`, `mode: 'reveal' | 'conceal'`, `preset: 'none' | 'spotlight' | 'gradient' | 'full'`.
- **`DEFAULT_EXPORT_CONFIG`**: `format: 'png' | 'jpg' | 'webp'`, `quality`, `scale` (`0.5 | 1 | 2 | 3`), `transparent`, `colorProfile: 'sRGB' | 'Display P3'`.
- **Helpers:** `buildPhotoFilterCss(adjustments: PhotoAdjustments): string` generates live CSS filter string; `estimateExportKb(config, width, height): number` estimates output payload size.

---

## 2. Ten Modular Toolgroups

1. **`CanvasToolbar` (`CanvasZoomControls` + `CanvasBackgroundPicker`):** Zoom `-`/`+`/slider, `Fit`, Reset View, background mode (`checker` `.photo-checker-bg`, `studio-dark`, `studio-light`, `transparent`), Rulers toggle, Guides toggle, Fullscreen toggle.
2. **`PhotoEditingToolbar`:** Horizontal touch strip (`44px+` mobile targets) or vertical desktop rail for all 8 `PHOTO_TOOLS`.
3. **`PhotoCanvas`:** Interactive stage supporting Hand-tool pointer pan, live CSS `buildPhotoFilterCss`, non-destructive SVG brush/eraser `PaintStroke[]` painting overlay, visual crop bounds, rulers, alignment guides, and grayscale mask visualization overlay.
4. **`CropAndResizePanel`:** Aspect ratio buttons, free-crop sliders, `±90°` rotate, straighten angle, H/V flip, aspect-locked W/H `NumberInput`s, resize presets, and DPI selector.
5. **`ColorAdjustmentPanel`:** 14 tonal/color/detail slider + `NumberInput` pairs, curated `COLOR_PRESETS`, click-label individual zero reset, and global Reset All.
6. **`PhotoLayerManager`:** Multi-layer stack (`kind: 'image' | 'adjustment' | 'paint' | 'text' | 'shape' | 'group'`), thumbnails, inline double-click rename, up/down reorder, visibility & lock toggles, opacity slider, and blend modes (`normal`, `multiply`, `screen`, `overlay`, `soft-light`). Locking a layer disables opacity & blend mode edits.
7. **`BrushAndEraserPanel` (`BrushCursorPreview`):** Interactive nib preview reflecting live `size`, `hardness`, and `opacity`, paired with color swatches, `BRUSH_PRESETS`, flow, hardness, and brush/eraser switcher.
8. **`MaskingControlsPanel`:** Layer mask thumbnail preview, enable/visibility switches, Invert mask, Feather, Density, Reveal/Conceal mode, and spotlight/gradient/full presets.
9. **`PhotoComparisonView`:** 4-mode comparison (`split` interactive divider slider, `side-by-side`, `original`, `edited`).
10. **`AIPhotoEditingPanel` & `ImageExportPanel` (UI-Only Previews):**
    - **`AIPhotoEditingPanel`**: Prompt box, validated reference URL picker, curated contextual recipes, mask/selection active badges, `AIActivityAnimation` status feedback, simulated generation preview + `Accept` / `Reject` actions. **Note:** Frontend UI workflow only—no live backend image generation call.
    - **`ImageExportPanel`**: PNG/JPG/WebP format selector (auto-disables transparency for JPG), scale multiplier, color profile, `estimateExportKb` readout, and modal preview dialog. **Note:** Estimates KB client-side and previews the stage in a modal without raster byte encoding/file download.

---

## 3. Integrated Studio Shell (`PhotoEditingWorkbench`)

Props: `imageSrc`, `referenceOptions?`, `compactPreview?: boolean`, `onToast?`.
- Desktop/Tablet: Side-by-side `CanvasToolbar` + `PhotoEditingToolbar` + `PhotoCanvas` beside tabbed right inspector (`Adjust` | `Crop` | `Layers` | `Brush` | `AI` | `Export`).
- Mobile (or `compactPreview={true}`): Maximized top canvas, bottom horizontal tool strip, and slide-up bottom `Sheet` (`Overlays.tsx`) for the active parameter panel.
