# Accessibility (`a11y`) Standards

Grounded in verified attributes and CSS media queries across `src/index.css`, `Overlays.tsx`, `Inputs.tsx`, `Layout.tsx`, `DataDisplay.tsx`, `PhotoEditor.tsx`, and `MuseTimelineEditor.tsx`.

---

## 1. Keyboard Navigation & Focus Management

- **Visible Focus Rings:** Buttons, icon buttons, inputs, checkboxes, switches, timeline play/add controls use `focus-visible:outline-none focus-visible:ring-2` with `#F7C6EE` (Pink) or `#EDF485` (Yellow) high-contrast rings.
- **Editable-Target Shortcut Guard:** Single-character workspace shortcuts (`Space`, `S`, `Delete`, `/`, `?`) ALWAYS pass `isEditableTarget(e.target)` (`MuseGlobalModals.tsx`) before executing so users typing inside `<input>`, `<textarea>`, `<select>`, or `[contenteditable]` are never interrupted.
- **Dialog & Drawer Semantics (`Overlays.tsx`):**
  - `Modal`, `Drawer`, `Sheet`, `ConfirmDialog`, `AlertDialog`, and `CommandPalette` render `role="dialog"` + `aria-modal="true"`, associate titles via `aria-labelledby`, and close on `Escape` key or backdrop press.
  - `DropdownMenu` and `ContextMenu` (and `TimelineTracksPanel` floating menus) use `role="menu"` and `role="menuitem"`.

---

## 2. Semantic Roles & Labeling

- **Tabs (`Layout.tsx` / `ResponsiveGuide.tsx` / `TimelineResourcePanel.tsx`):** Containers set `role="tablist"` with descriptive `aria-label`; tab triggers set `role="tab"` and `aria-selected={active}`.
- **Toolbars (`PhotoEditingToolbar`):** Sets `role="toolbar"` and `aria-pressed` on each tool button.
- **Toggle Buttons (`MuseLibraryWorkspace`, `TimelineTracksPanel`, `DesignSystemEnhancementShowcase`):** Stateful filter pills and track controls set `aria-pressed` or explicit contextual `aria-label` (e.g., `Mute Track A1` / `Unmute Track A1`, `Trim start of Clip`).
- **Form Labels (`Inputs.tsx`):** `Input`, `Textarea`, `Select`, `NumberInput`, `ColorPicker`, and `DatePicker` auto-generate stable IDs via `useId()` pairing `<label htmlFor={id}>` and rendering visible error states.
- **Icon-Only Buttons:** `IconButton` requires accessible labeling (`aria-label` + optional `title`); timeline `+`, play/pause, lock, eye, and close icons carry descriptive `aria-label`s.

---

## 3. Touch Targets & Mobile Accessibility

- **44px Coarse Pointer Guarantee (`src/index.css`):**
  - `--touch-target-min: 44px`.
  - `.touch-target` enforces `min-height: 44px; min-width: 44px;` inside `@media (pointer: coarse)`.
  - Trim handles in `TimelineTracksPanel` expand touch area invisibly via `before:absolute before:inset-y-0 before:-inset-x-1.5` while keeping visual chrome slim (`w-2.5`).
- **iOS Auto-Zoom Prevention (`Inputs.tsx`):** Uses `text-[16px] sm:text-[13px]` on interactive text/select controls.
- **Live Announcements (`App.tsx`):** Global `<Toast />` sits inside an `aria-live="polite"` container.

---

## 4. Reduced Motion Compliance (`src/index.css`)

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  .ds-anim-grad, .ds-anim-pulse {
    animation: none !important;
    background-position: 50% 50% !important;
  }
  .card-lift, .card-lift-subtle, .card-lift-img,
  .ds-progress-gradient, .ds-play-ring-pulse {
    transform: none !important;
    transition: none !important;
    animation: none !important;
  }
}
```
Additionally, `AnimatedGradient*` and `AIActivityAnimation` accept explicit `mode="static"` and `paused` props for runtime motion opt-out.
