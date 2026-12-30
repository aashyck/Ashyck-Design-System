import React, { useState } from 'react';
import {
  Chart2Icon as Chart2Linear,
  ClapperboardPlayIcon as ClapperboardPlayLinear,
  CopyCheckIcon as CopyCheckLinear,
  Folder2Icon as Folder2Linear,
  FolderFavoriteBookmarkIcon as FolderFavLinear,
  GalleryMinimalisticIcon as GalleryLinear,
  PaletteRoundIcon as PaletteRoundLinear,
  VideoLibraryIcon as VideoLibraryLinear,
  Widget5Icon as Widget5Linear,
} from '@solar-icons/react/linear';
import {
  AddIcon,
  Chart2Icon as Chart2Bold,
  ClapperboardPlayIcon as ClapperboardPlayBold,
  CopyCheckIcon as CopyCheckBold,
  Folder2Icon as Folder2Bold,
  FolderFavoriteBookmarkIcon as FolderFavBold,
  GalleryMinimalisticIcon as GalleryBold,
  MoonStarsIcon,
  PaletteRoundIcon as PaletteRoundBold,
  Sun2Icon,
  VideoLibraryIcon as VideoLibraryBold,
  Widget5Icon as Widget5Bold,
} from '@solar-icons/react/bold';
import { ArrowLeftIcon, HamburgerMenuIcon } from '@solar-icons/react/outline';
import { Sheet } from './ds/Overlays';
import {
  CREATOR_ACCOUNTS,
  NavSection,
  StudioMode,
  ThemeMode,
} from '../data/studioData';

interface StudioShellProps {
  mode: StudioMode;
  navSection: NavSection;
  theme: ThemeMode;
  duplicatesCount: number;
  collectionsCount: number;
  brollCount: number;
  activeAccountId: string | null;
  onModeChange: (mode: StudioMode) => void;
  onNavChange: (section: NavSection) => void;
  onToggleTheme: () => void;
  onSelectAccount: (id: string) => void;
  projectTitle: string;
  savedLabel: string;
  onBack: () => void;
  onPrimaryAction: () => void;
  children: React.ReactNode;
}

/* Balanced 3-mode switcher for editor context */
const MODE_TABS: { id: StudioMode; label: string }[] = [
  { id: 'edit', label: 'Edit' },
  { id: 'cover', label: 'Cover' },
  { id: 'export', label: 'Export' },
];

/* Contextual switcher for B-roll organizer views */
const LIBRARY_TABS: { id: NavSection; label: string }[] = [
  { id: 'collections', label: 'Collections' },
  { id: 'assets', label: 'B-roll' },
  { id: 'duplicates', label: 'Duplicates' },
];

/* Contextual switcher for Design System & Component Library */
const SYSTEM_TABS: { id: NavSection; label: string }[] = [
  { id: 'components', label: 'Components' },
  { id: 'system', label: 'System' },
];

type SolarIconComponent = React.ComponentType<{
  className?: string;
  strokeWidth?: string | number;
}>;

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: SolarIconComponent;
  activeIcon: SolarIconComponent;
  badgeKey?: 'duplicates';
}[] = [
  { id: 'projects', label: 'Projects', icon: Folder2Linear, activeIcon: Folder2Bold },
  { id: 'editor', label: 'Editor', icon: ClapperboardPlayLinear, activeIcon: ClapperboardPlayBold },
  { id: 'thumbnail', label: 'Cover', icon: GalleryLinear, activeIcon: GalleryBold },
  { id: 'collections', label: 'Collections', icon: FolderFavLinear, activeIcon: FolderFavBold },
  { id: 'assets', label: 'B-roll', icon: VideoLibraryLinear, activeIcon: VideoLibraryBold },
  { id: 'duplicates', label: 'Duplicates', icon: CopyCheckLinear, activeIcon: CopyCheckBold, badgeKey: 'duplicates' },
  { id: 'styles', label: 'Styles', icon: Chart2Linear, activeIcon: Chart2Bold },
  { id: 'components', label: 'Components', icon: Widget5Linear, activeIcon: Widget5Bold },
  { id: 'system', label: 'System', icon: PaletteRoundLinear, activeIcon: PaletteRoundBold },
];

