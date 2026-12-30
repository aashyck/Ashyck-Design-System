import brollLaptopImg from '../assets/images/broll_laptop_desk_1798575515478.jpg';
import brollInventoryImg from '../assets/images/broll_inventory_shelves_1798575514171.jpg';
import brollPackingImg from '../assets/images/broll_packing_orders_1798575513828.jpg';
import brollMatchaImg from '../assets/images/broll_food_matcha_1798575516732.jpg';
import brollOutImg from '../assets/images/broll_out_and_about_1798575516682.jpg';
import brollFitnessImg from '../assets/images/broll_fitness_pilates_1798575516969.jpg';

export type StudioMode = 'edit' | 'cover' | 'export' | 'design-system';
export type ThemeMode = 'dark' | 'light';
export type SurfaceStyle = 'borderless' | 'outlined';
export type NavSection =
  | 'projects'
  | 'editor'
  | 'thumbnail'
  | 'styles'
  | 'assets'
  | 'collections'
  | 'duplicates'
  | 'components'
  | 'system';

export interface ScriptLine {
  id: string;
  time: number;
  label: string;
  text: string;
  hookTop: string;
  hookMain: string;
  captionLine: string;
  captionHighlight: string;
  portraitVariant: PortraitVariant;
}

export type PortraitVariant =
  | 'smile-warm'
  | 'laugh-side'
  | 'talk-focused'
  | 'peace-wink'
  | 'point-up'
  | 'confident-chin';

export interface TimelineClip {
  id: string;
  label: string;
  start: number;
  end: number;
  bg: string;
  text: string;
  track: 'captions' | 'screens' | 'cards' | 'you';
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  title?: string;
  summary?: string;
  hasActions?: boolean;
  actionType?: 'punch-in' | 'captions-lg' | 'pace-tight' | 'color-grade' | 'cover-zoom' | 'custom';
  undone?: boolean;
  timestamp?: string;
}

export interface ColorToken {
  name: string;
  variable: string;
  hex: string;
  role: string;
  category: 'Dark Surfaces' | 'Light Mode Shell' | 'Light Surfaces' | 'Pastel Accents' | 'Text & Borders';
  darkText?: boolean;
}

export interface CreatorAccount {
  id: string;
  handle: string;
  label: string;
  dotColor: string;
}

export type BrollTagId =
  | 'all'
  | 'laptop'
  | 'inventory'
  | 'packing'
  | 'food-and-drink'
  | 'out-and-about'
  | 'fitness';

export interface BrollTag {
  id: BrollTagId;
  label: string;
  avatar: string;
}

export interface BrollClip {
  id: string;
  title: string;
  description: string;
  duration: string;
  durationSec?: number;
  tags: Exclude<BrollTagId, 'all'>[];
  image: string;
  posterDataUrl?: string;
  mediaUrl?: string;
  mediaKind?: 'video' | 'audio' | 'image';
  mimeType?: string;
  hasLocalBlob?: boolean;
  imageClass?: string;
  usedCount: number;
  favorite: boolean;
  accountId: string;
  resolution: string;
  fileSize: string;
  recorded: string;
}

export interface BrollCollection {
  id: string;
  title: string;
  group: 'yours' | 'tags';
  tagId?: Exclude<BrollTagId, 'all'>;
  clipIds: string[];
  accent: string;
  description: string;
}

export interface DuplicateGroup {
  id: string;
  label: string;
  reason: string;
  best: {
    id: string;
    title: string;
    meta: string;
    duration: string;
    image: string;
    imageClass?: string;
  };
  copy: {
    id: string;
    title: string;
    meta: string;
    duration: string;
    image: string;
    imageClass?: string;
  };
}

export const TOTAL_DURATION = 38;

export const PASTEL_SWATCHES = [
  { name: 'Pastel Pink', hex: '#F7C6EE', hover: '#F2B0E5', token: '--color-pastel-pink' },
  { name: 'Pastel Yellow', hex: '#EDF485', hover: '#E3EC6B', token: '--color-pastel-yellow' },
  { name: 'Pastel Mint', hex: '#BDE7C8', hover: '#A6DDB5', token: '--color-pastel-mint' },
  { name: 'Pastel Peach', hex: '#FCD5B5', hover: '#F8C194', token: '--color-pastel-peach' },
  { name: 'Pastel Blue', hex: '#B0E0F7', hover: '#96D3F2', token: '--color-pastel-blue' },
] as const;

