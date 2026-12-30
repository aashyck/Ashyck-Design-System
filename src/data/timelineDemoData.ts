import brollLaptopImg from '../assets/images/broll_laptop_desk_1798575515478.jpg';
import brollInventoryImg from '../assets/images/broll_inventory_shelves_1798575514171.jpg';
import brollPackingImg from '../assets/images/broll_packing_orders_1798575513828.jpg';
import brollMatchaImg from '../assets/images/broll_food_matcha_1798575516732.jpg';
import brollOutImg from '../assets/images/broll_out_and_about_1798575516682.jpg';
import brollFitnessImg from '../assets/images/broll_fitness_pilates_1798575516969.jpg';

export type TimelineTrackType = 'video' | 'overlay' | 'text' | 'audio' | 'effects';
export type TimelineClipKind =
  | 'video'
  | 'overlay'
  | 'text'
  | 'audio'
  | 'effect'
  | 'transition'
  | 'filter'
  | 'sticker';

export type TrackHeightMode = 'compact' | 'default' | 'tall';
export type ProjectResolution = '3840x2160' | '1920x1080' | '1080x1920';
export type ProjectFps = 24 | 30 | 60;
export type PreviewQuality = 'full' | 'half' | 'quarter';
export type TimelineTool = 'select' | 'multi' | 'split';

export interface TimelineTrack {
  id: string;
  type: TimelineTrackType;
  name: string;
  visible: boolean;
  muted: boolean;
  locked: boolean;
  height: TrackHeightMode;
}

export interface VideoClipProperties {
  posX: number; // -50 to 50 (% offset)
  posY: number; // -50 to 50 (% offset)
  scale: number; // 50 to 200 (%)
  rotation: number; // -180 to 180 (deg)
  opacity: number; // 0 to 100 (%)
  cropTop: number; // 0 to 40 (%)
  cropBottom: number; // 0 to 40 (%)
  cropLeft: number; // 0 to 40 (%)
  cropRight: number; // 0 to 40 (%)
  speed: number; // 0.25 to 4
  volume: number; // 0 to 150 (%)
  fadeIn: number; // seconds
  fadeOut: number; // seconds
}

export interface AudioClipProperties {
  volume: number; // 0 to 150 (%)
  fadeIn: number; // seconds
  fadeOut: number; // seconds
  speed: number; // 0.5 to 2
  balance: number; // -100 (L) to 100 (R)
}

export interface TextClipProperties {
  content: string;
  font: 'Outfit' | 'Plus Jakarta Sans' | 'Georgia' | 'JetBrains Mono';
  fontSize: number; // 14 to 64 px
  color: string;
  align: 'left' | 'center' | 'right';
  posX: number; // -45 to 45 (%)
  posY: number; // -45 to 45 (%)
  opacity: number; // 0 to 100 (%)
  animation: 'none' | 'fade' | 'slide-up' | 'pop' | 'typewriter';
}

export interface FxClipProperties {
  intensity: number; // 0 to 100 (%)
  preset: string;
  badgeText?: string;
}

export interface TimelineClipItem {
  id: string;
  trackId: string;
  kind: TimelineClipKind;
  title: string;
  start: number; // seconds
  duration: number; // seconds
  accentBg: string;
  accentText: string;
  thumbnail?: string;
  waveform?: number[];
  videoProps?: VideoClipProperties;
  audioProps?: AudioClipProperties;
  textProps?: TextClipProperties;
  fxProps?: FxClipProperties;
}

export type ResourceCategoryId =
  | 'media'
  | 'audio'
  | 'text'
  | 'stickers'
  | 'effects'
  | 'transitions'
  | 'filters'
  | 'overlays';

export interface ResourceLibraryItem {
  id: string;
  category: ResourceCategoryId;
  clipKind: TimelineClipKind;
  targetTrackType: TimelineTrackType;
  title: string;
  subtitle: string;
  defaultDuration: number;
  accentBg: string;
  accentText: string;
  thumbnail?: string;
  waveform?: number[];
  defaultTextProps?: Partial<TextClipProperties>;
  defaultFxProps?: Partial<FxClipProperties>;
}

export interface TimelineProjectSettings {
  name: string;
  resolution: ProjectResolution;
  fps: ProjectFps;
  previewQuality: PreviewQuality;
  snapEnabled: boolean;
  magneticEnabled: boolean;
  showWaveforms: boolean;
  showThumbnails: boolean;
  timecodeMode: 'seconds' | 'frames';
}

