# Anti-Patterns & Forbidden Mistakes

Follow these hard guardrails whenever editing or extending the Ashyck Design System.

---

## 1. Visual & Token Anti-Patterns

- **NO Rounded-Full Pills Inside Bento Cards:** Never use `rounded-full` for primary buttons, segmented tabs, or filter tags. Use `.sq-btn`, `.sq-btn-sm`, `.sq-tab`, or `.sq-chip`. Reserve `.sq-round` / `rounded-full` strictly for avatars, circular progress rings, tiny dots, and waveform bars.
- **NO Flat Un-Concentric Nested Corners:** Do not drop a sharp `rounded-none` or an oversized `rounded-3xl` child inside a padded `.sq-block`. Follow `outer_radius - padding` (`.sq-block` -> `.sq-in-block-lg` / `.sq-card` -> `.sq-in-card-sm`).
- **NO Light-Mode Muddy Gradients or Heavy Shadows:** Keep Light Mode outer blocks clean `#ffffff` over `#f2f2ef` with hairline borders. Never add multi-stop neon glows on forms or standard cards.
- **NO Hardcoded Single-Theme Colors:** Never write `bg-white text-black` or `text-zinc-900` without matching `dark:` equivalents (`bg-white dark:bg-[#141418] text-[#141416] dark:text-[#F5F5F7]`)—or better, use `.surface-block` / `.surface-card`.
- **NO Unrequested Animated Gradients on Static Chrome:** Reserve `AnimatedGradients.tsx` strictly for active AI states and focal hero cards.
- **NO Raw Native `<select>` White Popups in Dark Mode:** Always use `<Select />` or `<Combobox />` from `Inputs.tsx` so dropdown popups inherit Dark/Light tokens cleanly.

---

## 2. Import & Architecture Anti-Patterns

- **DO NOT Import Non-Barrel Modules from `components/ds`:**
  - Wrong: `import { ResponsiveGuide, MuseTimelineEditor } from '../components/ds';` (neither is exported by `ds/index.ts`!).
  - Right: `import { ResponsiveGuide } from '../components/ds/ResponsiveGuide';` and `import { MuseTimelineEditor } from '../components/muse/timeline/MuseTimelineEditor';`.
- **DO NOT Introduce Non-Solar Icons in `ds/` or `muse/`:** Use `@solar-icons/react/linear`, `@solar-icons/react/bold`, or `@solar-icons/react/outline` cleanly instead of mixing icon packs into new components.
- **DO NOT Clip Lifted Cards or Floating Menus:** Cards using `.card-lift` or `ring-2` selection need container padding (`p-1` / `px-1 py-1`), and context menus inside `overflow-x-auto` track timelines must render `position: fixed` with viewport coordinate clamping rather than `position: absolute` inside scrolling tracks.

---

## 3. Interaction & Responsiveness Anti-Patterns

- **DO NOT Hijack Typing with Global Shortcuts:** Always guard keydown listeners with `isEditableTarget(e.target)` and active modal flags.
- **DO NOT Hide Primary Mobile Actions Behind `:hover`:** Mobile viewports (`< 640px` / coarse pointer) must keep primary card actions visible and never rely on sticky hover tooltips.
- **DO NOT Use Sub-16px Font on Mobile Text Inputs:** Causes iOS Safari zoom jitter (`Inputs.tsx` enforces `text-[16px] sm:text-[13px]`).
- **DO NOT Clip Modals Behind Mobile Bottom Nav:** `App.tsx` positions `<Toast />` at `bottom-[calc(var(--mobile-nav-height)+var(--safe-bottom)+14px)] sm:bottom-6`, and scrollable workspaces apply `.safe-pb-nav`.

---

## 4. Honesty & Documentation Anti-Patterns

- **DO NOT Present Demo/UI-Only Features as Connected Backends:** Never remove demo notices or claim that `MuseAiSheet`, `AIPhotoEditingPanel`, `Download Queue` network percentages, or `ImageExportPanel` perform server AI inference or full remote cloud rendering unless a real backend endpoint is explicitly implemented and wired.
- **DO NOT Invent Fake Telemetry:** `ToolsAndResources.tsx` components (`CpuUsage`, `RamUsage`, `ResourceMonitorPanel`) keep metrics optional and show honest unavailable states unless real `ResourceSnapshot` data is passed.
