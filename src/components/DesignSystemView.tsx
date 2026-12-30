import { useState } from 'react';
import { CheckIcon, DownloadMinimalisticIcon, MoonStarsIcon, Sun2Icon } from '@solar-icons/react/bold';
import { CopyIcon } from '@solar-icons/react/linear';
import { AltArrowDownIcon, AltArrowUpIcon } from '@solar-icons/react/outline';
import {
  ClapperboardPlayIcon as ClapperboardOutline,
  FolderFavoriteBookmarkIcon as FolderFavOutline,
  GalleryMinimalisticIcon as GalleryOutline,
  HeartIcon as HeartOutline,
  PlayIcon as PlayOutline,
  SparklesIcon as SparklesOutline,
} from '@solar-icons/react/outline';
import {
  ClapperboardPlayIcon as ClapperboardLinear,
  FolderFavoriteBookmarkIcon as FolderFavLinear,
  GalleryMinimalisticIcon as GalleryLinear,
  HeartIcon as HeartLinear,
  PlayIcon as PlayLinear,
  SparklesIcon as SparklesLinear,
} from '@solar-icons/react/linear';
import {
  ClapperboardPlayIcon as ClapperboardBold,
  FolderFavoriteBookmarkIcon as FolderFavBold,
  GalleryMinimalisticIcon as GalleryBold,
  HeartIcon as HeartBold,
  PlayIcon as PlayBold,
  SparklesIcon as SparklesBold,
  Widget5Icon as Widget5Bold,
} from '@solar-icons/react/bold';
import {
  ColorToken,
  DESIGN_SYSTEM_COLORS,
  PASTEL_SWATCHES,
  SurfaceStyle,
  ThemeMode,
} from '../data/studioData';

interface DesignSystemViewProps {
  theme: ThemeMode;
  surfaceStyle: SurfaceStyle;
  onToggleTheme: () => void;
  onSurfaceChange: (style: SurfaceStyle) => void;
  onOpenComponents?: () => void;
  onToast: (msg: string) => void;
}

const CATEGORIES: ColorToken['category'][] = [
  'Dark Surfaces',
  'Light Mode Shell',
  'Light Surfaces',
  'Pastel Accents',
  'Text & Borders',
];

const RADIUS_ITEMS = [
  { label: 'Timeline Clip', fallback: '8px', squircle: '13px', className: 'sq-clip' },
  { label: 'Buttons & Tabs', fallback: '11px', squircle: '18px', className: 'sq-btn' },
  { label: 'Chat Bubble', fallback: '12px', squircle: '20px', className: 'sq-bubble' },
  { label: 'Icon Tile', fallback: '11px', squircle: '17px', className: 'sq-icon-btn' },
  { label: 'Floating Block', fallback: '20px', squircle: '30px', className: 'sq-block' },
  { label: 'Inspector Card', fallback: '22px', squircle: '34px', className: 'sq-inspector' },
];

const NEXT_LAYOUT_CODE = `// app/layout.tsx (Next.js App Router)
import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Studio Pastel App',
  description: 'Dark/Light Studio + Soft Pastel Bento Design System',
};

const themeInitScript = \`
try {
  var t = localStorage.getItem('studio-theme');
  var s = localStorage.getItem('studio-surface');
  if (t !== 'light') document.documentElement.classList.add('dark');
  document.documentElement.dataset.surface = s === 'outlined' ? 'outlined' : 'borderless';
} catch (e) {}
\`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={\`\${outfit.variable} dark\`}
      data-surface="borderless"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased bg-[var(--bg-page)] text-[var(--ink-page)] selection:bg-[#F7C6EE] selection:text-[#121214]">
        {children}
      </body>
    </html>
  );
}`;

const NEXT_GLOBALS_CODE = `/* app/globals.css (Next.js + Tailwind CSS v4) */
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --font-sans: var(--font-outfit), ui-sans-serif, system-ui, sans-serif;
  --font-display: var(--font-outfit), ui-sans-serif, system-ui, sans-serif;
  --font-body: var(--font-outfit), ui-sans-serif, system-ui, sans-serif;

  --color-pastel-pink: #f7c6ee;
  --color-pastel-pink-hover: #f2b0e5;
  --color-pastel-yellow: #edf485;
  --color-pastel-yellow-hover: #e3ec6b;
  --color-pastel-blue: #b0e0f7;
  --color-pastel-mint: #bde7c8;
  --color-pastel-peach: #fcd5b5;
  --color-pastel-lavender: #dcc9f7;
}

/* Strictly isolated Light vs Dark tokens (zero leak, flat Light Mode) */
:root:not(.dark) {
  color-scheme: light;
  --bg-page: #efefed;
  --ink-page: #141416;
  --surface-block-bg: #ffffff;
  --surface-stage-bg: #f7f7f5;
  --surface-inspector-bg: #ffffff;
  --surface-block-border: transparent;
  --surface-block-shadow: none;
}
:root:not(.dark)[data-surface="outlined"] {
  --surface-block-border: #e2e2dd;
  --surface-block-shadow: none;
}

:root.dark {
  color-scheme: dark;
  --bg-page: #070709;
  --ink-page: #f5f5f7;
  --surface-block-bg: #141418;
  --surface-stage-bg: #0e0e12;
  --surface-inspector-bg: #18181d;
  --surface-block-border: transparent;
  --surface-block-shadow: 0 6px 20px rgba(0, 0, 0, 0.32);
}
:root.dark[data-surface="outlined"] {
  --surface-block-bg: #121216;
  --surface-block-border: #26262e;
  --surface-block-shadow: none;
}

@layer components {
  .surface-block {
    background-color: var(--surface-block-bg);
    border: 1px solid var(--surface-block-border);
    box-shadow: var(--surface-block-shadow);
  }
  .surface-stage {
    background-color: var(--surface-stage-bg);
    border: 1px solid var(--surface-block-border);
  }
  .surface-inspector {
    background-color: var(--surface-inspector-bg);
    border: 1px solid var(--surface-block-border);
  }
}

/* iOS-style continuous squircle corners */
.sq-block { border-radius: 20px; }
.sq-btn   { border-radius: 11px; }
.sq-tab   { border-radius: 10px; }
@supports (corner-shape: squircle) {
  .sq-block { corner-shape: squircle; border-radius: 30px; }
  .sq-btn   { corner-shape: squircle; border-radius: 18px; }
  .sq-tab   { corner-shape: squircle; border-radius: 16px; }
}`;

