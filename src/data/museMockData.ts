import type { BrollClip, DuplicateGroup } from './studioData';
import { INITIAL_BROLL_CLIPS, INITIAL_DUPLICATES } from './studioData';
import type { MediaSource, SourceHistoryEntry, DownloadState } from '../components/ds/Sources';
import type { CreativeReference } from '../components/ds/Inspiration';
import type { CreativeAssetItem } from '../components/ds/CreativeAssets';
import type { BrandColorSpec, LogoVariantId } from '../components/ds/Brand';
import type { ApprovalStatus, CreativeVersionEntry } from '../components/ds/CreativeShared';
import type { NotificationItem } from '../components/ds/Overlays';
import type { TaskItem } from '../components/ds/Tasks';

/* --------------------------------------------------------------------------
 * Muse Space Mock Data & Demo Environment (Frontend Only — Stable IDs)
 * Kept cleanly separated from UI components so real services can replace it.
 * -------------------------------------------------------------------------- */

export interface DemoDownloadJob {
  id: string;
  title: string;
  url: string;
  quality: string;
  format: string;
  size: string;
  progress: number;
  state: DownloadState;
  speed?: string;
  eta?: string;
  errorReason?: string;
  createdAt: string;
}

export interface DemoInspirationBoard {
  id: string;
  title: string;
  description: string;
  items: CreativeReference[];
}

export interface DemoBrandIssue {
  id: string;
  title: string;
  detail: string;
  suggestion: string;
  confidence: number;
  status: ApprovalStatus;
}

export interface DemoBrandProfile {
  id: string;
  name: string;
  tagline: string;
  voiceSummary: string;
  audience: string;
  version: string;
  updated: string;
  status: ApprovalStatus;
  logoVariant: LogoVariantId;
  colors: BrandColorSpec[];
  issues: DemoBrandIssue[];
  versions: CreativeVersionEntry[];
}

export type AiContextDomain =
  | 'media-analysis'
  | 'reference-analysis'
  | 'asset-discovery'
  | 'brand-review'
  | 'creative-planning';

export interface MockAiResult {
  id: string;
  domain: AiContextDomain;
  prompt: string;
  headline: string;
  summary: string;
  recommendationTitle: string;
  recommendationDetail: string;
  confidence: number;
  beforeLabel: string;
  beforeText: string;
  afterLabel: string;
  afterText: string;
  decisionTitle: string;
  decisionSummary: string;
  status: ApprovalStatus;
}

export const INITIAL_MEDIA_SOURCES: MediaSource[] = [
  {
    id: 'src-studio',
    name: 'Studio Camera Roll',
    type: 'Local Capture (Demo)',
    url: 'https://studio.musespace.local/captures',
    status: 'online',
    lastSynced: '4m ago',
    itemCount: 6,
  },
  {
    id: 'src-youtube',
    name: 'YouTube Reference Feed',
    type: 'Web Stream (Demo)',
    url: 'https://youtube.com/@musespace',
    status: 'degraded',
    lastSynced: '2h ago',
    itemCount: 14,
  },
  {
    id: 'src-nas',
    name: 'Desktop Archive Volume',
    type: 'PC Companion (Disconnected)',
    url: 'local://archive/2026-q4',
    status: 'offline',
    lastSynced: 'Yesterday',
    itemCount: 42,
  },
];

export const INITIAL_SOURCE_HISTORY: SourceHistoryEntry[] = [
  {
    id: 'sh-1',
    event: 'Imported 6 studio B-roll clips (Demo)',
    time: '12m ago',
    detail: 'Morning Coffee & Laptop Desk + 5 matching takes',
  },
  {
    id: 'sh-2',
    event: 'Duplicate check completed',
    time: '1h ago',
    detail: 'Flagged 2 redundant takes for review',
  },
  {
    id: 'sh-3',
    event: 'Web download demo test',
    time: 'Yesterday',
    detail: 'studio-lighting-ref.mp4 (1080p MP4)',
  },
];

