# Theme & Surface System (`theme` × `surfaceStyle`)

Verified against `index.html`, `src/index.css`, `src/App.tsx`, and `src/components/DesignSystemView.tsx`.

---

## 1. Two Independent Axes

Ashyck Design System separates **Color Mode (`ThemeMode`)** from **Edge Treatment (`SurfaceStyle`)**:

1. **`ThemeMode = 'dark' | 'light'`:**
   - Controlled exclusively by the `dark` class on `<html>` (`document.documentElement.classList.toggle('dark', theme === 'dark')`).
   - `src/index.css` sets `@custom-variant dark (&:where(.dark, .dark *));` so Tailwind `dark:*` utilities NEVER accidentally follow OS `prefers-color-scheme` when the user explicitly toggles Light vs Dark mode.
   - CSS variables live in **strictly isolated blocks**: `:root:not(.dark)` vs `:root.dark` (`color-scheme: light` vs `color-scheme: dark`).

2. **`SurfaceStyle = 'borderless' | 'outlined'`:**
   - Controlled via `document.documentElement.dataset.surface` (`'borderless'` | `'outlined'`).
   - **`borderless` (default):** Uses whisper-subtle translucent borders (`rgba(20,20,22,0.06–0.085)` in Light; `rgba(255,255,255,0.05–0.085)` in Dark) and delicate elevation shadows on blocks/inspectors.
   - **`outlined`:** Switches to crisp solid hairline borders (`#dcdcd6` / `#d2d2cb` in Light; `#25252e` / `#2d2d37` in Dark) and flattens block/stage drop shadows to `none`.

---

## 2. Pre-Paint Bootstrapping (`index.html`)

To eliminate Light-to-Dark flash on load (FOUC), `index.html` runs an inline `<script>` in `<head>` synchronously before React hydrates:

```js
try {
  var saved = localStorage.getItem('studio-pastel-theme');
  if (saved !== 'light') document.documentElement.classList.add('dark');
  var savedSurface = localStorage.getItem('studio-pastel-surface');
  document.documentElement.dataset.surface = savedSurface === 'outlined' ? 'outlined' : 'borderless';
} catch (e) {
  document.documentElement.classList.add('dark');
  document.documentElement.dataset.surface = 'borderless';
}
```
Notice Dark Mode is the default unless `'light'` is explicitly saved. (`App.tsx` also restores persisted theme inside `workspaceStorage.ts` `PersistedWorkspaceState` and syncs `studio-pastel-theme` + `document.documentElement.classList`.)

---

## 3. Rules for Component Authors

- **Pair `--surface-*` with Tailwind Dark Overrides:** Every custom background or text color outside `.surface-block` / `.surface-card` MUST declare both Light and Dark classes, e.g. `bg-[#FAF9F7] dark:bg-[#111115] text-[#141416] dark:text-[#F5F5F7]`.
- **Use `.surface-card` / `.surface-block` instead of ad-hoc `border-gray-200`:** Because `.surface-*` reads `var(--surface-*-border)`, toggling `data-surface="outlined"` updates all hairline cards globally without editing components.
- **Avoid Light-Mode Muddy Gradients:** Keep outer floating cards in Light Mode flat (`#FFFFFF` over `#F2F2EF`) so Studio Pastel badges stay luminous and clean.