export const ALL_PASTEL_ROW = [
  '#F7C6EE',
  '#DCC9F7',
  '#B0E0F7',
  '#BDE7C8',
  '#EDF485',
  '#FCD5B5',
];

export const SCRIPT_LINES: ScriptLine[] = [
  {
    id: 's1',
    time: 0,
    label: '0:00',
    text: "these are 5 ways i'm using AI as a content creator",
    hookTop: 'these are',
    hookMain: '5 ways',
    captionLine: "i'm using",
    captionHighlight: 'AI',
    portraitVariant: 'smile-warm',
  },
  {
    id: 's2',
    time: 3,
    label: '0:03',
    text: 'first, content planning. i built a social media command center',
    hookTop: 'way 01',
    hookMain: 'planning',
    captionLine: 'command',
    captionHighlight: 'center',
    portraitVariant: 'point-up',
  },
  {
    id: 's3',
    time: 6,
    label: '0:06',
    text: 'that pulls in my analytics and explains my data',
    hookTop: 'way 02',
    hookMain: 'analytics',
    captionLine: 'explains my',
    captionHighlight: 'data',
    portraitVariant: 'talk-focused',
  },
  {
    id: 's4',
    time: 8,
    label: '0:08',
    text: 'and helps me plan content in my own tone of voice',
    hookTop: 'way 03',
    hookMain: 'my tone',
    captionLine: 'your own',
    captionHighlight: 'voice',
    portraitVariant: 'confident-chin',
  },
  {
    id: 's5',
    time: 11,
    label: '0:11',
    text: 'for thumbnails, i built a tool where i can upload a video. it scans it for my best frames',
    hookTop: 'way 04',
    hookMain: 'best frames',
    captionLine: 'scans for',
    captionHighlight: 'covers',
    portraitVariant: 'peace-wink',
  },
  {
    id: 's6',
    time: 15,
    label: '0:15',
    text: "and it'll create a cover based on my inspiration and branding",
    hookTop: 'matched to',
    hookMain: 'my style',
    captionLine: 'inspo +',
    captionHighlight: 'branding',
    portraitVariant: 'laugh-side',
  },
  {
    id: 's7',
    time: 18,
    label: '0:18',
    text: 'next is to repurpose content into carousels, blog posts or formats',
    hookTop: 'way 05',
    hookMain: 'repurpose',
    captionLine: 'one video,',
    captionHighlight: 'everywhere',
    portraitVariant: 'smile-warm',
  },
];

export const INITIAL_CLIPS: TimelineClip[] = [
  // Captions track
  { id: 'c1', label: '5 ways', start: 0, end: 3, bg: '#F8B8EE', text: '#161618', track: 'captions' },
  { id: 'c2', label: 'planning', start: 3.15, end: 6.0, bg: '#DAC3F7', text: '#161618', track: 'captions' },
  { id: 'c3', label: 'analytics', start: 6.15, end: 8.6, bg: '#ECEAE3', text: '#161618', track: 'captions' },
  { id: 'c4', label: 'my tone', start: 8.75, end: 11.4, bg: '#FDE4F5', text: '#161618', track: 'captions' },
  { id: 'c5', label: 'best frames', start: 11.55, end: 15.2, bg: '#DAC3F7', text: '#161618', track: 'captions' },
  { id: 'c6', label: 'a cover', start: 15.35, end: 18.6, bg: '#F8B8EE', text: '#161618', track: 'captions' },
  { id: 'c7', label: 'repurpose', start: 18.75, end: 23.2, bg: '#E3F0FC', text: '#161618', track: 'captions' },
  { id: 'c8', label: 'carousels', start: 23.35, end: 28.4, bg: '#E9F26F', text: '#161618', track: 'captions' },
  { id: 'c9', label: 'brand deals', start: 28.55, end: 34.2, bg: '#B4E5C1', text: '#161618', track: 'captions' },
  { id: 'c10', label: 'follow', start: 34.35, end: 38.0, bg: '#FBD0AE', text: '#161618', track: 'captions' },

  // Screens track
  { id: 'sc1', label: 'Command center', start: 3.2, end: 10.8, bg: '#D6E9F5', text: '#161618', track: 'screens' },
  { id: 'sc2', label: 'Thumbnail Studio', start: 11.4, end: 18.8, bg: '#CFE4F4', text: '#161618', track: 'screens' },
  { id: 'sc3', label: 'Carousel Export', start: 19.8, end: 26.5, bg: '#E4DFF8', text: '#161618', track: 'screens' },
  { id: 'sc4', label: 'Analytics Digest', start: 27.6, end: 34.0, bg: '#D4EDDC', text: '#161618', track: 'screens' },

  // Cards track
  { id: 'cd1', label: '6.2% CTR', start: 6.2, end: 10.2, bg: '#242429', text: '#F7F7F8', track: 'cards' },
  { id: 'cd2', label: 'Inspo match', start: 15.1, end: 18.6, bg: '#242429', text: '#F7F7F8', track: 'cards' },
  { id: 'cd3', label: 'Template kit', start: 22.8, end: 27.4, bg: '#242429', text: '#F7F7F8', track: 'cards' },

  // You track (badge pill)
  { id: 'y1', label: 'Punch in', start: 0, end: 3.0, bg: '#A4DAFA', text: '#161618', track: 'you' },
];

