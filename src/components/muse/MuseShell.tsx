import React from 'react';
import {
  ChecklistMinimalisticIcon as ChecklistLinear,
  ClapperboardPlayIcon as ClapperboardLinear,
  CommandIcon,
  ExportIcon,
  PaletteRoundIcon as PaletteLinear,
  PlayCircleIcon as PlayCircleLinear,
  QuestionCircleIcon,
  SettingsMinimalisticIcon,
  StarsMinimalisticIcon as StarsLinear,
  UndoLeftIcon,
  UndoRightIcon,
  VideoLibraryIcon as LibraryLinear,
  Widget5Icon as Widget5Linear,
} from '@solar-icons/react/linear';
import {
  ClapperboardPlayIcon as ClapperboardBold,
  MoonStarsIcon,
  PlayCircleIcon as PlayCircleBold,
  Sun2Icon,
  VideoLibraryIcon as LibraryBold,
  Widget5Icon as Widget5Bold,
} from '@solar-icons/react/bold';
import { ArrowLeftIcon, MagnifierIcon } from '@solar-icons/react/outline';
import type { ThemeMode } from '../../data/studioData';
import { NotificationCenter, type NotificationItem } from '../ds/Overlays';
import type { MusePrimarySection } from './MuseContextualSheets';
import type { MediaTab } from './MuseMediaWorkspace';
import type { LibraryTab } from './MuseLibraryWorkspace';
import type { EditorTab } from './MuseEditorWorkspace';

export type SystemViewMode = 'none' | 'components' | 'system';

const PRIMARY_ITEMS: {
  id: MusePrimarySection;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: string | number }>;
  activeIcon: React.ComponentType<{ className?: string; strokeWidth?: string | number }>;
}[] = [
  { id: 'media', label: 'Media', icon: PlayCircleLinear, activeIcon: PlayCircleBold },
  { id: 'library', label: 'Library', icon: LibraryLinear, activeIcon: LibraryBold },
  { id: 'editor', label: 'Editor', icon: ClapperboardLinear, activeIcon: ClapperboardBold },
];

const MEDIA_TABS: { id: MediaTab; label: string }[] = [
  { id: 'download', label: 'Download' },
  { id: 'collection', label: 'Collection' },
  { id: 'player', label: 'Player' },
];

const LIBRARY_TABS: { id: LibraryTab; label: string }[] = [
  { id: 'inspiration', label: 'Inspiration' },
  { id: 'assets', label: 'Assets' },
  { id: 'brand', label: 'Brand' },
];

const EDITOR_TABS: { id: EditorTab; label: string }[] = [
  { id: 'analyze', label: 'Analyze' },
  { id: 'plan', label: 'Plan' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'export', label: 'Export' },
];