export interface TimelineDocumentState {
  settings: TimelineProjectSettings;
  tracks: TimelineTrack[];
  clips: TimelineClipItem[];
  rangeIn: number;
  rangeOut: number;
}

export const TIMELINE_MIN_DURATION = 0.4;
export const TIMELINE_MAX_LENGTH = 42;

export const DEFAULT_VIDEO_PROPS: VideoClipProperties = {
  posX: 0,
  posY: 0,
  scale: 100,
  rotation: 0,
  opacity: 100,
  cropTop: 0,
  cropBottom: 0,
  cropLeft: 0,
  cropRight: 0,
  speed: 1,
  volume: 85,
  fadeIn: 0.3,
  fadeOut: 0.3,
};

export const DEFAULT_AUDIO_PROPS: AudioClipProperties = {
  volume: 80,
  fadeIn: 0.8,
  fadeOut: 1.2,
  speed: 1,
  balance: 0,
};

export const DEFAULT_TEXT_PROPS: TextClipProperties = {
  content: 'KYOTO DAWN — DAY 01',
  font: 'Outfit',
  fontSize: 32,
  color: '#FFFFFF',
  align: 'center',
  posX: 0,
  posY: 22,
  opacity: 100,
  animation: 'fade',
};

export const DEFAULT_FX_PROPS: FxClipProperties = {
  intensity: 70,
  preset: 'Warm Halation',
};

function makeWave(seed: number, len = 36): number[] {
  return Array.from({ length: len }, (_, i) => {
    const a = Math.abs(Math.sin((i + seed * 3) * 0.45));
    const b = Math.abs(Math.cos((i + seed) * 0.82));
    return Math.max(0.18, Math.min(1, Number((0.2 + a * 0.52 + b * 0.28).toFixed(2))));
  });
}

export const TRAVEL_FILM_WAVEFORMS = {
  score: makeWave(1, 56),
  cafe: makeWave(4, 34),
  swoosh: makeWave(9, 18),
  ambient: makeWave(6, 44),
};

export const RESOURCE_CATEGORIES: { id: ResourceCategoryId; label: string }[] = [
  { id: 'media', label: 'Media' },
  { id: 'audio', label: 'Audio' },
  { id: 'text', label: 'Text' },
  { id: 'stickers', label: 'Stickers' },
  { id: 'effects', label: 'Effects' },
  { id: 'transitions', label: 'Transitions' },
  { id: 'filters', label: 'Filters' },
  { id: 'overlays', label: 'Overlays' },
];

