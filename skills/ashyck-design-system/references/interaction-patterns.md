# Interaction Patterns

---

## 1. Tactile Button System (`src/index.css`)

Buttons do not rely on heavy 3D bevels or harsh glow. `.btn-tactile`, `.btn-tactile-pastel`, `.btn-tactile-pink`, `.btn-tactile-dark`, and `.btn-tactile-soft` apply:
- Smooth `120ms cubic-bezier(0.16, 1, 0.3, 1)` transform & shadow transitions.
- Subtle top highlight (`inset 0 1px 0 rgba(255, 255, 255, 0.22–0.28)`).
- On `:active:not(:disabled)` (or `.btn-tactile-pressed`): gentle inward press `transform: translateY(0.5px) scale(0.985)` + soft inset shadow.
- `.btn-recessed` and `.input-recessed`: Clean hairline wells (`inset 0 0 0 1px rgba(..., 0.1–0.19)`) without drop shadows.

---

## 2. Hover Lift & Image Zoom (`.card-lift`, `.card-lift-subtle`, `.card-lift-img`)

Defined in `src/index.css` lines 813–879:
- Strict pointer gating: Hover lift and zoom ONLY fire inside `@media (hover: hover) and (pointer: fine)` to eliminate sticky taps on phones/tablets.
- **`.card-lift`**: `translateY(-2.5px) scale(1.018)` with soft Light shadow or Dark glow (`0 0 0 1px rgba(247, 198, 238, 0.16)`). Active press returns cleanly (`scale(0.99)`).
- **`.card-lift-subtle`**: `translateY(-1.5px) scale(1.01)` for compact resource cards, list tiles, and inspector items.
- **`.card-lift-img`**: Nested `<img className="card-lift-img" />` inside `.group:hover`, `.card-lift:hover`, or `.card-lift-subtle:hover` zooms smoothly (`transform: scale(1.06)` over `420ms cubic-bezier(0.22, 1, 0.36, 1)`).
- Always leave padding or avoid tight `overflow-hidden` wrappers around hovering `.card-lift` cards so active ring outlines (`ring-2`) and lifted shadows do not clip!

---

## 3. Undoable Session Actions & Toasts

In `src/App.tsx`:
- Any destructive or bulk change (removing clips/assets, deleting/duplicating, moving folders, project edits) pushes `{ id, label, timestamp, state }` onto an `undoStack` (`MAX_UNDO = 25`) via `recordUndoSnapshot(label)`.
- Showing a toast (`showToast(message, { tone, canUndo: true })`) attaches an inline **Undo** button to `<Toast />`.
- Shortcuts: `Cmd/Ctrl+Z` triggers Undo, `Cmd/Ctrl+Shift+Z` or `Cmd/Ctrl+Y` triggers Redo.

---

## 4. Global Shortcuts & Editable Target Guard

All keyboard listeners MUST check `isEditableTarget(e.target)` (`src/components/muse/MuseGlobalModals.tsx`) and modal open states before handling single-key shortcuts:
```ts
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}
```
Verified global shortcuts in `MuseShortcutsModal` / `App.tsx` / `MuseTimelineEditor.tsx`:
- `⌘/Ctrl + K`: Open Command Palette (`CommandPalette`)
- `⌘/Ctrl + P` or `/`: Open Cross-Workspace Search (`MuseGlobalSearchModal`)
- `?`: Open Keyboard Shortcuts dialog
- `Space` (Timeline / Player): Play / Pause
- `S`: Split selected clip at playhead (Timeline)
- `Delete` / `Backspace`: Remove selected clip(s)
- `Esc`: Close topmost Modal, Sheet, Drawer, Popover, or Floating Context Menu

---

## 5. Floating Context Menus & View-Boundary Clamping

In `TimelineTracksPanel.tsx` and `Overlays.tsx` (`DropdownMenu`, `ContextMenu`):
- Context menus on horizontally scrolled/clipped containers render at `position: fixed; z-index: 120;` using viewport coordinates clamped against `window.innerWidth` / `window.innerHeight`, preventing parent `overflow-x-auto` containers from clipping menu items.