const NEXT_TOGGLE_CODE = `// components/ThemeSurfaceToggle.tsx (Next.js Client Component)
'use client';

import { useEffect, useState } from 'react';

type Theme = 'dark' | 'light';
type Surface = 'borderless' | 'outlined';

export function ThemeSurfaceToggle() {
  const [theme, setTheme] = useState<Theme>('dark');
  const [surface, setSurface] = useState<Surface>('borderless');

  useEffect(() => {
    const root = document.documentElement;
    setTheme(root.classList.contains('dark') ? 'dark' : 'light');
    setSurface(root.dataset.surface === 'outlined' ? 'outlined' : 'borderless');
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    localStorage.setItem('studio-theme', next);
  };

  const setSurfaceStyle = (next: Surface) => {
    setSurface(next);
    document.documentElement.dataset.surface = next;
    localStorage.setItem('studio-surface', next);
  };

  return (
    <div className="flex items-center gap-2">
      <div className="inline-flex gap-1 sq-tab bg-[#ECEAE4] dark:bg-[#09090C] p-1">
        {(['borderless', 'outlined'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSurfaceStyle(s)}
            className={\`sq-tab px-3 py-1 text-xs font-semibold \${
              surface === s
                ? 'bg-white dark:bg-[#23232B] text-[#161618] dark:text-[#F5F5F7]'
                : 'text-[#62605C] dark:text-[#9C9CA8]'
            }\`}
          >
            {s === 'borderless' ? 'Borderless' : 'Outlined'}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={toggleTheme}
        className="sq-btn bg-[#EDF485] px-3 py-1.5 text-xs font-bold text-[#121214]"
      >
        {theme === 'dark' ? 'Light' : 'Dark'}
      </button>
    </div>
  );
}`;

const NEXT_ICONS_CODE = `// Install: npm install @solar-icons/react
// Per-style single-tone tree-shakable imports (Outline, Linear, Bold)

import { MagnifierIcon, ArrowLeftIcon } from '@solar-icons/react/outline';
import { Folder2Icon, ClapperboardPlayIcon } from '@solar-icons/react/linear';
import {
  ClapperboardPlayIcon as ClapperboardBold,
  PlayIcon,
  PauseIcon,
  CheckIcon,
  HeartIcon,
} from '@solar-icons/react/bold';

export function NavTileExample({ active }: { active: boolean }) {
  return (
    <span
      className={\`inline-flex h-9 w-9 items-center justify-center sq-icon-btn \${
        active
          ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#141416]'
          : 'text-[#60605E] dark:text-[#9C9CA8]'
      }\`}
    >
      {active ? (
        <ClapperboardBold className="h-[18px] w-[18px]" />
      ) : (
        <ClapperboardPlayIcon className="h-[18px] w-[18px]" strokeWidth={1.7} />
      )}
    </span>
  );
}

/* Attribution: Solar Icons by 480 Design (CC BY 4.0) */`;

