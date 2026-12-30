import { useMemo, useState } from 'react';
import {
  ArrowUpIcon,
  CheckIcon,
  ClapperboardPlayIcon as ClapperboardBold,
  HeartIcon as HeartBold,
  LayersMinimalisticIcon as LayersBold,
  MoonStarsIcon,
  PauseIcon,
  PlayIcon,
  Sun2Icon,
} from '@solar-icons/react/bold';
import {
  CopyCheckIcon as CopyCheckLinear,
  Folder2Icon as Folder2Linear,
  ScissorsIcon,
} from '@solar-icons/react/linear';
import {
  CloseIcon,
  HeartIcon as HeartOutline,
  MagnifierIcon as MagnifierOutline,
} from '@solar-icons/react/outline';
import {
  BROLL_TAGS,
  BrollClip,
  BrollCollection,
  CREATOR_ACCOUNTS,
  FACE_OPTIONS,
  INITIAL_CLIPS,
  PASTEL_SWATCHES,
  PROFILE_GRID_POSTS,
  SCRIPT_LINES,
  SurfaceStyle,
  ThemeMode,
  WAVEFORM_BARS,
} from '../data/studioData';
import { ComponentSpecimenCard } from './ComponentSpecimenCard';
import { FolderCollectionCard } from './FolderCollectionCard';
import { BrollClipCard } from './BrollClipCard';
import { PromptComposer } from './PromptComposer';
import { CreatorPortrait } from './CreatorPortrait';
import { Phase1Showcase } from './ds/Phase1Showcase';
import { Phase2Showcase } from './ds/Phase2Showcase';
import { Phase4Showcase } from './ds/Phase4Showcase';
import { Phase5Showcase } from './ds/Phase5Showcase';
import { ResponsiveGuide } from './ds/ResponsiveGuide';
import { DesignSystemEnhancementShowcase } from './ds/DesignSystemEnhancementShowcase';

interface ComponentsViewProps {
  theme: ThemeMode;
  surfaceStyle: SurfaceStyle;
  brollClips: BrollClip[];
  collections: BrollCollection[];
  onToggleTheme: () => void;
  onSurfaceChange: (style: SurfaceStyle) => void;
  onToast: (msg: string) => void;
}

type CategoryId =
  | 'all'
  | 'layout'
  | 'basics'
  | 'data'
  | 'overlays'
  | 'media'
  | 'playback'
  | 'sources'
  | 'assets'
  | 'references'
  | 'task-overview'
  | 'task-status'
  | 'task-controls'
  | 'scheduler'
  | 'tools'
  | 'resources'
  | 'logs'
  | 'inspiration'
  | 'creative-assets'
  | 'brand'
  | 'creative-shared'
  | 'pickers'
  | 'actions'
  | 'inputs'
  | 'navigation'
  | 'cards'
  | 'editor'
  | 'responsive'
  | 'animated-gradients'
  | 'photo-editing';

interface CategoryMeta {
  id: CategoryId;
  label: string;
  description: string;
}

const CATEGORY_TABS: CategoryMeta[] = [
  { id: 'all', label: 'All', description: 'Every reusable component in the studio.' },
  {
    id: 'layout',
    label: 'Layout & Nav',
    description: 'App shell, tabs, toolbar, split view, resizable panel, scroll area, breadcrumb, and divider.',
  },
  {
    id: 'basics',
    label: 'Basic UI',
    description: 'Buttons, icon buttons, inputs, select, combobox, switches, sliders, color & date pickers.',
  },
  {
    id: 'data',
    label: 'Data Display',
    description: 'Cards, lists, grids, tables, badges, avatars, tooltips, popovers, accordions, progress & states.',
  },
  {
    id: 'overlays',
    label: 'Overlays',
    description: 'Modals, drawers, sheets, dropdown & context menus, command palette, dialogs, toasts & notifications.',
  },
  {
    id: 'media',
    label: 'Media',
    description: 'Media cards, grids, lists, thumbnails, previews, metadata, inspector, and A/B comparisons.',
  },
  {
    id: 'playback',
    label: 'Playback',
    description: 'Video & audio players, controls, timeline scrubber, volume, speed, subtitles, quality, frame & waveform viewers.',
  },
  {
    id: 'sources',
    label: 'Sources',
    description: 'Source cards, selectors, availability indicators, sync history, download status, progress & queue items.',
  },
  {
    id: 'assets',
    label: 'Assets',
    description: 'Asset grids, lists, file browser, folder tree, dropzone, import dialog, previews, licenses & duplicates.',
  },
  {
    id: 'references',
    label: 'References',
    description: 'Reference cards, grids, moodboards, reference boards, swatches, typography & brand style previews.',
  },
  {
    id: 'task-overview',
    label: 'Task Overview',
    description: 'Dashboard summary, queue, lists, cards, rows, details panel, status groups & history.',
  },
  {
    id: 'task-status',
    label: 'Task Status',
    description: 'Badges, indicators, linear & circular progress, step tracker, timeline, ETA, speed & summary.',
  },
  {
    id: 'task-controls',
    label: 'Task Controls',
    description: 'State-aware pause, resume, cancel, retry, restart, priority selector, bulk actions & action menu.',
  },
  {
    id: 'scheduler',
    label: 'Scheduler',
    description: 'Overview, priority, dependencies, concurrent lanes, resource allocation, timeline & explanations.',
  },
  {
    id: 'tools',
    label: 'Tools',
    description: 'Tool status cards, availability, active execution, version, health, errors, compatibility & updates.',
  },
  {
    id: 'resources',
    label: 'Resources',
    description: 'CPU, RAM, storage, network meters, warnings & history charts (sample showcase data).',
  },
  {
    id: 'logs',
    label: 'Logs',
    description: 'Task log viewer, execution/error/warning logs, diagnostics, filters, search, copy & retry explanations.',
  },
  {
    id: 'inspiration',
    label: 'Inspiration',
    description: 'Moodboard canvas, drag-and-drop & touch reordering, annotations, source attribution & AI analysis.',
  },
  {
    id: 'creative-assets',
    label: 'Creative Assets',
    description: '17 file formats, honest fallback previews, multi-select actions, Quick View & metadata inspector.',
  },
  {
    id: 'brand',
    label: 'Brand',
    description: 'Identity overview, logo rules, HEX/RGB/HSL tokens, typography, guidelines & AI review approvals.',
  },
  {
    id: 'creative-shared',
    label: 'Creative Shared',
    description: 'Approval badges, gradient editor, spacing/layout tokens, patterns, notes, attribution & comparisons.',
  },
  {
    id: 'pickers',
    label: 'Pickers',
    description: 'Reusable cross-workspace pickers for assets, references, brand kits, logos, colors, fonts & templates.',
  },
  {
    id: 'responsive',
    label: 'Responsive',
    description: 'Screen targets (320px–1920px), adaptive navigation, touch targets & component matrix.',
  },
  {
    id: 'actions',
    label: 'Studio Actions',
    description: 'Primary pastel CTAs, solid & ghost actions, icon controls, tiles, and segmented switchers.',
  },
  {
    id: 'inputs',
    label: 'Studio Inputs',
    description: 'Search bars, AI prompt composer, text fields, pastel swatch pickers, and checkboxes.',
  },
  {
    id: 'navigation',
    label: 'Badges & Dots',
    description: 'Sidebar items with count pills, account dots, visual tag filter chips, and status pills.',
  },
  {
    id: 'cards',
    label: 'Cards & Media',
    description: 'Floating squircle cards, tabbed folders, B-roll clip cards, portrait pickers, and chat bubbles.',
  },
  {
    id: 'editor',
    label: 'Editor Elements',
    description: 'Transcript rows, timeline track pills, interactive waveform strip, and compact profile grid.',
  },
  {
    id: 'animated-gradients',
    label: 'Animated Gradients',
    description: 'Opt-in GPU gradient motion, AI activity state indicators, speed/intensity controls & static fallbacks.',
  },
  {
    id: 'photo-editing',
    label: 'Photo Editing',
    description: 'Canvas, 8 tools, Crop/Resize, 14 color parameters, Layers, Brush/Masking, Compare, AI UI & Export.',
  },
];