export const INITIAL_ASSISTANT_MESSAGES: AssistantMessage[] = [
  {
    id: 'm1',
    role: 'user',
    text: 'punch in on my face for the hook',
    timestamp: 'Just now',
  },
  {
    id: 'm2',
    role: 'assistant',
    title: 'Punched in on the hook',
    summary: 'You fill the frame for the first 3 seconds. Your cut is the same length.',
    hasActions: true,
    actionType: 'punch-in',
    undone: false,
  },
];

export const INITIAL_COVER_MESSAGES: AssistantMessage[] = [];

export interface FaceOption {
  id: string;
  label: string;
  time: string;
  variant: PortraitVariant;
  scoreLabel: string;
}

export const FACE_OPTIONS: FaceOption[] = [
  { id: 'f1', label: '0:01', time: '0:01', variant: 'smile-warm', scoreLabel: 'Sharpest smile' },
  { id: 'f2', label: '0:04', time: '0:04', variant: 'point-up', scoreLabel: 'Hand gesture' },
  { id: 'f3', label: '0:09', time: '0:09', variant: 'confident-chin', scoreLabel: 'Editorial pose' },
  { id: 'f4', label: '0:12', time: '0:12', variant: 'peace-wink', scoreLabel: 'Playful frame' },
  { id: 'f5', label: '0:15', time: '0:15', variant: 'laugh-side', scoreLabel: 'Candid laugh' },
  { id: 'f6', label: '0:19', time: '0:19', variant: 'talk-focused', scoreLabel: 'Mid-thought' },
];

export interface CoverVariantPreset {
  id: string;
  name: string;
  topText: string;
  bottomText: string;
  lastWordColor: string;
  faceId: string;
  layout: 'arc' | 'stacked' | 'bold-pink' | 'minimal';
}

export const COVER_VARIANTS: CoverVariantPreset[] = [
  {
    id: 'v1',
    name: 'Arched',
    topText: '5 ways',
    bottomText: 'i use AI',
    lastWordColor: '#FFFFFF',
    faceId: 'f1',
    layout: 'arc',
  },
  {
    id: 'v2',
    name: 'Clean Stack',
    topText: '5 ways',
    bottomText: 'i use AI',
    lastWordColor: '#EDF485',
    faceId: 'f3',
    layout: 'stacked',
  },
  {
    id: 'v3',
    name: 'Pastel Pop',
    topText: '5 ways',
    bottomText: 'i use AI',
    lastWordColor: '#F7C6EE',
    faceId: 'f5',
    layout: 'bold-pink',
  },
  {
    id: 'v4',
    name: 'Editorial',
    topText: '5 ways',
    bottomText: 'i use AI',
    lastWordColor: '#B0E0F7',
    faceId: 'f4',
    layout: 'minimal',
  },
];

