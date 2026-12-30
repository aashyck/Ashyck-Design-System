import { useState } from 'react';
import {
  AddIcon,
  HeartIcon as HeartBold,
  PlayIcon,
  ShareIcon as ShareBold,
} from '@solar-icons/react/bold';
import {
  CopyIcon,
  Folder2Icon,
  MenuDotsIcon,
  ScissorsIcon,
  SettingsIcon,
  TrashBinMinimalisticIcon,
} from '@solar-icons/react/linear';
import {
  Accordion,
  AlertDialog,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  ColorPicker,
  Combobox,
  CommandPalette,
  ConfirmDialog,
  ContextMenu,
  DatePicker,
  Divider,
  Drawer,
  DropdownMenu,
  EmptyLayout,
  EmptyState,
  ErrorState,
  Grid,
  IconButton,
  Input,
  Kbd,
  List,
  ListItem,
  Modal,
  NotificationCenter,
  NotificationItem,
  NumberInput,
  Popover,
  ProgressBar,
  ProgressRing,
  RadioGroup,
  RangeSlider,
  ResizablePanel,
  ScrollArea,
  SearchInput,
  Select,
  Sheet,
  Skeleton,
  Slider,
  SplitView,
  Switch,
  Table,
  Tabs,
  Textarea,
  Toast,
  Toolbar,
  Tooltip,
  WorkspaceContainer,
} from './index';
import { DocCard } from './DocCard';

export type Phase1Filter = 'all' | 'layout' | 'basics' | 'data' | 'overlays';

interface Phase1ShowcaseProps {
  section: Phase1Filter;
  query: string;
  onToast: (msg: string) => void;
}

const SELECT_OPTIONS = [
  { value: 'reel', label: 'Instagram Reel', description: '9:16 vertical video' },
  { value: 'post', label: 'Feed Post', description: '4:5 portrait frame' },
  { value: 'short', label: 'YouTube Short', description: '60s max · 4K' },
  { value: 'story', label: 'Daily Story', description: 'Quick update clip' },
];

const TABLE_ROWS = [
  { id: 'r1', name: 'Matcha cheers', format: '4K · 9:16', duration: '0:08', status: 'Synced' as const },
  { id: 'r2', name: 'Balcony sunset', format: '4K · 4:5', duration: '0:14', status: 'Unused' as const },
  { id: 'r3', name: 'Studio desk setup', format: '1080p · 9:16', duration: '0:21', status: 'In edit' as const },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'n1', title: 'Export complete', detail: '5 ways i use AI (4K · 9:16) is ready to download.', time: '2m', unread: true },
  { id: 'n2', title: '3 duplicate takes found', detail: 'Review similar clips in the B-roll Duplicates queue.', time: '18m', unread: true },
  { id: 'n3', title: 'Style preset updated', detail: 'FlyteSocial Reel synced pastel highlight tokens.', time: '1h', unread: false },
];