export function MuseShell({
  primary,
  mediaTab,
  libraryTab,
  editorTab,
  systemView,
  theme,
  projectTitle,
  taskCount,
  canUndo = false,
  canRedo = false,
  notifications = [],
  onUndo,
  onRedo,
  onOpenSearch,
  onOpenCommandPalette,
  onOpenShortcuts,
  onMarkAllNotificationsRead,
  onClearNotifications,
  onSelectNotification,
  alertBanner,
  onPrimaryChange,
  onMediaTabChange,
  onLibraryTabChange,
  onEditorTabChange,
  onSystemViewChange,
  onToggleTheme,
  onOpenTasks,
  onOpenAi,
  timelineTitle,
  timelineSaveStatus = 'saved',
  timelineLastSavedLabel = 'Just now',
  onSaveTimeline,
  onOpenTimelineSettings,
  onOpenTimelineExport,
  projectSwitcher,
  children,
}: {
  primary: MusePrimarySection;
  mediaTab: MediaTab;
  libraryTab: LibraryTab;
  editorTab: EditorTab;
  systemView: SystemViewMode;
  theme: ThemeMode;
  projectTitle: string;
  taskCount: number;
  canUndo?: boolean;
  canRedo?: boolean;
  notifications?: NotificationItem[];
  onUndo?: () => void;
  onRedo?: () => void;
  onOpenSearch?: () => void;
  onOpenCommandPalette?: () => void;
  onOpenShortcuts?: () => void;
  onMarkAllNotificationsRead?: () => void;
  onClearNotifications?: () => void;
  onSelectNotification?: (item: NotificationItem) => void;
  alertBanner?: React.ReactNode;
  onPrimaryChange: (next: MusePrimarySection) => void;
  onMediaTabChange: (tab: MediaTab) => void;
  onLibraryTabChange: (tab: LibraryTab) => void;
  onEditorTabChange: (tab: EditorTab) => void;
  onSystemViewChange: (view: SystemViewMode) => void;
  onToggleTheme: () => void;
  onOpenTasks: () => void;
  onOpenAi: () => void;
  timelineTitle?: string;
  timelineSaveStatus?: 'saved' | 'unsaved';
  timelineLastSavedLabel?: string;
  onSaveTimeline?: () => void;
  onOpenTimelineSettings?: () => void;
  onOpenTimelineExport?: () => void;
  projectSwitcher?: React.ReactNode;
  children: React.ReactNode;
}) {
  const inSystem = systemView !== 'none';
  const isTimelineView = !inSystem && primary === 'editor' && editorTab === 'timeline';

  const secondaryTabs = inSystem
    ? [
        { id: 'components', label: 'Components', active: systemView === 'components', onClick: () => onSystemViewChange('components') },
        { id: 'system', label: 'System', active: systemView === 'system', onClick: () => onSystemViewChange('system') },
      ]
    : primary === 'media'
      ? MEDIA_TABS.map((t) => ({ id: t.id, label: t.label, active: mediaTab === t.id, onClick: () => onMediaTabChange(t.id) }))
      : primary === 'library'
        ? LIBRARY_TABS.map((t) => ({ id: t.id, label: t.label, active: libraryTab === t.id, onClick: () => onLibraryTabChange(t.id) }))
        : EDITOR_TABS.map((t) => ({ id: t.id, label: t.label, active: editorTab === t.id, onClick: () => onEditorTabChange(t.id) }));

  const title = inSystem
    ? systemView === 'components'
      ? 'Component Library'
      : 'Design System'
    : isTimelineView
      ? timelineTitle || 'Travel Film — Cinematic Edit'
      : primary === 'media'
        ? 'Media'
        : primary === 'library'
          ? 'Library'
          : 'Editor';

  const subtitle = inSystem
    ? 'Muse Space shared UI kit & tokens'
    : isTimelineView
      ? timelineSaveStatus === 'saved'
        ? `Saved · ${timelineLastSavedLabel}`
        : 'Unsaved changes · Click to save'
      : primary === 'media'
        ? 'Download, organize & preview source media'
        : primary === 'library'
          ? 'Inspiration, creative assets & brand hub'
          : projectTitle;

  return (
    <div
      className={`min-h-dvh w-full studio-backdrop flex items-stretch justify-center overflow-x-hidden ${
        isTimelineView
          ? 'p-1 sm:p-1.5 pb-[calc(var(--mobile-nav-height)+var(--safe-bottom)+6px)] sm:pb-1.5'
          : 'p-1.5 sm:py-2.5 sm:pr-2.5 sm:pl-2 pb-[calc(var(--mobile-nav-height)+var(--safe-bottom)+10px)] sm:pb-2.5'
      }`}
    >
      <div
        className={`w-full flex lg:overflow-hidden ${
          isTimelineView
            ? 'max-w-none min-h-[calc(100dvh-var(--mobile-nav-height)-var(--safe-bottom)-10px)] sm:min-h-[calc(100dvh-12px)] lg:h-[calc(100dvh-12px)] gap-1.5'
            : 'max-w-[1640px] min-h-[calc(100dvh-var(--mobile-nav-height)-var(--safe-bottom)-16px)] sm:min-h-[calc(100dvh-20px)] lg:h-[calc(100dvh-20px)] gap-2 sm:gap-2.5'
        }`}
      >
        {/* Desktop & Tablet Compact Rail — strictly 3 Primary Sections */}
        <aside
          aria-label="Primary sidebar"
          className={`hidden sm:flex shrink-0 flex-col items-center py-2.5 sq-topbar surface-topbar ${isTimelineView ? 'w-[62px]' : 'w-[72px]'}`}
        >
          {/* Muse Space mark */}
          <button
            type="button"
            onClick={() => {
              onSystemViewChange('none');
              onPrimaryChange('media');
            }}
            aria-label="Muse Space Home"
            title="Muse Space"
            className="mb-4 inline-flex h-10 w-10 items-center justify-center sq-control bg-[#F4F4F1] dark:bg-[#191920] ring-1 ring-inset ring-black/[0.06] dark:ring-white/[0.08] hover:scale-[1.03] active:scale-95 transition shrink-0 cursor-pointer"
          >
            <span className="h-[15px] w-[15px] sq-mini bg-[#F7ACEB] dark:bg-[#F7C6EE] ring-1 ring-black/[0.08] -rotate-6 block" />
            <span className="h-[15px] w-[15px] sq-mini bg-[#E6F15D] dark:bg-[#EDF485] ring-1 ring-black/[0.08] -ml-1.5 rotate-6 block" />
          </button>

          <nav className="flex flex-col items-center gap-1.5 w-full px-1.5" aria-label="Muse Space primary navigation">
            {PRIMARY_ITEMS.map((item) => {
              const active = !inSystem && primary === item.id;
              const Icon = active ? item.activeIcon : item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSystemViewChange('none');
                    onPrimaryChange(item.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className="group relative flex flex-col items-center gap-1 w-full py-1 cursor-pointer active:scale-95 transition-transform"
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute -left-1.5 top-2.5 h-5 w-[2.5px] rounded-r-full bg-[#F9B4ED] dark:bg-[#F7C6EE]"
                    />
                  )}
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center sq-control transition-colors ${
                      active
                        ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] btn-tactile-pink'
                        : 'text-[#60605E] dark:text-[#9C9CA8] group-hover:bg-black/[0.055] dark:group-hover:bg-white/[0.08] group-hover:text-[#141416] dark:group-hover:text-[#F5F5F7]'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                  </span>
                  <span
                    className={`text-[10.5px] leading-tight tracking-[-0.005em] ${
                      active
                        ? 'font-semibold text-[#141416] dark:text-[#F4F4F6]'
                        : 'font-medium text-[#646460] dark:text-[#888896]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Subtle utility controls (NOT primary navigation items) */}
          <div className="mt-auto pt-3 flex flex-col items-center gap-1 shrink-0">
            <span className="h-px w-6 bg-black/[0.08] dark:bg-white/[0.08] mb-1" aria-hidden="true" />

            <button
              type="button"
              onClick={() => onSystemViewChange(systemView === 'components' ? 'none' : 'components')}
              title="UI Kit & Component Library"
              aria-label="Open Component Library"
              aria-current={systemView === 'components' ? 'page' : undefined}
              className={`inline-flex h-9 w-9 items-center justify-center sq-control cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F7C6EE]/60 ${
                systemView === 'components'
                  ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] btn-tactile-pink'
                  : 'text-[#62605C] dark:text-[#8D8D9A] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] hover:text-[#141416] dark:hover:text-[#F4F4F6]'
              }`}
            >
              {systemView === 'components' ? <Widget5Bold className="h-[17px] w-[17px]" /> : <Widget5Linear className="h-[17px] w-[17px]" strokeWidth={1.7} />}
            </button>

            <button
              type="button"
              onClick={() => onSystemViewChange(systemView === 'system' ? 'none' : 'system')}
              title="Design Tokens"
              aria-label="Open Design Tokens"
              aria-current={systemView === 'system' ? 'page' : undefined}
              className={`inline-flex h-9 w-9 items-center justify-center sq-control cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F7C6EE]/60 ${
                systemView === 'system'
                  ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] btn-tactile-pink'
                  : 'text-[#62605C] dark:text-[#8D8D9A] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] hover:text-[#141416] dark:hover:text-[#F4F4F6]'
              }`}
            >
              <PaletteLinear className="h-[17px] w-[17px]" strokeWidth={1.7} />
            </button>

            <span className="h-px w-6 bg-black/[0.08] dark:bg-white/[0.08] my-1" aria-hidden="true" />

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light Mode' : 'Dark Studio'}
              className="inline-flex h-9 w-9 items-center justify-center sq-control text-[#62605C] dark:text-[#9C9CA8] hover:bg-black/[0.055] dark:hover:bg-white/[0.08] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun2Icon className="h-[18px] w-[18px] text-[#EDF485]" />
              ) : (
                <MoonStarsIcon className="h-[18px] w-[18px] text-[#161618]" />
              )}
            </button>
          </div>
        </aside>

        {/* Right Column: Top Bar + Workspace */}
        <div className={`flex-1 min-w-0 min-h-0 flex flex-col lg:overflow-hidden ${isTimelineView ? 'gap-1.5' : 'gap-2 sm:gap-2.5'}`}>
          <header
            className={`shrink-0 sq-topbar surface-topbar px-2.5 sm:px-3 flex items-center justify-between gap-2 sm:gap-2.5 ${
              isTimelineView ? 'h-[48px] sm:h-[52px]' : 'h-[54px] sm:h-[56px]'
            }`}
          >
            {/* Left: Contextual Title (+ Back from UI Kit) */}
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {inSystem && (
                <button
                  type="button"
                  onClick={() => onSystemViewChange('none')}
                  aria-label="Back to Muse Space"
                  className="inline-flex h-9 w-9 items-center justify-center sq-control text-[#161618] dark:text-[#F5F5F7] hover:bg-[#EBEBE8] dark:hover:bg-[#22222A] shrink-0 cursor-pointer"
                >
                  <ArrowLeftIcon className="h-[18px] w-[18px]" />
                </button>
              )}
              <div className="min-w-0 leading-tight">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h1 className="font-display text-[13.5px] sm:text-[14.5px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7] truncate">
                    {title}
                  </h1>
                  {!inSystem && projectSwitcher && (
                    <span className="hidden sm:inline-flex items-center text-black/20 dark:text-white/20 text-[12px]">/</span>
                  )}
                  {!inSystem && projectSwitcher && (
                    <div className="hidden sm:block min-w-0">{projectSwitcher}</div>
                  )}
                </div>
                {isTimelineView ? (
                  <button
                    type="button"
                    onClick={onSaveTimeline}
                    title={timelineSaveStatus === 'saved' ? 'All changes saved locally' : 'Click to save snapshot'}
                    className="inline-flex items-center gap-1.5 text-[10.5px] text-[#62605C] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7] transition-colors truncate max-w-[200px] sm:max-w-[260px] cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                        timelineSaveStatus === 'saved' ? 'bg-[#3AA76D]' : 'bg-[#E5A03D]'
                      }`}
                    />
                    <span className="truncate">{subtitle}</span>
                  </button>
                ) : (
                  <div className="text-[10.5px] text-[#62605C] dark:text-[#9898A3] truncate max-w-[180px] sm:max-w-[240px]">
                    {subtitle}
                  </div>
                )}
              </div>
            </div>

            {/* Center: Secondary Navigation (Desktop >= 1024px) */}
            <nav
              aria-label="Secondary navigation"
              className="hidden lg:flex items-center h-[38px] gap-0.5 sq-track surface-track bg-[#ECECE7] dark:bg-[#09090C] p-[3px] shrink-0"
            >
              {secondaryTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={tab.onClick}
                  aria-current={tab.active ? 'page' : undefined}
                  className={`h-full inline-flex items-center justify-center sq-tab px-4 xl:px-4.5 text-[12.5px] leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                    tab.active
                      ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold btn-tactile-pink'
                      : 'text-[#5A5A57] dark:text-[#D8D8E0] font-medium hover:bg-black/[0.045] dark:hover:bg-white/[0.08] hover:text-[#141416] dark:hover:text-white transition-colors'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>

            {/* Right: Streamlined on Timeline (Notifications, Tasks, Settings, Export) or full global controls elsewhere */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {!isTimelineView && onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Global search (/)"
                  title="Global Search (/)"
                  className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center sq-control text-[#62605C] dark:text-[#9C9CA8] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
                >
                  <MagnifierIcon className="h-[17px] w-[17px]" />
                </button>
              )}

              {!isTimelineView && onOpenCommandPalette && (
                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  aria-label="Command palette (Cmd/Ctrl+K)"
                  title="Command Palette (Cmd/Ctrl+K)"
                  className="hidden sm:inline-flex items-center gap-1 h-9 px-2.5 sq-btn-sm btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7] text-[11.5px] font-semibold cursor-pointer"
                >
                  <CommandIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span className="hidden xl:inline text-[11px] font-semibold opacity-75 leading-none">K</span>
                </button>
              )}

              {!isTimelineView && (onUndo || onRedo) && (
                <div className="hidden lg:inline-flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={onUndo}
                    disabled={!canUndo}
                    aria-label="Undo (Cmd/Ctrl+Z)"
                    title="Undo (Cmd/Ctrl+Z)"
                    className="inline-flex h-9 w-9 items-center justify-center sq-control text-[#62605C] dark:text-[#9C9CA8] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                  >
                    <UndoLeftIcon className="h-[17px] w-[17px]" strokeWidth={1.8} />
                  </button>
                  <button
                    type="button"
                    onClick={onRedo}
                    disabled={!canRedo}
                    aria-label="Redo (Cmd/Ctrl+Shift+Z)"
                    title="Redo (Cmd/Ctrl+Shift+Z)"
                    className="inline-flex h-9 w-9 items-center justify-center sq-control text-[#62605C] dark:text-[#9C9CA8] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                  >
                    <UndoRightIcon className="h-[17px] w-[17px]" strokeWidth={1.8} />
                  </button>
                </div>
              )}

              {onMarkAllNotificationsRead && (
                <NotificationCenter
                  items={notifications}
                  onMarkAllRead={onMarkAllNotificationsRead}
                  onClearAll={onClearNotifications}
                  onSelect={onSelectNotification}
                />
              )}

              {!isTimelineView && onOpenShortcuts && (
                <button
                  type="button"
                  onClick={onOpenShortcuts}
                  aria-label="Keyboard shortcuts (?)"
                  title="Keyboard Shortcuts (?)"
                  className="hidden xl:inline-flex h-9 w-9 items-center justify-center sq-control text-[#62605C] dark:text-[#9C9CA8] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
                >
                  <QuestionCircleIcon className="h-[17px] w-[17px]" strokeWidth={1.8} />
                </button>
              )}

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="sm:hidden inline-flex h-10 w-10 items-center justify-center sq-control text-[#62605C] dark:text-[#9C9CA8] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun2Icon className="h-[18px] w-[18px] text-[#EDF485]" />
                ) : (
                  <MoonStarsIcon className="h-[18px] w-[18px] text-[#161618]" />
                )}
              </button>

              <button
                type="button"
                onClick={onOpenTasks}
                aria-label="Open workspace tasks"
                className="hidden sm:inline-flex items-center gap-1.5 sq-btn-sm min-h-[36px] px-3 text-[12px] font-semibold btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7] cursor-pointer whitespace-nowrap"
              >
                <ChecklistLinear className="h-4 w-4" strokeWidth={1.8} />
                <span>Tasks</span>
                {taskCount > 0 && (
                  <span className="inline-flex min-w-[17px] h-[17px] items-center justify-center sq-chip bg-[#F9B4ED] dark:bg-[#F7C6EE] px-1 text-[10px] font-bold text-[#141416] font-tabular">
                    {taskCount}
                  </span>
                )}
              </button>

              {isTimelineView && (
                <button
                  type="button"
                  onClick={onOpenTimelineSettings}
                  aria-label="Timeline Settings"
                  title="Timeline Settings"
                  className="inline-flex h-9 w-9 items-center justify-center sq-control btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7] hover:bg-[#E7E7E2] dark:hover:bg-[#262630] cursor-pointer shrink-0"
                >
                  <SettingsMinimalisticIcon className="h-[17px] w-[17px]" strokeWidth={1.8} />
                </button>
              )}

              {isTimelineView ? (
                <button
                  type="button"
                  onClick={onOpenTimelineExport}
                  aria-label="Export timeline"
                  title="Export timeline"
                  className="inline-flex items-center justify-center gap-1.5 sq-btn bg-[#EAF468] hover:bg-[#E0EB52] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] h-9 w-9 sm:w-auto sm:min-h-[36px] sm:px-3.5 text-[12.5px] font-bold text-[#141410] btn-tactile-pastel cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ExportIcon className="h-4 w-4" strokeWidth={1.9} />
                  <span className="hidden sm:inline">Export</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAi}
                  aria-label="Open contextual AI"
                  className="hidden sm:inline-flex items-center gap-1.5 sq-btn bg-[#EAF468] hover:bg-[#E0EB52] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] min-h-[36px] px-3.5 text-[12.5px] font-bold text-[#141410] btn-tactile-pastel cursor-pointer whitespace-nowrap"
                >
                  <StarsLinear className="h-4 w-4" strokeWidth={1.9} />
                  <span>AI</span>
                </button>
              )}
            </div>
          </header>

          {/* Mobile & Tablet Horizontally Scrollable Secondary Tabs */}
          <div className="flex lg:hidden items-center h-[42px] gap-0.5 overflow-x-auto no-scrollbar sq-track surface-track bg-[#ECECE7] dark:bg-[#09090C] p-[3px] shrink-0">
            {secondaryTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={tab.onClick}
                aria-current={tab.active ? 'page' : undefined}
                className={`h-full flex-1 inline-flex items-center justify-center sq-tab px-3.5 min-w-[84px] text-[12.5px] leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                  tab.active
                    ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold btn-tactile-pink'
                    : 'text-[#5A5A57] dark:text-[#D8D8E0] font-medium'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {alertBanner}

          <main className="flex-1 min-w-0 min-h-0 flex flex-col lg:overflow-hidden">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Primary Navigation (3 Primary Sections + Tasks + AI sheets) */}
      <nav
        aria-label="Mobile primary navigation"
        className="sm:hidden fixed inset-x-0 bottom-0 z-40 surface-topbar bg-white/95 dark:bg-[#121216]/95 backdrop-blur-md border-t border-black/[0.07] dark:border-white/[0.08] px-1.5 pt-1.5 safe-pb-nav"
      >
        <div className="grid grid-cols-5 items-center gap-0.5 max-w-[520px] mx-auto">
          {PRIMARY_ITEMS.map((item) => {
            const active = !inSystem && primary === item.id;
            const Icon = active ? item.activeIcon : item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSystemViewChange('none');
                  onPrimaryChange(item.id);
                }}
                aria-current={active ? 'page' : undefined}
                className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] sq-control cursor-pointer active:scale-95 transition-transform"
              >
                <span
                  className={`inline-flex h-8 w-10 items-center justify-center sq-control transition-colors ${
                    active
                      ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] btn-tactile-pink'
                      : 'text-[#60605E] dark:text-[#9C9CA8]'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                </span>
                <span className={`text-[10px] leading-none ${active ? 'font-semibold text-[#141416] dark:text-[#F4F4F6]' : 'font-medium text-[#646460] dark:text-[#888896]'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenTasks}
            aria-label="Open workspace tasks"
            className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] sq-control cursor-pointer active:scale-95 transition-transform"
          >
            <span className="relative inline-flex h-8 w-10 items-center justify-center sq-control text-[#60605C] dark:text-[#8E8E9B]">
              <ChecklistLinear className="h-[18px] w-[18px]" strokeWidth={1.7} />
              {taskCount > 0 && (
                <span className="absolute -top-0.5 right-0 inline-flex min-w-[14px] h-[14px] items-center justify-center sq-chip bg-[#F9B4ED] dark:bg-[#F7C6EE] px-1 text-[9px] font-bold text-[#141416] font-tabular">
                  {taskCount}
                </span>
              )}
            </span>
            <span className="text-[10px] leading-none font-medium text-[#646460] dark:text-[#888896]">Tasks</span>
          </button>

          <button
            type="button"
            onClick={onOpenAi}
            aria-label="Open contextual AI"
            className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] sq-control cursor-pointer active:scale-95 transition-transform"
          >
            <span className="inline-flex h-8 w-10 items-center justify-center sq-control bg-[#EDF485] text-[#141410] btn-tactile-pastel">
              <StarsLinear className="h-[18px] w-[18px]" strokeWidth={1.9} />
            </span>
            <span className="text-[10px] leading-none font-semibold text-[#141416] dark:text-[#F4F4F6]">AI</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