export const PROFILE_GRID_POSTS = [
  { id: 'p1', title: 'pack orders', subtitle: 'with me', bg: '#E6D4B8', accent: '#EDF485', variant: 'laugh-side' as PortraitVariant, style: 'amber' },
  { id: 'p2', title: 'PERFECT SKIN', subtitle: 'CLEANSER', bg: '#C6DCE8', accent: '#FFFFFF', variant: 'peace-wink' as PortraitVariant, style: 'cool' },
  { id: 'p3', title: 'brand deals', subtitle: 'rates 2026', bg: '#D6D1C8', accent: '#F7C6EE', variant: 'smile-warm' as PortraitVariant, style: 'neutral' },
  { id: 'p4', title: 'i built', subtitle: 'FlyteSocial', bg: '#2B2B2D', accent: '#EDF485', variant: 'confident-chin' as PortraitVariant, style: 'dark' },
  { id: 'p5', title: '100', subtitle: 'ORDERS', bg: '#5C5B52', accent: '#FFFFFF', variant: 'point-up' as PortraitVariant, style: 'olive' },
  { id: 'p6', title: 'WORK', subtitle: 'WITH ME', bg: '#232428', accent: '#F7C6EE', variant: 'talk-focused' as PortraitVariant, style: 'mono' },
  { id: 'p7', title: 'pack', subtitle: 'orders', bg: '#B9B0A2', accent: '#FCD5B5', variant: 'smile-warm' as PortraitVariant, style: 'warm' },
  { id: 'p8', title: 'AI stack', subtitle: 'tour', bg: '#31363A', accent: '#BDE7C8', variant: 'peace-wink' as PortraitVariant, style: 'slate' },
];

export const DESIGN_SYSTEM_COLORS: ColorToken[] = [
  // Dark Surfaces
  { name: 'App Outer BG', variable: '--color-shell-outer', hex: '#050506', role: 'Window outer backdrop', category: 'Dark Surfaces' },
  { name: 'Workspace Canvas', variable: '--color-shell-canvas', hex: '#0B0B0D', role: 'Center video & cover stage', category: 'Dark Surfaces' },
  { name: 'Panel Base', variable: '--color-shell-panel', hex: '#121215', role: 'Topbar, rail, script & timeline', category: 'Dark Surfaces' },
  { name: 'Segmented Track', variable: '--color-shell-track', hex: '#1A1A1E', role: 'Pill tab track & subtle chips', category: 'Dark Surfaces' },
  { name: 'Dark Hover', variable: '--color-shell-hover', hex: '#242429', role: 'Interactive dark hover state', category: 'Dark Surfaces' },
  { name: 'Dark Border', variable: '--color-shell-border', hex: '#26262B', role: '1px hairline structural divider', category: 'Dark Surfaces' },

  // Light Mode Shell
  { name: 'Light Outer BG', variable: '--color-light-outer', hex: '#F5F4F0', role: 'Airy warm-neutral daylight backdrop', category: 'Light Mode Shell', darkText: true },
  { name: 'Light Canvas', variable: '--color-light-canvas', hex: '#FBFAF8', role: 'Sunlit preview stage in light mode', category: 'Light Mode Shell', darkText: true },
  { name: 'Light Panel Base', variable: '--color-light-panel', hex: '#FFFFFF', role: 'Floating crisp white cards & topbar', category: 'Light Mode Shell', darkText: true },
  { name: 'Light Track', variable: '--color-light-track', hex: '#EEECE7', role: 'Segmented control track & filter row', category: 'Light Mode Shell', darkText: true },
  { name: 'Light Hover Alt', variable: '--color-light-hover', hex: '#E7E5DF', role: 'Interactive hover state in light mode', category: 'Light Mode Shell', darkText: true },
  { name: 'Light Border Alt', variable: '--color-light-border', hex: '#E5E3DD', role: 'Subtle warm hairline card border', category: 'Light Mode Shell', darkText: true },

  // Light Surfaces
  { name: 'Card Surface', variable: '--color-inspector-bg', hex: '#FFFFFF', role: 'Floating inspector & assistant card', category: 'Light Surfaces', darkText: true },
  { name: 'Input Surface', variable: '--color-inspector-input', hex: '#F5F4F0', role: 'Text inputs & composer box', category: 'Light Surfaces', darkText: true },
  { name: 'Light Hover', variable: '--color-inspector-hover', hex: '#ECEAE4', role: 'Hover on light buttons & rows', category: 'Light Surfaces', darkText: true },
  { name: 'Light Border', variable: '--color-inspector-border', hex: '#E0DDD6', role: 'Outline buttons & nested hairlines', category: 'Light Surfaces', darkText: true },

  // Pastel Accents
  { name: 'Pastel Pink', variable: '--color-pastel-pink', hex: '#F7C6EE', role: 'Active nav, tabs, user bubbles, rings', category: 'Pastel Accents', darkText: true },
  { name: 'Pastel Pink Hover', variable: '--color-pastel-pink-hover', hex: '#F2B0E5', role: 'Hover state for pink controls', category: 'Pastel Accents', darkText: true },
  { name: 'Pastel Yellow', variable: '--color-pastel-yellow', hex: '#EDF485', role: 'Primary top-right CTA buttons', category: 'Pastel Accents', darkText: true },
  { name: 'Pastel Yellow Hover', variable: '--color-pastel-yellow-hover', hex: '#E3EC6B', role: 'Hover state for yellow CTA', category: 'Pastel Accents', darkText: true },
  { name: 'Pastel Blue', variable: '--color-pastel-blue', hex: '#B0E0F7', role: 'Timeline Punch in badge & swatch', category: 'Pastel Accents', darkText: true },
  { name: 'Pastel Mint', variable: '--color-pastel-mint', hex: '#BDE7C8', role: 'Logo circle, status & cover swatch', category: 'Pastel Accents', darkText: true },
  { name: 'Pastel Peach', variable: '--color-pastel-peach', hex: '#FCD5B5', role: 'Warm accent swatch & tag chip', category: 'Pastel Accents', darkText: true },
  { name: 'Pastel Lavender', variable: '--color-pastel-lavender', hex: '#DCC9F7', role: 'Secondary caption pills & swatch', category: 'Pastel Accents', darkText: true },

  // Text & Borders
  { name: 'Ink On Dark Primary', variable: '--color-ink-dark-primary', hex: '#F7F7F8', role: 'Headings & primary labels on dark', category: 'Text & Borders', darkText: true },
  { name: 'Ink On Dark Muted', variable: '--color-ink-dark-muted', hex: '#8F8F99', role: 'Timestamps, subtitles, nav labels', category: 'Text & Borders' },
  { name: 'Ink On Light Primary', variable: '--color-ink-light-primary', hex: '#121214', role: 'Text on white cards & pastel pills', category: 'Text & Borders' },
  { name: 'Ink On Light Muted', variable: '--color-ink-light-muted', hex: '#6E6E77', role: 'Helper text & placeholders on light', category: 'Text & Borders' },
];