export const RESOURCE_LIBRARY: ResourceLibraryItem[] = [
  // Media (Video footage)
  {
    id: 'res-m1',
    category: 'media',
    clipKind: 'video',
    targetTrackType: 'video',
    title: 'Golden Street Walk POV',
    subtitle: '4K · 0:06 · Natural Light',
    defaultDuration: 6,
    accentBg: '#F9B4ED',
    accentText: '#160C15',
    thumbnail: brollOutImg,
  },
  {
    id: 'res-m2',
    category: 'media',
    clipKind: 'video',
    targetTrackType: 'video',
    title: 'Morning Matcha Cafe',
    subtitle: '4K · 0:05 · Handheld',
    defaultDuration: 5,
    accentBg: '#BDE7C8',
    accentText: '#122618',
    thumbnail: brollMatchaImg,
  },
  {
    id: 'res-m3',
    category: 'media',
    clipKind: 'video',
    targetTrackType: 'video',
    title: 'Oak Desk Journal Notes',
    subtitle: '4K · 0:06 · Slow Pan',
    defaultDuration: 6,
    accentBg: '#B0E0F7',
    accentText: '#102530',
    thumbnail: brollLaptopImg,
  },
  {
    id: 'res-m4',
    category: 'media',
    clipKind: 'video',
    targetTrackType: 'video',
    title: 'Boutique Shelf B-Roll',
    subtitle: '4K · 0:05 · Macro',
    defaultDuration: 5,
    accentBg: '#DCC9F7',
    accentText: '#1D142B',
    thumbnail: brollInventoryImg,
  },
  {
    id: 'res-m5',
    category: 'media',
    clipKind: 'video',
    targetTrackType: 'video',
    title: 'Sunlit Packing Ritual',
    subtitle: '4K · 0:04 · Overhead',
    defaultDuration: 4,
    accentBg: '#FCD5B5',
    accentText: '#2B1A0D',
    thumbnail: brollPackingImg,
  },
  {
    id: 'res-m6',
    category: 'media',
    clipKind: 'video',
    targetTrackType: 'video',
    title: 'Morning Yoga Studio',
    subtitle: '4K · 0:05 · Wide Frame',
    defaultDuration: 5,
    accentBg: '#EDF485',
    accentText: '#141410',
    thumbnail: brollFitnessImg,
  },

  // Audio
  {
    id: 'res-a1',
    category: 'audio',
    clipKind: 'audio',
    targetTrackType: 'audio',
    title: 'Kyoto Drift — Analog Score',
    subtitle: '92 BPM · 0:18 · Stereo',
    defaultDuration: 14,
    accentBg: '#BDE7C8',
    accentText: '#122618',
    waveform: TRAVEL_FILM_WAVEFORMS.score,
  },
  {
    id: 'res-a2',
    category: 'audio',
    clipKind: 'audio',
    targetTrackType: 'audio',
    title: 'Morning Espresso Ambience',
    subtitle: 'Room Tone · 0:08',
    defaultDuration: 8,
    accentBg: '#B0E0F7',
    accentText: '#102530',
    waveform: TRAVEL_FILM_WAVEFORMS.cafe,
  },
  {
    id: 'res-a3',
    category: 'audio',
    clipKind: 'audio',
    targetTrackType: 'audio',
    title: 'Tape Whoosh Cut SFX',
    subtitle: 'Transition Hit · 0:01.6',
    defaultDuration: 1.6,
    accentBg: '#FCD5B5',
    accentText: '#2B1A0D',
    waveform: TRAVEL_FILM_WAVEFORMS.swoosh,
  },

  // Text
  {
    id: 'res-t1',
    category: 'text',
    clipKind: 'text',
    targetTrackType: 'text',
    title: 'Chapter Opening Title',
    subtitle: 'Outfit Display · Fade In',
    defaultDuration: 4,
    accentBg: '#F9B4ED',
    accentText: '#160C15',
    defaultTextProps: {
      content: 'KYOTO DAWN — REEL 04',
      font: 'Outfit',
      fontSize: 34,
      color: '#FFFFFF',
      align: 'center',
      posX: 0,
      posY: 0,
      opacity: 100,
      animation: 'fade',
    },
  },
  {
    id: 'res-t2',
    category: 'text',
    clipKind: 'text',
    targetTrackType: 'text',
    title: 'Minimal Location Tag',
    subtitle: 'Mono Stamp · Lower Left',
    defaultDuration: 4.5,
    accentBg: '#EDF485',
    accentText: '#141410',
    defaultTextProps: {
      content: '35.0116° N · HIGASHIYAMA',
      font: 'JetBrains Mono',
      fontSize: 18,
      color: '#EDF485',
      align: 'left',
      posX: -22,
      posY: 32,
      opacity: 96,
      animation: 'slide-up',
    },
  },
  {
    id: 'res-t3',
    category: 'text',
    clipKind: 'text',
    targetTrackType: 'text',
    title: 'Editorial Pull Quote',
    subtitle: 'Serif · Warm Cream',
    defaultDuration: 4,
    accentBg: '#DCC9F7',
    accentText: '#1D142B',
    defaultTextProps: {
      content: 'slow mornings, sunlit frames',
      font: 'Georgia',
      fontSize: 24,
      color: '#FFFDF7',
      align: 'center',
      posX: 0,
      posY: 26,
      opacity: 95,
      animation: 'pop',
    },
  },

  // Stickers
  {
    id: 'res-s1',
    category: 'stickers',
    clipKind: 'sticker',
    targetTrackType: 'effects',
    title: 'Boarding Pass Badge',
    subtitle: 'Travel Stamp · Pastel Pink',
    defaultDuration: 3.5,
    accentBg: '#F9B4ED',
    accentText: '#160C15',
    defaultFxProps: { intensity: 90, preset: 'Boarding Pass', badgeText: 'TYO → KIX · 06:40' },
  },
  {
    id: 'res-s2',
    category: 'stickers',
    clipKind: 'sticker',
    targetTrackType: 'effects',
    title: '35mm Film Frame Tag',
    subtitle: 'Analog Badge · Pastel Yellow',
    defaultDuration: 4,
    accentBg: '#EDF485',
    accentText: '#141410',
    defaultFxProps: { intensity: 85, preset: '35mm Tag', badgeText: 'PORTRA 400 · REC' },
  },
  {
    id: 'res-s3',
    category: 'stickers',
    clipKind: 'sticker',
    targetTrackType: 'effects',
    title: 'Geo Pin — Cafe Stop',
    subtitle: 'Location Pin · Mint',
    defaultDuration: 3,
    accentBg: '#BDE7C8',
    accentText: '#122618',
    defaultFxProps: { intensity: 88, preset: 'Geo Pin', badgeText: 'MATCHA HOUSE' },
  },

  // Effects
  {
    id: 'res-e1',
    category: 'effects',
    clipKind: 'effect',
    targetTrackType: 'effects',
    title: '16mm Film Grain',
    subtitle: 'Organic Texture · 65%',
    defaultDuration: 5,
    accentBg: '#FCD5B5',
    accentText: '#2B1A0D',
    defaultFxProps: { intensity: 65, preset: '16mm Grain' },
  },
  {
    id: 'res-e2',
    category: 'effects',
    clipKind: 'effect',
    targetTrackType: 'effects',
    title: 'Warm Halation Bloom',
    subtitle: 'Highlight Glow · 55%',
    defaultDuration: 4.5,
    accentBg: '#F9B4ED',
    accentText: '#160C15',
    defaultFxProps: { intensity: 55, preset: 'Warm Halation' },
  },
  {
    id: 'res-e3',
    category: 'effects',
    clipKind: 'effect',
    targetTrackType: 'effects',
    title: 'Soft Vignette',
    subtitle: 'Cinema Edge · 48%',
    defaultDuration: 6,
    accentBg: '#DCC9F7',
    accentText: '#1D142B',
    defaultFxProps: { intensity: 48, preset: 'Soft Vignette' },
  },

  // Transitions
  {
    id: 'res-tr1',
    category: 'transitions',
    clipKind: 'transition',
    targetTrackType: 'effects',
    title: 'Cross Dissolve',
    subtitle: 'Smooth Blend · 1.2s',
    defaultDuration: 1.4,
    accentBg: '#B0E0F7',
    accentText: '#102530',
    defaultFxProps: { intensity: 75, preset: 'Cross Dissolve' },
  },
  {
    id: 'res-tr2',
    category: 'transitions',
    clipKind: 'transition',
    targetTrackType: 'effects',
    title: 'Film Flash Burn',
    subtitle: 'Warm Light Leak · 1.0s',
    defaultDuration: 1.2,
    accentBg: '#FCD5B5',
    accentText: '#2B1A0D',
    defaultFxProps: { intensity: 82, preset: 'Film Flash' },
  },
  {
    id: 'res-tr3',
    category: 'transitions',
    clipKind: 'transition',
    targetTrackType: 'effects',
    title: 'Anamorphic Whip',
    subtitle: 'Directional Motion · 0.9s',
    defaultDuration: 1.0,
    accentBg: '#EDF485',
    accentText: '#141410',
    defaultFxProps: { intensity: 80, preset: 'Whip Pan' },
  },

  // Filters
  {
    id: 'res-f1',
    category: 'filters',
    clipKind: 'filter',
    targetTrackType: 'effects',
    title: 'Kodak Portra Warm',
    subtitle: 'LUT · Golden Skin & Shadows',
    defaultDuration: 7,
    accentBg: '#FCD5B5',
    accentText: '#2B1A0D',
    defaultFxProps: { intensity: 72, preset: 'Portra Warm' },
  },
  {
    id: 'res-f2',
    category: 'filters',
    clipKind: 'filter',
    targetTrackType: 'effects',
    title: 'Alpine Morning Crisp',
    subtitle: 'LUT · Cool Teal & Clean Whites',
    defaultDuration: 6,
    accentBg: '#B0E0F7',
    accentText: '#102530',
    defaultFxProps: { intensity: 68, preset: 'Alpine Crisp' },
  },
  {
    id: 'res-f3',
    category: 'filters',
    clipKind: 'filter',
    targetTrackType: 'effects',
    title: 'Monochrome 35mm',
    subtitle: 'LUT · High Contrast Silver',
    defaultDuration: 5,
    accentBg: '#ECECE8',
    accentText: '#141416',
    defaultFxProps: { intensity: 85, preset: 'Mono 35mm' },
  },

  // Overlays
  {
    id: 'res-o1',
    category: 'overlays',
    clipKind: 'overlay',
    targetTrackType: 'overlay',
    title: 'Desk Detail PiP',
    subtitle: 'Corner Picture-in-Picture',
    defaultDuration: 4.5,
    accentBg: '#DCC9F7',
    accentText: '#1D142B',
    thumbnail: brollLaptopImg,
  },
  {
    id: 'res-o2',
    category: 'overlays',
    clipKind: 'overlay',
    targetTrackType: 'overlay',
    title: 'Matcha Cutaway Card',
    subtitle: 'Split Overlay · Warm Blend',
    defaultDuration: 4,
    accentBg: '#BDE7C8',
    accentText: '#122618',
    thumbnail: brollMatchaImg,
  },
];