const SNIPPETS = {
  buttons: `// Silky matte buttons with pure high-contrast ink & quiet hierarchy
<div className="space-y-2.5">
  <div className="flex flex-wrap items-center gap-2.5">
    <button className="btn-tactile-pastel sq-btn bg-[#EAF468] hover:bg-[#E0EB52] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] px-4 py-2 text-[12.5px] font-bold text-[#141410]">
      <span>Choose a cover</span>
    </button>
    <button className="btn-tactile-pink sq-btn bg-[#F9B4ED] hover:bg-[#F3A2E5] dark:bg-[#F7C6EE] dark:hover:bg-[#F1B4E5] px-4 py-2 text-[12.5px] font-bold text-[#160C15]">
      <span>Use this cover</span>
    </button>
    <button disabled className="sq-btn bg-[#EAF468]/45 dark:bg-[#EDF485]/20 px-4 py-2 text-[12.5px] font-semibold text-[#141410]/45 dark:text-[#EDF485]/45 cursor-not-allowed">
      Disabled
    </button>
  </div>
  <div className="flex flex-wrap items-center gap-2.5">
    <button className="btn-tactile-dark sq-btn bg-[#141416] dark:bg-[#F5F5F7] px-4 py-2 text-[12.5px] font-semibold text-white dark:text-[#121216]">
      <span>Apply edit</span>
    </button>
    <button className="btn-tactile-soft sq-btn surface-card bg-white dark:bg-[#1E1E25] hover:bg-[#EBEBE8] dark:hover:bg-[#262630] px-4 py-2 text-[12.5px] font-medium text-[#161618] dark:text-[#F2F2F6]">
      <span>Split clip</span>
    </button>
    <button className="sq-btn px-3.5 py-2 text-[12.5px] font-medium text-[#60605E] dark:text-[#9C9CA8] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] hover:text-[#141416] dark:hover:text-[#F5F5F7]">
      Cancel
    </button>
  </div>
</div>`,

  buttonLighting: `// Silky matte key feel: calm resting vs gentle inward press
<div className="flex flex-wrap items-center gap-2.5">
  <button className="btn-tactile-pastel sq-btn bg-[#EAF468] dark:bg-[#EDF485] px-4 py-2 text-[12.5px] font-bold">
    <span>Yellow</span>
  </button>
  <button className="btn-tactile-pink sq-btn bg-[#F9B4ED] dark:bg-[#F7C6EE] px-4 py-2 text-[12.5px] font-bold">
    <span>Pink</span>
  </button>
  <button className="btn-tactile-pastel btn-tactile-pressed sq-btn bg-[#E2EC5C] dark:bg-[#DCE46C] px-4 py-2 text-[12.5px] font-bold">
    <span>Pressed</span>
  </button>
</div>`,

  iconControls: `// Single-tone Solar Icons micro-actions (Bold + Linear + Outline)
import { PlayIcon, HeartIcon as HeartBold, ArrowUpIcon } from '@solar-icons/react/bold';
import { HeartIcon as HeartOutline } from '@solar-icons/react/outline';
import { ScissorsIcon } from '@solar-icons/react/linear';

<div className="flex items-center gap-2.5">
  <button
    aria-label="Play or pause"
    className="btn-tactile-dark inline-flex h-9 w-9 items-center justify-center sq-icon-btn bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#121214]"
  >
    <PlayIcon className="h-4 w-4" />
  </button>
  <button
    aria-label="Favorite"
    className="btn-tactile-pink inline-flex h-9 w-9 items-center justify-center sq-icon-btn bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#141416]"
  >
    {liked ? <HeartBold className="h-4 w-4" /> : <HeartOutline className="h-4 w-4" />}
  </button>
</div>`,

  sidebarTiles: `// Compact vertical icon-rail tile (Bold active vs Linear resting)
import { ClapperboardPlayIcon as ClapperboardBold } from '@solar-icons/react/bold';

<button className="group flex flex-col items-center gap-1 w-14">
  <span className="btn-tactile-pink relative flex h-9 w-9 items-center justify-center sq-icon-btn bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#141416]">
    <ClapperboardBold className="h-[18px] w-[18px]" />
    <span className="absolute -top-1 -right-1.5 min-w-[17px] h-[16px] flex items-center justify-center sq-chip bg-[#EAF468] px-1 text-[9.5px] font-bold text-[#141416]">
      3
    </span>
  </span>
  <span className="text-[10px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
    Editor
  </span>
</button>`,

  themeToggle: `// Dark / Light theme toggle button (Solar Bold Sun2 / MoonStars)
import { MoonStarsIcon, Sun2Icon } from '@solar-icons/react/bold';

<button
  type="button"
  onClick={toggleTheme}
  aria-label="Switch theme"
  className="btn-tactile-soft inline-flex items-center gap-2 sq-btn surface-card bg-white dark:bg-[#1B1B22] hover:bg-[#EBEBE8] dark:hover:bg-[#25252E] px-3.5 py-2 text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7]"
>
  {theme === 'dark' ? <Sun2Icon className="h-4 w-4 text-[#EDF485]" /> : <MoonStarsIcon className="h-4 w-4 text-[#141416]" />}
  <span>{theme === 'dark' ? 'Light Mode' : 'Dark Studio'}</span>
</button>`,

  segmentedBar: `// Concentric segmented tab switcher (calm warm stone in Light, deep studio in Dark)
<div className="inline-flex h-[42px] items-center gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-[3px]">
  {(['Edit', 'Cover', 'Export'] as const).map((tab) => {
    const active = activeTab === tab;
    return (
      <button
        key={tab}
        type="button"
        onClick={() => setActiveTab(tab)}
        className={\`h-full sq-tab px-5 text-[13px] \${
          active
            ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold'
            : 'text-[#5A5A57] dark:text-[#D8D8E0] font-medium hover:text-[#141416] dark:hover:text-white transition-colors'
        }\`}
      >
        <span>{tab}</span>
      </button>
    );
  })}
</div>`,

  searchBar: `// Natural-language B-roll search input (Solar Outline Magnifier)
import { MagnifierIcon } from '@solar-icons/react/outline';

<div className="flex w-full items-center sq-control surface-card bg-white dark:bg-[#141418] px-3.5 py-2.5 focus-within:ring-1 focus-within:ring-[#141416]/25 dark:focus-within:ring-[#F7C6EE]/45">
  <MagnifierIcon className="h-4 w-4 text-[#60605E] dark:text-[#9898A3] mr-2.5 shrink-0" />
  <input
    type="text"
    placeholder="Describe the shot you need"
    className="w-full bg-transparent text-[13px] text-[#141416] dark:text-[#F5F5F7] placeholder:text-[#78756E] dark:placeholder:text-[#8E8E9B] outline-none"
  />
</div>`,

  composer: `// AI Prompt Composer (Solar Linear GalleryAdd + Bold ArrowUp)
import { GalleryAddIcon } from '@solar-icons/react/linear';
import { ArrowUpIcon } from '@solar-icons/react/bold';

<div className="sq-composer surface-card bg-white dark:bg-[#141418] p-3 focus-within:ring-1 focus-within:ring-[#141416]/25 dark:focus-within:ring-[#F7C6EE]/45">
  <textarea
    rows={2}
    placeholder="Ask for an edit or cover tweak..."
    className="w-full resize-none bg-transparent text-[13px] text-[#141416] dark:text-[#F5F5F7] outline-none"
  />
  <div className="mt-2 flex items-center justify-between">
    <button className="inline-flex items-center gap-1.5 sq-btn-sm px-2.5 py-1.5 text-[12px] font-medium text-[#60605E] dark:text-[#A0A0AC] hover:bg-black/5 dark:hover:bg-white/5">
      <GalleryAddIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> Add inspo
    </button>
    <button className="inline-flex h-8 w-8 items-center justify-center sq-icon-btn bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#121214]">
      <ArrowUpIcon className="h-4 w-4" />
    </button>
  </div>
</div>`,

  textInputs: `// Text input variants: default, focus ring, and disabled
<div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
  <input
    type="text"
    defaultValue="5 ways"
    className="sq-control surface-card bg-white dark:bg-[#141418] px-3 py-2 text-[13px] text-[#141416] dark:text-[#F5F5F7] outline-none focus:ring-2 focus:ring-[#F9B4ED]"
  />
  <input
    type="text"
    defaultValue="i use AI"
    className="sq-control bg-white dark:bg-[#141418] px-3 py-2 text-[13px] text-[#141416] dark:text-[#F5F5F7] ring-2 ring-[#F9B4ED] dark:ring-[#F7C6EE] outline-none"
  />
  <input
    type="text"
    disabled
    defaultValue="Locked title"
    className="sq-control bg-[#E9E9E5] dark:bg-[#1B1B22] px-3 py-2 text-[13px] text-[#78756E] dark:text-[#6E6E7A] cursor-not-allowed"
  />
</div>`,

  swatches: `// Interactive pastel squircle color swatch picker
<div className="flex items-center gap-2.5">
  {['#F7C6EE', '#EDF485', '#BDE7C8', '#FCD5B5', '#B0E0F7'].map((hex) => (
    <button
      key={hex}
      type="button"
      onClick={() => setColor(hex)}
      style={{ backgroundColor: hex }}
      className={\`h-7 w-7 sq-swatch border border-black/10 dark:border-white/15 cursor-pointer \${
        color === hex ? 'ring-2 ring-[#141416] dark:ring-[#F5F5F7] ring-offset-2 ring-offset-[#F4F4F2] dark:ring-offset-[#0D0D11]' : ''
      }\`}
    />
  ))}
</div>`,

  checkbox: `// Custom squircle checkbox (Solar Bold CheckIcon)
import { CheckIcon } from '@solar-icons/react/bold';

<button
  type="button"
  onClick={() => setChecked((v) => !v)}
  className="inline-flex items-center gap-2 text-[13px] font-medium text-[#141416] dark:text-[#F5F5F7]"
>
  <span className={\`inline-flex h-5 w-5 items-center justify-center sq-chip \${
    checked ? 'bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#121214]' : 'bg-white dark:bg-[#1B1B22] border border-[#D4D2CC] dark:border-[#3A3A46]'
  }\`}>
    {checked && <CheckIcon className="h-3.5 w-3.5" />}
  </span>
  <span>Feed post, 4:5</span>
</button>`,

  navItem: `// Sidebar nav row with floating pastel count pill (Solar Linear CopyCheck)
import { CopyCheckIcon } from '@solar-icons/react/linear';

<div className="flex items-center justify-between sq-control surface-card bg-white dark:bg-[#141418] px-3 py-2.5">
  <span className="flex items-center gap-2.5 text-[13px] font-medium text-[#141416] dark:text-[#F5F5F7]">
    <CopyCheckIcon className="h-4 w-4 text-[#60605E] dark:text-[#9898A3]" strokeWidth={1.7} />
    <span>Duplicates</span>
  </span>
  <span className="inline-flex min-w-[22px] h-[20px] items-center justify-center sq-chip bg-[#F9B4ED] dark:bg-[#F7C6EE] px-1.5 text-[11px] font-bold text-[#141416] font-tabular">
    3
  </span>
</div>`,

  accountDots: `// Stacked creator account dot filter rows
<div className="flex flex-col gap-1.5">
  {accounts.map((acc) => (
    <button
      key={acc.id}
      onClick={() => setActive(acc.id)}
      className={\`flex items-center gap-2.5 sq-control px-2.5 py-1.5 text-[12.5px] \${
        active === acc.id
          ? 'bg-white dark:bg-[#18181D] text-[#141416] dark:text-[#F5F5F7] font-semibold ring-1 ring-black/10 dark:ring-white/15'
          : 'text-[#60605E] dark:text-[#9898A3]'
      }\`}
    >
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: acc.dotColor }} />
      <span>{acc.handle}</span>
    </button>
  ))}
</div>`,

  tagChips: `// Visual tag filter chip with circular thumbnail & count
<button
  type="button"
  className={\`inline-flex items-center gap-2 sq-btn pl-1.5 pr-3 py-1.5 text-[12px] \${
    active
      ? 'bg-[#141416] text-white dark:bg-[#F5F5F7] dark:text-[#121214]'
      : 'surface-card bg-white text-[#141416] dark:bg-[#1B1B22] dark:text-[#E4E4EC]'
  }\`}
>
  <img src={tag.avatar} alt="" className="h-5 w-5 rounded-full object-cover" />
  <span className="font-semibold">{tag.label}</span>
  <span className="font-tabular text-[11px] opacity-65">{count}</span>
</button>`,

  badges: `// Duration badge & usage status pills
<div className="flex flex-wrap items-center gap-2">
  <span className="sq-chip bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-white font-tabular">
    0:08
  </span>
  <span className="sq-chip bg-[#EAF468] dark:bg-[#EDF485] px-2.5 py-0.5 text-[11px] font-bold text-[#141416]">
    Never used
  </span>
  <span className="sq-chip bg-white dark:bg-[#1E1E25] px-2.5 py-0.5 text-[11px] font-medium text-[#60605E] dark:text-[#A0A0AC]">
    Used in 3 videos
  </span>
  <span className="sq-chip bg-[#BDE7C8] px-2.5 py-0.5 text-[11px] font-bold text-[#141416]">
    Synced
  </span>
</div>`,

  surfaceCards: `// Floating squircle surface card (responds to data-surface)
<div className="sq-block surface-block p-5">
  <h4 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
    Floating squircle surface
  </h4>
  <p className="mt-1 text-[12px] text-[#60605E] dark:text-[#9898A3]">
    Zero hazy drop shadows in Light Mode; clean tonal separation.
  </p>
</div>`,

  folderCard: `// Tabbed pastel folder collection card with fanned previews
<FolderCollectionCard
  collection={collection}
  clips={collectionClips}
  onClick={() => openCollection(collection.id)}
/>`,

  clipCard: `// B-roll media clip card with hover play & favorite toggle
<BrollClipCard
  clip={clip}
  onToggleFavorite={(id) => toggleFavorite(id)}
  onSelect={(c) => previewClip(c)}
/>`,

  portraitCard: `// Best Faces portrait selector with active pastel ring
<button
  type="button"
  onClick={() => onSelect(face.id)}
  className={\`relative aspect-[3/4] sq-media overflow-hidden transition \${
    selected
      ? 'ring-2 ring-[#F9B4ED] dark:ring-[#F7C6EE] ring-offset-2 ring-offset-[#F4F4F2] dark:ring-offset-[#0D0D11]'
      : 'opacity-85 hover:opacity-100'
  }\`}
>
  <CreatorPortrait variant={face.variant} />
  <span className="absolute bottom-1.5 left-1.5 sq-chip bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white font-tabular">
    {face.time}
  </span>
</button>`,

  chatBubbles: `// User prompt bubble + assistant confirmation card
<div className="space-y-2.5 w-full">
  <div className="flex justify-end">
    <span className="sq-bubble bg-[#F9B4ED] dark:bg-[#F7C6EE] px-3.5 py-2 text-[12.5px] font-medium text-[#141416]">
      punch in on my face for the hook
    </span>
  </div>
  <div className="sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2.5">
    <div>
      <strong className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
        Punched in on the hook
      </strong>
      <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
        You fill the frame for the first 3 seconds.
      </p>
    </div>
    <div className="flex items-center gap-2">
      <button className="btn-tactile-dark inline-flex items-center gap-1 sq-btn-sm bg-[#141416] dark:bg-[#F5F5F7] px-3 py-1.5 text-[11.5px] font-semibold text-white dark:text-[#121214]">
        <span>See it</span>
      </button>
      <button className="btn-tactile-soft sq-btn-sm bg-[#F2F2EF] dark:bg-[#23232B] px-3 py-1.5 text-[11.5px] font-medium text-[#141416] dark:text-[#F5F5F7]">
        <span>Undo</span>
      </button>
    </div>
  </div>
</div>`,

  scriptRows: `// Active & inactive script transcript rows
<button
  type="button"
  onClick={() => onSeek(line.time)}
  className={\`w-full flex items-start gap-3 sq-row px-3 py-2.5 text-left transition-colors \${
    active
      ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#141416] font-semibold'
      : 'text-[#3A3A44] dark:text-[#C8C8D4] hover:bg-[#EBEBE8] dark:hover:bg-[#1E1E25]'
  }\`}
>
  <span className="font-tabular text-[11px] pt-0.5 opacity-75">{line.label}</span>
  <span className="text-[12.5px] leading-snug">{line.text}</span>
</button>`,

  timelinePills: `// Timeline clip pills across Captions, Screens, Cards & You tracks
<div className="flex flex-wrap gap-2">
  {clips.map((clip) => (
    <span
      key={clip.id}
      style={{ backgroundColor: clip.bg, color: clip.text }}
      className="sq-clip px-3 py-1.5 text-[11.5px] font-semibold"
    >
      {clip.label}
    </span>
  ))}
</div>`,

  waveform: `// Interactive mini audio waveform strip
<div className="flex items-center gap-[2px] h-10 w-full">
  {bars.map((height, i) => (
    <span
      key={i}
      style={{ height: \`\${Math.round(height * 100)}%\` }}
      className={\`flex-1 rounded-full \${
        i <= activeIndex ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE]' : 'bg-[#D5D5D0] dark:bg-[#2E2E38]'
      }\`}
    />
  ))}
</div>`,

  profileGrid: `// Compact 3×3 creator profile grid preview
<div className="grid grid-cols-3 gap-1.5 w-[216px]">
  {posts.slice(0, 9).map((post) => (
    <div key={post.id} className="relative aspect-[4/5] sq-mini overflow-hidden bg-[#1E1E24]">
      <CreatorPortrait variant={post.variant} />
    </div>
  ))}
</div>`,
};