export const WAVEFORM_BARS: number[] = Array.from({ length: 128 }, (_, i) => {
  const waveA = Math.abs(Math.sin(i * 0.34 + 0.8));
  const waveB = Math.abs(Math.cos(i * 0.72 + 1.4));
  const phrase = i % 19 === 0 || i % 19 === 1 ? 0.25 : 1;
  const val = Math.round((0.18 + waveA * 0.52 + waveB * 0.3) * phrase * 100) / 100;
  return Math.max(0.14, Math.min(1, val));
});

export function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const PROJECTS_LIBRARY = [
  {
    id: 'proj-1',
    title: '5 ways i use AI as a content creator',
    duration: '0:38',
    updated: 'Saved just now',
    variant: 'smile-warm' as PortraitVariant,
    accent: '#F7C6EE',
    aspect: '9:16 Reel',
    active: true,
  },
  {
    id: 'proj-2',
    title: 'Day in the life packing 100 orders',
    duration: '0:44',
    updated: '2 hours ago',
    variant: 'laugh-side' as PortraitVariant,
    accent: '#EDF485',
    aspect: '9:16 Reel',
    active: false,
  },
  {
    id: 'proj-3',
    title: 'How I built FlyteSocial in one weekend',
    duration: '0:52',
    updated: 'Yesterday',
    variant: 'confident-chin' as PortraitVariant,
    accent: '#B0E0F7',
    aspect: '9:16 Reel',
    active: false,
  },
  {
    id: 'proj-4',
    title: 'My skincare shelf tour & edit presets',
    duration: '0:29',
    updated: '3 days ago',
    variant: 'peace-wink' as PortraitVariant,
    accent: '#BDE7C8',
    aspect: '4:5 Feed',
    active: false,
  },
];

