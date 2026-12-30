# Layout & Navigation

This document defines the structural containers, workspace chrome, tabs, split layouts, and project switcher across the Ashyck Design System.

---

## 1. Layout Primitives (`src/components/ds/Layout.tsx`)

| Component | Key Props | Purpose |
|---|---|---|
| `WorkspaceContainer` | `padding?: 'sm' \| 'md' \| 'lg'`, `tone?: 'block' \| 'stage' \| 'inspector'`, `className?`, `children` | Root concentric bento container applying `sq-block`/`sq-inspector` + `surface-*` |
| `Toolbar` | `left?`, `center?`, `right?`, `className?` | Floating `.sq-topbar.surface-block` bar (`role="toolbar"`) wrapping actions & view controls |
| `Tabs` & `TabItem` | `items: TabItemOption[]`, `value`, `onChange`, `variant?: 'segmented' \| 'underline'`, `size?: 'sm' \| 'md'`, `ariaLabel?` | Accessible `role="tablist"` + `role="tab"` switcher. `'segmented'` uses `.sq-track.surface-track` + active `.btn-tactile-pink` |
| `SplitView` | `left`, `right`, `ratio?: '1/2' \| '1/3' \| '2/3'`, `gap?: 'sm' \| 'md'`, `className?` | Responsive multi-column container stacking cleanly below `md` |
| `ResizablePanel` | `left`, `right`, `initialLeftPercent?`, `minPercent?`, `maxPercent?`, `className?` | Interactive drag-handle panel resize (`pointermove`) with percentage min/max clamping |
| `ScrollArea` | `orientation?: 'vertical' \| 'horizontal' \| 'both'`, `hideScrollbar?`, `maxHeight?` | Applies `.scroll-adaptive` or `.no-scrollbar` consistently |
| `Breadcrumb` | `items: BreadcrumbItem[]`, `onNavigate?` | Hierarchical path indicator for nested folders/routes |
| `Divider` | `orientation?: 'horizontal' \| 'vertical'`, `label?` | Uses `.surface-divider-b` / `--surface-divider-color` |
| `EmptyLayout` | `title`, `description`, `action?`, `icon?` | Centered empty workspace scaffold |

---

## 2. Muse Application Shell (`src/components/muse/MuseShell.tsx`)

`MuseShell` is the complete Muse Space application frame combining:

1. **Desktop Left Icon Rail (`hidden md:flex w-[76px]`):**
   - Brand mark button (`Studio Pastel` mark).
   - 3 Primary Workspace Switchers (`Media`, `Library`, `Editor`) with `.btn-tactile-pink` active highlight and clean icon labels.
   - Bottom utility icons: System UI Kit toggles (`ComponentsView` and `DesignSystemView` via `SystemViewMode = 'none' | 'components' | 'system'`) and Light/Dark theme switch.
2. **Top Contextual Bar (`.sq-topbar.surface-topbar`):**
   - Left slot: `ProjectSwitcher` + workspace context title.
   - Center slot: Secondary tabs (`Download | Collection | Player` in Media; `Inspiration | Assets | Brand` in Library; `Analyze | Plan | Timeline | Export` in Editor) OR Timeline save/settings/export controls when inside Timeline mode.
   - Right slot: Global Search trigger, Command Palette (`⌘K`), Undo / Redo, Notification Center bell with unread badge, Help/Shortcuts (`?`), `Tasks` sheet button (`taskCount` badge), and `AI` assistant trigger (`variant="pastel"` / `.btn-tactile-pastel`).
3. **Mobile Fixed Bottom Navigation (`md:hidden`):**
   - Fixed bottom bar (`--mobile-nav-height: 64px` + `env(safe-area-inset-bottom)`) housing primary sections + quick Tools/More triggers.
   - Workspace main container adds `.safe-pb-nav` so scrollable lists never disappear behind mobile nav.

---

## 3. Project Switcher (`src/components/muse/ProjectSwitcher.tsx`)

Provides persisted multi-project workflow management:
- Props: `projects: MuseProject[]`, `activeProjectId: string`, `onSelectProject`, `onCreateProject`, `onRenameProject`, `onDuplicateProject`, `onDeleteProject`.
- Opens an accessible popover menu listing projects with active indicator, clip/track summary, Create New Project modal/inline prompt, inline Rename, Duplicate, and confirmed Delete (protecting against deleting the last remaining project).
- Automatically updates `MuseShell` project title and per-project `timelineDoc` synced via `workspaceStorage.ts`.