export function createInitialDownloadJobs(): DemoDownloadJob[] {
  return [
    {
      id: 'dl-1',
      title: 'daylight-desk-broll-4k.mp4',
      url: 'https://media.musespace.example/clips/daylight-desk',
      quality: '1080p',
      format: 'mp4',
      size: '48.2 MB',
      progress: 64,
      state: 'downloading',
      speed: '6.4 MB/s',
      eta: '4s',
      createdAt: 'Just now',
    },
    {
      id: 'dl-2',
      title: 'matcha-pour-vertical.mov',
      url: 'https://media.musespace.example/clips/matcha-pour',
      quality: '1080p',
      format: 'mov',
      size: '31.5 MB',
      progress: 0,
      state: 'queued',
      createdAt: '2m ago',
    },
    {
      id: 'dl-3',
      title: 'editorial-intro-music.m4a',
      url: 'https://media.musespace.example/audio/editorial-intro',
      quality: 'Audio',
      format: 'm4a',
      size: '8.4 MB',
      progress: 100,
      state: 'done',
      createdAt: '18m ago',
    },
    {
      id: 'dl-4',
      title: 'private-archive-reel.mp4',
      url: 'https://media.musespace.example/private/reel-09',
      quality: '2160p',
      format: 'mp4',
      size: '112 MB',
      progress: 22,
      state: 'failed',
      errorReason: 'Source link requires session permission (Demo error state).',
      createdAt: '1h ago',
    },
  ];
}

export const ASSET_FOLDERS = [
  { id: 'all', label: 'All Assets' },
  { id: 'brand-media', label: 'Brand Media' },
  { id: 'design-masters', label: 'Design Masters' },
  { id: 'audio-type', label: 'Audio & Type' },
  { id: 'textures', label: 'Textures & Mockups' },
] as const;

export type AssetFolderId = (typeof ASSET_FOLDERS)[number]['id'];

export interface DemoCreativeAsset extends CreativeAssetItem {
  folder: Exclude<AssetFolderId, 'all'>;
  duplicateOf?: string;
  favorite?: boolean;
}

export function createInitialAssets(clips: BrollClip[] = INITIAL_BROLL_CLIPS): DemoCreativeAsset[] {
  const imgA = clips[0]?.image ?? '';
  const imgB = clips[1]?.image ?? imgA;
  const imgC = clips[2]?.image ?? imgA;
  const imgD = clips[3]?.image ?? imgA;
  return [
    {
      id: 'la-1',
      name: 'hero-desk-daylight.jpg',
      kind: 'image',
      folder: 'brand-media',
      size: '4.2 MB',
      dimensions: '3840 × 2160',
      resolution: '300 DPI',
      colorProfile: 'sRGB',
      source: 'Studio Camera Roll',
      license: 'Studio Owned',
      lastModified: '2h ago',
      src: imgA,
      favorite: true,
      tags: ['hero', 'daylight'],
      palette: ['#F3EFEA', '#F7C6EE', '#EDF485', '#141416'],
    },
    {
      id: 'la-2',
      name: 'studio-broll-vertical.mp4',
      kind: 'video',
      folder: 'brand-media',
      size: '38.4 MB',
      dimensions: '1080 × 1920',
      duration: '00:18',
      source: 'Studio Camera Roll',
      license: 'Studio Owned',
      lastModified: '1d ago',
      src: imgB,
      tags: ['vertical', 'reel'],
    },
    {
      id: 'la-3',
      name: 'voiceover-take-02.wav',
      kind: 'audio',
      folder: 'audio-type',
      size: '12.1 MB',
      duration: '00:38',
      source: 'Booth Mic',
      license: 'Creator Original',
      lastModified: '3h ago',
      tags: ['voiceover'],
    },
    {
      id: 'la-4',
      name: 'Outfit-Variable.woff2',
      kind: 'font',
      folder: 'audio-type',
      size: '186 KB',
      fontFamily: 'Outfit (400–700)',
      license: 'SIL OFL 1.1',
      lastModified: 'Dec 12',
      tags: ['typography', 'display'],
    },
    {
      id: 'la-5',
      name: 'muse-mark.svg',
      kind: 'svg',
      folder: 'design-masters',
      size: '8 KB',
      dimensions: '64 × 64',
      license: 'Brand Master',
      lastModified: 'Dec 18',
      favorite: true,
      tags: ['logo', 'vector'],
      palette: ['#F7C6EE', '#EDF485', '#141416'],
    },
    {
      id: 'la-6',
      name: 'cover-master.psd',
      kind: 'psd',
      folder: 'design-masters',
      size: '84.5 MB',
      dimensions: '2160 × 3840',
      license: 'Internal Project',
      lastModified: 'Dec 22',
      tags: ['cover', 'layered'],
    },
    {
      id: 'la-7',
      name: 'brand-kit.fig',
      kind: 'fig',
      folder: 'design-masters',
      size: '22.8 MB',
      license: 'Team Workspace',
      lastModified: 'Dec 29',
      tags: ['tokens', 'figma'],
    },
    {
      id: 'la-8',
      name: 'brand-guide.pdf',
      kind: 'pdf',
      folder: 'design-masters',
      size: '5.4 MB',
      license: 'Brand Guidelines v2.4',
      lastModified: 'Dec 27',
      tags: ['docs'],
    },
    {
      id: 'la-9',
      name: 'soft-paper-grain.png',
      kind: 'texture',
      folder: 'textures',
      size: '6.8 MB',
      dimensions: '2400 × 2400',
      license: 'Royalty Free Commercial',
      lastModified: 'Dec 20',
      src: imgC,
      tags: ['grain', 'overlay'],
    },
    {
      id: 'la-10',
      name: 'hero-desk-daylight-copy.jpg',
      kind: 'image',
      folder: 'brand-media',
      size: '4.1 MB',
      dimensions: '3840 × 2160',
      license: 'Studio Owned',
      lastModified: '2h ago',
      src: imgD,
      duplicateOf: 'hero-desk-daylight.jpg',
      tags: ['duplicate-check'],
    },
  ];
}