export const STYLE_PRESETS = [
  {
    id: 'st-1',
    name: 'FlyteSocial Reel',
    summary: 'Warm studio crop, fast 3-second hook punch-in, italic yellow highlight words.',
    swatches: ['#F7C6EE', '#EDF485', '#121215', '#FFFFFF'],
    fontPair: 'Outfit',
  },
  {
    id: 'st-2',
    name: 'Pastel Explainer',
    summary: 'Soft lavender caption pills, floating metric cards, steady medium framing.',
    swatches: ['#DCC9F7', '#B0E0F7', '#1A1A1E', '#F4F4F6'],
    fontPair: 'Outfit',
  },
  {
    id: 'st-3',
    name: 'Editorial Launch',
    summary: 'Crisp high-contrast white captions with mint accent word and gentle fades.',
    swatches: ['#BDE7C8', '#FCD5B5', '#0B0B0D', '#FFFFFF'],
    fontPair: 'Outfit',
  },
];

export const STUDIO_ASSETS = [
  { id: 'a1', name: 'brand-intro-hook.mp4', meta: '0:12 · 4K 30fps', bg: '#F7C6EE', kind: 'Video' },
  { id: 'a2', name: 'command-center-screen.mov', meta: '0:24 · 1080p', bg: '#B0E0F7', kind: 'Screen' },
  { id: 'a3', name: 'thumbnail-studio-demo.mov', meta: '0:18 · 1080p', bg: '#DCC9F7', kind: 'Screen' },
  { id: 'a4', name: 'lofi-coffee-loop.wav', meta: '1:04 · 48kHz', bg: '#BDE7C8', kind: 'Audio' },
  { id: 'a5', name: 'soft-pop-transition.wav', meta: '0:01 · SFX', bg: '#EDF485', kind: 'Audio' },
  { id: 'a6', name: 'pastel-sticker-pack.fig', meta: '18 assets', bg: '#FCD5B5', kind: 'Graphic' },
];

export const CREATOR_ACCOUNTS: CreatorAccount[] = [
  { id: 'acc-1', handle: '@sarguchi', label: 'Main creator', dotColor: '#F29BE4' },
  { id: 'acc-2', handle: '@yukio_beauty', label: 'Skincare shop', dotColor: '#7EE09B' },
  { id: 'acc-3', handle: '@thepaddlepuffs', label: 'Side project', dotColor: '#73C8F5' },
];

export const BROLL_TAGS: BrollTag[] = [
  { id: 'all', label: 'All footage', avatar: brollLaptopImg },
  { id: 'laptop', label: 'Laptop', avatar: brollLaptopImg },
  { id: 'inventory', label: 'Inventory', avatar: brollInventoryImg },
  { id: 'packing', label: 'Packing', avatar: brollPackingImg },
  { id: 'food-and-drink', label: 'Food and drink', avatar: brollMatchaImg },
  { id: 'out-and-about', label: 'Out and about', avatar: brollOutImg },
  { id: 'fitness', label: 'Fitness', avatar: brollFitnessImg },
];