export const INITIAL_TIMELINE_PROJECT: TimelineDocumentState = {
  settings: {
    name: 'Travel Film — Cinematic Edit',
    resolution: '3840x2160',
    fps: 24,
    previewQuality: 'full',
    snapEnabled: true,
    magneticEnabled: false,
    showWaveforms: true,
    showThumbnails: true,
    timecodeMode: 'seconds',
  },
  tracks: [
    { id: 'tr-effects', type: 'effects', name: 'FX & Grades', visible: true, muted: false, locked: false, height: 'compact' },
    { id: 'tr-text', type: 'text', name: 'Titles & Text', visible: true, muted: false, locked: false, height: 'compact' },
    { id: 'tr-overlay', type: 'overlay', name: 'Overlay PiP', visible: true, muted: false, locked: false, height: 'default' },
    { id: 'tr-video', type: 'video', name: 'Main Video', visible: true, muted: false, locked: false, height: 'tall' },
    { id: 'tr-audio', type: 'audio', name: 'Soundtrack', visible: true, muted: false, locked: false, height: 'default' },
  ],
  clips: [
    // Main Video Track
    {
      id: 'clip-v1',
      trackId: 'tr-video',
      kind: 'video',
      title: 'Street Walk Arrival',
      start: 0,
      duration: 6.2,
      accentBg: '#F9B4ED',
      accentText: '#160C15',
      thumbnail: brollOutImg,
      videoProps: { ...DEFAULT_VIDEO_PROPS, scale: 104, fadeIn: 0.5, fadeOut: 0.4 },
    },
    {
      id: 'clip-v2',
      trackId: 'tr-video',
      kind: 'video',
      title: 'Morning Matcha Light',
      start: 6.2,
      duration: 6.4,
      accentBg: '#BDE7C8',
      accentText: '#122618',
      thumbnail: brollMatchaImg,
      videoProps: { ...DEFAULT_VIDEO_PROPS, scale: 100, fadeIn: 0.25, fadeOut: 0.25 },
    },
    {
      id: 'clip-v3',
      trackId: 'tr-video',
      kind: 'video',
      title: 'Oak Desk Journal',
      start: 12.6,
      duration: 6.8,
      accentBg: '#B0E0F7',
      accentText: '#102530',
      thumbnail: brollLaptopImg,
      videoProps: { ...DEFAULT_VIDEO_PROPS, scale: 102, fadeIn: 0.3, fadeOut: 0.3 },
    },
    {
      id: 'clip-v4',
      trackId: 'tr-video',
      kind: 'video',
      title: 'Sunlit Studio Restock',
      start: 19.4,
      duration: 6.6,
      accentBg: '#FCD5B5',
      accentText: '#2B1A0D',
      thumbnail: brollInventoryImg,
      videoProps: { ...DEFAULT_VIDEO_PROPS, scale: 100, fadeIn: 0.25, fadeOut: 0.6 },
    },

    // Overlay PiP Track
    {
      id: 'clip-o1',
      trackId: 'tr-overlay',
      kind: 'overlay',
      title: 'Packing Ribbon Detail',
      start: 7.2,
      duration: 4.4,
      accentBg: '#DCC9F7',
      accentText: '#1D142B',
      thumbnail: brollPackingImg,
      videoProps: { ...DEFAULT_VIDEO_PROPS, posX: 24, posY: -18, scale: 68, opacity: 94, fadeIn: 0.35, fadeOut: 0.35 },
    },
    {
      id: 'clip-o2',
      trackId: 'tr-overlay',
      kind: 'overlay',
      title: 'Morning Yoga Frame',
      start: 15.6,
      duration: 4.6,
      accentBg: '#EDF485',
      accentText: '#141410',
      thumbnail: brollFitnessImg,
      videoProps: { ...DEFAULT_VIDEO_PROPS, posX: -22, posY: 14, scale: 64, opacity: 92, fadeIn: 0.3, fadeOut: 0.3 },
    },

    // Text Track
    {
      id: 'clip-t1',
      trackId: 'tr-text',
      kind: 'text',
      title: 'KYOTO DAWN',
      start: 0.6,
      duration: 4.6,
      accentBg: '#F9B4ED',
      accentText: '#160C15',
      textProps: {
        content: 'KYOTO DAWN',
        font: 'Outfit',
        fontSize: 36,
        color: '#FFFFFF',
        align: 'center',
        posX: 0,
        posY: -6,
        opacity: 100,
        animation: 'fade',
      },
    },
    {
      id: 'clip-t2',
      trackId: 'tr-text',
      kind: 'text',
      title: '35.01° N · Cafe Cut',
      start: 7.4,
      duration: 4.2,
      accentBg: '#EDF485',
      accentText: '#141410',
      textProps: {
        content: '35.01° N · HIGASHIYAMA',
        font: 'JetBrains Mono',
        fontSize: 16,
        color: '#EDF485',
        align: 'left',
        posX: -18,
        posY: 30,
        opacity: 96,
        animation: 'slide-up',
      },
    },
    {
      id: 'clip-t3',
      trackId: 'tr-text',
      kind: 'text',
      title: 'Chapter II · Edit Notes',
      start: 14.0,
      duration: 4.8,
      accentBg: '#B0E0F7',
      accentText: '#102530',
      textProps: {
        content: 'golden hour edit notes',
        font: 'Georgia',
        fontSize: 24,
        color: '#FFFDF7',
        align: 'center',
        posX: 0,
        posY: 26,
        opacity: 96,
        animation: 'pop',
      },
    },

    // Audio Track
    {
      id: 'clip-a1',
      trackId: 'tr-audio',
      kind: 'audio',
      title: 'Kyoto Drift — Lo-Fi Score',
      start: 0,
      duration: 18.8,
      accentBg: '#BDE7C8',
      accentText: '#122618',
      waveform: TRAVEL_FILM_WAVEFORMS.score,
      audioProps: { volume: 78, fadeIn: 1.2, fadeOut: 1.4, speed: 1, balance: 0 },
    },
    {
      id: 'clip-a2',
      trackId: 'tr-audio',
      kind: 'audio',
      title: 'Rain & Cafe Tail',
      start: 19.0,
      duration: 7.0,
      accentBg: '#B0E0F7',
      accentText: '#102530',
      waveform: TRAVEL_FILM_WAVEFORMS.ambient,
      audioProps: { volume: 72, fadeIn: 0.6, fadeOut: 1.5, speed: 1, balance: -10 },
    },

    // Effects & Transitions Track (non-overlapping for clean legibility & editing)
    {
      id: 'clip-fx1',
      trackId: 'tr-effects',
      kind: 'filter',
      title: 'Portra 400 Warm',
      start: 0,
      duration: 5.5,
      accentBg: '#FCD5B5',
      accentText: '#2B1A0D',
      fxProps: { intensity: 72, preset: 'Portra Warm' },
    },
    {
      id: 'clip-fx2',
      trackId: 'tr-effects',
      kind: 'transition',
      title: 'Cross Dissolve',
      start: 5.5,
      duration: 1.5,
      accentBg: '#B0E0F7',
      accentText: '#102530',
      fxProps: { intensity: 80, preset: 'Cross Dissolve' },
    },
    {
      id: 'clip-fx3',
      trackId: 'tr-effects',
      kind: 'sticker',
      title: '35mm Film Tag',
      start: 12.8,
      duration: 4.5,
      accentBg: '#EDF485',
      accentText: '#141410',
      fxProps: { intensity: 88, preset: '35mm Tag', badgeText: 'PORTRA 400 · REC' },
    },
    {
      id: 'clip-fx4',
      trackId: 'tr-effects',
      kind: 'effect',
      title: 'Warm Halation Bloom',
      start: 18.8,
      duration: 6.2,
      accentBg: '#F9B4ED',
      accentText: '#160C15',
      fxProps: { intensity: 64, preset: 'Warm Halation' },
    },
  ],
  rangeIn: 0,
  rangeOut: 26,
};