export function createInitialInspirationBoards(clips: BrollClip[] = INITIAL_BROLL_CLIPS): DemoInspirationBoard[] {
  const imgA = clips[0]?.image ?? '';
  const imgB = clips[1]?.image ?? imgA;
  const imgC = clips[2]?.image ?? imgA;
  const imgD = clips[3]?.image ?? imgA;
  const imgE = clips[4]?.image ?? imgA;
  const imgF = clips[5]?.image ?? imgA;

  return [
    {
      id: 'board-autumn',
      title: 'Autumn Studio Editorial',
      description: 'Soft daylight framing, warm neutrals, and calm pastel accents.',
      items: [
        {
          id: 'mr-1',
          title: 'Minimal Daylight Framing',
          src: imgA,
          category: 'Lighting',
          tags: ['daylight', 'minimal', 'desk'],
          liked: true,
          cardSize: 'lg',
          source: { platform: 'Studio Archive', author: 'Maya Lin', license: 'Studio owned', verified: true },
          notes: [{ id: 'n1', text: 'Keep highlights airy for pastel overlays.', author: 'Maya', timestamp: '2d ago', pinned: true }],
          annotations: [{ id: 'ann-1', xPct: 38, yPct: 44, note: 'Negative space ideal for 2-line Outfit headline' }],
          analysis: {
            confidence: 88,
            insight: 'Warm low-contrast framing harmonizes cleanly with pastel yellow and pink captions.',
            extractedColors: [
              { name: 'Cream', hex: '#F3EFEA' },
              { name: 'Blush', hex: '#F7C6EE' },
              { name: 'Mint', hex: '#BDE7C8' },
              { name: 'Ink', hex: '#141416' },
            ],
            detectedFonts: [
              { family: 'Outfit Bold (Geometric Sans)', role: 'Display & Cover Hook' },
              { family: 'Outfit Regular · 1.55', role: 'Body & Timestamps' },
            ],
            styleTags: ['editorial', 'soft', 'daylight'],
          },
        },
        {
          id: 'mr-2',
          title: 'Warm Ceramic Texture Study',
          src: imgB,
          category: 'Texture',
          tags: ['warm', 'texture'],
          source: { platform: 'Manual upload', verified: false },
          analysis: {
            confidence: 76,
            insight: 'Tactile organic surfaces soften sharp tech UI screen recordings.',
            extractedColors: [
              { name: 'Linen', hex: '#EFEFED' },
              { name: 'Peach', hex: '#FCD5B5' },
              { name: 'Charcoal', hex: '#26262E' },
            ],
            styleTags: ['tactile', 'warm'],
          },
        },
        {
          id: 'mr-3',
          title: 'Clean Shelf Composition',
          src: imgC,
          category: 'Framing',
          tags: ['minimal', 'composition'],
          source: { platform: 'Studio Archive', verified: true },
        },
        {
          id: 'mr-4',
          title: 'Cozy Studio Atmosphere',
          src: imgD,
          category: 'Mood',
          tags: ['warm', 'evening'],
          source: { verified: false, attributionNote: 'Source URL pending verification.' },
        },
      ],
    },
    {
      id: 'board-kinetic',
      title: 'Motion & Kinetic Type',
      description: 'Clean caption rhythm and crisp portrait-to-broll cut transitions.',
      items: [
        {
          id: 'mr-5',
          title: 'Outdoor Natural Pacing',
          src: imgE,
          category: 'Motion',
          tags: ['pacing', 'handheld'],
          liked: true,
          cardSize: 'lg',
          source: { platform: 'Creator Reel', author: 'Studio Team', verified: true },
          analysis: {
            confidence: 84,
            insight: 'Cut on motion peak every 2.8s to keep retention high without jarring shakes.',
            extractedColors: [
              { name: 'Sky Blue', hex: '#B0E0F7' },
              { name: 'Lemon', hex: '#EDF485' },
              { name: 'Ink', hex: '#141416' },
            ],
            detectedFonts: [
              { family: 'Outfit SemiBold', role: 'Kinetic Captions' },
              { family: 'Outfit Tabular', role: 'Scene Timestamps' },
            ],
            styleTags: ['kinetic', 'clean'],
          },
        },
        {
          id: 'mr-6',
          title: 'Balanced Movement Frame',
          src: imgF,
          category: 'Framing',
          tags: ['wellness', 'minimal'],
          source: { platform: 'Studio Archive', verified: true },
        },
      ],
    },
  ];
}