export const INITIAL_BROLL_CLIPS: BrollClip[] = [
  {
    id: 'b1',
    title: 'Morning typing at oak desk',
    description: 'Sunlit hands typing on silver laptop beside ceramic mug and cream notebook',
    duration: '0:08',
    tags: ['laptop'],
    image: brollLaptopImg,
    imageClass: 'object-center',
    usedCount: 0,
    favorite: true,
    accountId: 'acc-1',
    resolution: '4K',
    fileSize: '42 MB',
    recorded: 'Today',
  },
  {
    id: 'b2',
    title: 'Skincare shelf restock pan',
    description: 'Pastel bottles and matte cream boxes lined neatly on pale wood shelves',
    duration: '0:11',
    tags: ['inventory'],
    image: brollInventoryImg,
    imageClass: 'object-center',
    usedCount: 3,
    favorite: true,
    accountId: 'acc-2',
    resolution: '4K',
    fileSize: '58 MB',
    recorded: 'Yesterday',
  },
  {
    id: 'b3',
    title: 'Packing box with blush tissue',
    description: 'Overhead hands folding pink tissue paper and tying linen ribbon around order',
    duration: '0:14',
    tags: ['packing', 'inventory'],
    image: brollPackingImg,
    imageClass: 'object-center',
    usedCount: 0,
    favorite: false,
    accountId: 'acc-2',
    resolution: '4K',
    fileSize: '64 MB',
    recorded: '2 days ago',
  },
  {
    id: 'b4',
    title: 'Iced matcha & croissant light',
    description: 'Dappled sunlight over ribbed glass matcha latte and flaky golden pastry',
    duration: '0:06',
    tags: ['food-and-drink', 'out-and-about'],
    image: brollMatchaImg,
    imageClass: 'object-center',
    usedCount: 5,
    favorite: true,
    accountId: 'acc-1',
    resolution: '1080p',
    fileSize: '21 MB',
    recorded: '3 days ago',
  },
  {
    id: 'b5',
    title: 'Golden hour coffee walk POV',
    description: 'Walking past warm storefronts holding iced coffee and canvas tote bag',
    duration: '0:09',
    tags: ['out-and-about', 'food-and-drink'],
    image: brollOutImg,
    imageClass: 'object-center',
    usedCount: 0,
    favorite: false,
    accountId: 'acc-1',
    resolution: '4K',
    fileSize: '49 MB',
    recorded: '4 days ago',
  },
  {
    id: 'b6',
    title: 'Morning yoga mat unroll',
    description: 'Mint yoga mat, cream weights, and glass water bottle on sunlit oak floor',
    duration: '0:07',
    tags: ['fitness'],
    image: brollFitnessImg,
    imageClass: 'object-center',
    usedCount: 2,
    favorite: false,
    accountId: 'acc-3',
    resolution: '4K',
    fileSize: '36 MB',
    recorded: '5 days ago',
  },
  {
    id: 'b7',
    title: 'Editing notes & coffee close-up',
    description: 'Warm desk framing focused on cream notebook and pen near laptop corner',
    duration: '0:05',
    tags: ['laptop'],
    image: brollLaptopImg,
    imageClass: 'object-right-bottom scale-110 brightness-[1.03] saturate-[0.95]',
    usedCount: 1,
    favorite: false,
    accountId: 'acc-1',
    resolution: '4K',
    fileSize: '28 MB',
    recorded: 'Last week',
  },
  {
    id: 'b8',
    title: 'Bottle color lineup wide shot',
    description: 'Macro crop across soft lilac, sage, and peach minimalist dropper bottles',
    duration: '0:12',
    tags: ['inventory'],
    image: brollInventoryImg,
    imageClass: 'object-right-top scale-115 contrast-[1.04]',
    usedCount: 0,
    favorite: true,
    accountId: 'acc-2',
    resolution: '4K',
    fileSize: '52 MB',
    recorded: 'Last week',
  },
  {
    id: 'b9',
    title: 'Thank-you card ribbon detail',
    description: 'Tight crop on bow knot and matte stationery before closing shipping box',
    duration: '0:07',
    tags: ['packing'],
    image: brollPackingImg,
    imageClass: 'object-center scale-120 brightness-[0.98]',
    usedCount: 4,
    favorite: false,
    accountId: 'acc-2',
    resolution: '1080p',
    fileSize: '26 MB',
    recorded: '1 week ago',
  },
  {
    id: 'b10',
    title: 'Cafe window matcha swirl',
    description: 'Slow focus pull on iced oat matcha cubes glistening in morning rays',
    duration: '0:05',
    tags: ['food-and-drink'],
    image: brollMatchaImg,
    imageClass: 'object-left scale-125 saturate-[1.08]',
    usedCount: 0,
    favorite: false,
    accountId: 'acc-3',
    resolution: '4K',
    fileSize: '24 MB',
    recorded: '2 weeks ago',
  },
  {
    id: 'b11',
    title: 'Sidewalk tote bag bounce',
    description: 'Warm sunset street stroll framing tote handle and iced latte cup',
    duration: '0:08',
    tags: ['out-and-about'],
    image: brollOutImg,
    imageClass: 'object-right-bottom scale-118 sepia-[0.08]',
    usedCount: 2,
    favorite: true,
    accountId: 'acc-3',
    resolution: '4K',
    fileSize: '41 MB',
    recorded: '2 weeks ago',
  },
  {
    id: 'b12',
    title: 'Dumbbells in window light',
    description: 'Quiet studio shot focusing on light weights and morning sunbeams',
    duration: '0:06',
    tags: ['fitness'],
    image: brollFitnessImg,
    imageClass: 'object-right-bottom scale-125 brightness-[1.02]',
    usedCount: 0,
    favorite: false,
    accountId: 'acc-1',
    resolution: '1080p',
    fileSize: '19 MB',
    recorded: '2 weeks ago',
  },
];