const ICON_STYLE_ROWS = [
  {
    id: 'outline',
    name: 'Outline',
    importPath: '@solar-icons/react/outline',
    badge: 'Resting & Utility',
    badgeClass: 'bg-[#E9E9E4] dark:bg-[#23232B] text-[#141416] dark:text-[#E4E4EC]',
    usage: 'Search bars, back arrows, clear actions, code toggles, and resting hearts.',
    icons: [
      { label: 'Collections', node: <FolderFavOutline className="h-5 w-5" /> },
      { label: 'Editor', node: <ClapperboardOutline className="h-5 w-5" /> },
      { label: 'Cover', node: <GalleryOutline className="h-5 w-5" /> },
      { label: 'Favorite', node: <HeartOutline className="h-5 w-5" /> },
      { label: 'Sparkles', node: <SparklesOutline className="h-5 w-5" /> },
      { label: 'Play', node: <PlayOutline className="h-5 w-5" /> },
    ],
  },
  {
    id: 'linear',
    name: 'Linear',
    importPath: '@solar-icons/react/linear',
    badge: 'Calm Navigation',
    badgeClass: 'bg-[#CFEAF9] dark:bg-[#1E2E3B] text-[#141416] dark:text-[#B0E0F7]',
    usage: 'Inactive sidebar navigation tiles, secondary controls, split, copy, and metadata.',
    icons: [
      { label: 'Collections', node: <FolderFavLinear className="h-5 w-5" strokeWidth={1.7} /> },
      { label: 'Editor', node: <ClapperboardLinear className="h-5 w-5" strokeWidth={1.7} /> },
      { label: 'Cover', node: <GalleryLinear className="h-5 w-5" strokeWidth={1.7} /> },
      { label: 'Favorite', node: <HeartLinear className="h-5 w-5" strokeWidth={1.7} /> },
      { label: 'Sparkles', node: <SparklesLinear className="h-5 w-5" strokeWidth={1.7} /> },
      { label: 'Play', node: <PlayLinear className="h-5 w-5" strokeWidth={1.7} /> },
    ],
  },
  {
    id: 'bold',
    name: 'Bold',
    importPath: '@solar-icons/react/bold',
    badge: 'Active & Actions',
    badgeClass: 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#141416]',
    usage: 'Active rail tiles, solid controls, Play/Pause, Send, Check, Plus, Theme switch, and liked Hearts.',
    icons: [
      { label: 'Collections', node: <FolderFavBold className="h-5 w-5" /> },
      { label: 'Editor', node: <ClapperboardBold className="h-5 w-5" /> },
      { label: 'Cover', node: <GalleryBold className="h-5 w-5" /> },
      { label: 'Favorite', node: <HeartBold className="h-5 w-5" /> },
      { label: 'Sparkles', node: <SparklesBold className="h-5 w-5" /> },
      { label: 'Play', node: <PlayBold className="h-5 w-5" /> },
    ],
  },
] as const;

type CodeTab = 'layout' | 'globals' | 'toggle' | 'icons';