export const INITIAL_BRAND_COLORS: BrandColorSpec[] = [
  { id: 'c1', token: '--color-pastel-pink', name: 'Pastel Pink', hex: '#F7C6EE', role: 'primary', usage: 'Active tabs, selected rows, and gentle highlights.' },
  { id: 'c2', token: '--color-pastel-yellow', name: 'Pastel Yellow', hex: '#EDF485', role: 'secondary', usage: 'Reserved quietly for the single primary action per view.' },
  { id: 'c3', token: '--color-pastel-mint', name: 'Soft Mint', hex: '#BDE7C8', role: 'semantic', usage: 'Approved brand rules and completed states.' },
  { id: 'c4', token: '--color-ink-light-primary', name: 'Ink Dark', hex: '#141416', role: 'neutral', usage: 'Crisp high-contrast label ink and dark surfaces.' },
  { id: 'c5', token: '--color-pastel-blue', name: 'Pastel Blue', hex: '#B0E0F7', role: 'accent', usage: 'Info notices, screens track, and soft tags.' },
  { id: 'c6', token: '--color-pastel-peach', name: 'Warm Peach', hex: '#FCD5B5', role: 'accent', usage: 'Paused/offline warnings and subtle warmth.' },
];

export function createInitialBrandProfile(): DemoBrandProfile {
  return {
    id: 'brand-muse-v24',
    name: 'Muse Space',
    tagline: 'Calm, tactile creative workspace inside the Studio Pastel system.',
    voiceSummary: 'Clear, helpful, understated — never loud, cluttered, or pushy.',
    audience: 'Independent video creators, solo studio founders, and visual storytellers.',
    version: 'v2.4',
    updated: '2 days ago',
    status: 'approved',
    logoVariant: 'primary',
    colors: INITIAL_BRAND_COLORS,
    issues: [
      {
        id: 'bi-1',
        title: 'Cover contrast check on bright frames',
        detail: 'Yellow headline may drop below 4.5:1 on bright sunlit studio backgrounds.',
        suggestion: 'Keep dark ink (#141416) or place a 24% subtle bottom scrim behind cover text.',
        confidence: 84,
        status: 'ai-suggested',
      },
      {
        id: 'bi-2',
        title: 'Secondary caption weight alignment',
        detail: 'Some vertical templates still use Medium (500) instead of SemiBold (600) at 13px.',
        suggestion: 'Standardize small mobile captions to Outfit 600 for crisper rendering.',
        confidence: 79,
        status: 'pending-review',
      },
    ],
    versions: [
      {
        id: 'bv-3',
        version: 'v2.4',
        date: 'Dec 28',
        author: 'Maya Lin',
        summary: 'Silky matte contrast tokens and concentric squircle polish.',
        status: 'approved',
      },
      {
        id: 'bv-2',
        version: 'v2.3',
        date: 'Dec 22',
        author: 'AI Brand Check',
        summary: 'Proposed bright-frame caption scrim adjustment (awaiting human review).',
        status: 'ai-suggested',
      },
      {
        id: 'bv-1',
        version: 'v2.2',
        date: 'Dec 11',
        author: 'Maya Lin',
        summary: 'Adopted Outfit display scale and dual Borderless/Outlined surface modes.',
        status: 'approved',
      },
    ],
  };
}

