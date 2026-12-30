import { useState } from 'react';
import { Badge, Table, TableColumn } from './DataDisplay';

interface ScreenCategory {
  id: string;
  tier: string;
  range: string;
  navigation: string;
  workspace: string;
  density: string;
}

const SCREEN_CATEGORIES: ScreenCategory[] = [
  { id: 'sm-mob', tier: 'Small Mobile', range: '320–374px', navigation: 'Bottom nav + More sheet', workspace: 'Single-panel + scrollable timeline', density: 'Compact · 44px touch' },
  { id: 'std-mob', tier: 'Standard Mobile', range: '375–429px', navigation: 'Bottom nav + contextual tabs', workspace: 'Preview-first + Script/AI switch', density: 'Compact · 44px touch' },
  { id: 'lg-mob', tier: 'Large Mobile', range: '430–599px', navigation: 'Bottom nav + contextual tabs', workspace: '2-up asset grids + bottom sheets', density: 'Balanced · 44px touch' },
  { id: 'tablet', tier: 'Tablet', range: '600–899px', navigation: 'Compact 76px icon rail', workspace: 'Flexible split + wide timeline', density: 'Comfortable · hybrid' },
  { id: 'sm-desk', tier: 'Small Desktop', range: '900–1199px', navigation: 'Icon rail + top switcher', workspace: '3-col editor + zoomed tracks', density: 'Studio · compact' },
  { id: 'desk', tier: 'Desktop', range: '1200–1599px', navigation: 'Full rail + floating top bar', workspace: '3–4 col inspector + dock', density: 'Studio · balanced' },
  { id: 'lg-desk', tier: 'Large Desktop', range: '1600px+', navigation: 'Full rail + centered 1640px max', workspace: 'Generous preview + full timeline', density: 'Studio · airy' },
];

interface MatrixRow {
  id: string;
  group: string;
  components: string;
  mobile: string;
  desktop: string;
}

const MATRIX_ROWS: MatrixRow[] = [
  { id: 'nav', group: 'Navigation', components: 'Rail, Top Bar, Tabs, Breadcrumb', mobile: 'Bottom nav (5 slots) + More sheet + context tabs', desktop: '76px left icon rail + centered segmented switcher' },
  { id: 'overlays', group: 'Overlays', components: 'Modal, Drawer, Sheet, Popover, Toast', mobile: 'Bottom-sheet modals with safe-area padding', desktop: 'Centered dialogs, side drawers, anchored menus' },
  { id: 'inputs', group: 'Basic UI', components: 'Button, IconButton, Input, Select, Slider', mobile: '44px touch targets · 16px input font', desktop: 'Compact crisp studio heights with keyboard focus' },
  { id: 'media', group: 'Media & Player', components: 'VideoPlayer, Scrubber, Volume, A/B', mobile: 'Touch scrubber, expandable settings, fullscreen', desktop: 'Full inline controls + hover affordances' },
  { id: 'timeline', group: 'Timeline', components: 'Multi-track dock, clips, waveform', mobile: 'Horizontal scroll, 1×–2.5× zoom, trim nudge', desktop: 'Full-width multi-track scrubbing + split' },
  { id: 'assets', group: 'Assets', components: 'AssetGrid, FolderTree, Swatches', mobile: '1–2 col responsive grid, always-visible badges', desktop: '3–4 col grid with right-click context menus' },
  { id: 'ai', group: 'AI & Inspector', components: 'PromptComposer, Script, Assistant', mobile: 'Tabbed panel switch below preview stage', desktop: 'Always-visible side panels beside stage' },
];

const SCREEN_COLS: TableColumn<ScreenCategory>[] = [
  { key: 'tier', header: 'Category', render: (r) => <span className="font-semibold text-[#141416] dark:text-[#F5F5F7]">{r.tier}</span> },
  { key: 'range', header: 'Width', render: (r) => <Badge tone="neutral">{r.range}</Badge> },
  { key: 'navigation', header: 'Navigation', render: (r) => r.navigation },
  { key: 'workspace', header: 'Workspace', render: (r) => r.workspace },
  { key: 'density', header: 'Density', render: (r) => r.density },
];

const MATRIX_COLS: TableColumn<MatrixRow>[] = [
  { key: 'group', header: 'Group', render: (r) => <span className="font-semibold text-[#141416] dark:text-[#F5F5F7]">{r.group}</span> },
  { key: 'components', header: 'Components', render: (r) => <span className="text-[#60605E] dark:text-[#9898A3]">{r.components}</span> },
  { key: 'mobile', header: 'Mobile & Touch', render: (r) => r.mobile },
  { key: 'desktop', header: 'Tablet & Desktop', render: (r) => r.desktop },
];

export function ResponsiveGuide() {
  const [tab, setTab] = useState<'screens' | 'matrix'>('screens');

  return (
    <section className="sq-block surface-block p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h2 className="font-display text-[17px] sm:text-[18px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
            Responsive &amp; Touch Architecture
          </h2>
          <p className="mt-1 text-[12.5px] sm:text-[13px] text-[#60605E] dark:text-[#9898A3]">
            Same Studio Pastel language adapted from 320px phones to 1920px displays with 44px touch targets, bottom sheets, and scrollable zoomed timelines.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Responsive reference views"
          className="inline-flex h-[40px] gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-[3px]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'screens'}
            onClick={() => setTab('screens')}
            className={`h-full sq-tab px-3.5 text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'screens'
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'text-[#5A5A57] dark:text-[#D8D8E0]'
            }`}
          >
            Screen Targets
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'matrix'}
            onClick={() => setTab('matrix')}
            className={`h-full sq-tab px-3.5 text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
              tab === 'matrix'
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'text-[#5A5A57] dark:text-[#D8D8E0]'
            }`}
          >
            Component Matrix
          </button>
        </div>
      </div>

      {tab === 'screens' ? (
        <Table columns={SCREEN_COLS} rows={SCREEN_CATEGORIES} />
      ) : (
        <Table columns={MATRIX_COLS} rows={MATRIX_ROWS} />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[12px]">
        <div className="sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3.5 space-y-1">
          <div className="font-semibold text-[#141416] dark:text-[#F5F5F7]">Touch Targets</div>
          <p className="text-[#60605E] dark:text-[#9898A3] leading-relaxed">
            Primary buttons, icon actions, nav slots, and scrubbers expand to 44px+ on mobile with zero hover-only controls.
          </p>
        </div>
        <div className="sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3.5 space-y-1">
          <div className="font-semibold text-[#141416] dark:text-[#F5F5F7]">Responsive Tokens</div>
          <p className="text-[#60605E] dark:text-[#9898A3] leading-relaxed">
            Uses fluid CSS tokens (<code className="font-mono text-[11px]">--touch-target-min</code>, <code className="font-mono text-[11px]">--space-page-x</code>, <code className="font-mono text-[11px]">--safe-bottom</code>) in a single theme.
          </p>
        </div>
        <div className="sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3.5 space-y-1">
          <div className="font-semibold text-[#141416] dark:text-[#F5F5F7]">No Overflow Guarantee</div>
          <p className="text-[#60605E] dark:text-[#9898A3] leading-relaxed">
            Scrollable tab rails, bottom-sheet dialogs, fluid grids, and zoomed horizontal timelines keep 320px screens crisp.
          </p>
        </div>
      </div>
    </section>
  );
}