export const EMPTY_TIMELINE_PROJECT: TimelineDocumentState = {
  settings: { ...INITIAL_TIMELINE_PROJECT.settings },
  tracks: [
    { id: 'tr-video', type: 'video', name: 'Main Video', visible: true, muted: false, locked: false, height: 'tall' },
    { id: 'tr-audio', type: 'audio', name: 'Soundtrack', visible: true, muted: false, locked: false, height: 'default' },
  ],
  clips: [],
  rangeIn: 0,
  rangeOut: 20,
};

/* --------------------------------------------------------------------------
 * Pure Timeline Helpers & Reducers (Testable & Undo-friendly)
 * -------------------------------------------------------------------------- */
let timelineIdCounter = 1;

export function nextTimelineId(prefix: string): string {
  const id = `${prefix}-${timelineIdCounter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  timelineIdCounter += 1;
  return id;
}

export function roundTime(t: number): number {
  return Math.max(0, Math.round(t * 100) / 100);
}

export function formatTimecode(seconds: number, fps: ProjectFps = 24, mode: 'seconds' | 'frames' = 'seconds'): string {
  const safe = Math.max(0, seconds) + 1e-6;
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  if (mode === 'frames') {
    const frames = Math.min(fps - 1, Math.floor((safe - Math.floor(safe)) * fps));
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  }
  const tenths = Math.min(9, Math.floor((safe - Math.floor(safe)) * 10));
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${tenths}`;
}