export function createInitialBrandProfiles(): DemoBrandProfile[] {
  return [
    createInitialBrandProfile(),
    {
      id: 'brand-atelier-v12',
      name: 'Atelier Launch Kit',
      tagline: 'Crisp seasonal product launch sub-brand with mint and ink highlights.',
      voiceSummary: 'Warm, minimal, studio-crafted — designed for launch reels and packaging inserts.',
      audience: 'Boutique ecommerce shoppers and design-conscious studio followers.',
      version: 'v1.2',
      updated: '5 days ago',
      status: 'pending-review',
      logoVariant: 'secondary',
      colors: [
        { id: 'ac1', token: '--color-pastel-mint', name: 'Studio Mint', hex: '#BDE7C8', role: 'primary', usage: 'Product callout badges and launch headers.' },
        { id: 'ac2', token: '--color-pastel-yellow', name: 'Pastel Yellow', hex: '#EDF485', role: 'secondary', usage: 'Single primary launch CTA button.' },
        { id: 'ac3', token: '--color-pastel-peach', name: 'Warm Peach', hex: '#FCD5B5', role: 'accent', usage: 'Packaging paper texture highlights.' },
        { id: 'ac4', token: '--color-ink-light-primary', name: 'Ink Dark', hex: '#141416', role: 'neutral', usage: 'Editorial wordmark and price tags.' },
      ],
      issues: [
        {
          id: 'abi-1',
          title: 'Secondary wordmark minimum width check',
          detail: 'Wordmark drops under 84px on 320px mobile cards when paired with two badges.',
          suggestion: 'Enforce 84px minimum width or switch automatically to the stacked symbol mark.',
          confidence: 86,
          status: 'pending-review',
        },
      ],
      versions: [
        {
          id: 'abv-2',
          version: 'v1.2',
          date: 'Dec 25',
          author: 'Maya Lin',
          summary: 'Added Warm Peach packaging accent and Outfit SemiBold label weights.',
          status: 'pending-review',
        },
        {
          id: 'abv-1',
          version: 'v1.0',
          date: 'Dec 02',
          author: 'Maya Lin',
          summary: 'Initial sub-brand starter kit for holiday order packing.',
          status: 'approved',
        },
      ],
    },
  ];
}

export interface ExportPresetConfig {
  id: string;
  label: string;
  description: string;
  res: string;
  fps: string;
  format: string;
  quality: string;
  dest: 'local' | 'cloud' | 'social';
}