export const INITIAL_COLLECTIONS: BrollCollection[] = [
  {
    id: 'col-1',
    title: 'Creator launch week',
    group: 'yours',
    clipIds: ['b1', 'b4', 'b5', 'b7'],
    accent: '#EDF485',
    description: 'Go-to desk, coffee, and golden-hour cuts for announcement reels.',
  },
  {
    id: 'col-2',
    title: 'Packing 100 orders',
    group: 'yours',
    clipIds: ['b3', 'b2', 'b9', 'b8'],
    accent: '#EDF485',
    description: 'Tactile unboxing, tissue paper, and shelf restock moments.',
  },
  {
    id: 'col-3',
    title: 'Morning reset vlog',
    group: 'yours',
    clipIds: ['b6', 'b4', 'b12'],
    accent: '#EDF485',
    description: 'Quiet sunlit wellness and iced matcha frames for slow intros.',
  },
  {
    id: 'col-3b',
    title: 'Day in my life',
    group: 'yours',
    clipIds: ['b1', 'b5', 'b4', 'b6'],
    accent: '#EDF485',
    description: 'Versatile desk, street walk, coffee, and studio cuts for weekly vlogs.',
  },
  {
    id: 'col-4',
    title: 'Laptop & desk',
    group: 'tags',
    tagId: 'laptop',
    clipIds: ['b1', 'b7'],
    accent: '#F7C6EE',
    description: 'Auto-grouped from every clip tagged Laptop.',
  },
  {
    id: 'col-5',
    title: 'Inventory',
    group: 'tags',
    tagId: 'inventory',
    clipIds: ['b2', 'b3', 'b8'],
    accent: '#F7C6EE',
    description: 'Auto-grouped from every clip tagged Inventory.',
  },
  {
    id: 'col-6',
    title: 'Food and drink',
    group: 'tags',
    tagId: 'food-and-drink',
    clipIds: ['b4', 'b5', 'b10'],
    accent: '#F7C6EE',
    description: 'Auto-grouped from cafe, latte, and pastry shots.',
  },
  {
    id: 'col-7',
    title: 'Out and about',
    group: 'tags',
    tagId: 'out-and-about',
    clipIds: ['b5', 'b4', 'b11'],
    accent: '#F7C6EE',
    description: 'Auto-grouped from outdoor walks and golden-hour streets.',
  },
];

export const INITIAL_DUPLICATES: DuplicateGroup[] = [
  {
    id: 'dup-1',
    label: 'Matcha cafe take',
    reason: '98% visual match · same camera roll import',
    best: {
      id: 'd1-a',
      title: 'Iced matcha & croissant (4K master)',
      meta: '4K · 42.1 MB · Original',
      duration: '0:06',
      image: brollMatchaImg,
    },
    copy: {
      id: 'd1-b',
      title: 'IMG_4812_matcha_copy.mov',
      meta: '1080p · 18.4 MB · Re-saved',
      duration: '0:06',
      image: brollMatchaImg,
      imageClass: 'brightness-[0.96]',
    },
  },
  {
    id: 'dup-2',
    label: 'Packing tissue paper',
    reason: 'Exact audio waveform & length',
    best: {
      id: 'd2-a',
      title: 'Packing box blush tissue (Final)',
      meta: '4K · 64.0 MB · Favorited',
      duration: '0:14',
      image: brollPackingImg,
    },
    copy: {
      id: 'd2-b',
      title: 'packing_box_trimmed_v2.mp4',
      meta: '1080p · 29.2 MB · AirDrop copy',
      duration: '0:14',
      image: brollPackingImg,
      imageClass: 'contrast-[0.95]',
    },
  },
  {
    id: 'dup-3',
    label: 'Desk laptop typing',
    reason: '96% frame similarity across 8s',
    best: {
      id: 'd3-a',
      title: 'Morning typing at oak desk',
      meta: '4K · 42.0 MB · Original',
      duration: '0:08',
      image: brollLaptopImg,
    },
    copy: {
      id: 'd3-b',
      title: 'desk_broll_export_old.mp4',
      meta: '720p · 11.6 MB · Compressed',
      duration: '0:08',
      image: brollLaptopImg,
      imageClass: 'saturate-[0.9]',
    },
  },
];

export const BROLL_SAMPLE_IMAGES = {
  laptop: brollLaptopImg,
  inventory: brollInventoryImg,
  packing: brollPackingImg,
  matcha: brollMatchaImg,
  out: brollOutImg,
  fitness: brollFitnessImg,
};