export function getTimelineTotalDuration(clips: TimelineClipItem[]): number {
  if (clips.length === 0) return 20;
  const maxEnd = clips.reduce((acc, c) => Math.max(acc, c.start + c.duration), 20);
  return Math.max(20, Math.min(TIMELINE_MAX_LENGTH, Math.ceil(maxEnd + 2)));
}

export function clampPlaybackRange(
  rangeIn: number,
  rangeOut: number,
  totalDuration: number,
): { rangeIn: number; rangeOut: number } {
  const safeTotal = Math.max(1, totalDuration);
  const nextOut = roundTime(Math.max(1, Math.min(safeTotal, rangeOut)));
  const nextIn = roundTime(Math.max(0, Math.min(Math.max(0, nextOut - 1), rangeIn)));
  return { rangeIn: nextIn, rangeOut: nextOut };
}

export function isTrackCompatibleWithClip(trackType: TimelineTrackType, clipKind: TimelineClipKind): boolean {
  if (trackType === 'video') return clipKind === 'video' || clipKind === 'overlay';
  if (trackType === 'overlay') return clipKind === 'overlay' || clipKind === 'video';
  if (trackType === 'text') return clipKind === 'text';
  if (trackType === 'audio') return clipKind === 'audio';
  return clipKind === 'effect' || clipKind === 'transition' || clipKind === 'filter' || clipKind === 'sticker';
}