export const EXPORT_PRESETS: ExportPresetConfig[] = [
  {
    id: 'yt-shorts',
    label: 'YouTube Shorts / Reels 1080p',
    description: '1080p · 30 fps · Balanced MP4 with social safe-zone preset',
    res: '1080p',
    fps: '30',
    format: 'mp4',
    quality: 'balanced',
    dest: 'social',
  },
  {
    id: 'master-4k',
    label: '4K Master Archive',
    description: '2160p · 60 fps · ProRes MOV saved to local workspace preview',
    res: '2160p',
    fps: '60',
    format: 'mov',
    quality: 'master',
    dest: 'local',
  },
  {
    id: 'web-draft',
    label: 'Web Light Review Draft',
    description: '720p · 24 fps · Lightweight WebM for fast review sharing',
    res: '720p',
    fps: '24',
    format: 'webm',
    quality: 'web',
    dest: 'cloud',
  },
];

export interface ShortcutGroup {
  category: string;
  items: { id: string; label: string; keys: string[]; scope?: string }[];
}

export const KEYBOARD_SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    category: 'Global & Navigation',
    items: [
      { id: 'sc-cmd', label: 'Open Command Palette', keys: ['⌘/Ctrl', 'K'] },
      { id: 'sc-search', label: 'Open Global Search', keys: ['/'] },
      { id: 'sc-help', label: 'Open Keyboard Shortcuts Guide', keys: ['?'] },
      { id: 'sc-media', label: 'Switch to Media workspace', keys: ['Alt', '1'] },
      { id: 'sc-library', label: 'Switch to Library workspace', keys: ['Alt', '2'] },
      { id: 'sc-editor', label: 'Switch to Editor workspace', keys: ['Alt', '3'] },
    ],
  },
  {
    category: 'Undo, Selection & Views',
    items: [
      { id: 'sc-undo', label: 'Undo last reversible change', keys: ['⌘/Ctrl', 'Z'] },
      { id: 'sc-redo', label: 'Redo undone change', keys: ['⌘/Ctrl', '⇧', 'Z'] },
      { id: 'sc-sel-all', label: 'Select all visible items', keys: ['⌘/Ctrl', 'A'], scope: 'Collection / Assets' },
      { id: 'sc-esc', label: 'Close overlay or clear selection', keys: ['Esc'] },
    ],
  },
  {
    category: 'Media Player Controls',
    items: [
      { id: 'sc-play', label: 'Play / Pause video preview', keys: ['Space'], scope: 'Media Player' },
      { id: 'sc-seek', label: 'Seek backward / forward 5s', keys: ['←', '→'], scope: 'Media Player' },
      { id: 'sc-vol', label: 'Adjust volume up / down', keys: ['↑', '↓'], scope: 'Media Player' },
      { id: 'sc-mute', label: 'Mute / Unmute audio', keys: ['M'], scope: 'Media Player' },
      { id: 'sc-cc', label: 'Cycle captions (Off / EN / ES)', keys: ['C'], scope: 'Media Player' },
      { id: 'sc-full', label: 'Toggle Fullscreen preview', keys: ['F'], scope: 'Media Player' },
      { id: 'sc-clip', label: 'Previous / Next clip in library', keys: ['[', ']'], scope: 'Media Player' },
    ],
  },
];

export function createInitialNotifications(): NotificationItem[] {
  return [
    {
      id: 'notif-dl-fail',
      title: 'Download authorization required',
      detail: 'private-archive-reel.mp4 failed at 22% (Demo error state).',
      time: '1h ago',
      unread: true,
      tone: 'error',
      actionLabel: 'Inspect Download Queue',
    },
    {
      id: 'notif-task-approval',
      title: 'Brand contrast rule awaits approval',
      detail: 'AI suggested keeping a 24% bottom scrim on sunlit covers.',
      time: '18m ago',
      unread: true,
      tone: 'warning',
      actionLabel: 'Review Brand Rule',
    },
    {
      id: 'notif-board-ready',
      title: 'Autumn Studio palette extracted',
      detail: '4 color tokens synced from Minimal Daylight Framing.',
      time: '25m ago',
      unread: false,
      tone: 'info',
      actionLabel: 'Open Inspiration',
    },
  ];
}