export function ComponentsView({
  theme,
  surfaceStyle,
  brollClips,
  collections,
  onToggleTheme,
  onSurfaceChange,
  onToast,
}: ComponentsViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryId>('all');

  // Local interactive preview states
  const [isPlaying, setIsPlaying] = useState(false);
  const [iconLiked, setIconLiked] = useState(true);
  const [segTab, setSegTab] = useState<'Edit' | 'Cover' | 'Export'>('Edit');
  const [searchDemo, setSearchDemo] = useState('');
  const [textDemo, setTextDemo] = useState('5 ways');
  const [swatch, setSwatch] = useState<string>('#F7C6EE');
  const [checked, setChecked] = useState(true);
  const [activeAccount, setActiveAccount] = useState('acc-1');
  const [activeTag, setActiveTag] = useState('all');
  const [clipFav, setClipFav] = useState(true);
  const [selectedFace, setSelectedFace] = useState('f1');
  const [chatUndone, setChatUndone] = useState(false);
  const [activeScriptIdx, setActiveScriptIdx] = useState(0);
  const [activeClipId, setActiveClipId] = useState('c1');
  const [scrubIndex, setScrubIndex] = useState(20);
  const [selectedPostId, setSelectedPostId] = useState('p1');

  const sampleYourFolder = collections.find((c) => c.group === 'yours') ?? collections[0];
  const sampleTagFolder = collections.find((c) => c.group === 'tags') ?? collections[1];
  const sampleClip = brollClips[0];
  const timelineSamples = useMemo(
    () => [
      INITIAL_CLIPS.find((c) => c.id === 'c1'),
      INITIAL_CLIPS.find((c) => c.id === 'c4'),
      INITIAL_CLIPS.find((c) => c.id === 'c7'),
      INITIAL_CLIPS.find((c) => c.id === 'sc1'),
      INITIAL_CLIPS.find((c) => c.id === 'cd1'),
      INITIAL_CLIPS.find((c) => c.id === 'y1'),
    ].filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [],
  );

  const normalizedQuery = query.trim().toLowerCase();

  const matches = (cat: Exclude<CategoryId, 'all'>, keywords: string) => {
    if (category !== 'all' && category !== cat) return false;
    if (!normalizedQuery) return true;
    return keywords.toLowerCase().includes(normalizedQuery);
  };

  const sectionHasItems = {
    actions:
      matches('actions', 'buttons primary cta yellow dark outline disabled split choose cover') ||
      matches('actions', 'raised pressed lighting tactile top-down shadow inset') ||
      matches('actions', 'icon controls play pause send split heart favorite') ||
      matches('actions', 'sidebar icon tiles nav rail badge active inactive') ||
      matches('actions', 'theme toggle dark light moon sun switch') ||
      matches('actions', 'segmented tab switcher edit cover export plump'),
    inputs:
      matches('inputs', 'search bar natural language filter input') ||
      matches('inputs', 'prompt composer ai textarea add inspo send') ||
      matches('inputs', 'text inputs default focused disabled field') ||
      matches('inputs', 'color swatch picker pastel squircle ring') ||
      matches('inputs', 'checkbox toggle feed post checked unchecked'),
    navigation:
      matches('navigation', 'sidebar nav item count pill duplicates badge') ||
      matches('navigation', 'account color dots creator handles filter') ||
      matches('navigation', 'tag filter chips visual avatar photo count') ||
      matches('navigation', 'duration badge never used status pills synced'),
    cards:
      matches('cards', 'floating squircle surface card borderless outlined') ||
      matches('cards', 'folder collection card pastel yellow pink fanned') ||
      matches('cards', 'broll media clip card favorite heart play duration') ||
      matches('cards', 'best faces portrait card selection ring creator') ||
      matches('cards', 'assistant chat bubbles confirmation card see it undo'),
    editor:
      matches('editor', 'script transcript rows active inactive clickable') ||
      matches('editor', 'timeline clip pills captions screens cards punch in') ||
      matches('editor', 'waveform audio strip scrubber bars') ||
      matches('editor', 'profile grid 3x3 preview posts creator'),
  };

  const phase1Selected =
    category === 'all' ||
    category === 'layout' ||
    category === 'basics' ||
    category === 'data' ||
    category === 'overlays';

  const phase1Keywords =
    'app shell sidebar top navigation tabs tab item toolbar workspace container split view resizable panel scroll area breadcrumb divider empty layout button icon button group keyboard shortcut kbd input textarea search select combobox checkbox radio switch slider range number color date picker card list grid table badge avatar tooltip popover accordion progress bar ring skeleton empty state error state modal drawer sheet context menu dropdown command palette confirmation alert dialog toast notification center';

  const phase1Matches =
    phase1Selected && (!normalizedQuery || phase1Keywords.includes(normalizedQuery));

  const phase2Selected =
    category === 'all' ||
    category === 'media' ||
    category === 'playback' ||
    category === 'sources' ||
    category === 'assets' ||
    category === 'references';

  const phase2Keywords =
    'media card grid list thumbnail preview metadata info information panel inspector ab comparison original edited variant selector video player audio player controls timeline scrubber volume playback speed selector subtitle quality frame viewer waveform source card selector availability indicator history download status progress queue item asset card grid list inspector file browser folder tree type icon dropzone import dialog properties font color palette svg image license duplicate picker details reference card grid moodboard board swatch typography specimen design style brand';

  const phase2Matches =
    phase2Selected && (!normalizedQuery || phase2Keywords.includes(normalizedQuery));

  const phase4Selected =
    category === 'all' ||
    category === 'task-overview' ||
    category === 'task-status' ||
    category === 'task-controls' ||
    category === 'scheduler' ||
    category === 'tools' ||
    category === 'resources' ||
    category === 'logs';

  const phase4Keywords =
    'task dashboard summary queue list card row details active pending completed failed cancelled history status badge state indicator progress bar circular step tracker timeline eta speed completion pause resume cancel retry restart priority selector settings bulk actions expand menu scheduler overview dependency concurrent parallel resource allocation execution explanation waiting reason tool availability version health error compatibility update cpu ram memory storage network warning chart monitor log viewer diagnostic copy filter search';

  const phase4Matches =
    phase4Selected && (!normalizedQuery || phase4Keywords.includes(normalizedQuery));

  const phase5Selected =
    category === 'all' ||
    category === 'inspiration' ||
    category === 'creative-assets' ||
    category === 'brand' ||
    category === 'creative-shared' ||
    category === 'pickers';

  const phase5Keywords =
    'inspiration board moodboard canvas reference card grid list preview details group collection note annotation source attribution tag filter search toolbar color extraction typography detection composition ai insight comparison asset psd ai eps cdr fig pdf svg font mockup texture icon illustration template quick view inspector brand overview identity profile status version activity logo variant clear space minimum size color swatch hex rgb hsl typography scale line height letter spacing guideline voice tone do dont rule consistency compliance issue approval history shared gradient editor spacing layout token pattern before after picker resource brand kit';

  const phase5Matches =
    phase5Selected && (!normalizedQuery || phase5Keywords.includes(normalizedQuery));

  const responsiveMatches =
    (category === 'all' || category === 'responsive') &&
    (!normalizedQuery ||
      'responsive mobile tablet desktop touch breakpoint capcut bottom nav matrix 320px 1920px'.includes(
        normalizedQuery,
      ));

  const enhancementSelected =
    category === 'all' ||
    category === 'animated-gradients' ||
    category === 'photo-editing';

  const enhancementKeywords =
    'animated gradient motion speed intensity direction pause loop static ai activity thinking processing waiting success error photo editing studio workbench canvas toolbar zoom pan fit fullscreen checker rulers guides select crop resize brush eraser text shape hand aspect ratio rotate flip straighten dimensions dpi brightness contrast exposure saturation temperature tint highlights shadows whites blacks hue vibrance sharpen blur layer manager groups thumbnail visibility lock opacity rename reorder blend mode hardness flow cursor mask invert feather density before after comparison split side by side original edited prompt reference export png jpg webp quality scale color profile';

  const enhancementMatches =
    enhancementSelected && (!normalizedQuery || enhancementKeywords.includes(normalizedQuery));

  const anyVisible =
    Object.values(sectionHasItems).some(Boolean) ||
    phase1Matches ||
    phase2Matches ||
    phase4Matches ||
    phase5Matches ||
    responsiveMatches ||
    enhancementMatches;

  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive pr-0.5 pb-6">
      <div className="max-w-[1260px] mx-auto space-y-4">
        {/* Calm Header + Search + Category Chips */}
        <header className="sq-block surface-block p-4 sm:p-6 space-y-3.5 sm:space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3.5 sm:gap-4">
            <div className="max-w-2xl">
              <h1 className="font-display text-[22px] sm:text-[28px] font-bold tracking-[-0.025em] text-[#141416] dark:text-[#F5F5F7] leading-tight">
                Component Library
              </h1>
              <p className="mt-1 text-[13px] sm:text-[13.5px] text-[#60605E] dark:text-[#9898A3]">
                Live interactive building blocks responding to{' '}
                <strong className="font-semibold text-[#141416] dark:text-[#F5F5F7]">
                  {theme === 'dark' ? 'Dark Studio' : 'Light Mode'}
                </strong>{' '}
                and{' '}
                <strong className="font-semibold text-[#141416] dark:text-[#F5F5F7]">
                  {surfaceStyle === 'borderless' ? 'Borderless' : 'Outlined'}
                </strong>{' '}
                surfaces. Expand any card for its Next.js + Tailwind v4 snippet.
              </p>
            </div>

            <div className="flex w-full sm:w-[290px] min-h-[44px] sm:min-h-0 items-center sq-control surface-track bg-[#F2F2EF] dark:bg-[#0D0D11] px-3 py-2 focus-within:ring-1 focus-within:ring-[#141416]/25 dark:focus-within:ring-[#F7C6EE]/45">
              <MagnifierOutline className="h-4 w-4 text-[#60605E] dark:text-[#9898A3] mr-2 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search components..."
                aria-label="Search components"
                className="w-full bg-transparent text-[15px] sm:text-[13px] text-[#141416] dark:text-[#F5F5F7] placeholder:text-[#78756E] dark:placeholder:text-[#8E8E9B] outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-[#60605E] hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                >
                  <CloseIcon className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`sq-btn-sm min-h-[38px] sm:min-h-0 px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#141416]'
                      : 'btn-tactile-soft surface-track bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A0A0AC] hover:bg-[#E6E6E2] dark:hover:bg-[#25252E] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {responsiveMatches && <ResponsiveGuide />}

        {/* Empty State */}
        {!anyVisible && (
          <div className="sq-block surface-block p-12 text-center space-y-3">
            <p className="font-display text-[16px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
              No components match &ldquo;{query}&rdquo;
            </p>
            <p className="text-[13px] text-[#60605E] dark:text-[#9898A3]">
              Try searching for button, folder, timeline, swatch, or search.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="btn-tactile-pastel mt-1 inline-flex sq-btn bg-[#EAF468] hover:bg-[#E0EB52] dark:bg-[#EDF485] px-4 py-2 text-[12.5px] font-bold text-[#141416] cursor-pointer"
            >
              <span>Reset filters</span>
            </button>
          </div>
        )}

        {/* Phase 1 Core Design System Extensions */}
        {phase1Selected && (
          <Phase1Showcase
            section={
              category === 'layout' ||
              category === 'basics' ||
              category === 'data' ||
              category === 'overlays'
                ? category
                : 'all'
            }
            query={query}
            onToast={onToast}
          />
        )}

        {/* Phase 2 Media & Asset Design System Extensions */}
        {phase2Selected && (
          <Phase2Showcase
            section={
              category === 'media' ||
              category === 'playback' ||
              category === 'sources' ||
              category === 'assets' ||
              category === 'references'
                ? category
                : 'all'
            }
            query={query}
            brollClips={brollClips}
            onToast={onToast}
          />
        )}

        {/* Phase 4 Intelligent Task Management & Execution Extensions */}
        {phase4Selected && (
          <Phase4Showcase
            section={
              category === 'task-overview' ||
              category === 'task-status' ||
              category === 'task-controls' ||
              category === 'scheduler' ||
              category === 'tools' ||
              category === 'resources' ||
              category === 'logs'
                ? category
                : 'all'
            }
            query={query}
            onToast={onToast}
          />
        )}

        {/* Phase 5 Creative Component System (Inspiration, Assets, Brand, Shared, Pickers) */}
        {phase5Selected && (
          <Phase5Showcase
            section={
              category === 'inspiration' ||
              category === 'creative-assets' ||
              category === 'brand' ||
              category === 'creative-shared' ||
              category === 'pickers'
                ? category
                : 'all'
            }
            query={query}
            brollClips={brollClips}
            onToast={onToast}
          />
        )}

        {/* Design System Enhancement: Animated Gradients & Photo Editing Library */}
        {enhancementSelected && (
          <DesignSystemEnhancementShowcase
            section={
              category === 'animated-gradients' || category === 'photo-editing'
                ? category
                : 'all'
            }
            query={query}
            brollClips={brollClips}
            theme={theme}
            onToggleTheme={onToggleTheme}
            onToast={onToast}
          />
        )}

        {/* 1. Actions & Buttons */}
        {sectionHasItems.actions && (
          <section className="space-y-3">
            <div className="px-1">
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
                Actions &amp; Buttons
              </h2>
              <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                {CATEGORY_TABS.find((t) => t.id === 'actions')?.description}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {matches('actions', 'buttons primary cta yellow pink dark outline disabled split choose cover cancel') && (
                <ComponentSpecimenCard
                  title="Primary & Secondary Buttons"
                  description="Silky matte keys with crisp high-contrast ink, gently faded disabled state, and quiet ghost cancel."
                  code={SNIPPETS.buttons}
                  onToast={onToast}
                  stageClassName="flex-col items-start"
                >
                  <div className="flex flex-wrap items-center gap-2.5 w-full">
                    <button
                      type="button"
                      onClick={() => onToast('Clicked yellow CTA')}
                      className="btn-tactile-pastel sq-btn bg-[#EAF468] hover:bg-[#E0EB52] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] px-4 py-2 text-[12.5px] font-bold text-[#141410] cursor-pointer"
                    >
                      <span>Choose a cover</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToast('Clicked pink active CTA')}
                      className="btn-tactile-pink sq-btn bg-[#F9B4ED] hover:bg-[#F3A2E5] dark:bg-[#F7C6EE] dark:hover:bg-[#F1B4E5] px-4 py-2 text-[12.5px] font-bold text-[#160C15] cursor-pointer"
                    >
                      <span>Use this cover</span>
                    </button>
                    <button
                      type="button"
                      disabled
                      className="sq-btn bg-[#EAF468]/45 dark:bg-[#EDF485]/20 px-4 py-2 text-[12.5px] font-semibold text-[#141410]/45 dark:text-[#EDF485]/45 cursor-not-allowed"
                    >
                      Disabled
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full">
                    <button
                      type="button"
                      onClick={() => onToast('Clicked dark solid action')}
                      className="btn-tactile-dark sq-btn bg-[#141416] dark:bg-[#F5F5F7] hover:opacity-92 px-4 py-2 text-[12.5px] font-semibold text-white dark:text-[#121216] cursor-pointer"
                    >
                      <span>Apply edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToast('Clicked outline button')}
                      className="btn-tactile-soft sq-btn surface-card bg-white dark:bg-[#1E1E25] hover:bg-[#EBEBE8] dark:hover:bg-[#262630] px-4 py-2 text-[12.5px] font-medium text-[#161618] dark:text-[#F2F2F6] cursor-pointer"
                    >
                      <span>Split clip</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToast('Clicked quiet ghost action')}
                      className="sq-btn px-3.5 py-2 text-[12.5px] font-medium text-[#60605E] dark:text-[#9C9CA8] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] hover:text-[#141416] dark:hover:text-[#F5F5F7] active:scale-[0.985] transition-[background-color,color,transform] duration-140 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('actions', 'raised pressed lighting tactile top-down shadow inset matte') && (
                <ComponentSpecimenCard
                  title="Silky Matte Keys &amp; Pressed State"
                  description="Near-flat matte surface with delicate top-down nuance and a clean, gentle inward press response."
                  code={SNIPPETS.buttonLighting}
                  onToast={onToast}
                >
                  <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sq-in-block-md bg-white dark:bg-[#141418] p-3 space-y-2.5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#60605E] dark:text-[#9898A3]">
                        Raised (resting)
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onToast('Press and hold to feel the inset state')}
                          className="btn-tactile-pastel sq-btn-sm bg-[#EAF468] dark:bg-[#EDF485] px-3 py-1.5 text-[12px] font-bold text-[#141416] cursor-pointer"
                        >
                          <span>Yellow</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToast('Press and hold to feel the inset state')}
                          className="btn-tactile-pink sq-btn-sm bg-[#F9B4ED] dark:bg-[#F7C6EE] px-3 py-1.5 text-[12px] font-bold text-[#141416] cursor-pointer"
                        >
                          <span>Pink</span>
                        </button>
                        <button
                          type="button"
                          className="btn-tactile-dark sq-btn-sm bg-[#141416] dark:bg-[#F5F5F7] px-3 py-1.5 text-[12px] font-semibold text-white dark:text-[#121214] cursor-pointer"
                        >
                          <span>Dark</span>
                        </button>
                        <button
                          type="button"
                          className="btn-tactile-soft sq-btn-sm bg-[#F2F2EF] dark:bg-[#23232B] px-3 py-1.5 text-[12px] font-medium text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
                        >
                          <span>Soft</span>
                        </button>
                      </div>
                    </div>

                    <div className="sq-in-block-md bg-white dark:bg-[#141418] p-3 space-y-2.5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#60605E] dark:text-[#9898A3]">
                        Pressed (inset)
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <span className="btn-tactile-pastel btn-tactile-pressed inline-flex sq-btn-sm bg-[#DFE95A] dark:bg-[#DCE46C] px-3 py-1.5 text-[12px] font-bold text-[#141416]">
                          <span>Yellow</span>
                        </span>
                        <span className="btn-tactile-pink btn-tactile-pressed inline-flex sq-btn-sm bg-[#EFA3E2] dark:bg-[#E7B5DF] px-3 py-1.5 text-[12px] font-bold text-[#141416]">
                          <span>Pink</span>
                        </span>
                        <span className="btn-tactile-dark btn-tactile-pressed inline-flex sq-btn-sm bg-[#0E0E10] dark:bg-[#E2E2E6] px-3 py-1.5 text-[12px] font-semibold text-white dark:text-[#121214]">
                          <span>Dark</span>
                        </span>
                        <span className="btn-tactile-soft btn-tactile-pressed inline-flex sq-btn-sm bg-[#E7E7E3] dark:bg-[#1A1A21] px-3 py-1.5 text-[12px] font-medium text-[#141416] dark:text-[#F5F5F7]">
                          <span>Soft</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('actions', 'icon controls play pause send split heart favorite') && (
                <ComponentSpecimenCard
                  title="Icon-Only Controls"
                  description="Tactile square squircle triggers for playback, prompt send, timeline split, and favorites."
                  code={SNIPPETS.iconControls}
                  onToast={onToast}
                >
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="btn-tactile-dark inline-flex h-10 w-10 items-center justify-center sq-icon-btn bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#121214] cursor-pointer"
                  >
                    {isPlaying ? (
                      <PauseIcon className="h-4 w-4" />
                    ) : (
                      <PlayIcon className="h-4 w-4 translate-x-[0.5px]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToast('Sent prompt')}
                    aria-label="Send"
                    className="btn-tactile-soft inline-flex h-10 w-10 items-center justify-center sq-icon-btn bg-white dark:bg-[#1B1B22] text-[#141416] dark:text-[#F5F5F7] hover:bg-[#EBEBE8] dark:hover:bg-[#25252E] cursor-pointer"
                  >
                    <ArrowUpIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToast('Split at playhead')}
                    aria-label="Split"
                    className="btn-tactile-soft inline-flex h-10 w-10 items-center justify-center sq-icon-btn bg-white dark:bg-[#1B1B22] text-[#141416] dark:text-[#F5F5F7] hover:bg-[#EBEBE8] dark:hover:bg-[#25252E] cursor-pointer"
                  >
                    <ScissorsIcon className="h-4 w-4" strokeWidth={1.8} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIconLiked((v) => !v)}
                    aria-label="Toggle favorite"
                    className={`inline-flex h-10 w-10 items-center justify-center sq-icon-btn cursor-pointer ${
                      iconLiked
                        ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#141416]'
                        : 'btn-tactile-soft bg-white dark:bg-[#1B1B22] text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
                    }`}
                  >
                    {iconLiked ? <HeartBold className="h-4 w-4" /> : <HeartOutline className="h-4 w-4" />}
                  </button>
                  <span className="ml-1 text-[12px] text-[#60605E] dark:text-[#9898A3]">
                    {isPlaying ? 'Playing' : 'Paused'} · {iconLiked ? 'Favorited' : 'Not saved'}
                  </span>
                </ComponentSpecimenCard>
              )}

              {matches('actions', 'sidebar icon tiles nav rail badge active inactive') && (
                <ComponentSpecimenCard
                  title="Sidebar Icon Tiles"
                  description="Bold active pastel-pink tile, Linear resting tile, and badged state."
                  code={SNIPPETS.sidebarTiles}
                  onToast={onToast}
                >
                  <button
                    type="button"
                    onClick={() => onToast('Active icon tile')}
                    className="flex flex-col items-center gap-1 w-14 cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className="btn-tactile-pink flex h-9 w-9 items-center justify-center sq-icon-btn bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#141416]">
                      <ClapperboardBold className="h-[18px] w-[18px]" />
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                      Editor
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToast('Resting icon tile')}
                    className="group flex flex-col items-center gap-1 w-14 cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className="flex h-9 w-9 items-center justify-center sq-icon-btn text-[#60605E] dark:text-[#9898A3] group-hover:bg-white dark:group-hover:bg-[#1E1E25]">
                      <Folder2Linear className="h-[18px] w-[18px]" strokeWidth={1.7} />
                    </span>
                    <span className="text-[10.5px] font-medium text-[#60605E] dark:text-[#9898A3]">
                      Projects
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToast('Badged icon tile')}
                    className="group flex flex-col items-center gap-1 w-14 cursor-pointer active:scale-95 transition-transform"
                  >
                    <span className="btn-tactile-soft relative flex h-9 w-9 items-center justify-center sq-icon-btn bg-white dark:bg-[#18181D] text-[#141416] dark:text-[#F5F5F7]">
                      <LayersBold className="h-[18px] w-[18px]" />
                      <span className="absolute -top-1 -right-1.5 min-w-[17px] h-[16px] flex items-center justify-center sq-chip bg-[#EAF468] dark:bg-[#EDF485] px-1 text-[9.5px] font-bold text-[#141416] font-tabular">
                        3
                      </span>
                    </span>
                    <span className="text-[10.5px] font-medium text-[#60605E] dark:text-[#9898A3]">
                      Dupes
                    </span>
                  </button>
                </ComponentSpecimenCard>
              )}

              {matches('actions', 'theme toggle dark light moon sun switch') && (
                <ComponentSpecimenCard
                  title="Theme Toggle"
                  description="Switches the live studio between flat daylight Light Mode and Dark Studio."
                  code={SNIPPETS.themeToggle}
                  onToast={onToast}
                >
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="btn-tactile-soft inline-flex items-center gap-2 sq-btn surface-card bg-white dark:bg-[#1B1B22] hover:bg-[#EBEBE8] dark:hover:bg-[#25252E] px-4 py-2 text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun2Icon className="h-4 w-4 text-[#EDF485]" />
                        <span>Switch to Light Mode</span>
                      </>
                    ) : (
                      <>
                        <MoonStarsIcon className="h-4 w-4 text-[#141416]" />
                        <span>Switch to Dark Studio</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    aria-label="Compact rail theme toggle"
                    className="btn-tactile-soft inline-flex h-9 w-9 items-center justify-center sq-icon-btn bg-white dark:bg-[#1B1B22] text-[#141416] dark:text-[#F5F5F7] hover:bg-[#EBEBE8] dark:hover:bg-[#25252E] cursor-pointer"
                  >
                    {theme === 'dark' ? (
                      <Sun2Icon className="h-4 w-4 text-[#EDF485]" />
                    ) : (
                      <MoonStarsIcon className="h-4 w-4 text-[#141416]" />
                    )}
                  </button>
                </ComponentSpecimenCard>
              )}

              {matches('actions', 'segmented tab switcher edit cover export plump') && (
                <ComponentSpecimenCard
                  title="Segmented Tab Switcher"
                  description="Concentric plump track (19px → 3px pad → 16px) in calm warm stone (Light) or deep charcoal (Dark) with pastel-pink active pill."
                  code={SNIPPETS.segmentedBar}
                  onToast={onToast}
                  className="lg:col-span-2"
                >
                  <div className="inline-flex h-[42px] items-center gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-[3px]">
                    {(['Edit', 'Cover', 'Export'] as const).map((tab) => {
                      const active = segTab === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setSegTab(tab)}
                          className={`h-full sq-tab px-5 text-[13px] cursor-pointer ${
                            active
                              ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold'
                              : 'text-[#5A5A57] dark:text-[#D8D8E0] font-medium hover:text-[#141416] dark:hover:text-white transition-colors'
                          }`}
                        >
                          <span>{tab}</span>
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
                    Selected: <strong className="font-semibold text-[#141416] dark:text-[#F5F5F7]">{segTab}</strong>
                  </span>
                </ComponentSpecimenCard>
              )}
            </div>
          </section>
        )}

        {/* 2. Inputs & Controls */}
        {sectionHasItems.inputs && (
          <section className="space-y-3">
            <div className="px-1">
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
                Inputs &amp; Controls
              </h2>
              <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                {CATEGORY_TABS.find((t) => t.id === 'inputs')?.description}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {matches('inputs', 'search bar natural language filter input') && (
                <ComponentSpecimenCard
                  title="Natural-Language Search Bar"
                  description="Calm rounded search input used across the B-roll bank with instant clear button."
                  code={SNIPPETS.searchBar}
                  onToast={onToast}
                >
                  <div className="flex w-full items-center sq-control surface-card bg-white dark:bg-[#141418] px-3.5 py-2.5 focus-within:ring-1 focus-within:ring-[#141416]/25 dark:focus-within:ring-[#F7C6EE]/45">
                    <MagnifierOutline className="h-4 w-4 text-[#60605E] dark:text-[#9898A3] mr-2.5 shrink-0" />
                    <input
                      type="text"
                      value={searchDemo}
                      onChange={(e) => setSearchDemo(e.target.value)}
                      placeholder="Describe the shot you need"
                      aria-label="Demo search bar"
                      className="w-full bg-transparent text-[13px] text-[#141416] dark:text-[#F5F5F7] placeholder:text-[#78756E] dark:placeholder:text-[#8E8E9B] outline-none"
                    />
                    {searchDemo && (
                      <button
                        type="button"
                        onClick={() => setSearchDemo('')}
                        aria-label="Clear demo search"
                        className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-[#60605E] hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                      >
                        <CloseIcon className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('inputs', 'prompt composer ai textarea add inspo send') && (
                <ComponentSpecimenCard
                  title="AI Prompt Composer"
                  description="Multi-line studio prompt box with Add inspo action and disabled-until-typed send trigger."
                  code={SNIPPETS.composer}
                  onToast={onToast}
                  stageClassName="items-stretch"
                >
                  <div className="w-full">
                    <PromptComposer
                      placeholder="Try: tighten the intro pauses..."
                      onSubmit={(msg) => onToast(`Sent "${msg}"`)}
                      onAddInspo={() => onToast('Opened inspiration picker')}
                      compact
                    />
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('inputs', 'text inputs default focused disabled field') && (
                <ComponentSpecimenCard
                  title="Text Input States"
                  description="Default editable, active pink focus ring, and disabled read-only states side by side."
                  code={SNIPPETS.textInputs}
                  onToast={onToast}
                  className="lg:col-span-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                    <div className="space-y-1">
                      <span className="text-[11px] font-medium text-[#60605E] dark:text-[#9898A3]">Default</span>
                      <input
                        type="text"
                        value={textDemo}
                        onChange={(e) => setTextDemo(e.target.value)}
                        aria-label="Default text input"
                        className="w-full sq-control surface-card bg-white dark:bg-[#141418] px-3 py-2 text-[13px] text-[#141416] dark:text-[#F5F5F7] outline-none focus:ring-2 focus:ring-[#F9B4ED]"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[11px] font-medium text-[#60605E] dark:text-[#9898A3]">Focused</span>
                      <input
                        type="text"
                        defaultValue="i use AI"
                        aria-label="Focused text input"
                        className="w-full sq-control bg-white dark:bg-[#141418] px-3 py-2 text-[13px] text-[#141416] dark:text-[#F5F5F7] ring-2 ring-[#F9B4ED] dark:ring-[#F7C6EE] outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[11px] font-medium text-[#60605E] dark:text-[#9898A3]">Disabled</span>
                      <input
                        type="text"
                        disabled
                        defaultValue="Locked title"
                        aria-label="Disabled text input"
                        className="w-full sq-control bg-[#E7E7E3] dark:bg-[#1B1B22] px-3 py-2 text-[13px] text-[#78756E] dark:text-[#6E6E7A] cursor-not-allowed"
                      />
                    </div>
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('inputs', 'color swatch picker pastel squircle ring') && (
                <ComponentSpecimenCard
                  title="Pastel Color Swatch Picker"
                  description="Tactile squircle accent swatches with high-contrast offset selection ring."
                  code={SNIPPETS.swatches}
                  onToast={onToast}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    {PASTEL_SWATCHES.map((s) => (
                      <button
                        key={s.hex}
                        type="button"
                        onClick={() => setSwatch(s.hex)}
                        aria-label={s.name}
                        className={`h-8 w-8 sq-swatch border border-black/10 dark:border-white/15 cursor-pointer active:scale-90 transition-transform ${
                          swatch === s.hex
                            ? 'ring-2 ring-[#141416] dark:ring-[#F5F5F7] ring-offset-2 ring-offset-[#F4F4F2] dark:ring-offset-[#0D0D11]'
                            : ''
                        }`}
                        style={{ backgroundColor: s.hex }}
                      />
                    ))}
                    <span className="font-mono text-[11.5px] text-[#60605E] dark:text-[#9898A3]">{swatch}</span>
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('inputs', 'checkbox toggle feed post checked unchecked') && (
                <ComponentSpecimenCard
                  title="Squircle Checkbox"
                  description="Interactive custom checkbox alongside a static unchecked reference."
                  code={SNIPPETS.checkbox}
                  onToast={onToast}
                >
                  <button
                    type="button"
                    onClick={() => setChecked((v) => !v)}
                    className="inline-flex items-center gap-2.5 text-[13px] font-medium text-[#141416] dark:text-[#F5F5F7] cursor-pointer active:scale-95 transition-transform"
                  >
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center sq-chip transition-colors ${
                        checked
                          ? 'bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#121214]'
                          : 'bg-white dark:bg-[#1B1B22] border border-[#D4D2CC] dark:border-[#3A3A46]'
                      }`}
                    >
                      {checked && <CheckIcon className="h-3.5 w-3.5" />}
                    </span>
                    <span>Feed post, 4:5</span>
                  </button>
                  <span className="inline-flex items-center gap-2 text-[13px] text-[#60605E] dark:text-[#9898A3]">
                    <span className="inline-flex h-5 w-5 sq-chip bg-white dark:bg-[#1B1B22] border border-[#D4D2CC] dark:border-[#3A3A46]" />
                    <span>Unchecked</span>
                  </span>
                </ComponentSpecimenCard>
              )}
            </div>
          </section>
        )}

        {/* 3. Navigation, Chips & Badges */}
        {sectionHasItems.navigation && (
          <section className="space-y-3">
            <div className="px-1">
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
                Navigation, Chips &amp; Badges
              </h2>
              <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                {CATEGORY_TABS.find((t) => t.id === 'navigation')?.description}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {matches('navigation', 'sidebar nav item count pill duplicates badge') && (
                <ComponentSpecimenCard
                  title="Sidebar Nav Item with Count Pill"
                  description="Row layout pairing a Linear icon label with a tabular pastel-pink notification pill."
                  code={SNIPPETS.navItem}
                  onToast={onToast}
                  stageClassName="items-stretch"
                >
                  <div className="w-full max-w-[280px] flex items-center justify-between sq-control surface-card bg-white dark:bg-[#141418] px-3 py-2.5">
                    <span className="flex items-center gap-2.5 text-[13px] font-medium text-[#141416] dark:text-[#F5F5F7]">
                      <CopyCheckLinear className="h-4 w-4 text-[#60605E] dark:text-[#9898A3]" strokeWidth={1.7} />
                      <span>Duplicates</span>
                    </span>
                    <span className="inline-flex min-w-[22px] h-[20px] items-center justify-center sq-chip bg-[#F9B4ED] dark:bg-[#F7C6EE] px-1.5 text-[11px] font-bold text-[#141416] font-tabular">
                      3
                    </span>
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('navigation', 'account color dots creator handles filter') && (
                <ComponentSpecimenCard
                  title="Account Color Dots"
                  description="Vibrant creator account indicators for quick library filtering across channels."
                  code={SNIPPETS.accountDots}
                  onToast={onToast}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {CREATOR_ACCOUNTS.map((acc) => {
                      const active = activeAccount === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setActiveAccount(acc.id)}
                          className={`inline-flex items-center gap-2 sq-btn-sm px-3 py-1.5 text-[12px] cursor-pointer transition-colors ${
                            active
                              ? 'bg-white dark:bg-[#1B1B22] text-[#141416] dark:text-[#F5F5F7] font-semibold ring-1 ring-black/15 dark:ring-white/20'
                              : 'text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: acc.dotColor }}
                          />
                          <span>{acc.handle}</span>
                        </button>
                      );
                    })}
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('navigation', 'tag filter chips visual avatar photo count') && (
                <ComponentSpecimenCard
                  title="Visual Tag Filter Chips"
                  description="Photo-avatar filter pills displaying live clip counts from the B-roll bank."
                  code={SNIPPETS.tagChips}
                  onToast={onToast}
                >
                  <div className="flex flex-wrap gap-2">
                    {BROLL_TAGS.slice(0, 5).map((tag) => {
                      const active = activeTag === tag.id;
                      const count =
                        tag.id === 'all'
                          ? brollClips.length
                          : brollClips.filter((c) => c.tags.includes(tag.id as Exclude<typeof tag.id, 'all'>)).length;
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => setActiveTag(tag.id)}
                          className={`inline-flex items-center gap-2 sq-btn pl-1.5 pr-3 py-1.5 text-[12px] cursor-pointer ${
                            active
                              ? 'btn-tactile-dark bg-[#141416] text-white dark:bg-[#F5F5F7] dark:text-[#121214]'
                              : 'btn-tactile-soft surface-card bg-white text-[#141416] dark:bg-[#1B1B22] dark:text-[#E4E4EC] hover:bg-[#EBEBE8] dark:hover:bg-[#25252E]'
                          }`}
                        >
                          <img
                            src={tag.avatar}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-5 w-5 rounded-full object-cover shrink-0"
                          />
                          <span className="font-semibold">{tag.label}</span>
                          <span className={`font-tabular text-[11px] ${active ? 'opacity-70' : 'text-[#60605E] dark:text-[#9898A3]'}`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('navigation', 'duration badge never used status pills synced') && (
                <ComponentSpecimenCard
                  title="Duration & Status Pills"
                  description="Compact metadata pills for video timestamps, unused footage flags, and usage counts."
                  code={SNIPPETS.badges}
                  onToast={onToast}
                >
                  <span className="sq-chip bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white font-tabular">
                    0:08
                  </span>
                  <span className="sq-chip bg-[#EAF468] dark:bg-[#EDF485] px-2.5 py-1 text-[11px] font-bold text-[#141416]">
                    Never used
                  </span>
                  <span className="sq-chip bg-white dark:bg-[#1E1E25] px-2.5 py-1 text-[11px] font-medium text-[#60605E] dark:text-[#A0A0AC]">
                    Used in 3 videos
                  </span>
                  <span className="sq-chip bg-[#BDE7C8] px-2.5 py-1 text-[11px] font-bold text-[#141416]">
                    Synced
                  </span>
                </ComponentSpecimenCard>
              )}
            </div>
          </section>
        )}

        {/* 4. Cards & Media */}
        {sectionHasItems.cards && (
          <section className="space-y-3">
            <div className="px-1">
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
                Cards &amp; Media
              </h2>
              <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                {CATEGORY_TABS.find((t) => t.id === 'cards')?.description}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {matches('cards', 'floating squircle surface card borderless outlined') && (
                <ComponentSpecimenCard
                  title="Floating Squircle Surface Cards"
                  description="Click either preview to toggle Borderless vs Outlined mode live across the whole app."
                  code={SNIPPETS.surfaceCards}
                  onToast={onToast}
                  className="lg:col-span-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                    <button
                      type="button"
                      onClick={() => onSurfaceChange('borderless')}
                      className={`text-left sq-block bg-white dark:bg-[#141418] p-4 space-y-1 cursor-pointer transition-[box-shadow,transform] active:scale-[0.99] ${
                        surfaceStyle === 'borderless' ? 'ring-2 ring-[#F9B4ED] dark:ring-[#F7C6EE]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                          Borderless (Default)
                        </span>
                        {surfaceStyle === 'borderless' && (
                          <span className="sq-chip bg-[#EAF468] dark:bg-[#EDF485] px-2 py-0.5 text-[10px] font-bold text-[#141416]">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
                        Pure tonal separation without visible hairlines or foggy shadows.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSurfaceChange('outlined')}
                      className={`text-left sq-block bg-white dark:bg-[#121216] border border-[#E2E2DD] dark:border-[#26262E] p-4 space-y-1 cursor-pointer transition-[box-shadow,transform] active:scale-[0.99] ${
                        surfaceStyle === 'outlined' ? 'ring-2 ring-[#F9B4ED] dark:ring-[#F7C6EE]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                          Outlined (1px hairline)
                        </span>
                        {surfaceStyle === 'outlined' && (
                          <span className="sq-chip bg-[#EAF468] dark:bg-[#EDF485] px-2 py-0.5 text-[10px] font-bold text-[#141416]">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
                        Crisp 1px structural framing around every floating squircle block.
                      </p>
                    </button>
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('cards', 'folder collection card pastel yellow pink fanned') && (
                <ComponentSpecimenCard
                  title="Tabbed Pastel Folder Cards"
                  description="Signature lime-yellow and pastel-pink folders with fanned peeking thumbnail previews."
                  code={SNIPPETS.folderCard}
                  onToast={onToast}
                  className="lg:col-span-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-[680px]">
                    {sampleYourFolder && (
                      <FolderCollectionCard
                        compact
                        collection={sampleYourFolder}
                        clips={brollClips.filter((c) => sampleYourFolder.clipIds.includes(c.id))}
                        onClick={() => onToast(`Opened "${sampleYourFolder.title}"`)}
                      />
                    )}
                    {sampleTagFolder && (
                      <FolderCollectionCard
                        compact
                        collection={sampleTagFolder}
                        clips={brollClips.filter((c) =>
                          sampleTagFolder.tagId ? c.tags.includes(sampleTagFolder.tagId) : false,
                        )}
                        onClick={() => onToast(`Opened "${sampleTagFolder.title}"`)}
                      />
                    )}
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('cards', 'broll media clip card favorite heart play duration') && (
                <ComponentSpecimenCard
                  title="B-roll Media Clip Card"
                  description="4:3 thumbnail card with hover play badge, duration tag, and live favorite heart toggle."
                  code={SNIPPETS.clipCard}
                  onToast={onToast}
                >
                  {sampleClip && (
                    <div className="w-full max-w-[290px]">
                      <BrollClipCard
                        clip={{ ...sampleClip, favorite: clipFav, usedCount: 0 }}
                        onToggleFavorite={() => setClipFav((v) => !v)}
                        onSelect={() => onToast(`Previewed "${sampleClip.title}"`)}
                      />
                    </div>
                  )}
                </ComponentSpecimenCard>
              )}

              {matches('cards', 'best faces portrait card selection ring creator') && (
                <ComponentSpecimenCard
                  title="Best Faces Portrait Picker"
                  description="Selectable 3:4 frame thumbnails with timestamp badge and active pastel ring."
                  code={SNIPPETS.portraitCard}
                  onToast={onToast}
                >
                  <div className="grid grid-cols-3 gap-2.5 w-full max-w-[300px]">
                    {FACE_OPTIONS.slice(0, 3).map((face) => {
                      const active = selectedFace === face.id;
                      return (
                        <button
                          key={face.id}
                          type="button"
                          onClick={() => setSelectedFace(face.id)}
                          className={`relative aspect-[3/4] sq-media overflow-hidden cursor-pointer transition-opacity active:scale-95 ${
                            active
                              ? 'ring-2 ring-[#F9B4ED] dark:ring-[#F7C6EE] ring-offset-2 ring-offset-[#F4F4F2] dark:ring-offset-[#0D0D11]'
                              : 'opacity-80 hover:opacity-100'
                          }`}
                        >
                          <CreatorPortrait variant={face.variant} idPrefix={`comp-face-${face.id}`} />
                          <span className="absolute bottom-1.5 left-1.5 sq-chip bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white font-tabular">
                            {face.time}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('cards', 'assistant chat bubbles confirmation card see it undo') && (
                <ComponentSpecimenCard
                  title="Assistant Chat & Confirmation Card"
                  description="Pastel-pink user bubble paired with an actionable confirmation card (See it / Undo)."
                  code={SNIPPETS.chatBubbles}
                  onToast={onToast}
                  className="lg:col-span-2"
                >
                  <div className="w-full max-w-[460px] space-y-2.5">
                    <div className="flex justify-end">
                      <span className="sq-bubble bg-[#F9B4ED] dark:bg-[#F7C6EE] px-3.5 py-2 text-[12.5px] font-medium text-[#141416]">
                        punch in on my face for the hook
                      </span>
                    </div>
                    <div className="sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-3">
                      <div>
                        <div className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                          {chatUndone ? 'Punch-in undone' : 'Punched in on the hook'}
                        </div>
                        <p className="mt-0.5 text-[12px] text-[#60605E] dark:text-[#9898A3]">
                          {chatUndone
                            ? 'Restored your original wide studio framing.'
                            : 'You fill the frame for the first 3 seconds. Cut length unchanged.'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToast('Jumped playhead to 0:00')}
                          className="btn-tactile-dark inline-flex items-center gap-1.5 sq-btn-sm bg-[#141416] dark:bg-[#F5F5F7] px-3 py-1.5 text-[11.5px] font-semibold text-white dark:text-[#121214] cursor-pointer"
                        >
                          <PlayIcon className="h-3 w-3" />
                          <span>See it</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setChatUndone((v) => !v)}
                          className="btn-tactile-soft sq-btn-sm bg-[#F2F2EF] dark:bg-[#23232B] hover:bg-[#E6E6E2] dark:hover:bg-[#2E2E38] px-3 py-1.5 text-[11.5px] font-medium text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
                        >
                          <span>{chatUndone ? 'Redo' : 'Undo'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </ComponentSpecimenCard>
              )}
            </div>
          </section>
        )}

        {/* 5. Studio / Editor Elements */}
        {sectionHasItems.editor && (
          <section className="space-y-3">
            <div className="px-1">
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
                Studio / Editor Elements
              </h2>
              <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                {CATEGORY_TABS.find((t) => t.id === 'editor')?.description}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {matches('editor', 'script transcript rows active inactive clickable') && (
                <ComponentSpecimenCard
                  title="Script Transcript Rows"
                  description="Synced timestamped lines highlighting the active beat in soft pastel pink."
                  code={SNIPPETS.scriptRows}
                  onToast={onToast}
                  stageClassName="items-stretch"
                >
                  <div className="w-full space-y-1.5">
                    {SCRIPT_LINES.slice(0, 3).map((line, idx) => {
                      const active = activeScriptIdx === idx;
                      return (
                        <button
                          key={line.id}
                          type="button"
                          onClick={() => setActiveScriptIdx(idx)}
                          className={`relative overflow-hidden w-full flex items-start gap-3 sq-in-block-md px-3 py-2.5 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#161618]/25 ${
                            active
                              ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-semibold'
                              : 'text-[#3A3A44] dark:text-[#C8C8D4] hover:bg-white dark:hover:bg-[#18181D] transition-colors'
                          }`}
                        >
                          <span
                            className={`font-tabular text-[11px] pt-0.5 shrink-0 w-8 bg-transparent border-0 outline-none shadow-none ${
                              active ? 'text-[#160C15]/75 font-semibold' : 'text-[#60605E] dark:text-[#9898A3]'
                            }`}
                          >
                            {line.label}
                          </span>
                          <span className="text-[12.5px] leading-snug">{line.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('editor', 'timeline clip pills captions screens cards punch in') && (
                <ComponentSpecimenCard
                  title="Timeline Clip Pills"
                  description="High-legibility pastel pills across Captions, Screens, Cards, and Punch in tracks."
                  code={SNIPPETS.timelinePills}
                  onToast={onToast}
                >
                  <div className="flex flex-wrap gap-2">
                    {timelineSamples.map((clip) => {
                      const selected = activeClipId === clip.id;
                      return (
                        <button
                          key={clip.id}
                          type="button"
                          onClick={() => setActiveClipId(clip.id)}
                          style={{ backgroundColor: clip.bg, color: clip.text }}
                          className={`sq-clip px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-transform active:scale-95 ${
                            selected ? 'ring-2 ring-[#141416]/70 dark:ring-white/80' : ''
                          }`}
                        >
                          {clip.label}
                        </button>
                      );
                    })}
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('editor', 'waveform audio strip scrubber bars') && (
                <ComponentSpecimenCard
                  title="Mini Audio Waveform Strip"
                  description="Click any bar to scrub the pastel-pink playback progress."
                  code={SNIPPETS.waveform}
                  onToast={onToast}
                  stageClassName="items-stretch"
                >
                  <div className="w-full sq-control surface-card bg-white dark:bg-[#141418] px-3 py-3 flex items-center gap-[2px] h-14">
                    {WAVEFORM_BARS.slice(0, 48).map((val, i) => {
                      const passed = i <= scrubIndex;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setScrubIndex(i)}
                          aria-label={`Scrub waveform bar ${i + 1}`}
                          className="h-full flex-1 flex items-center cursor-pointer group"
                        >
                          <span
                            style={{ height: `${Math.max(18, Math.round(val * 100))}%` }}
                            className={`w-full rounded-full transition-colors ${
                              passed
                                ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE]'
                                : 'bg-[#DADAD5] dark:bg-[#2E2E38] group-hover:bg-[#BEBEB7] dark:group-hover:bg-[#424250]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </ComponentSpecimenCard>
              )}

              {matches('editor', 'profile grid 3x3 preview posts creator') && (
                <ComponentSpecimenCard
                  title="Compact 3×3 Profile Grid"
                  description="Feed preview widget for Cover Studio showing how a new cover sits beside past posts."
                  code={SNIPPETS.profileGrid}
                  onToast={onToast}
                >
                  <div className="grid grid-cols-3 gap-1.5 w-[216px]">
                    {PROFILE_GRID_POSTS.slice(0, 9).map((post) => {
                      const active = selectedPostId === post.id;
                      return (
                        <button
                          key={post.id}
                          type="button"
                          onClick={() => setSelectedPostId(post.id)}
                          aria-label={`Select post ${post.title}`}
                          className={`relative aspect-[4/5] sq-mini overflow-hidden cursor-pointer active:scale-95 transition-transform ${
                            active
                              ? 'ring-2 ring-[#F9B4ED] dark:ring-[#F7C6EE] z-10'
                              : 'opacity-90 hover:opacity-100'
                          }`}
                        >
                          <CreatorPortrait variant={post.variant} idPrefix={`comp-grid-${post.id}`} />
                        </button>
                      );
                    })}
                  </div>
                </ComponentSpecimenCard>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