export function snapTimelineValue(
  rawTime: number,
  options: {
    enabled: boolean;
    playhead: number;
    clips: TimelineClipItem[];
    ignoreClipId?: string;
    threshold?: number;
  },
): number {
  const clamped = roundTime(rawTime);
  if (!options.enabled) return clamped;
  const threshold = options.threshold ?? 0.3;
  const candidates: number[] = [0, options.playhead];
  for (let g = 0; g <= TIMELINE_MAX_LENGTH; g += 1) candidates.push(g);
  for (const c of options.clips) {
    if (c.id === options.ignoreClipId) continue;
    candidates.push(roundTime(c.start), roundTime(c.start + c.duration));
  }
  let best = clamped;
  let bestDist = threshold;
  for (const cand of candidates) {
    const d = Math.abs(cand - clamped);
    if (d <= bestDist) {
      bestDist = d;
      best = cand;
    }
  }
  return roundTime(best);
}

export function closeTrackGaps(clips: TimelineClipItem[], trackId: string): TimelineClipItem[] {
  const onTrack = clips.filter((c) => c.trackId === trackId).sort((a, b) => a.start - b.start);
  let cursor = 0;
  const updatedById = new Map<string, TimelineClipItem>();
  for (const clip of onTrack) {
    const nextStart = roundTime(cursor);
    updatedById.set(clip.id, { ...clip, start: nextStart });
    cursor = nextStart + clip.duration;
  }
  return clips.map((c) => updatedById.get(c.id) ?? c);
}

export function splitClipAtTime(
  state: TimelineDocumentState,
  clipId: string,
  playhead: number,
): { nextState: TimelineDocumentState; newClipId?: string; error?: string } {
  const clip = state.clips.find((c) => c.id === clipId);
  if (!clip) return { nextState: state, error: 'Clip not found' };
  const track = state.tracks.find((t) => t.id === clip.trackId);
  if (track?.locked) return { nextState: state, error: `Track "${track.name}" is locked` };

  const cut = roundTime(playhead);
  if (cut <= clip.start + TIMELINE_MIN_DURATION || cut >= clip.start + clip.duration - TIMELINE_MIN_DURATION) {
    return { nextState: state, error: 'Move playhead inside the clip bounds to split' };
  }

  const leftDuration = roundTime(cut - clip.start);
  const rightDuration = roundTime(clip.start + clip.duration - cut);
  const rightId = nextTimelineId(`${clip.id}-s`);

  const leftClip: TimelineClipItem = { ...clip, duration: leftDuration };
  const rightClip: TimelineClipItem = {
    ...clip,
    id: rightId,
    title: clip.title.endsWith(' (B)') ? clip.title : `${clip.title} (B)`,
    start: cut,
    duration: rightDuration,
  };

  return {
    newClipId: rightId,
    nextState: {
      ...state,
      clips: state.clips.flatMap((c) => (c.id === clip.id ? [leftClip, rightClip] : [c])),
    },
  };
}