export function createInitialTasks(): TaskItem[] {
  return [
    {
      id: 'task-1',
      title: 'Extract scene cuts · Morning Coffee & Desk',
      subtitle: 'Media Analysis (Demo Queue)',
      tool: 'Scene Scanner',
      state: 'running',
      priority: 'high',
      progress: 62,
      eta: '14s',
      speed: '2.1× realtime',
      elapsed: '22s',
      schedulingReason: 'Prioritized because clip is attached to active Editor project.',
      supportedStates: ['running', 'paused', 'completed', 'cancelled'],
      steps: [
        { id: 'st-1', label: 'Decode keyframes', status: 'done', duration: '4s' },
        { id: 'st-2', label: 'Detect visual beats', status: 'active' },
        { id: 'st-3', label: 'Generate summary', status: 'pending' },
      ],
      timeline: [
        { id: 'ev-1', label: 'Queued from Media Collection', time: '04:12', tone: 'neutral' },
        { id: 'ev-2', label: 'Keyframe scan started', time: '04:13', tone: 'pink' },
      ],
    },
    {
      id: 'task-2',
      title: 'Approve AI brand contrast suggestion',
      subtitle: 'Brand Review · Cover scrim rule',
      tool: 'Brand Consistency',
      state: 'waiting-for-approval',
      priority: 'normal',
      progress: 85,
      waitingReason: 'Requires creator sign-off before updating active Brand rules.',
      supportedStates: ['waiting-for-approval', 'completed', 'cancelled'],
      steps: [
        { id: 'st-a1', label: 'Scan 14 brand rules', status: 'done', duration: '2s' },
        { id: 'st-a2', label: 'Draft contrast fix', status: 'done', duration: '1s' },
        { id: 'st-a3', label: 'Human approval', status: 'active' },
      ],
    },
    {
      id: 'task-3',
      title: 'Normalize Library asset metadata',
      subtitle: '10 assets · EXIF & color profiles',
      tool: 'Asset Indexer',
      state: 'queued',
      priority: 'low',
      progress: 0,
      waitingReason: 'Waiting for higher-priority analysis pass to finish.',
      supportedStates: ['queued', 'running', 'paused', 'cancelled'],
    },
    {
      id: 'task-4',
      title: 'Sync external private reel URL',
      subtitle: 'https://media.musespace.example/private/reel-09',
      tool: 'Media Downloader',
      state: 'failed',
      priority: 'normal',
      progress: 22,
      retryAttempt: 1,
      maxRetries: 3,
      errorSummary: 'Session authorization missing for external URL (Demo failure state).',
      supportedStates: ['failed', 'retrying', 'running', 'cancelled'],
      steps: [
        { id: 'st-f1', label: 'Validate URL', status: 'done', duration: '1s' },
        { id: 'st-f2', label: 'Fetch stream header', status: 'failed' },
      ],
    },
    {
      id: 'task-5',
      title: 'Build Autumn Studio moodboard palette',
      subtitle: 'Extracted 4 tokens from Minimal Daylight Framing',
      tool: 'Color Extractor',
      state: 'completed',
      priority: 'normal',
      progress: 100,
      completedAt: '10m ago',
      elapsed: '6s',
      supportedStates: ['completed', 'running'],
    },
  ];
}

