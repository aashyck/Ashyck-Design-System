# Responsive System & Touch Architecture

Verified against `src/index.css` and `src/components/ds/ResponsiveGuide.tsx`.

---

## 1. Screen Categories (7 Tiers)

| Category | Width Range | Navigation | Workspace Pattern | Density |
|---|---|---|---|---|
| **Small Mobile** | `320–374px` | Bottom nav + More sheet | Single-panel + scrollable timeline | Compact · `44px` touch |
| **Standard Mobile** | `375–429px` | Bottom nav + contextual tabs | Preview-first + Script/AI switch | Compact · `44px` touch |
| **Large Mobile** | `430–599px` | Bottom nav + contextual tabs | 2-up asset grids + bottom sheets | Balanced · `44px` touch |
| **Tablet** | `600–899px` | Compact `76px` icon rail | Flexible split + wide timeline | Comfortable · hybrid |
| **Small Desktop** | `900–1199px` | Icon rail + top switcher | 3-col editor + zoomed tracks | Studio · compact |
| **Desktop** | `1200–1599px` | Full rail + floating top bar | 3–4 col inspector + dock | Studio · balanced |
| **Large Desktop** | `1600px+` | Full rail + centered `1640px` max | Generous preview + full timeline | Studio · airy |

---

## 2. CSS Responsive Tokens & Overflow Prevention

From `src/index.css`:
- `--touch-target-min: 44px` and `--touch-target-sm: 36px`
- `--space-page-x: clamp(10px, 2.2vw, 18px)` and `--space-page-y: clamp(10px, 2vw, 16px)`
- `--space-panel-pad: clamp(12px, 2.4vw, 20px)`
- `--mobile-nav-height: 64px` and `--safe-bottom: env(safe-area-inset-bottom, 0px)`
- `--container-max: 1640px`
- `html, body, #root { overflow-x: hidden; }`

### Utility Classes for Touch & Overflow Safety
- `.touch-target`: Inside `@media (pointer: coarse)`, enforces `min-height: 44px; min-width: 44px;`.
- `.no-scrollbar`: Hides scrollbars cleanly on horizontally swipeable category chips and resource rails (`scrollbar-width: none; -ms-overflow-style: none;`).
- `.scroll-adaptive`: Thin adaptive scrollbar (`width: 6px; height: 6px`) colored via `--scroll-thumb`.
- `.safe-pb-nav`: Safe bottom clearance (`padding-bottom: max(0.5rem, env(safe-area-inset-bottom, 0px))`).

---

## 3. Component Adaptation Matrix

1. **Horizontal Filter Strips:** Use `flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap` so mobile screens swipe category filters horizontally without multi-row pileups, while desktop wraps comfortably.
2. **Modals & Sheets:** `Modal` positions at `items-end sm:items-center` (bottom sheet on mobile with rounded top corners). Secondary drawers (`Drawer`, `Sheet`) fill mobile width smoothly.
3. **Form Inputs (`Inputs.tsx`):** Native text inputs and selects use `text-[16px] sm:text-[13px]` so Safari iOS never zooms the viewport on focus.
4. **Media & Assets Cards:** Mobile shows persistent action buttons instead of hover-only controls; `@media (hover: hover) and (pointer: fine)` gates `.card-lift` and tooltip hover triggers so touch screens avoid sticky hover states.
5. **Photo Studio (`PhotoEditingWorkbench`):** Supports `compactPreview` (previewed directly at `375px` inside `DesignSystemEnhancementShowcase`)—moves editing tools into a bottom scrollable touch bar + bottom `Sheet` drawer on narrow viewports.
6. **Timeline (`MuseTimelineEditor` + `TimelineTracksPanel`):** Collapses inspector/resources into tabbed mobile sub-views (`preview` / `resources` / `properties` / `scripts`), sets `touch-none` on scrubber and trim handles, and widens trim hit zones with `before:absolute before:inset-y-0 before:-inset-x-1.5`.
7. **Toast Placement (`src/App.tsx`):** Positioned at `bottom-[calc(var(--mobile-nav-height)+var(--safe-bottom)+14px)] sm:bottom-6` so notifications clear the fixed mobile bottom nav.