export function StudioShell({
  mode,
  navSection,
  theme,
  duplicatesCount,
  collectionsCount,
  brollCount,
  activeAccountId,
  onModeChange,
  onNavChange,
  onToggleTheme,
  onSelectAccount,
  projectTitle,
  savedLabel,
  onBack,
  onPrimaryAction,
  children,
}: StudioShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isEditorContext = navSection === 'editor' || navSection === 'thumbnail';
  const isLibraryContext =
    navSection === 'collections' || navSection === 'assets' || navSection === 'duplicates';
  const isSystemContext = navSection === 'components' || navSection === 'system';

  const MOBILE_PRIMARY_NAV: {
    id: NavSection;
    label: string;
    icon: SolarIconComponent;
    activeIcon: SolarIconComponent;
    activeMatch: boolean;
    badge?: number;
  }[] = [
    { id: 'projects', label: 'Projects', icon: Folder2Linear, activeIcon: Folder2Bold, activeMatch: navSection === 'projects' },
    { id: 'editor', label: 'Edit', icon: ClapperboardPlayLinear, activeIcon: ClapperboardPlayBold, activeMatch: isEditorContext },
    { id: 'assets', label: 'Library', icon: VideoLibraryLinear, activeIcon: VideoLibraryBold, activeMatch: isLibraryContext, badge: duplicatesCount },
    { id: 'components', label: 'UI Kit', icon: Widget5Linear, activeIcon: Widget5Bold, activeMatch: isSystemContext },
  ];

  // Contextual top bar title, subtitle, and back target
  const headerMeta = (() => {
    if (isEditorContext) {
      return {
        title: projectTitle,
        subtitle: savedLabel,
        backLabel: 'Back to projects',
        onBackClick: onBack,
      };
    }
    if (navSection === 'collections') {
      return {
        title: 'Collections',
        subtitle: `${collectionsCount} ${collectionsCount === 1 ? 'folder' : 'folders'} · Curated & smart stacks`,
        backLabel: 'Back to editor',
        onBackClick: () => onModeChange('edit'),
      };
    }
    if (navSection === 'assets') {
      return {
        title: 'B-roll Library',
        subtitle: `${brollCount} ${brollCount === 1 ? 'clip' : 'clips'} · Auto-tagged footage`,
        backLabel: 'Back to editor',
        onBackClick: () => onModeChange('edit'),
      };
    }
    if (navSection === 'duplicates') {
      return {
        title: 'Duplicates',
        subtitle:
          duplicatesCount > 0
            ? `${duplicatesCount} ${duplicatesCount === 1 ? 'pair' : 'pairs'} to review`
            : 'All caught up',
        backLabel: 'Back to editor',
        onBackClick: () => onModeChange('edit'),
      };
    }
    if (navSection === 'projects') {
      return {
        title: 'Projects',
        subtitle: 'Your recent reels & drafts',
        backLabel: 'Back to editor',
        onBackClick: () => onModeChange('edit'),
      };
    }
    if (navSection === 'styles') {
      return {
        title: 'Styles',
        subtitle: 'Presets & visual identity',
        backLabel: 'Back to editor',
        onBackClick: () => onModeChange('edit'),
      };
    }
    if (navSection === 'components') {
      return {
        title: 'Components',
        subtitle: 'Interactive Next.js + Tailwind UI library',
        backLabel: 'Back to editor',
        onBackClick: () => onModeChange('edit'),
      };
    }
    return {
      title: 'Design System',
      subtitle: 'Foundations, tokens & Next.js setup',
      backLabel: 'Back to editor',
      onBackClick: () => onModeChange('edit'),
    };
  })();

  const ctaLabel =
    navSection === 'collections'
      ? 'New collection'
      : navSection === 'assets' || navSection === 'duplicates'
        ? 'Open editor'
        : isEditorContext
          ? mode === 'edit'
            ? 'Choose a cover'
            : mode === 'cover'
              ? 'Use this cover'
              : 'Download MP4'
          : 'Back to editor';

  return (
    <div className="min-h-dvh w-full studio-backdrop p-2 sm:py-3.5 sm:pr-3.5 sm:pl-2 pb-[calc(var(--mobile-nav-height)+var(--safe-bottom)+12px)] sm:pb-3.5 flex items-stretch justify-center overflow-x-hidden">
      <div className="w-full max-w-[1640px] min-h-[calc(100dvh-var(--mobile-nav-height)-var(--safe-bottom)-20px)] sm:min-h-[calc(100dvh-28px)] lg:h-[calc(100dvh-28px)] flex gap-2.5 sm:gap-3 lg:overflow-hidden">
        {/* Seamless Full-Height Compact Vertical Icon Rail */}
        <aside
          aria-label="Primary sidebar"
          className="hidden sm:flex w-[76px] shrink-0 flex-col items-center pt-1.5 pb-2.5 overflow-y-auto scroll-adaptive"
        >
          {/* macOS traffic light dots */}
          <div className="flex items-center justify-center gap-1.5 mb-2.5 shrink-0" aria-hidden="true">
            <span className="h-2.5 w-2.5 sq-round bg-[#FF5F56]" />
            <span className="h-2.5 w-2.5 sq-round bg-[#FFBD2E]" />
            <span className="h-2.5 w-2.5 sq-round bg-[#27C93F]" />
          </div>

          {/* Brand logo mark */}
          <button
            type="button"
            onClick={() => onModeChange('edit')}
            aria-label="Studio Pastel Home"
            className="mb-2.5 inline-flex items-center justify-center p-1.5 sq-control hover:bg-black/[0.05] dark:hover:bg-white/[0.07] active:scale-95 transition-[transform,background-color] duration-150 shrink-0 cursor-pointer"
          >
            <span className="h-[19px] w-[19px] sq-mini bg-[#F7ACEB] dark:bg-[#F7C6EE] ring-1 ring-black/[0.08] dark:ring-white/10 -rotate-6 block" />
            <span className="h-[19px] w-[19px] sq-mini bg-[#E6F15D] dark:bg-[#EDF485] ring-1 ring-black/[0.08] dark:ring-white/10 -ml-1.5 rotate-6 block" />
          </button>

          {/* Stacked Navigation Items */}
          <nav className="flex flex-col items-center gap-1 w-full px-1 shrink-0" aria-label="Primary sections">
            {NAV_ITEMS.map((item) => {
              const isActive = navSection === item.id;
              const Icon = isActive ? item.activeIcon : item.icon;
              const badgeCount = item.badgeKey === 'duplicates' ? duplicatesCount : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavChange(item.id)}
                  title={item.label}
                  className="group flex flex-col items-center gap-0.5 w-full cursor-pointer active:scale-95 transition-transform duration-100 focus-visible:outline-none"
                >
                  <span
                    className={`relative inline-flex h-8.5 w-8.5 items-center justify-center sq-control transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#141416] dark:text-[#121214] btn-tactile-pink'
                        : 'text-[#60605E] dark:text-[#9C9CA8] group-hover:bg-black/[0.055] dark:group-hover:bg-white/[0.08] group-hover:text-[#141416] dark:group-hover:text-[#F5F5F7]'
                    }`}
                  >
                    {isActive ? (
                      <Icon className="h-[18px] w-[18px]" />
                    ) : (
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                    )}

                    {badgeCount > 0 && (
                      <span
                        className="absolute -top-1 -right-1.5 z-20 inline-flex min-w-[16px] h-[16px] items-center justify-center sq-chip bg-[#F7ACEB] dark:bg-[#F7C6EE] px-1 text-[9.5px] font-bold leading-none text-[#141416] font-tabular ring-2 ring-[#EFEFED] dark:ring-[#070709]"
                        aria-label={`${badgeCount} duplicate sets`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </span>
                  <span
                    className={`text-[10px] leading-[1.15] text-center max-w-[68px] truncate transition-colors duration-150 ${
                      isActive
                        ? 'text-[#141416] dark:text-[#F5F5F7] font-semibold'
                        : 'text-[#646460] dark:text-[#9898A3] group-hover:text-[#141416] dark:group-hover:text-[#F5F5F7]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Bottom Rail: Theme Toggle + Stacked Accounts Dots */}
          <div className="mt-auto pt-4 flex flex-col items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center sq-control text-[#62605C] dark:text-[#9C9CA8] hover:bg-black/[0.055] dark:hover:bg-white/[0.08] hover:text-[#161618] dark:hover:text-[#F5F5F7] active:scale-95 transition-[background-color,color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C6EE]"
            >
              {theme === 'dark' ? (
                <Sun2Icon className="h-[18px] w-[18px] text-[#EDF485]" />
              ) : (
                <MoonStarsIcon className="h-[18px] w-[18px] text-[#161618]" />
              )}
            </button>

            <span className="h-px w-6 bg-black/10 dark:bg-white/10" aria-hidden="true" />

            <div className="flex flex-col items-center gap-1.5" aria-label="Accounts">
              {CREATOR_ACCOUNTS.map((account) => {
                const selected = activeAccountId === account.id;
                return (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => onSelectAccount(account.id)}
                    title={`${account.handle} · ${account.label}`}
                    aria-label={`Filter by ${account.handle}`}
                    className={`inline-flex h-6 w-6 items-center justify-center sq-control cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-90 focus-visible:outline-none ${
                      selected ? 'ring-2 ring-[#161618] dark:ring-[#F5F5F7]' : ''
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 sq-mini block ring-1 ring-black/[0.08] dark:ring-white/10"
                      style={{ backgroundColor: account.dotColor, opacity: 1 }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Column: Clean Contextual Top Bar + Main Workspace */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col gap-2.5 sm:gap-3 lg:overflow-hidden">
          {/* Floating Top Bar (Concentric: 28px -> 9px pad -> 19px track -> 3px pad -> 16px tab) */}
          <header className="h-[56px] sm:h-[60px] shrink-0 sq-topbar surface-topbar px-2 sm:px-3.5 flex items-center justify-between gap-2 sm:gap-3">
            {/* Left: Back Arrow + Contextual Title */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
              <button
                type="button"
                onClick={headerMeta.onBackClick}
                aria-label={headerMeta.backLabel}
                title={headerMeta.backLabel}
                className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center sq-control text-[#161618] dark:text-[#F5F5F7] hover:bg-[#EBEBE8] dark:hover:bg-[#22222A] active:scale-95 transition-[background-color,transform] duration-150 shrink-0 cursor-pointer"
              >
                <ArrowLeftIcon className="h-[18px] w-[18px]" />
              </button>

              <div className="min-w-0 leading-tight flex-1">
                <div className="font-display text-[13.5px] sm:text-[14.5px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7] truncate max-w-[140px] sm:max-w-[230px] lg:max-w-[300px]">
                  {headerMeta.title}
                </div>
                <div className="text-[11px] text-[#62605C] dark:text-[#9898A3] truncate font-tabular hidden xs:block sm:block">
                  {headerMeta.subtitle}
                </div>
              </div>
            </div>

            {/* Center: Contextual Segmented Switcher (Calm stone in Light Mode, deep studio track in Dark) */}
            {isEditorContext && (
              <nav
                aria-label="Workspace modes"
                className="hidden md:flex items-center h-[42px] gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-[3px] shrink-0"
              >
                {MODE_TABS.map((tab) => {
                  const active = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onModeChange(tab.id)}
                      className={`h-full inline-flex items-center justify-center sq-tab px-5 min-w-[82px] text-[13px] leading-none tracking-[-0.005em] whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold btn-tactile-pink'
                          : 'text-[#5A5A57] dark:text-[#D8D8E0] font-medium hover:bg-black/[0.045] dark:hover:bg-white/[0.08] hover:text-[#141416] dark:hover:text-white transition-colors duration-140'
                      }`}
                    >
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}

            {isLibraryContext && (
              <nav
                aria-label="B-roll organizer views"
                className="hidden md:flex items-center h-[42px] gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-[3px] shrink-0"
              >
                {LIBRARY_TABS.map((tab) => {
                  const active = navSection === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onNavChange(tab.id)}
                      className={`h-full inline-flex items-center justify-center gap-1.5 sq-tab px-4.5 min-w-[92px] text-[13px] leading-none tracking-[-0.005em] whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold btn-tactile-pink'
                          : 'text-[#5A5A57] dark:text-[#D8D8E0] font-medium hover:bg-black/[0.045] dark:hover:bg-white/[0.08] hover:text-[#141416] dark:hover:text-white transition-colors duration-140'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {tab.id === 'duplicates' && duplicatesCount > 0 && (
                        <span
                          className={`inline-flex min-w-[17px] h-[17px] items-center justify-center sq-chip px-1 text-[10px] font-bold leading-none font-tabular ${
                            active
                              ? 'bg-[#141416]/15 text-[#141416]'
                              : 'bg-[#F9B4ED] dark:bg-[#F7C6EE]/90 text-[#141416]'
                          }`}
                        >
                          {duplicatesCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            )}

            {isSystemContext && (
              <nav
                aria-label="Design system views"
                className="hidden md:flex items-center h-[42px] gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-[3px] shrink-0"
              >
                {SYSTEM_TABS.map((tab) => {
                  const active = navSection === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onNavChange(tab.id)}
                      className={`h-full inline-flex items-center justify-center sq-tab px-5 min-w-[96px] text-[13px] leading-none tracking-[-0.005em] whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold btn-tactile-pink'
                          : 'text-[#5A5A57] dark:text-[#D8D8E0] font-medium hover:bg-black/[0.045] dark:hover:bg-white/[0.08] hover:text-[#141416] dark:hover:text-white transition-colors duration-140'
                      }`}
                    >
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Right: Theme Toggle (mobile) + Single Primary Pastel-Yellow CTA */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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
                onClick={onPrimaryAction}
                className="inline-flex items-center justify-center gap-1.5 sq-btn bg-[#EAF468] hover:bg-[#E0EB52] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] min-h-[40px] sm:min-h-[36px] px-3 sm:px-4 py-2 text-[12px] sm:text-[12.5px] font-bold text-[#141410] btn-tactile-pastel whitespace-nowrap shrink-0 cursor-pointer"
              >
                {navSection === 'collections' && <AddIcon className="h-3.5 w-3.5" />}
                <span className="max-[360px]:max-w-[92px] max-[360px]:truncate">{ctaLabel}</span>
              </button>
            </div>
          </header>

          {/* Mobile & Tablet Contextual Secondary Tabs (Strictly matches current context) */}
          {(isEditorContext || isLibraryContext || isSystemContext) && (
            <div className="flex md:hidden items-center h-[44px] gap-1 overflow-x-auto no-scrollbar sq-track surface-track bg-[#ECECE8] dark:bg-[#141418] p-[3px] shrink-0">
              {isEditorContext &&
                MODE_TABS.map((tab) => {
                  const active = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onModeChange(tab.id)}
                      className={`h-full flex-1 inline-flex items-center justify-center sq-tab px-4 min-w-[78px] text-[12.5px] leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold btn-tactile-pink'
                          : 'text-[#5A5A57] dark:text-[#D8D8E0] font-medium transition-colors duration-150'
                      }`}
                    >
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              {isLibraryContext &&
                LIBRARY_TABS.map((tab) => {
                  const active = navSection === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onNavChange(tab.id)}
                      className={`h-full flex-1 inline-flex items-center justify-center gap-1.5 sq-tab px-3.5 min-w-[88px] text-[12.5px] leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold btn-tactile-pink'
                          : 'text-[#5A5A57] dark:text-[#D8D8E0] font-medium transition-colors duration-150'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {tab.id === 'duplicates' && duplicatesCount > 0 && (
                        <span className="inline-flex min-w-[16px] h-[16px] items-center justify-center sq-chip bg-black/15 px-1 text-[10px] font-bold font-tabular">
                          {duplicatesCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              {isSystemContext &&
                SYSTEM_TABS.map((tab) => {
                  const active = navSection === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onNavChange(tab.id)}
                      className={`h-full flex-1 inline-flex items-center justify-center sq-tab px-4 min-w-[100px] text-[12.5px] leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold btn-tactile-pink'
                          : 'text-[#5A5A57] dark:text-[#D8D8E0] font-medium transition-colors duration-150'
                      }`}
                    >
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
            </div>
          )}

          <main className="flex-1 min-w-0 min-h-0 flex flex-col lg:overflow-hidden">
            {children}
          </main>
        </div>
      </div>

      {/* Compact Mobile Bottom Navigation Bar (CapCut Mobile-inspired ergonomics) */}
      <nav
        aria-label="Mobile primary navigation"
        className="sm:hidden fixed inset-x-0 bottom-0 z-40 surface-topbar bg-white/95 dark:bg-[#121216]/95 backdrop-blur-md border-t border-black/[0.07] dark:border-white/[0.08] px-1.5 pt-1.5 safe-pb-nav"
      >
        <div className="grid grid-cols-5 items-center gap-0.5 max-w-[520px] mx-auto">
          {MOBILE_PRIMARY_NAV.map((item) => {
            const Icon = item.activeMatch ? item.activeIcon : item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavChange(item.id)}
                className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] sq-control cursor-pointer active:scale-95 transition-transform"
              >
                <span
                  className={`relative inline-flex h-8 w-10 items-center justify-center sq-control transition-colors ${
                    item.activeMatch
                      ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] btn-tactile-pink'
                      : 'text-[#60605E] dark:text-[#9C9CA8]'
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={1.7} />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-0.5 right-0 inline-flex min-w-[15px] h-[15px] items-center justify-center sq-chip bg-[#EDF485] px-1 text-[9px] font-bold text-[#141410] font-tabular">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                <span
                  className={`text-[10px] leading-none truncate max-w-full ${
                    item.activeMatch
                      ? 'font-semibold text-[#141416] dark:text-[#F5F5F7]'
                      : 'text-[#646460] dark:text-[#9898A3]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open all sections menu"
            className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] sq-control cursor-pointer active:scale-95 transition-transform"
          >
            <span className="inline-flex h-8 w-10 items-center justify-center sq-control text-[#60605E] dark:text-[#9C9CA8]">
              <HamburgerMenuIcon className="h-[19px] w-[19px]" />
            </span>
            <span className="text-[10px] leading-none text-[#646460] dark:text-[#9898A3]">More</span>
          </button>
        </div>
      </nav>

      {/* Accessible Mobile Navigation Sheet */}
      <Sheet
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Studio Menu"
        description="Jump to any section, switch theme, or filter by account."
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {NAV_ITEMS.map((item) => {
              const active = navSection === item.id;
              const Icon = active ? item.activeIcon : item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavChange(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`min-h-[68px] flex flex-col items-center justify-center gap-1.5 sq-card p-2 text-center cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-semibold btn-tactile-pink'
                      : 'surface-card bg-[#F4F4F2] dark:bg-[#1C1C23] text-[#141416] dark:text-[#E8E8EE]'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.7} />
                  <span className="text-[11px] leading-tight truncate max-w-full">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="surface-divider-t pt-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Accounts</span>
              <button
                type="button"
                onClick={() => {
                  onToggleTheme();
                  setMobileMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 sq-btn-sm min-h-[38px] px-3 bg-[#F4F4F2] dark:bg-[#1C1C23] text-[12px] font-medium text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
              >
                {theme === 'dark' ? <Sun2Icon className="h-4 w-4 text-[#EDF485]" /> : <MoonStarsIcon className="h-4 w-4" />}
                <span>{theme === 'dark' ? 'Light Mode' : 'Dark Studio'}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {CREATOR_ACCOUNTS.map((account) => {
                const selected = activeAccountId === account.id;
                return (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => {
                      onSelectAccount(account.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`inline-flex items-center gap-2 sq-btn-sm min-h-[40px] px-3 text-[12px] font-medium cursor-pointer ${
                      selected
                        ? 'bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#141416]'
                        : 'bg-[#F4F4F2] dark:bg-[#1C1C23] text-[#141416] dark:text-[#E8E8EE]'
                    }`}
                  >
                    <span
                      className="h-3 w-3 sq-mini ring-1 ring-black/10"
                      style={{ backgroundColor: account.dotColor }}
                    />
                    <span>{account.handle}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