export function buildMockAiResponse(
  domain: AiContextDomain,
  prompt: string,
  resourceLabel: string,
): MockAiResult {
  const domainCopy: Record<
    AiContextDomain,
    {
      headline: string;
      summary: string;
      recTitle: string;
      recDetail: string;
      beforeLabel: string;
      beforeText: string;
      afterLabel: string;
      afterText: string;
      decisionTitle: string;
      decisionSummary: string;
    }
  > = {
    'media-analysis': {
      headline: `Media pacing insight for ${resourceLabel}`,
      summary: `Mock analysis suggests opening with the first 2.4s daylight desk frame, tightening silence gaps, and pairing B-roll transitions on spoken beats.`,
      recTitle: 'Suggested Cut Rhythm',
      recDetail: 'Insert 1.8s cutaway at 0:06 and keep camera punch-in gentle (108%) on the hook.',
      beforeLabel: 'Current Cut',
      beforeText: 'Static 4.5s opening hold before first visual cut.',
      afterLabel: 'Demo Suggestion',
      afterText: '2.4s hook + crisp cutaway on "command center" beat.',
      decisionTitle: 'Apply suggested cut markers to Plan?',
      decisionSummary: 'Review this mock recommendation before attaching markers to the Editor plan.',
    },
    'reference-analysis': {
      headline: `Reference breakdown for ${resourceLabel}`,
      summary: `Extracted calm cream highlights (#F3EFEA), pastel blush accents (#F7C6EE), and clean top-third headroom suitable for Outfit Display headings.`,
      recTitle: 'Visual Direction Note',
      recDetail: 'Preserve low-contrast warmth and avoid harsh black borders over soft studio photography.',
      beforeLabel: 'Unannotated Ref',
      beforeText: 'Raw reference without typography or palette tags.',
      afterLabel: 'Analyzed Ref',
      afterText: 'Tagged: Daylight Editorial · 4 pastel tokens · Safe headline zone.',
      decisionTitle: 'Save extracted tokens to Inspiration notes?',
      decisionSummary: 'Adds these mock color and framing notes to your active reference board.',
    },
    'asset-discovery': {
      headline: `Asset match for ${resourceLabel}`,
      summary: `Found 3 complementary Library items: hero-desk-daylight.jpg, Outfit-Variable.woff2, and soft-paper-grain.png.`,
      recTitle: 'Duplicate & Hygiene Check',
      recDetail: '1 near-duplicate photo detected (hero-desk-daylight-copy.jpg) that can be archived safely.',
      beforeLabel: 'Current Selection',
      beforeText: '10 mixed assets including 1 unreviewed duplicate.',
      afterLabel: 'Recommended Bundle',
      afterText: '3 verified brand-safe assets ready for Editor Plan.',
      decisionTitle: 'Attach recommended 3-asset bundle?',
      decisionSummary: 'Links hero photo, font specimen, and texture overlay to your Editor context.',
    },
    'brand-review': {
      headline: `Brand consistency check for ${resourceLabel}`,
      summary: `12 of 14 Studio Pastel rules pass. 2 items need human approval regarding caption weight and bright-frame scrim contrast.`,
      recTitle: 'Contrast Safeguard',
      recDetail: 'Use Ink Dark (#141416) on Pastel Yellow actions and keep yellow strictly to one main CTA per view.',
      beforeLabel: 'Draft Copy Overlay',
      beforeText: 'Light text over sunlit desk without scrim (3.2:1 contrast).',
      afterLabel: 'Brand-Safe Overlay',
      afterText: 'Dark ink or 24% scrim layer (7.4:1 contrast · Approved rule).',
      decisionTitle: 'Mark brand contrast check as reviewed?',
      decisionSummary: 'Explicit creator approval is always required before changing Brand guidelines.',
    },
    'creative-planning': {
      headline: `Creative plan draft for ${resourceLabel}`,
      summary: `Structured a 4-beat short-form outline uniting your attached Media, Autumn Studio Editorial framing, and Muse Space v2.4 tokens.`,
      recTitle: 'Recommended Story Arc',
      recDetail: '0:00 Hook (Face + Yellow badge) → 0:06 Screen Proof → 0:15 Cover Style → 0:28 Recap.',
      beforeLabel: 'Blank Outline',
      beforeText: 'Unordered clips with no attached Brand direction.',
      afterLabel: '4-Beat Plan',
      afterText: 'Hook · Proof · Style Match · Recap synced with Brand tokens.',
      decisionTitle: 'Accept draft outline in Editor Plan?',
      decisionSummary: 'Stages this demo outline inside your Editor Plan shell for review.',
    },
  };

  const c = domainCopy[domain];
  return {
    id: `ai-${Date.now()}`,
    domain,
    prompt,
    headline: c.headline,
    summary: c.summary,
    recommendationTitle: c.recTitle,
    recommendationDetail: c.recDetail,
    confidence: 87,
    beforeLabel: c.beforeLabel,
    beforeText: c.beforeText,
    afterLabel: c.afterLabel,
    afterText: c.afterText,
    decisionTitle: c.decisionTitle,
    decisionSummary: c.decisionSummary,
    status: 'ai-suggested',
  };
}

export { INITIAL_BROLL_CLIPS, INITIAL_DUPLICATES };