export function Phase1Showcase({ section, query, onToast }: Phase1ShowcaseProps) {
  const q = query.trim().toLowerCase();
  const match = (cat: Exclude<Phase1Filter, 'all'>, kw: string) => {
    if (section !== 'all' && section !== cat) return false;
    if (!q) return true;
    return kw.toLowerCase().includes(q);
  };

  // Layout state
  const [segTab, setSegTab] = useState<'edit' | 'cover' | 'export'>('edit');
  const [lineTab, setLineTab] = useState<'overview' | 'specs' | 'usage'>('overview');

  // Basic UI state
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [btnGroupVal, setBtnGroupVal] = useState<'day' | 'week' | 'month'>('week');
  const [inputVal, setInputVal] = useState('5 ways i use AI');
  const [textareaVal, setTextareaVal] = useState('Tighten pauses and keep the hook punchy.');
  const [searchVal, setSearchVal] = useState('');
  const [selectVal, setSelectVal] = useState('reel');
  const [comboVal, setComboVal] = useState('post');
  const [cbA, setCbA] = useState(true);
  const [cbB, setCbB] = useState(false);
  const [radioVal, setRadioVal] = useState('4k');
  const [switchA, setSwitchA] = useState(true);
  const [switchB, setSwitchB] = useState(false);
  const [sliderVal, setSliderVal] = useState(64);
  const [rangeVal, setRangeVal] = useState<[number, number]>([18, 72]);
  const [numVal, setNumVal] = useState(30);
  const [colorVal, setColorVal] = useState('#F7C6EE');
  const [dateVal, setDateVal] = useState<Date>(() => new Date(2026, 11, 30));

  // Data display state
  const [activeListId, setActiveListId] = useState('l1');
  const [progressVal, setProgressVal] = useState(68);
  const [retryCount, setRetryCount] = useState(0);

  // Overlay state
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const hasLayout =
    match('layout', 'app shell sidebar top navigation') ||
    match('layout', 'tabs tab item segmented underline') ||
    match('layout', 'toolbar workspace container') ||
    match('layout', 'split view resizable panel') ||
    match('layout', 'scroll area breadcrumb divider empty layout');

  const hasBasics =
    match('basics', 'button variants sizes loading disabled icon button') ||
    match('basics', 'button group keyboard shortcut kbd') ||
    match('basics', 'input textarea search input') ||
    match('basics', 'select combobox dropdown searchable') ||
    match('basics', 'checkbox radio switch toggle') ||
    match('basics', 'slider range slider number input') ||
    match('basics', 'color picker date picker');

  const hasData =
    match('data', 'card list list item grid') ||
    match('data', 'table tabular data rows') ||
    match('data', 'badge avatar tooltip popover') ||
    match('data', 'accordion progress bar progress ring') ||
    match('data', 'skeleton empty state error state');

  const hasOverlays =
    match('overlays', 'modal drawer sheet dialog overlay') ||
    match('overlays', 'dropdown menu context menu right click') ||
    match('overlays', 'command palette search shortcut') ||
    match('overlays', 'confirmation dialog alert dialog') ||
    match('overlays', 'toast notification center bell');

  if (!hasLayout && !hasBasics && !hasData && !hasOverlays) return null;

  const menuActions = [
    { id: 'dup', label: 'Duplicate clip', icon: <CopyIcon className="h-3.5 w-3.5" />, shortcut: ['⌘', 'D'], onSelect: () => onToast('Duplicated clip') },
    { id: 'split', label: 'Split at playhead', icon: <ScissorsIcon className="h-3.5 w-3.5" />, shortcut: ['S'], onSelect: () => onToast('Split clip') },
    { id: 'del', label: 'Delete clip', icon: <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />, danger: true, dividerBefore: true, onSelect: () => onToast('Deleted clip') },
  ];

  return (
    <div className="space-y-6">
      {/* A. Layout & Navigation */}
      {hasLayout && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Layout &amp; Navigation
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Structural primitives reusing the existing Studio Pastel shell, concentric squircles, and hairline dividers.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {match('layout', 'app shell sidebar top navigation') && (
              <DocCard
                title="App Shell, Sidebar & Top Navigation"
                description="Live miniature blueprint of the existing StudioShell anatomy — compact icon rail, floating top bar, and workspace."
                code={`<StudioShell\n  mode={mode}\n  navSection={navSection}\n  theme={theme}\n  onModeChange={setMode}\n  onNavChange={setNavSection}\n  onToggleTheme={toggleTheme}\n>\n  {children}\n</StudioShell>`}
                docs={{
                  variants: 'Reuses existing StudioShell (Editor, Library, and System contexts).',
                  sizes: '76px vertical icon rail · 60px floating top bar · fluid workspace.',
                  props: 'mode, navSection, theme, projectTitle, onPrimaryAction, children',
                  usage: 'Use StudioShell once at the app root; swap views inside children rather than duplicating shells.',
                  a11y: 'Landmark <aside>, <header>, <nav>, and <main> regions with aria-label attributes.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="items-stretch"
              >
                <div className="w-full sq-in-block-md bg-[#EFEFED] dark:bg-[#070709] p-2.5 flex gap-2.5 min-h-[138px]">
                  <div className="w-11 shrink-0 flex flex-col items-center justify-between py-1.5">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="h-5 w-5 sq-mini bg-[#F9B4ED] dark:bg-[#F7C6EE] block" />
                      <span className="h-5 w-5 sq-mini bg-black/10 dark:bg-white/10 block" />
                      <span className="h-5 w-5 sq-mini bg-black/10 dark:bg-white/10 block" />
                    </div>
                    <span className="h-4 w-4 rounded-full bg-black/15 dark:bg-white/15 block" />
                  </div>
                  <div className="flex-1 flex flex-col gap-2 min-w-0">
                    <div className="h-8 sq-control bg-white dark:bg-[#141418] px-3 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">Top Navigation</span>
                      <span className="sq-chip bg-[#EAF468] dark:bg-[#EDF485] px-2 py-0.5 text-[10px] font-bold text-[#141410]">CTA</span>
                    </div>
                    <div className="flex-1 grid grid-cols-[1fr_2fr_1fr] gap-2">
                      <div className="sq-in-block-md bg-white dark:bg-[#141418] p-2 text-[10.5px] text-[#60605E] dark:text-[#9898A3]">Panel</div>
                      <div className="sq-in-block-md bg-[#F7F7F5] dark:bg-[#0E0E12] p-2 text-[10.5px] text-[#60605E] dark:text-[#9898A3]">Stage</div>
                      <div className="sq-in-block-md bg-white dark:bg-[#18181D] p-2 text-[10.5px] text-[#60605E] dark:text-[#9898A3]">Inspector</div>
                    </div>
                  </div>
                </div>
              </DocCard>
            )}

            {match('layout', 'tabs tab item segmented underline') && (
              <DocCard
                title="Tabs & Tab Item"
                description="Reusable segmented concentric track and calm underline tab variants."
                code={`<Tabs\n  variant="segmented"\n  value={tab}\n  onChange={setTab}\n  items={[\n    { id: 'edit', label: 'Edit' },\n    { id: 'cover', label: 'Cover', count: 3 },\n    { id: 'export', label: 'Export' },\n  ]}\n/>`}
                docs={{
                  variants: 'segmented, underline',
                  sizes: 'sm (36px), md (42px)',
                  props: 'items, value, onChange, variant, size, ariaLabel',
                  usage: 'Use segmented for top-level view switches; underline for in-panel sub-navigation.',
                  a11y: 'Uses role="tablist" and role="tab" with aria-selected and focus-visible rings.',
                }}
                onToast={onToast}
                stageClassName="flex-col items-start gap-4"
              >
                <Tabs
                  ariaLabel="Segmented example"
                  value={segTab}
                  onChange={setSegTab}
                  items={[
                    { id: 'edit', label: 'Edit' },
                    { id: 'cover', label: 'Cover', count: 2 },
                    { id: 'export', label: 'Export' },
                  ]}
                />
                <div className="w-full">
                  <Tabs
                    ariaLabel="Underline example"
                    variant="underline"
                    value={lineTab}
                    onChange={setLineTab}
                    items={[
                      { id: 'overview', label: 'Overview' },
                      { id: 'specs', label: 'Specs' },
                      { id: 'usage', label: 'Usage', count: 4 },
                    ]}
                  />
                </div>
              </DocCard>
            )}

            {match('layout', 'toolbar workspace container') && (
              <DocCard
                title="Toolbar & Workspace Container"
                description="Composable horizontal action bar paired with flat tonal surface containers."
                code={`<Toolbar\n  left={<span className="font-semibold text-[13px]">Timeline</span>}\n  right={<Button size="sm" variant="soft">Split</Button>}\n/>\n<WorkspaceContainer tone="stage" padding="md">\n  {children}\n</WorkspaceContainer>`}
                docs={{
                  variants: 'WorkspaceContainer tone: block, stage, inspector',
                  sizes: 'padding: sm, md, lg',
                  props: 'left, center, right (Toolbar); tone, padding (WorkspaceContainer)',
                  usage: 'Keep Toolbar actions concise (1 primary action max on the right).',
                  a11y: 'Toolbar uses role="toolbar" with single-line whitespace-nowrap controls.',
                }}
                onToast={onToast}
                stageClassName="flex-col items-stretch"
              >
                <Toolbar
                  left={<span className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Clip Tools</span>}
                  right={
                    <>
                      <Button size="sm" variant="soft" onClick={() => onToast('Split action')}>
                        Split
                      </Button>
                      <Button size="sm" variant="pastel" onClick={() => onToast('Export started')}>
                        Export
                      </Button>
                    </>
                  }
                />
                <WorkspaceContainer tone="block" padding="sm">
                  <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
                    WorkspaceContainer adapts automatically to Light Mode flat tonal separation, Dark Studio, and Outlined mode.
                  </p>
                </WorkspaceContainer>
              </DocCard>
            )}

            {match('layout', 'split view resizable panel') && (
              <DocCard
                title="Split View & Resizable Panel"
                description="Responsive two-column split layout plus draggable/keyboard-resizable divider panel."
                code={`<ResizablePanel\n  initialLeftPercent={42}\n  left={<div>Left pane</div>}\n  right={<div>Right pane</div>}\n/>`}
                docs={{
                  variants: 'SplitView ratios: 1/2, 1/3, 2/3; ResizablePanel fluid split.',
                  sizes: 'minPercent 24% · maxPercent 76%',
                  props: 'left, right, ratio, initialLeftPercent, minPercent, maxPercent',
                  usage: 'Use SplitView for static grids; ResizablePanel when users need adjustable pane width.',
                  a11y: 'Divider exposes role="separator", aria-valuenow, and Left/Right arrow keyboard resizing.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="flex-col items-stretch gap-3"
              >
                <SplitView
                  ratio="1/3"
                  left={<div className="sq-in-block-md surface-card bg-white dark:bg-[#141418] p-3 text-[12px] text-[#60605E] dark:text-[#9898A3]">SplitView (1/3)</div>}
                  right={<div className="sq-in-block-md surface-card bg-white dark:bg-[#141418] p-3 text-[12px] text-[#60605E] dark:text-[#9898A3]">SplitView (2/3)</div>}
                />
                <ResizablePanel
                  initialLeftPercent={40}
                  left={<div className="text-[12px] text-[#141416] dark:text-[#E8E8EE] font-medium">Drag the handle →</div>}
                  right={<div className="text-[12px] text-[#60605E] dark:text-[#9898A3]">Resizable workspace pane (also supports Arrow keys when focused)</div>}
                />
              </DocCard>
            )}

            {match('layout', 'scroll area breadcrumb divider empty layout') && (
              <DocCard
                title="Breadcrumb, Divider, Scroll Area & Empty Layout"
                description="Wayfinding trail, hairline separator with optional label, themed scrollbar, and blank-canvas layout."
                code={`<Breadcrumb items={[{ label: 'Projects', onClick }, { label: 'Summer Reel' }]} />\n<Divider label="or" />\n<ScrollArea maxHeight="max-h-[110px]">{rows}</ScrollArea>`}
                docs={{
                  variants: 'Divider horizontal (plain or labeled) and vertical.',
                  sizes: 'ScrollArea customizable via maxHeight prop.',
                  props: 'items (Breadcrumb), label, orientation (Divider), maxHeight (ScrollArea)',
                  usage: 'Use Divider sparingly — prefer whitespace where possible.',
                  a11y: 'Breadcrumb uses <nav aria-label="Breadcrumb"> and aria-current="page".',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="flex-col items-stretch gap-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Breadcrumb
                    items={[
                      { label: 'Projects', onClick: () => onToast('Navigate to Projects') },
                      { label: 'FlyteSocial', onClick: () => onToast('Navigate to FlyteSocial') },
                      { label: '5 ways i use AI' },
                    ]}
                  />
                  <div className="flex items-center gap-2 text-[12px] text-[#60605E] dark:text-[#9898A3]">
                    <span>1080p</span>
                    <Divider orientation="vertical" />
                    <span>30 fps</span>
                  </div>
                </div>
                <Divider label="Scrollable list" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <ScrollArea maxHeight="max-h-[136px]" className="sq-card surface-card bg-white dark:bg-[#141418] p-2.5 space-y-1.5">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="sq-in-card-sm bg-[#F4F4F2] dark:bg-[#1C1C24] px-3 py-2 text-[12px] text-[#141416] dark:text-[#E4E4EC]">
                        Scrollable take #{i + 1}
                      </div>
                    ))}
                  </ScrollArea>
                  <EmptyLayout
                    icon={<Folder2Icon className="h-5 w-5" strokeWidth={1.7} />}
                    title="No takes selected"
                    description="Choose a clip from your B-roll bank to begin editing."
                    className="min-h-[136px] p-5"
                  />
                </div>
              </DocCard>
            )}
          </div>
        </section>
      )}

      {/* B. Basic UI Components */}
      {hasBasics && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Basic UI Components
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Accessible form controls and tactile silky-matte inputs using existing Studio Pastel tokens.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {match('basics', 'button variants sizes loading disabled icon button') && (
              <DocCard
                title="Button & Icon Button"
                description="Full reusable API with variants, sizes, loading spinner, disabled state, and icon-only triggers."
                code={`<Button variant="pastel" size="md" leftIcon={<AddIcon />}>New clip</Button>\n<Button variant="soft" loading={busy}>Saving</Button>\n<IconButton aria-label="Favorite" active={liked}><HeartBold /></IconButton>`}
                docs={{
                  variants: 'pastel, pink, dark, soft, ghost, danger',
                  sizes: 'sm, md, lg',
                  props: 'variant, size, loading, disabled, leftIcon, rightIcon, active',
                  usage: 'Reserve pastel yellow for the single primary action per view; use soft/ghost for secondary controls.',
                  a11y: 'IconButton requires aria-label; loading sets aria-busy="true". Visible focus-visible rings on all states.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="flex-col items-start gap-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="pastel" onClick={() => onToast('Pastel CTA')}>Primary</Button>
                  <Button variant="pink" onClick={() => onToast('Pink CTA')}>Active</Button>
                  <Button variant="dark" onClick={() => onToast('Dark CTA')}>Apply</Button>
                  <Button variant="soft" onClick={() => onToast('Soft button')}>Secondary</Button>
                  <Button variant="ghost" onClick={() => onToast('Ghost button')}>Cancel</Button>
                  <Button variant="danger" onClick={() => onToast('Danger button')}>Delete</Button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="soft" leftIcon={<AddIcon className="h-3.5 w-3.5" />}>Small</Button>
                  <Button size="md" variant="soft">Medium</Button>
                  <Button size="lg" variant="soft">Large</Button>
                  <Button
                    size="md"
                    variant="dark"
                    loading={loadingBtn}
                    onClick={() => {
                      setLoadingBtn(true);
                      window.setTimeout(() => setLoadingBtn(false), 1200);
                    }}
                  >
                    {loadingBtn ? 'Saving...' : 'Test loading'}
                  </Button>
                  <Button size="md" variant="pastel" disabled>Disabled</Button>
                  <IconButton aria-label="Play clip" variant="dark"><PlayIcon className="h-4 w-4" /></IconButton>
                  <IconButton aria-label="Like clip" active><HeartBold className="h-4 w-4" /></IconButton>
                  <IconButton aria-label="Share" variant="soft"><ShareBold className="h-4 w-4" /></IconButton>
                </div>
              </DocCard>
            )}

            {match('basics', 'button group keyboard shortcut kbd') && (
              <DocCard
                title="Button Group & Keyboard Shortcut Display"
                description="Grouped concentric options and crisp inline keycap hints."
                code={`<ButtonGroup ariaLabel="Range">\n  <Button size="sm" variant={v === 'day' ? 'pink' : 'ghost'}>Day</Button>\n</ButtonGroup>\n<Kbd keys={['⌘', 'K']} />`}
                docs={{
                  variants: 'ButtonGroup wraps any Button size; Kbd accepts string[].',
                  sizes: 'Matches sm/md button height; Kbd 22px keycap height.',
                  props: 'ariaLabel (ButtonGroup), keys (Kbd)',
                  usage: 'Pair Kbd inside menus, tooltips, and command palette rows.',
                  a11y: 'Uses role="group" with aria-label and semantic <kbd> tags.',
                }}
                onToast={onToast}
                stageClassName="justify-between"
              >
                <ButtonGroup ariaLabel="Time range">
                  {(['day', 'week', 'month'] as const).map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => setBtnGroupVal(period)}
                      className={`sq-tab px-3.5 py-1.5 text-[12px] capitalize cursor-pointer ${
                        btnGroupVal === period
                          ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold'
                          : 'text-[#60605E] dark:text-[#C8C8D4] font-medium hover:text-[#141416] dark:hover:text-white'
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </ButtonGroup>

                <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#60605E] dark:text-[#9898A3]">
                  <span className="inline-flex items-center gap-1.5">Search <Kbd keys={['⌘', 'K']} /></span>
                  <span className="inline-flex items-center gap-1.5">Split <Kbd keys={['S']} /></span>
                  <span className="inline-flex items-center gap-1.5">Close <Kbd keys={['Esc']} /></span>
                </div>
              </DocCard>
            )}

            {match('basics', 'input textarea search input') && (
              <DocCard
                title="Input, Textarea & Search Input"
                description="Label, helper text, error validation, clearable search, and disabled states."
                code={`<Input label="Title" value={title} onChange={...} helperText="Visible on cover" />\n<SearchInput value={q} onChange={setQ} placeholder="Search clips..." />\n<Textarea label="Notes" rows={2} value={notes} onChange={...} />`}
                docs={{
                  variants: 'Default, helperText, error, disabled.',
                  sizes: 'sm, md, lg (controlSize prop).',
                  props: 'label, helperText, error, controlSize, disabled',
                  usage: 'Always provide a visible label; use SearchInput for instant filtering with clear affordance.',
                  a11y: 'Auto-linked htmlFor/id labels and aria-invalid on error.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="flex-col items-stretch"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    label="Project Title"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    helperText="Shown in top bar"
                  />
                  <Input
                    label="Handle"
                    defaultValue="sarguchi"
                    error="Already used by another draft"
                  />
                  <Input label="Locked Field" defaultValue="Read-only value" disabled />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <SearchInput
                    value={searchVal}
                    onChange={setSearchVal}
                    placeholder="Describe the shot you need..."
                  />
                  <Textarea
                    label="Editor Notes"
                    rows={2}
                    value={textareaVal}
                    onChange={(e) => setTextareaVal(e.target.value)}
                  />
                </div>
              </DocCard>
            )}

            {match('basics', 'select combobox dropdown searchable') && (
              <DocCard
                title="Select & Combobox"
                description="Custom accessible dropdown menu and searchable filterable combobox."
                code={`<Select label="Format" options={opts} value={v} onChange={setV} />\n<Combobox label="Preset" options={opts} value={c} onChange={setC} />`}
                docs={{
                  variants: 'Standard Select (with optional descriptions) and searchable Combobox.',
                  sizes: 'Full-width fluid container.',
                  props: 'options, value, onChange, label, placeholder, disabled',
                  usage: 'Use Select for 3–7 options; Combobox when users benefit from typing to filter.',
                  a11y: 'Exposes listbox/option roles, aria-expanded, aria-selected, and Escape close.',
                }}
                onToast={onToast}
                stageClassName="items-stretch"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                  <Select label="Export Format" options={SELECT_OPTIONS} value={selectVal} onChange={setSelectVal} />
                  <Combobox label="Quick Filter" options={SELECT_OPTIONS} value={comboVal} onChange={setComboVal} />
                </div>
              </DocCard>
            )}

            {match('basics', 'checkbox radio switch toggle') && (
              <DocCard
                title="Checkbox, Radio & Switch"
                description="Squircle checkboxes, circular radio group, and smooth pill switches."
                code={`<Checkbox checked={on} onChange={setOn} label="Include captions" />\n<RadioGroup options={opts} value={q} onChange={setQ} />\n<Switch checked={auto} onChange={setAuto} label="Auto-sync audio" />`}
                docs={{
                  variants: 'Checkbox, RadioGroup (horizontal/vertical), Switch (sm/md).',
                  sizes: 'Switch sm / md; Checkbox & Radio 20px hit indicator.',
                  props: 'checked, onChange, label, description, disabled',
                  usage: 'Use Switch for instant settings; Checkbox for multi-select; Radio for mutually exclusive choices.',
                  a11y: 'Uses role="checkbox", role="radiogroup"/"radio", and role="switch" with aria-checked.',
                }}
                onToast={onToast}
                stageClassName="items-stretch"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
                  <div className="space-y-2.5">
                    <Checkbox checked={cbA} onChange={setCbA} label="Feed post 4:5" description="Adds crop preview" />
                    <Checkbox checked={cbB} onChange={setCbB} label="Burn-in subtitles" />
                  </div>
                  <RadioGroup
                    ariaLabel="Quality"
                    value={radioVal}
                    onChange={setRadioVal}
                    options={[
                      { value: '1080p', label: '1080p HD' },
                      { value: '4k', label: '4K Studio' },
                    ]}
                  />
                  <div className="space-y-2.5">
                    <Switch checked={switchA} onChange={setSwitchA} label="Auto-save" />
                    <Switch checked={switchB} onChange={setSwitchB} size="sm" label="Punch-in zoom" />
                  </div>
                </div>
              </DocCard>
            )}

            {match('basics', 'slider range slider number input') && (
              <DocCard
                title="Slider, Range Slider & Number Input"
                description="Continuous single slider, dual-thumb range slider, and stepper numeric control."
                code={`<Slider label="Opacity" value={v} onChange={setV} unit="%" />\n<RangeSlider label="Trim" value={range} onChange={setRange} unit="s" />\n<NumberInput label="FPS" value={fps} onChange={setFps} min={12} max={60} />`}
                docs={{
                  variants: 'Single Slider, dual RangeSlider, NumberInput with +/- steppers.',
                  sizes: 'Fluid tracks · compact stepper box.',
                  props: 'value, onChange, min, max, step, unit, suffix, disabled',
                  usage: 'Always display numeric feedback with tabular numerals beside sliders.',
                  a11y: 'Built on native <input type="range"> and <input type="number"> with aria-label.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="items-stretch"
              >
                <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-5 w-full items-end">
                  <Slider label="Voice Volume" value={sliderVal} onChange={setSliderVal} unit="%" />
                  <RangeSlider label="Clip Window" value={rangeVal} onChange={setRangeVal} unit="s" />
                  <NumberInput label="Frame Rate" value={numVal} onChange={setNumVal} min={12} max={60} step={6} suffix="fps" />
                </div>
              </DocCard>
            )}

            {match('basics', 'color picker date picker') && (
              <DocCard
                title="Color Picker & Date Picker"
                description="Pastel preset swatches with custom native hex picker, plus inline squircle calendar popover."
                code={`<ColorPicker label="Accent" value={hex} onChange={setHex} />\n<DatePicker label="Publish Date" value={date} onChange={setDate} />`}
                docs={{
                  variants: 'Pastel preset row + native color input; single-date calendar popover.',
                  sizes: '28px swatches · 264px calendar popover.',
                  props: 'value, onChange, presets, label',
                  usage: 'Default to Studio Pastel swatches before offering free-form custom colors.',
                  a11y: 'Every swatch carries an aria-label; DatePicker closes cleanly on Escape or outside click.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="items-start justify-between gap-5"
              >
                <div className="flex-1 min-w-[240px]">
                  <ColorPicker label="Caption Highlight" value={colorVal} onChange={setColorVal} />
                </div>
                <DatePicker label="Schedule Release" value={dateVal} onChange={setDateVal} />
              </DocCard>
            )}
          </div>
        </section>
      )}

      {/* C. Data Display */}
      {hasData && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Data Display
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Clean editorial presentation components with tabular numerals and restrained pastel status tones.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {match('data', 'card list list item grid') && (
              <DocCard
                title="Card, List, List Item & Grid"
                description="Reusable surface cards, interactive list rows, and responsive column grid."
                code={`<Grid cols={2}>\n  <Card title="Draft" description="Updated 2m ago" />\n</Grid>\n<List>\n  <ListItem title="Hook clip" subtitle="0:03" active />\n</List>`}
                docs={{
                  variants: 'Card (interactive/static); Grid (2, 3, or 4 cols); ListItem (active/resting).',
                  sizes: 'Card padding: sm, md, lg.',
                  props: 'title, description, action, leading, trailing, active, cols',
                  usage: 'Prefer whitespace inside Card over deeply nested bordered sub-cards.',
                  a11y: 'Interactive Cards and ListItems support keyboard activation via Enter/Space.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="flex-col items-stretch gap-3"
              >
                <Grid cols={3} gap="sm">
                  <Card title="Projects" description="12 active drafts" padding="sm" onClick={() => onToast('Opened Projects')} />
                  <Card title="B-roll Bank" description="48 tagged clips" padding="sm" onClick={() => onToast('Opened B-roll')} />
                  <Card title="Exports" description="4K ready queue" padding="sm" onClick={() => onToast('Opened Exports')} />
                </Grid>
                <List>
                  {[
                    { id: 'l1', title: 'Opening hook take', subtitle: 'Smile warm · punch-in active', time: '0:03' },
                    { id: 'l2', title: 'B-roll matcha desk', subtitle: 'Used in 2 videos', time: '0:08' },
                    { id: 'l3', title: 'Closing CTA card', subtitle: 'Pastel yellow banner', time: '0:04' },
                  ].map((item) => (
                    <ListItem
                      key={item.id}
                      title={item.title}
                      subtitle={item.subtitle}
                      trailing={item.time}
                      active={activeListId === item.id}
                      onClick={() => setActiveListId(item.id)}
                    />
                  ))}
                </List>
              </DocCard>
            )}

            {match('data', 'table tabular data rows') && (
              <DocCard
                title="Table"
                description="Clean horizontal-divider data table with aligned tabular numerals."
                code={`<Table columns={cols} rows={rows} onRowClick={(r) => open(r.id)} />`}
                docs={{
                  variants: 'Left or right-aligned columns with optional row click handler.',
                  sizes: 'Horizontal scroll container on narrow screens.',
                  props: 'columns (key, header, align, render), rows, onRowClick',
                  usage: 'Use tabular alignment for numbers, durations, and file sizes.',
                  a11y: 'Semantic <table>, <thead>, <tbody>, <th>, and <td> markup.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="items-stretch"
              >
                <Table
                  rows={TABLE_ROWS}
                  onRowClick={(r) => onToast(`Selected ${r.name}`)}
                  columns={[
                    { key: 'name', header: 'Clip', render: (r) => <span className="font-semibold">{r.name}</span> },
                    { key: 'format', header: 'Format', render: (r) => <span className="text-[#60605E] dark:text-[#9898A3]">{r.format}</span> },
                    { key: 'status', header: 'Status', render: (r) => <Badge tone={r.status === 'Synced' ? 'mint' : r.status === 'Unused' ? 'yellow' : 'pink'}>{r.status}</Badge> },
                    { key: 'duration', header: 'Duration', align: 'right', render: (r) => r.duration },
                  ]}
                />
              </DocCard>
            )}

            {match('data', 'badge avatar tooltip popover') && (
              <DocCard
                title="Badge, Avatar, Tooltip & Popover"
                description="Semantic pastel badges, initials/photo avatars, hover tooltip, and anchored popover."
                code={`<Badge tone="mint">Synced</Badge>\n<Avatar name="Sarah Kim" size="md" />\n<Tooltip content="Quick tip"><Button size="sm">Hover me</Button></Tooltip>\n<Popover trigger={<Button size="sm">Open</Button>}>...</Popover>`}
                docs={{
                  variants: 'Badge: neutral, yellow, pink, mint, blue, peach, danger, dark; Avatar: round/squircle.',
                  sizes: 'Avatar: sm (28px), md (36px), lg (44px).',
                  props: 'tone, name, src, size, shape, content, trigger, align',
                  usage: 'Use Badges strictly for crisp status/durations; keep prose metadata unboxed.',
                  a11y: 'Tooltip uses role="tooltip"; Popover closes on Escape and outside click.',
                }}
                onToast={onToast}
                stageClassName="flex-col items-start gap-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="yellow">Never used</Badge>
                  <Badge tone="pink">Active</Badge>
                  <Badge tone="mint">Synced</Badge>
                  <Badge tone="blue">4K</Badge>
                  <Badge tone="peach">Draft</Badge>
                  <Badge tone="danger">Failed</Badge>
                  <Badge tone="neutral">3 videos</Badge>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Avatar name="Sarah Kim" size="sm" tint="#F7C6EE" />
                  <Avatar name="Alex Rivera" size="md" tint="#EDF485" />
                  <Avatar name="Mina Park" size="lg" shape="round" tint="#BDE7C8" />
                  <Tooltip content="Copies token to clipboard">
                    <Button size="sm" variant="soft">Hover tooltip</Button>
                  </Tooltip>
                  <Popover
                    trigger={<Button size="sm" variant="dark">Open popover</Button>}
                  >
                    <div className="space-y-1">
                      <div className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Clip Details</div>
                      <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">Recorded 4K · 30 fps · 34 MB</p>
                    </div>
                  </Popover>
                </div>
              </DocCard>
            )}

            {match('data', 'accordion progress bar progress ring') && (
              <DocCard
                title="Accordion, Progress Bar & Progress Ring"
                description="Collapsible disclosure rows paired with linear and radial progress indicators."
                code={`<Accordion items={items} defaultOpenId="a1" />\n<ProgressBar label="Rendering" value={68} tone="pink" />\n<ProgressRing value={68} />`}
                docs={{
                  variants: 'ProgressBar tones: pink, yellow, mint, dark.',
                  sizes: 'ProgressRing customizable size and strokeWidth.',
                  props: 'items, defaultOpenId (Accordion); value, label, tone (Progress)',
                  usage: 'Use ProgressBar for exports/uploads; ProgressRing for compact dashboard tiles.',
                  a11y: 'Accordion uses aria-expanded; ProgressBar exposes role="progressbar" with value attributes.',
                }}
                onToast={onToast}
                stageClassName="flex-col items-stretch gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="flex-1 space-y-2.5">
                    <ProgressBar label="Exporting 4K MP4" value={progressVal} tone="pink" />
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="soft" onClick={() => setProgressVal((v) => Math.max(0, v - 15))}>-15%</Button>
                      <Button size="sm" variant="soft" onClick={() => setProgressVal((v) => Math.min(100, v + 15))}>+15%</Button>
                    </div>
                  </div>
                  <ProgressRing value={progressVal} />
                </div>
                <Accordion
                  defaultOpenId="a1"
                  items={[
                    { id: 'a1', title: 'How do concentric corners work?', content: 'Inner corner radius equals outer radius minus container padding so nested borders stay visually parallel.' },
                    { id: 'a2', title: 'Does every component support Light & Dark mode?', content: 'Yes — every component inherits CSS variables and explicit dark:* token pairs automatically.' },
                  ]}
                />
              </DocCard>
            )}

            {match('data', 'skeleton empty state error state') && (
              <DocCard
                title="Skeleton, Empty State & Error State"
                description="Graceful loading placeholders, calm empty prompts, and recoverable error feedback."
                code={`<Skeleton className="h-4 w-2/3" />\n<EmptyState title="No clips" description="Import footage to begin." />\n<ErrorState title="Sync failed" description="Check connection." onRetry={retry} />`}
                docs={{
                  variants: 'Skeleton (custom className), EmptyState, ErrorState (with retry action).',
                  sizes: 'Fluid container width.',
                  props: 'title, description, action, onRetry',
                  usage: 'Never leave a blank screen during fetches or empty filters.',
                  a11y: 'Skeleton uses aria-hidden="true"; ErrorState uses role="alert".',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="items-stretch"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full">
                  <div className="sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5 flex flex-col justify-center">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                  <EmptyState
                    title="No matches yet"
                    description="Try clearing your filter or adding a fresh clip."
                  />
                  <ErrorState
                    title="Could not load preview"
                    description={retryCount > 0 ? `Retry #${retryCount} triggered.` : 'The remote asset timed out.'}
                    onRetry={() => {
                      setRetryCount((n) => n + 1);
                      onToast('Retrying request...');
                    }}
                  />
                </div>
              </DocCard>
            )}
          </div>
        </section>
      )}

      {/* D. Overlay & Dialog */}
      {hasOverlays && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Overlay &amp; Dialog
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Keyboard-dismissible dialogs, menus, command palette, toasts, and notification center.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {match('overlays', 'modal drawer sheet dialog overlay') && (
              <DocCard
                title="Modal, Drawer & Sheet"
                description="Interactive centered modal, side drawer, and bottom sheet — all dismissible via Escape or backdrop."
                code={`<Modal open={open} onClose={close} title="Rename project">...</Modal>\n<Drawer open={drawer} onClose={close} title="Inspector">...</Drawer>\n<Sheet open={sheet} onClose={close} title="Export options">...</Sheet>`}
                docs={{
                  variants: 'Modal (sm/md/lg), Drawer (left/right), Sheet (bottom).',
                  sizes: 'Modal 380–640px · Drawer 380px · Sheet max 680px.',
                  props: 'open, onClose, title, description, footer, size, side',
                  usage: 'Use Modal for focused forms; Drawer for secondary inspectors; Sheet for mobile-friendly choices.',
                  a11y: 'Uses role="dialog", aria-modal="true", aria-label, and Escape dismissal.',
                }}
                onToast={onToast}
              >
                <Button variant="dark" onClick={() => setModalOpen(true)}>Open Modal</Button>
                <Button variant="soft" onClick={() => setDrawerOpen(true)}>Open Drawer</Button>
                <Button variant="soft" onClick={() => setSheetOpen(true)}>Open Sheet</Button>
              </DocCard>
            )}

            {match('overlays', 'dropdown menu context menu right click') && (
              <DocCard
                title="Dropdown Menu & Context Menu"
                description="Action dropdown with keyboard shortcut hints and right-click context surface."
                code={`<DropdownMenu trigger={<Button>Actions</Button>} items={menuItems} />\n<ContextMenu items={menuItems}>{surface}</ContextMenu>`}
                docs={{
                  variants: 'Standard action rows, destructive danger row, dividers, Kbd shortcuts.',
                  sizes: 'Min width 196–200px.',
                  props: 'trigger, items (id, label, icon, shortcut, danger, onSelect), align',
                  usage: 'Place secondary item actions inside DropdownMenu to keep rows uncluttered.',
                  a11y: 'Menu uses role="menu" / role="menuitem" and closes on Escape or outside click.',
                }}
                onToast={onToast}
                stageClassName="flex-col items-start gap-3"
              >
                <DropdownMenu
                  trigger={
                    <Button variant="soft" rightIcon={<MenuDotsIcon className="h-4 w-4" />}>
                      Clip actions
                    </Button>
                  }
                  items={menuActions}
                />
                <ContextMenu items={menuActions}>
                  <div className="w-full sq-in-block-md border border-dashed border-[#D0CFC9] dark:border-[#32323D] bg-white/70 dark:bg-[#141418]/70 px-4 py-3 text-[12px] text-[#60605E] dark:text-[#9898A3] select-none">
                    Right-click anywhere in this box to open the Context Menu
                  </div>
                </ContextMenu>
              </DocCard>
            )}

            {match('overlays', 'command palette search shortcut') && (
              <DocCard
                title="Command Palette"
                description="Quick-jump command search modal with grouped items and shortcut chips."
                code={`<CommandPalette open={open} onClose={close} commands={commands} />`}
                docs={{
                  variants: 'Filterable list with live empty state.',
                  sizes: 'Max width 520px, scrollable results.',
                  props: 'open, onClose, commands (id, label, group, shortcut, icon, onSelect)',
                  usage: 'Bind globally to ⌘K / Ctrl+K for fast navigation.',
                  a11y: 'Auto-focuses search input on open and closes on Escape.',
                }}
                onToast={onToast}
              >
                <Button
                  variant="pastel"
                  onClick={() => setPaletteOpen(true)}
                  rightIcon={<Kbd keys={['⌘', 'K']} />}
                >
                  Open Command Palette
                </Button>
              </DocCard>
            )}

            {match('overlays', 'confirmation dialog alert dialog') && (
              <DocCard
                title="Confirmation & Alert Dialogs"
                description="Destructive confirmation modal and informational/warning alert dialog."
                code={`<ConfirmDialog destructive open={open} onClose={close} onConfirm={del} title="Delete clip?" description="..." />\n<AlertDialog open={alert} onClose={close} title="Heads up" description="..." />`}
                docs={{
                  variants: 'ConfirmDialog (standard/destructive); AlertDialog (info/warning).',
                  sizes: 'Compact 380px dialog width.',
                  props: 'open, onClose, onConfirm, title, description, destructive, tone',
                  usage: 'Pair destructive actions with clear Cancel + explicit verb buttons.',
                  a11y: 'Uses role="dialog" and explicit aria-label with Escape dismissal.',
                }}
                onToast={onToast}
              >
                <Button variant="danger" onClick={() => setConfirmOpen(true)}>Confirm Delete</Button>
                <Button variant="soft" onClick={() => setAlertOpen(true)}>Show Alert</Button>
              </DocCard>
            )}

            {match('overlays', 'toast notification center bell') && (
              <DocCard
                title="Toast & Notification Center"
                description="Compact status toasts matching App.tsx alongside an interactive notification bell popover."
                code={`<Toast message="Cover applied" tone="success" />\n<NotificationCenter items={items} onMarkAllRead={clear} />`}
                docs={{
                  variants: 'Toast: success, info, warning. NotificationCenter: unread badge + mark all read.',
                  sizes: 'Toast auto-width; NotificationCenter 320px popover.',
                  props: 'message, tone (Toast); items, onMarkAllRead, onSelect (NotificationCenter)',
                  usage: 'Keep toast copy brief (3–6 words). Group persistent activity inside NotificationCenter.',
                  a11y: 'Toast uses role="status"; bell button exposes unread count in aria-label.',
                }}
                onToast={onToast}
                className="lg:col-span-2"
                stageClassName="justify-between gap-4"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <Toast message="Saved just now" tone="success" />
                  <Toast message="Syncing 3 clips" tone="info" />
                  <Toast message="Storage at 92%" tone="warning" />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[12px] text-[#60605E] dark:text-[#9898A3]">Click bell →</span>
                  <NotificationCenter
                    items={notifications}
                    onMarkAllRead={() => {
                      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
                      onToast('Marked all notifications read');
                    }}
                    onSelect={(n) => onToast(`Opened "${n.title}"`)}
                  />
                </div>
              </DocCard>
            )}
          </div>
        </section>
      )}

      {/* Live Overlay Portals */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Rename Project"
        description="Update the display title shown in the studio top bar."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="pastel" size="sm" onClick={() => { setModalOpen(false); onToast('Saved project name'); }}>Save</Button>
          </>
        }
      >
        <Input label="Title" defaultValue="5 ways i use AI as a content creator" />
      </Modal>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Clip Inspector"
        description="Quick metadata and frame adjustments."
        footer={<Button variant="dark" size="sm" onClick={() => setDrawerOpen(false)}>Done</Button>}
      >
        <div className="space-y-4">
          <Input label="Label" defaultValue="Matcha cheers" />
          <Switch checked={switchA} onChange={setSwitchA} label="Stabilize footage" />
          <Slider label="Exposure" value={sliderVal} onChange={setSliderVal} unit="%" />
        </div>
      </Drawer>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Share Export"
        description="Choose how you want to share this finished cut."
      >
        <div className="flex flex-wrap gap-2">
          <Button variant="pastel" onClick={() => { setSheetOpen(false); onToast('Copied share link'); }}>Copy link</Button>
          <Button variant="soft" onClick={() => { setSheetOpen(false); onToast('Queued MP4 download'); }}>Download MP4</Button>
          <Button variant="ghost" onClick={() => setSheetOpen(false)}>Close</Button>
        </div>
      </Sheet>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        commands={[
          { id: 'c1', label: 'New B-roll collection', group: 'Library', shortcut: ['N'], icon: <AddIcon className="h-4 w-4" />, onSelect: () => onToast('Created collection') },
          { id: 'c2', label: 'Split clip at playhead', group: 'Editor', shortcut: ['S'], icon: <ScissorsIcon className="h-4 w-4" />, onSelect: () => onToast('Split at playhead') },
          { id: 'c3', label: 'Open Design System settings', group: 'System', shortcut: ['⌘', ','], icon: <SettingsIcon className="h-4 w-4" />, onSelect: () => onToast('Opened settings') },
        ]}
      />

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => onToast('Clip deleted')}
        title="Delete selected clip?"
        description="This removes the clip from the current timeline while keeping the original file in your B-roll bank."
        confirmLabel="Delete"
        destructive
      />

      <AlertDialog
        open={alertOpen}
        onClose={() => setAlertOpen(false)}
        tone="warning"
        title="Export resolution notice"
        description="4K exports take slightly longer on battery power. Connect your charger or switch to 1080p for faster rendering."
      />
    </div>
  );
}