export function DesignSystemView({
  theme,
  surfaceStyle,
  onToggleTheme,
  onSurfaceChange,
  onOpenComponents,
  onToast,
}: DesignSystemViewProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [codeTab, setCodeTab] = useState<CodeTab>('layout');
  const [showCode, setShowCode] = useState<boolean>(false);
  const [codeCopied, setCodeCopied] = useState<boolean>(false);

  const activeCode =
    codeTab === 'layout'
      ? NEXT_LAYOUT_CODE
      : codeTab === 'globals'
        ? NEXT_GLOBALS_CODE
        : codeTab === 'toggle'
          ? NEXT_TOGGLE_CODE
          : NEXT_ICONS_CODE;

  const copyText = async (text: string, toastLabel: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    onToast(toastLabel);
  };

  const handleSwatchCopy = (hex: string) => {
    setCopiedHex(hex);
    void copyText(hex, `Copied ${hex}`);
    window.setTimeout(() => setCopiedHex((curr) => (curr === hex ? null : curr)), 1200);
  };

  const handleCopyCode = () => {
    setCodeCopied(true);
    const label =
      codeTab === 'layout'
        ? 'app/layout.tsx'
        : codeTab === 'globals'
          ? 'app/globals.css'
          : codeTab === 'toggle'
            ? 'ThemeSurfaceToggle.tsx'
            : 'SolarIcons.tsx';
    void copyText(activeCode, `Copied ${label}`);
    window.setTimeout(() => setCodeCopied(false), 1400);
  };

  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive pr-0.5 pb-6">
      <div className="max-w-[1260px] mx-auto space-y-3">
        {/* Intro Header */}
        <header className="sq-block surface-block p-6 sm:p-7 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-[26px] sm:text-[32px] font-bold tracking-[-0.025em] text-[#161618] dark:text-[#F5F5F7] leading-tight">
              Studio Pastel Design System
            </h1>
            <p className="mt-2 text-[14px] text-[#62605C] dark:text-[#9898A3] leading-relaxed">
              Cohesive Dark Studio &amp; Light Mode palettes, switchable Borderless / Outlined
              surfaces, Outfit typography, iOS squircles, and ready-to-drop Next.js App Router exports.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {onOpenComponents && (
              <button
                type="button"
                onClick={onOpenComponents}
                className="btn-tactile-pastel inline-flex items-center gap-2 sq-btn bg-[#EAF468] hover:bg-[#E0EB52] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] px-3.5 py-2 text-[12px] font-bold text-[#141416] cursor-pointer"
              >
                <Widget5Bold className="h-4 w-4" />
                <span>Browse Components</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              className="btn-tactile-soft inline-flex items-center gap-2 sq-btn surface-track bg-[#F3F2ED] dark:bg-[#1E1E25] hover:bg-[#E6E4DE] dark:hover:bg-[#282832] px-3.5 py-2 text-[12px] font-semibold text-[#161618] dark:text-[#F5F5F7] cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun2Icon className="h-4 w-4 text-[#EDF485]" />
                  <span>Preview Light Mode</span>
                </>
              ) : (
                <>
                  <MoonStarsIcon className="h-4 w-4 text-[#121214]" />
                  <span>Preview Dark Studio</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-1.5">
              {PASTEL_SWATCHES.map((s) => (
                <button
                  key={s.hex}
                  type="button"
                  onClick={() => handleSwatchCopy(s.hex)}
                  className="h-7 w-7 sq-swatch border border-black/10 dark:border-white/15 hover:scale-105 transition-transform cursor-pointer"
                  style={{ backgroundColor: s.hex }}
                  title={`${s.name} · ${s.hex}`}
                />
              ))}
            </div>
          </div>
        </header>

        {/* Next.js App Router Export Section (Prominent & Copy-Paste Ready) */}
        <section className="sq-block surface-block p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7]">
                Next.js Export (App Router + Tailwind v4)
              </h2>
              <p className="mt-1 text-[13px] text-[#62605C] dark:text-[#9898A3]">
                Drop-in snippets loading <strong className="font-semibold text-[#161618] dark:text-[#F5F5F7]">Outfit</strong> via{' '}
                <code className="font-mono text-[12px]">next/font/google</code> with isolated Dark/Light &amp; Borderless/Outlined tokens.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 sq-track surface-track bg-[#ECEAE4] dark:bg-[#09090C] p-1">
                {(
                  [
                    { id: 'layout', label: 'app/layout.tsx' },
                    { id: 'globals', label: 'app/globals.css' },
                    { id: 'toggle', label: 'ThemeSurfaceToggle.tsx' },
                    { id: 'icons', label: 'SolarIcons.tsx' },
                  ] as const
                ).map((tab) => {
                  const active = codeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCodeTab(tab.id)}
                      className={`sq-tab px-3 py-1.5 text-[11.5px] font-semibold whitespace-nowrap cursor-pointer ${
                        active
                          ? 'btn-tactile-pink bg-[#F7C6EE] text-[#121214]'
                          : 'text-[#4A4A55] dark:text-[#D5D2CA] hover:text-[#121214] dark:hover:text-white transition-colors'
                      }`}
                    >
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowCode((v) => !v)}
                aria-expanded={showCode}
                className="btn-tactile-soft inline-flex items-center gap-1.5 sq-btn surface-track bg-[#F3F2ED] dark:bg-[#1E1E25] hover:bg-[#E5E3DD] dark:hover:bg-[#282832] px-3.5 py-2 text-[12px] font-semibold text-[#161618] dark:text-[#F5F5F7] whitespace-nowrap cursor-pointer"
              >
                {showCode ? (
                  <>
                    <AltArrowUpIcon className="h-3.5 w-3.5" />
                    <span>Hide code</span>
                  </>
                ) : (
                  <>
                    <AltArrowDownIcon className="h-3.5 w-3.5" />
                    <span>Show code</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyCode}
                className="btn-tactile-pastel inline-flex items-center gap-1.5 sq-btn bg-[#E9F36F] hover:bg-[#DFEB56] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] px-4 py-2 text-[12px] font-bold text-[#121214] whitespace-nowrap cursor-pointer"
              >
                {codeCopied ? <CheckIcon className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" strokeWidth={1.9} />}
                <span>{codeCopied ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>
          </div>

          {showCode && (
            <pre className="sq-card surface-card bg-[#F5F4F0] dark:bg-[#0A0A0D] p-5 overflow-x-auto text-[12px] leading-[1.6] font-mono text-[#1E1E24] dark:text-[#E4E4EC] scroll-adaptive">
              <code>{activeCode}</code>
            </pre>
          )}
        </section>

        {/* Surface Styles Comparison */}
        <section className="sq-block surface-block p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7]">
                Surface Styles (Borderless vs Outlined)
              </h2>
              <p className="mt-1 text-[13px] text-[#62605C] dark:text-[#9898A3]">
                Switch live between calm tonal surfaces and crisp 1px hairlines across both Dark Studio and Light Mode.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 sq-track surface-track bg-[#ECEAE4] dark:bg-[#09090C] p-1">
              {(
                [
                  { id: 'borderless', label: 'Borderless' },
                  { id: 'outlined', label: 'Outlined' },
                ] as const
              ).map((opt) => {
                const active = surfaceStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSurfaceChange(opt.id)}
                    className={`sq-tab px-4 py-1.5 text-[12px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'btn-tactile-pink bg-[#F7C6EE] text-[#121214]'
                        : 'text-[#4A4A55] dark:text-[#D5D2CA] hover:text-[#121214] dark:hover:text-white'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onSurfaceChange('borderless')}
              className={`text-left sq-card bg-[#F3F2ED] dark:bg-[#070709] p-4 space-y-3 cursor-pointer ${
                surfaceStyle === 'borderless' ? 'ring-2 ring-[#F7C6EE]' : 'hover:ring-1 hover:ring-black/10 dark:hover:ring-white/15'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[13.5px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                  Borderless
                </span>
                <span
                  className={`sq-chip px-2 py-0.5 text-[10.5px] font-bold ${
                    surfaceStyle === 'borderless'
                      ? 'bg-[#EDF485] text-[#121214]'
                      : 'bg-white/75 dark:bg-white/10 text-[#62605C] dark:text-[#9898A3]'
                  }`}
                >
                  {surfaceStyle === 'borderless' ? 'Active' : 'Default'}
                </span>
              </div>
              <div className="grid grid-cols-[1fr_1.1fr_0.9fr] gap-2">
                <div className="sq-control bg-white dark:bg-[#141418] p-2.5 space-y-1.5 shadow-sm">
                  <div className="h-2 w-10 sq-mini bg-[#E6E4DE] dark:bg-[#26262E]" />
                  <div className="h-4 w-full sq-mini bg-[#F7C6EE]" />
                  <div className="h-3 w-4/5 sq-mini bg-[#F1F1F5] dark:bg-[#1E1E25]" />
                </div>
                <div className="sq-control bg-[#ECEAE4] dark:bg-[#0E0E12] p-2 flex items-center justify-center">
                  <div className="h-14 w-9 sq-mini bg-[#1A1A1E]" />
                </div>
                <div className="sq-control bg-white dark:bg-[#18181D] p-2.5 space-y-1.5 shadow-sm">
                  <div className="h-2 w-8 sq-mini bg-[#E3E0D9] dark:bg-[#2A2A34]" />
                  <div className="h-3 w-full sq-mini bg-[#EDF485]" />
                  <div className="h-2.5 w-3/4 sq-mini bg-[#F4F4F6] dark:bg-[#23232B]" />
                </div>
              </div>
              <p className="text-[11.5px] text-[#62605C] dark:text-[#9898A3]">
                Soft tonal separation without resting hairline borders.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onSurfaceChange('outlined')}
              className={`text-left sq-card bg-[#F7F6F2] dark:bg-[#08080A] border border-[#E5E3DD] dark:border-[#26262E] p-4 space-y-3 cursor-pointer ${
                surfaceStyle === 'outlined' ? 'ring-2 ring-[#F7C6EE]' : 'hover:ring-1 hover:ring-black/10 dark:hover:ring-white/15'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[13.5px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                  Outlined
                </span>
                <span
                  className={`sq-chip px-2 py-0.5 text-[10.5px] font-bold ${
                    surfaceStyle === 'outlined'
                      ? 'bg-[#EDF485] text-[#121214]'
                      : 'bg-white/75 dark:bg-white/10 text-[#62605C] dark:text-[#9898A3]'
                  }`}
                >
                  {surfaceStyle === 'outlined' ? 'Active' : '1px hairline'}
                </span>
              </div>
              <div className="grid grid-cols-[1fr_1.1fr_0.9fr] gap-2">
                <div className="sq-control bg-white dark:bg-[#121216] border border-[#E5E3DD] dark:border-[#26262E] p-2.5 space-y-1.5">
                  <div className="h-2 w-10 sq-mini bg-[#E6E4DE] dark:bg-[#26262E]" />
                  <div className="h-4 w-full sq-mini bg-[#F7C6EE]" />
                  <div className="h-3 w-4/5 sq-mini bg-[#F1F1F5] dark:bg-[#1E1E25]" />
                </div>
                <div className="sq-control bg-[#F1EFEA] dark:bg-[#0D0D11] border border-[#E2DFD8] dark:border-[#222229] p-2 flex items-center justify-center">
                  <div className="h-14 w-9 sq-mini bg-[#1A1A1E] border border-black/10 dark:border-[#2C2C36]" />
                </div>
                <div className="sq-control bg-white dark:bg-[#17171C] border border-[#DEDBD4] dark:border-[#2C2C36] p-2.5 space-y-1.5">
                  <div className="h-2 w-8 sq-mini bg-[#E3E0D9] dark:bg-[#2A2A34]" />
                  <div className="h-3 w-full sq-mini bg-[#EDF485]" />
                  <div className="h-2.5 w-3/4 sq-mini bg-[#F4F4F6] dark:bg-[#23232B]" />
                </div>
              </div>
              <p className="text-[11.5px] text-[#62605C] dark:text-[#9898A3]">
                Crisp 1px structural outlines framing every floating block.
              </p>
            </button>
          </div>
        </section>

        {/* Color Tokens */}
        <section className="sq-block surface-block p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7]">
              Color Tokens (Light &amp; Dark)
            </h2>
            <p className="mt-1 text-[13px] text-[#62605C] dark:text-[#9898A3]">
              Currently viewing <strong className="font-semibold text-[#161618] dark:text-[#F5F5F7]">{theme === 'dark' ? 'Dark Studio' : 'Light Mode'}</strong>. Click any swatch to copy its hex value.
            </p>
          </div>

          <div className="space-y-6">
            {CATEGORIES.map((category) => {
              const items = DESIGN_SYSTEM_COLORS.filter((c) => c.category === category);
              const isHighlighted =
                (theme === 'dark' && category === 'Dark Surfaces') ||
                (theme === 'light' && category === 'Light Mode Shell');
              return (
                <div key={category} className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-[12.5px] font-semibold text-[#3A3A44] dark:text-[#D0D0DC]">
                      {category}
                    </h3>
                    {isHighlighted && (
                      <span className="sq-chip bg-[#EDF485] px-2 py-0.5 text-[10px] font-bold text-[#121214]">
                        Active theme
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                    {items.map((token) => {
                      const isCopied = copiedHex === token.hex;
                      return (
                        <button
                          key={token.variable}
                          type="button"
                          onClick={() => handleSwatchCopy(token.hex)}
                          className="group text-left sq-card surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] hover:bg-[#ECEAE4] dark:hover:bg-[#23232C] p-2.5 flex items-center gap-3 cursor-pointer"
                        >
                          <div
                            className="h-12 w-12 sq-control shrink-0 border border-black/10 dark:border-white/10 flex items-center justify-center"
                            style={{ backgroundColor: token.hex }}
                          >
                            {isCopied ? (
                              <CheckIcon className={`h-4 w-4 ${token.darkText ? 'text-[#121214]' : 'text-white'}`} />
                            ) : (
                              <CopyIcon className={`h-3.5 w-3.5 opacity-0 group-hover:opacity-80 ${token.darkText ? 'text-[#121214]' : 'text-white'}`} strokeWidth={1.8} />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-[12.5px] font-semibold text-[#161618] dark:text-[#F5F5F7] truncate">
                                {token.name}
                              </span>
                              <span className="font-mono text-[11px] text-[#62605C] dark:text-[#9898A3] shrink-0">
                                {isCopied ? 'Copied' : token.hex}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#62605C] dark:text-[#9898A3] truncate">
                              {token.role}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Typography & Continuous Corners */}
        <section className="sq-block surface-block p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7]">
            Typography Scale (Outfit)
          </h2>
          <div className="sq-card surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] surface-divide-y">
            {[
              { role: 'Display Title', spec: 'Outfit · 24px / 700', node: <span className="font-display text-[24px] font-bold tracking-[-0.025em] text-[#161618] dark:text-[#F5F5F7]">Your first edit is ready</span> },
              { role: 'Header Title', spec: 'Outfit · 15px / 600', node: <span className="font-display text-[15px] font-semibold text-[#161618] dark:text-[#F5F5F7]">5 ways i use AI as a content creator</span> },
              { role: 'Body Copy', spec: 'Outfit · 13.5px / 400', node: <span className="text-[13.5px] text-[#3A3A44] dark:text-[#C8C8D4]">It follows your FlyteSocial reel cleanly.</span> },
              { role: 'Button Label', spec: 'Outfit · 12px / 600', node: <span className="inline-block sq-btn-sm bg-[#F7C6EE] px-3.5 py-1.5 text-[12px] font-semibold text-[#121214]">Choose a cover</span> },
              { role: 'Tabular Time', spec: 'Outfit · tabular-nums', node: <span className="font-tabular text-[12.5px] font-medium text-[#161618] dark:text-[#F5F5F7]">0:00 / 0:38 · 0:03 · 0:11 · 0:18</span> },
            ].map((row) => (
              <div key={row.role} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="sm:w-[210px] shrink-0">
                  <div className="text-[12.5px] font-semibold text-[#161618] dark:text-[#F5F5F7]">{row.role}</div>
                  <div className="text-[11px] text-[#62605C] dark:text-[#9898A3] font-mono">{row.spec}</div>
                </div>
                <div className="flex-1 sm:text-right">{row.node}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Official Icon Family: Solar Icons */}
        <section className="sq-block surface-block p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7]">
                  Iconography (Solar Icons)
                </h2>
                <span className="sq-chip bg-[#F9B4ED] dark:bg-[#F7C6EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#141416]">
                  3 single-tone styles
                </span>
              </div>
              <p className="mt-1 text-[13px] text-[#62605C] dark:text-[#9898A3]">
                Tree-shakable single-tone imports from{' '}
                <code className="font-mono text-[12px] text-[#161618] dark:text-[#F5F5F7]">@solar-icons/react</code>{' '}
                using Outline, Linear, and Bold only—matched to Outfit geometry and continuous squircle corners.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setCodeTab('icons');
                setShowCode(true);
                void copyText(NEXT_ICONS_CODE, 'Copied Solar Icons setup');
              }}
              className="btn-tactile-soft inline-flex items-center gap-1.5 sq-btn surface-track bg-[#F3F2ED] dark:bg-[#1E1E25] hover:bg-[#E6E4DE] dark:hover:bg-[#282832] px-3.5 py-2 text-[12px] font-semibold text-[#161618] dark:text-[#F5F5F7] cursor-pointer"
            >
              <CopyIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Copy Next.js icon setup</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {ICON_STYLE_ROWS.map((row) => (
              <div
                key={row.id}
                className="sq-in-block-lg surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] p-4 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-[14.5px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                      {row.name}
                    </div>
                    <code className="font-mono text-[10.5px] text-[#62605C] dark:text-[#9898A3]">
                      {row.importPath}
                    </code>
                  </div>
                  <span className={`sq-chip px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${row.badgeClass}`}>
                    {row.badge}
                  </span>
                </div>

                <div className="grid grid-cols-6 gap-2">
                  {row.icons.map((item) => (
                    <div
                      key={`${row.id}-${item.label}`}
                      title={`${row.name} · ${item.label}`}
                      className={`h-11 sq-in-card-sm flex items-center justify-center ${
                        row.id === 'bold'
                          ? 'bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#121214]'
                          : 'bg-white dark:bg-[#141418] text-[#141416] dark:text-[#F5F5F7]'
                      }`}
                    >
                      {item.node}
                    </div>
                  ))}
                </div>

                <p className="text-[12px] text-[#62605C] dark:text-[#9898A3] leading-snug">
                  {row.usage}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-3 surface-divider-t flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#62605C] dark:text-[#9898A3]">
            <span>
              Attribution: <strong className="font-semibold text-[#161618] dark:text-[#F5F5F7]">Solar Icons</strong> by{' '}
              <strong className="font-semibold text-[#161618] dark:text-[#F5F5F7]">480 Design</strong>, licensed under{' '}
              <span className="font-mono font-semibold text-[#161618] dark:text-[#F5F5F7]">CC BY 4.0</span>.
            </span>
            <span className="font-mono text-[11px]">Single-tone only · Outline / Linear / Bold</span>
          </div>
        </section>

        {/* Silky Matte Tactile Keys */}
        <section className="sq-block surface-block p-5 sm:p-6 space-y-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7]">
              Silky Matte Tactile Keys
            </h2>
            <p className="mt-1 text-[13px] text-[#62605C] dark:text-[#9898A3]">
              Near-flat matte buttons with whisper-soft top-down nuance, clean single-tone ink, and a gentle press response. Outer floating layout cards remain completely flat in Light Mode.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="sq-in-block-lg surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[14px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                  Resting (Silky Matte)
                </span>
                <span className="sq-chip bg-[#EAF468] dark:bg-[#EDF485] px-2 py-0.5 text-[10px] font-bold text-[#141410]">
                  Subtle top-down softness
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onToast('Press any button to feel the gentle inward response')}
                  className="btn-tactile-pastel inline-flex items-center gap-1.5 sq-btn bg-[#EAF468] dark:bg-[#EDF485] px-4 py-2 text-[12.5px] font-bold text-[#141410] cursor-pointer"
                >
                  <DownloadMinimalisticIcon className="h-3.5 w-3.5" />
                  <span>Download MP4</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToast('Pastel-pink key with crisp plum ink')}
                  className="btn-tactile-pink sq-btn bg-[#F9B4ED] dark:bg-[#F7C6EE] px-4 py-2 text-[12.5px] font-bold text-[#160C15] cursor-pointer"
                >
                  <span>Choose cover</span>
                </button>
                <button
                  type="button"
                  className="btn-tactile-dark sq-btn bg-[#141416] dark:bg-[#F5F5F7] px-4 py-2 text-[12.5px] font-semibold text-white dark:text-[#121216] cursor-pointer"
                >
                  <span>See it</span>
                </button>
                <button
                  type="button"
                  className="btn-tactile-soft sq-btn bg-white dark:bg-[#23232B] px-4 py-2 text-[12.5px] font-medium text-[#161618] dark:text-[#F2F2F6] cursor-pointer"
                >
                  <span>Split</span>
                </button>
              </div>
            </div>

            <div className="sq-in-block-lg surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[14px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                  Pressed (Gentle Inset)
                </span>
                <span className="sq-chip bg-[#E9E9E4] dark:bg-[#262630] px-2 py-0.5 text-[10px] font-bold text-[#141416] dark:text-[#E4E4EC]">
                  Clean inward sink
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="btn-tactile-pastel btn-tactile-pressed inline-flex items-center gap-1.5 sq-btn bg-[#DFE95A] dark:bg-[#DCE46C] px-4 py-2 text-[12.5px] font-bold text-[#141410]">
                  <DownloadMinimalisticIcon className="h-3.5 w-3.5" />
                  <span>Download MP4</span>
                </span>
                <span className="btn-tactile-pink btn-tactile-pressed inline-flex sq-btn bg-[#EFA3E2] dark:bg-[#E7B5DF] px-4 py-2 text-[12.5px] font-bold text-[#160C15]">
                  <span>Choose cover</span>
                </span>
                <span className="btn-tactile-dark btn-tactile-pressed inline-flex sq-btn bg-[#0E0E10] dark:bg-[#E2E2E6] px-4 py-2 text-[12.5px] font-semibold text-white dark:text-[#121216]">
                  <span>See it</span>
                </span>
                <span className="btn-tactile-soft btn-tactile-pressed inline-flex sq-btn bg-[#E7E7E3] dark:bg-[#1A1A21] px-4 py-2 text-[12.5px] font-medium text-[#161618] dark:text-[#F2F2F6]">
                  <span>Split</span>
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sq-in-block-md surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[12.5px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                  Yellow Primary CTA
                </span>
                <span className="btn-tactile-pastel sq-chip bg-[#EAF468] dark:bg-[#EDF485] px-2 py-0.5 text-[10px] font-bold">
                  <span>Aa</span>
                </span>
              </div>
              <p className="text-[11.5px] text-[#62605C] dark:text-[#9898A3]">
                Reserved for primary actions with crisp #141410 ink and calm matte warmth.
              </p>
            </div>

            <div className="sq-in-block-md surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[12.5px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                  Pink Active Key
                </span>
                <span className="btn-tactile-pink sq-chip bg-[#F9B4ED] dark:bg-[#F7C6EE] px-2 py-0.5 text-[10px] font-bold">
                  <span>Aa</span>
                </span>
              </div>
              <p className="text-[11.5px] text-[#62605C] dark:text-[#9898A3]">
                Active segmented tabs and selected highlights with crisp #160C15 ink.
              </p>
            </div>

            <div className="sq-in-block-md surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[12.5px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                  Dark / Pearl Key
                </span>
                <span className="btn-tactile-dark sq-chip bg-[#141416] dark:bg-[#F5F5F7] px-2 py-0.5 text-[10px] font-bold">
                  <span>Aa</span>
                </span>
              </div>
              <p className="text-[11.5px] text-[#62605C] dark:text-[#9898A3]">
                Crisp white on charcoal in Light Mode; deep #121216 ink on matte pearl in Dark.
              </p>
            </div>

            <div className="sq-in-block-md surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[12.5px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                  Soft Secondary
                </span>
                <span className="btn-tactile-soft sq-chip bg-white dark:bg-[#23232B] px-2 py-0.5 text-[10px] font-bold">
                  <span>Aa</span>
                </span>
              </div>
              <p className="text-[11.5px] text-[#62605C] dark:text-[#9898A3]">
                Quiet neutral surface in Light Mode; calm dark slate with #F2F2F6 ink in Dark.
              </p>
            </div>
          </div>
        </section>

        {/* Continuous Corners & Concentric Nesting */}
        <section className="sq-block surface-block p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7]">
                Continuous &amp; Concentric Corners
              </h2>
              <p className="mt-1 text-[13px] text-[#62605C] dark:text-[#9898A3]">
                Every nested corner follows <code className="font-mono text-[12px] text-[#161618] dark:text-[#F5F5F7]">inner = outer − padding</code> so gaps stay even all the way around.
              </p>
            </div>
            <span className="sq-chip bg-[#F5F4F0] dark:bg-[#1E1E25] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#161618] dark:text-[#E4E4EC]">
              corner-shape: squircle
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="sq-in-block-lg surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] p-4 space-y-3">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-display font-semibold text-[#161618] dark:text-[#F5F5F7]">
                  Top Bar → Track → Tab
                </span>
                <span className="font-mono text-[11px] text-[#62605C] dark:text-[#9898A3]">
                  28px → 19px → 16px
                </span>
              </div>
              <div className="sq-topbar bg-white dark:bg-[#141418] p-[9px] flex items-center justify-center ring-1 ring-[#E18ED2]/45 dark:ring-[#F7C6EE]/30">
                <div className="inline-flex h-[42px] items-center gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-[3px]">
                  <span className="btn-tactile-pink inline-flex h-full items-center sq-tab bg-[#F9B4ED] dark:bg-[#F7C6EE] px-4 text-[12.5px] font-bold text-[#160C15]">
                    <span>Edit</span>
                  </span>
                  <span className="inline-flex h-full items-center sq-tab px-4 text-[12.5px] font-medium text-[#5A5A57] dark:text-[#D8D8E0]">
                    Cover
                  </span>
                  <span className="inline-flex h-full items-center sq-tab px-4 text-[12.5px] font-medium text-[#5A5A57] dark:text-[#D8D8E0]">
                    Export
                  </span>
                </div>
              </div>
              <div className="flex justify-between font-mono text-[10.5px] text-[#62605C] dark:text-[#9898A3]">
                <span>Outer 28px · 9px pad</span>
                <span>Track 19px · 3px pad</span>
                <span>Tab 16px</span>
              </div>
            </div>

            <div className="sq-in-block-lg surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] p-4 space-y-3">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-display font-semibold text-[#161618] dark:text-[#F5F5F7]">
                  Outer Block → Inner Row
                </span>
                <span className="font-mono text-[11px] text-[#62605C] dark:text-[#9898A3]">
                  30px → 18px
                </span>
              </div>
              <div className="sq-block bg-white dark:bg-[#141418] p-[12px] space-y-1.5 ring-1 ring-[#E18ED2]/45 dark:ring-[#F7C6EE]/30">
                <div className="sq-in-block-md bg-[#F9B4ED] dark:bg-[#F7C6EE] px-3 py-2 text-[12px] font-semibold text-[#141416]">
                  0:00 — Active nested highlight row
                </div>
                <div className="sq-in-block-md bg-[#F4F4F2] dark:bg-[#1E1E25] px-3 py-2 text-[12px] text-[#62605C] dark:text-[#9898A3]">
                  0:03 — Even concentric corner gap (12px)
                </div>
              </div>
              <div className="flex justify-between font-mono text-[10.5px] text-[#62605C] dark:text-[#9898A3]">
                <span>Outer 30px · 12px pad</span>
                <span>30 − 12 = 18px inner</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {RADIUS_ITEMS.map((item) => (
              <div key={item.label} className="sq-in-block-lg surface-card bg-[#F5F4F0] dark:bg-[#1B1B22] p-4 flex flex-col items-center text-center gap-2.5">
                <div className={`h-14 w-full bg-white dark:bg-[#141418] border border-[#E18ED2]/75 dark:border-[#F7C6EE]/65 flex flex-col items-center justify-center font-mono ${item.className}`}>
                  <span className="text-[12px] font-semibold text-[#B84EA6] dark:text-[#F7C6EE]">{item.squircle}</span>
                  <span className="text-[9.5px] text-[#62605C] dark:text-[#9898A3]">{item.fallback}</span>
                </div>
                <div className="text-[12px] font-medium text-[#3A3A44] dark:text-[#C8C8D4]">{item.label}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