export function trimClipBounds(
  state: TimelineDocumentState,
  clipId: string,
  edge: 'left' | 'right',
  newEdgeTime: number,
): { nextState: TimelineDocumentState; error?: string } {
  const clip = state.clips.find((c) => c.id === clipId);
  if (!clip) return { nextState: state };
  const track = state.tracks.find((t) => t.id === clip.trackId);
  if (track?.locked) return { nextState: state, error: `Track "${track.name}" is locked` };

  const oldEnd = roundTime(clip.start + clip.duration);
  let nextStart = clip.start;
  let nextDuration = clip.duration;

  if (edge === 'left') {
    const maxStart = roundTime(oldEnd - TIMELINE_MIN_DURATION);
    nextStart = Math.max(0, Math.min(maxStart, roundTime(newEdgeTime)));
    nextDuration = roundTime(oldEnd - nextStart);
  } else {
    const minEnd = roundTime(clip.start + TIMELINE_MIN_DURATION);
    const nextEnd = Math.min(TIMELINE_MAX_LENGTH, Math.max(minEnd, roundTime(newEdgeTime)));
    nextDuration = roundTime(nextEnd - clip.start);
  }

  let nextClips = state.clips.map((c) =>
    c.id === clipId ? { ...c, start: nextStart, duration: nextDuration } : c,
  );
  if (state.settings.magneticEnabled) {
    nextClips = closeTrackGaps(nextClips, clip.trackId);
  }

  return { nextState: { ...state, clips: nextClips } };
}

export function moveClipPosition(
  state: TimelineDocumentState,
  clipId: string,
  nextStart: number,
  targetTrackId?: string,
): { nextState: TimelineDocumentState; error?: string } {
  const clip = state.clips.find((c) => c.id === clipId);
  if (!clip) return { nextState: state };
  const sourceTrack = state.tracks.find((t) => t.id === clip.trackId);
  if (sourceTrack?.locked) return { nextState: state, error: `Track "${sourceTrack.name}" is locked` };

  let resolvedTrackId = clip.trackId;
  if (targetTrackId && targetTrackId !== clip.trackId) {
    const targetTrack = state.tracks.find((t) => t.id === targetTrackId);
    if (!targetTrack) return { nextState: state };
    if (targetTrack.locked) return { nextState: state, error: `Target track "${targetTrack.name}" is locked` };
    if (!isTrackCompatibleWithClip(targetTrack.type, clip.kind)) {
      return { nextState: state, error: `Cannot place ${clip.kind} clip on ${targetTrack.name}` };
    }
    resolvedTrackId = targetTrack.id;
  }

  const clampedStart = Math.max(0, Math.min(TIMELINE_MAX_LENGTH - clip.duration, roundTime(nextStart)));
  let nextClips = state.clips.map((c) =>
    c.id === clipId ? { ...c, start: clampedStart, trackId: resolvedTrackId } : c,
  );
  if (state.settings.magneticEnabled) {
    nextClips = closeTrackGaps(nextClips, resolvedTrackId);
    if (resolvedTrackId !== clip.trackId) {
      nextClips = closeTrackGaps(nextClips, clip.trackId);
    }
  }
  return { nextState: { ...state, clips: nextClips } };
}

export function deleteSelectedClips(
  state: TimelineDocumentState,
  clipIds: string[],
): { nextState: TimelineDocumentState; deletedCount: number; lockedBlockedCount: number } {
  const lockedIds = new Set(state.tracks.filter((t) => t.locked).map((t) => t.id));
  const idSet = new Set(clipIds);
  let lockedBlockedCount = 0;
  const affectedTrackIds = new Set<string>();

  const remaining = state.clips.filter((c) => {
    if (!idSet.has(c.id)) return true;
    if (lockedIds.has(c.trackId)) {
      lockedBlockedCount += 1;
      return true;
    }
    affectedTrackIds.add(c.trackId);
    return false;
  });

  let nextClips = remaining;
  if (state.settings.magneticEnabled) {
    affectedTrackIds.forEach((trId) => {
      nextClips = closeTrackGaps(nextClips, trId);
    });
  }

  const deletedCount = state.clips.length - remaining.length;
  return {
    nextState: { ...state, clips: nextClips },
    deletedCount,
    lockedBlockedCount,
  };
}
