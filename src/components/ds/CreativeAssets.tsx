import React, { useState } from 'react';
import { CheckIcon, HeartIcon as HeartBold } from '@solar-icons/react/bold';
import {
  CodeFileIcon,
  CopyIcon,
  DocumentTextIcon,
  EyeIcon,
  FileIcon,
  FileTextIcon,
  Folder2Icon,
  GalleryMinimalisticIcon,
  LayersIcon,
  MenuDotsIcon,
  MoveToFolderIcon,
  MusicNoteIcon,
  PaletteIcon,
  StarsMinimalisticIcon,
  TransferHorizontalIcon,
  TrashBinMinimalisticIcon,
  VideoFrameIcon,
  Widget4Icon,
} from '@solar-icons/react/linear';
import { HeartIcon as HeartOutline } from '@solar-icons/react/outline';
import { Badge } from './DataDisplay';
import { Button, IconButton } from './Button';
import { ConfirmDialog, DropdownMenu, MenuAction, Modal } from './Overlays';
import { Input } from './Inputs';
import { CreativeMetadata, SourceAttribution } from './CreativeShared';

/* --------------------------------------------------------------------------
 * Extended Creative Asset Types (all 17 formats)
 * -------------------------------------------------------------------------- */
export type ExtendedAssetKind =
  | 'image'
  | 'video'
  | 'audio'
  | 'font'
  | 'svg'
  | 'psd'
  | 'ai'
  | 'eps'
  | 'cdr'
  | 'fig'
  | 'pdf'
  | 'mockup'
  | 'texture'
  | 'icon'
  | 'illustration'
  | 'template'
  | 'other';

export interface CreativeAssetItem {
  id: string;
  name: string;
  kind: ExtendedAssetKind;
  size?: string;
  dimensions?: string;
  resolution?: string;
  colorProfile?: string;
  duration?: string;
  fontFamily?: string;
  lastModified?: string;
  importDate?: string;
  source?: string;
  license?: string;
  tags?: string[];
  palette?: string[];
  src?: string;
  relatedNames?: string[];
  favorite?: boolean;
}

export const EXTENDED_ASSET_META: Record<
  ExtendedAssetKind,
  { label: string; badge: string; color: string; renderable: boolean }
> = {
  image: { label: 'Image', badge: 'IMG', color: 'bg-[#FDF0FA] dark:bg-[#2A1D2B] text-[#9E2E8F] dark:text-[#F7C6EE]', renderable: true },
  video: { label: 'Video', badge: 'VID', color: 'bg-[#EEF6FB] dark:bg-[#192832] text-[#175B78] dark:text-[#B0E0F7]', renderable: true },
  audio: { label: 'Audio', badge: 'AUD', color: 'bg-[#ECF8EF] dark:bg-[#1A2A1F] text-[#1E6A42] dark:text-[#BDE7C8]', renderable: true },
  font: { label: 'Font', badge: 'FNT', color: 'bg-[#F4F0FD] dark:bg-[#241E30] text-[#55368E] dark:text-[#DCC9F7]', renderable: true },
  svg: { label: 'SVG', badge: 'SVG', color: 'bg-[#FEF6EC] dark:bg-[#2C2117] text-[#8F4D12] dark:text-[#FCD5B5]', renderable: true },
  psd: { label: 'Photoshop', badge: 'PSD', color: 'bg-[#EAF1FC] dark:bg-[#192435] text-[#1F4A87] dark:text-[#B2CDF7]', renderable: false },
  ai: { label: 'Illustrator', badge: 'AI', color: 'bg-[#FEF2E6] dark:bg-[#2E2016] text-[#93450E] dark:text-[#FBCFA8]', renderable: false },
  eps: { label: 'EPS Vector', badge: 'EPS', color: 'bg-[#FEF6EC] dark:bg-[#2C2117] text-[#8F4D12] dark:text-[#FCD5B5]', renderable: false },
  cdr: { label: 'CorelDRAW', badge: 'CDR', color: 'bg-[#ECF8EF] dark:bg-[#1A2A1F] text-[#1E6A42] dark:text-[#BDE7C8]', renderable: false },
  fig: { label: 'Figma', badge: 'FIG', color: 'bg-[#F4F0FD] dark:bg-[#241E30] text-[#55368E] dark:text-[#DCC9F7]', renderable: false },
  pdf: { label: 'PDF Document', badge: 'PDF', color: 'bg-[#FDF1F0] dark:bg-[#2D1A1C] text-[#9A2C26] dark:text-[#F8B4AE]', renderable: false },
  mockup: { label: 'Mockup', badge: 'MOCK', color: 'bg-[#F2F2EF] dark:bg-[#22222A] text-[#555552] dark:text-[#C8C8D4]', renderable: true },
  texture: { label: 'Texture', badge: 'TEX', color: 'bg-[#F4F2EC] dark:bg-[#25231E] text-[#635943] dark:text-[#E2D9C2]', renderable: true },
  icon: { label: 'Icon', badge: 'ICO', color: 'bg-[#FDF0FA] dark:bg-[#2A1D2B] text-[#9E2E8F] dark:text-[#F7C6EE]', renderable: true },
  illustration: { label: 'Illustration', badge: 'ILL', color: 'bg-[#FDFDE6] dark:bg-[#282A14] text-[#5B5F0A] dark:text-[#EDF485]', renderable: true },
  template: { label: 'Template', badge: 'TPL', color: 'bg-[#EEF6FB] dark:bg-[#192832] text-[#175B78] dark:text-[#B0E0F7]', renderable: true },
  other: { label: 'File', badge: 'FILE', color: 'bg-[#EFEFED] dark:bg-[#22222A] text-[#555552] dark:text-[#C8C8D4]', renderable: false },
};

function kindIcon(kind: ExtendedAssetKind, cls = 'h-4 w-4') {
  if (kind === 'image' || kind === 'texture') return <GalleryMinimalisticIcon className={cls} strokeWidth={1.8} />;
  if (kind === 'video') return <VideoFrameIcon className={cls} strokeWidth={1.8} />;
  if (kind === 'audio') return <MusicNoteIcon className={cls} strokeWidth={1.8} />;
  if (kind === 'svg' || kind === 'icon') return <CodeFileIcon className={cls} strokeWidth={1.8} />;
  if (kind === 'font') return <FileTextIcon className={cls} strokeWidth={1.8} />;
  if (kind === 'pdf') return <DocumentTextIcon className={cls} strokeWidth={1.8} />;
  if (kind === 'mockup' || kind === 'template') return <Widget4Icon className={cls} strokeWidth={1.8} />;
  if (kind === 'illustration') return <StarsMinimalisticIcon className={cls} strokeWidth={1.8} />;
  if (kind === 'fig' || kind === 'psd' || kind === 'ai' || kind === 'eps' || kind === 'cdr') {
    return <LayersIcon className={cls} strokeWidth={1.8} />;
  }
  return <FileIcon className={cls} strokeWidth={1.8} />;
}

export function CreativeAssetTypeBadge({ kind }: { kind: ExtendedAssetKind }) {
  const meta = EXTENDED_ASSET_META[kind];
  return (
    <span className={`inline-flex items-center gap-1 sq-chip px-2 py-0.5 text-[10.5px] font-bold ${meta.color}`}>
      {kindIcon(kind, 'h-3 w-3')}
      <span>{meta.badge}</span>
    </span>
  );
}

/* --------------------------------------------------------------------------
 * CreativeAssetPreview — Honest preview for supported & unsupported formats
 * -------------------------------------------------------------------------- */
export function CreativeAssetPreview({
  asset,
  className = 'aspect-[4/3]',
}: {
  asset: CreativeAssetItem;
  className?: string;
}) {
  const meta = EXTENDED_ASSET_META[asset.kind];

  if (asset.src && (asset.kind === 'image' || asset.kind === 'video' || asset.kind === 'texture' || asset.kind === 'mockup' || asset.kind === 'illustration' || asset.kind === 'template')) {
    return (
      <div className={`relative w-full ${className} sq-in-card-sm overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22]`}>
        <img
          src={asset.src}
          alt={asset.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        {asset.kind === 'video' && asset.duration && (
          <span className="absolute bottom-2 right-2 sq-chip bg-black/75 px-2 py-0.5 text-[10.5px] font-tabular font-semibold text-white">
            {asset.duration}
          </span>
        )}
      </div>
    );
  }

  if (asset.palette && asset.palette.length > 0) {
    return (
      <div className={`w-full ${className} sq-in-card-sm overflow-hidden flex`}>
        {asset.palette.map((hex) => (
          <span key={hex} style={{ backgroundColor: hex }} className="flex-1 h-full" />
        ))}
      </div>
    );
  }

  if (asset.kind === 'font') {
    return (
      <div className={`w-full ${className} sq-in-card-sm bg-[#F7F6FC] dark:bg-[#1D1A26] flex flex-col items-center justify-center p-3 text-center`}>
        <span className="font-display text-[30px] font-bold tracking-[-0.03em] text-[#141416] dark:text-[#F5F5F7] leading-none">
          Aa
        </span>
        <span className="mt-1 text-[11px] font-medium text-[#60605E] dark:text-[#A4A4B0] truncate max-w-full">
          {asset.fontFamily ?? 'Font specimen'}
        </span>
      </div>
    );
  }

  if (asset.kind === 'audio') {
    return (
      <div className={`w-full ${className} sq-in-card-sm bg-[#EFF8F1] dark:bg-[#17241B] flex flex-col items-center justify-center gap-2 p-3`}>
        <div className="flex items-end gap-1 h-9" aria-hidden="true">
          {[35, 70, 50, 90, 42, 78, 55, 65, 38].map((h, i) => (
            <span key={i} style={{ height: `${h}%` }} className="w-1.5 rounded-full bg-[#48A96A]/70" />
          ))}
        </div>
        {asset.duration && <span className="text-[10.5px] font-tabular font-semibold text-[#1E6A42] dark:text-[#BDE7C8]">{asset.duration}</span>}
      </div>
    );
  }

  if (asset.kind === 'svg' || asset.kind === 'icon') {
    return (
      <div className={`w-full ${className} sq-in-card-sm bg-[#F4F4F2] dark:bg-[#111115] flex items-center justify-center`}>
        <svg viewBox="0 0 64 64" className="h-12 w-12" aria-label={asset.name}>
          <rect x="12" y="14" width="26" height="26" rx="8" fill="#F7C6EE" transform="rotate(-7 25 27)" />
          <rect x="26" y="24" width="26" height="26" rx="8" fill="#EDF485" transform="rotate(7 39 37)" />
        </svg>
      </div>
    );
  }

  if (asset.kind === 'texture') {
    return (
      <div
        className={`w-full ${className} sq-in-card-sm bg-[#F3F1EC] dark:bg-[#1F1E1A]`}
        style={{
          backgroundImage: 'radial-gradient(rgba(120,115,100,0.3) 1px, transparent 1px)',
          backgroundSize: '8px 8px',
        }}
      />
    );
  }

  // Honest fallback preview for PSD / AI / EPS / CDR / FIG / PDF / unsupported formats
  return (
    <div className={`w-full ${className} sq-in-card-sm bg-[#F4F4F2] dark:bg-[#18181F] flex flex-col items-center justify-center gap-1.5 p-3 text-center`}>
      <span className={`inline-flex h-10 w-10 items-center justify-center sq-control ${meta.color}`}>
        {kindIcon(asset.kind, 'h-5 w-5')}
      </span>
      <span className="text-[11px] font-bold text-[#141416] dark:text-[#F5F5F7]">{meta.badge}</span>
      <span className="text-[10px] text-[#60605E] dark:text-[#9898A3] leading-tight">
        Preview unavailable for .{asset.kind} files
      </span>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * AssetCategory, AssetTag, AssetGroup, AssetCollection, AssetSearchResult
 * -------------------------------------------------------------------------- */
export function AssetCategory({ label, count, active = false, onClick }: { label: string; count?: number; active?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 sq-btn-sm min-h-[36px] sm:min-h-0 px-3 py-1.5 text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
        active
          ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
          : 'btn-tactile-soft bg-white dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0]'
      }`}
    >
      <span>{label}</span>
      {typeof count === 'number' && <span className="font-tabular opacity-75">{count}</span>}
    </button>
  );
}

export function AssetTag({ label }: { label: string }) {
  return <Badge tone="neutral">{label}</Badge>;
}

export function AssetGroup({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-center gap-2">
        <Folder2Icon className="h-4 w-4 text-[#60605E] dark:text-[#9898A3]" strokeWidth={1.8} />
        <h5 className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h5>
        <Badge tone="neutral">{count}</Badge>
      </div>
      {children}
    </div>
  );
}

export function AssetCollection({ name, count, onOpen }: { name: string; count: number; onOpen?: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full text-left sq-card surface-card bg-white dark:bg-[#141418] p-3.5 flex items-center justify-between gap-2 hover:bg-[#FAF9F7] dark:hover:bg-[#1B1B22] cursor-pointer transition"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="inline-flex h-8 w-8 items-center justify-center sq-in-composer bg-[#FDF0FA] dark:bg-[#2A1D2B] text-[#9E2E8F] dark:text-[#F7C6EE] shrink-0">
          <Folder2Icon className="h-4 w-4" strokeWidth={1.8} />
        </span>
        <span className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{name}</span>
      </div>
      <span className="text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3] shrink-0">{count} items</span>
    </button>
  );
}

export function AssetSearchResult({ asset, onSelect }: { asset: CreativeAssetItem; onSelect?: (a: CreativeAssetItem) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(asset)}
      className="w-full flex items-center justify-between gap-3 sq-in-card-sm px-3 py-2 hover:bg-[#F4F4F2] dark:hover:bg-[#1E1E25] text-left cursor-pointer"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <CreativeAssetTypeBadge kind={asset.kind} />
        <span className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{asset.name}</span>
      </div>
      {asset.size && <span className="text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3] shrink-0">{asset.size}</span>}
    </button>
  );
}

/* --------------------------------------------------------------------------
 * CreativeAssetCard, CreativeAssetGrid, CreativeAssetListItem
 * -------------------------------------------------------------------------- */
export type AssetMenuActionKind = 'quick-view' | 'use' | 'compare' | 'move' | 'copy' | 'remove';

function buildAssetMenuActions(
  asset: CreativeAssetItem,
  onQuickView?: (asset: CreativeAssetItem) => void,
  onMenuAction?: (action: AssetMenuActionKind, asset: CreativeAssetItem) => void,
): MenuAction[] {
  return [
    {
      id: 'quick-view',
      label: 'Quick View',
      icon: <EyeIcon className="h-3.5 w-3.5" />,
      onSelect: () => (onMenuAction ? onMenuAction('quick-view', asset) : onQuickView?.(asset)),
    },
    {
      id: 'use',
      label: 'Use in Editor',
      icon: <StarsMinimalisticIcon className="h-3.5 w-3.5" />,
      onSelect: () => onMenuAction?.('use', asset),
    },
    {
      id: 'compare',
      label: 'Compare Asset',
      icon: <TransferHorizontalIcon className="h-3.5 w-3.5" />,
      onSelect: () => onMenuAction?.('compare', asset),
    },
    {
      id: 'move',
      label: 'Move to Folder…',
      icon: <MoveToFolderIcon className="h-3.5 w-3.5" />,
      onSelect: () => onMenuAction?.('move', asset),
    },
    {
      id: 'copy',
      label: 'Copy Filename',
      icon: <CopyIcon className="h-3.5 w-3.5" />,
      onSelect: () => onMenuAction?.('copy', asset),
    },
    {
      id: 'remove',
      label: 'Remove',
      icon: <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />,
      danger: true,
      dividerBefore: true,
      onSelect: () => onMenuAction?.('remove', asset),
    },
  ];
}

export function CreativeAssetCard({
  asset,
  selected = false,
  onToggleSelect,
  onToggleFavorite,
  onQuickView,
  onMenuAction,
}: {
  asset: CreativeAssetItem;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  onQuickView?: (asset: CreativeAssetItem) => void;
  onMenuAction?: (action: AssetMenuActionKind, asset: CreativeAssetItem) => void;
}) {
  const menuItems = buildAssetMenuActions(asset, onQuickView, onMenuAction);

  return (
    <article
      className={`group card-lift w-full sq-card surface-card bg-white dark:bg-[#141418] p-2.5 space-y-2 ${
        selected ? 'ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]' : ''
      }`}
    >
      <div className="relative">
        <button
          type="button"
          onClick={() => onQuickView?.(asset)}
          onDoubleClick={() => onQuickView?.(asset)}
          className="block w-full cursor-pointer text-left"
          aria-label={`Preview ${asset.name}`}
        >
          <CreativeAssetPreview asset={asset} />
        </button>
        {onToggleSelect && (
          <button
            type="button"
            role="checkbox"
            aria-checked={selected}
            aria-label={`Select ${asset.name}`}
            onClick={() => onToggleSelect(asset.id)}
            className={`absolute top-2 left-2 inline-flex h-7 w-7 sm:h-6 sm:w-6 items-center justify-center sq-chip cursor-pointer ${
              selected
                ? 'bg-[#141416] dark:bg-[#F7C6EE] text-white dark:text-[#160C15]'
                : 'bg-white/90 dark:bg-[#141418]/85 border border-black/15 dark:border-white/20'
            }`}
          >
            {selected && <CheckIcon className="h-3 w-3" />}
          </button>
        )}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(asset.id);
            }}
            aria-label={asset.favorite ? `Unfavorite ${asset.name}` : `Favorite ${asset.name}`}
            className={`absolute top-2 right-2 inline-flex h-7 w-7 sm:h-6 sm:w-6 items-center justify-center sq-round cursor-pointer transition-colors ${
              asset.favorite
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'bg-white/90 dark:bg-[#141418]/85 text-[#161618] dark:text-[#F5F5F7]'
            }`}
          >
            {asset.favorite ? <HeartBold className="h-3 w-3" /> : <HeartOutline className="h-3 w-3" />}
          </button>
        )}
      </div>
      <div className="px-0.5 flex items-center justify-between gap-1.5">
        <div className="min-w-0 flex-1">
          <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{asset.name}</div>
          <div className="text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3] truncate">
            {EXTENDED_ASSET_META[asset.kind].badge}
            {asset.size ? ` · ${asset.size}` : ''}
          </div>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {onMenuAction ? (
            <DropdownMenu
              align="right"
              items={menuItems}
              trigger={
                <button
                  type="button"
                  aria-label={`Actions for ${asset.name}`}
                  className="inline-flex h-7 w-7 items-center justify-center sq-control text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer"
                >
                  <MenuDotsIcon className="h-4 w-4" strokeWidth={1.8} />
                </button>
              }
            />
          ) : (
            onQuickView && (
              <IconButton size="sm" variant="ghost" aria-label={`Quick view ${asset.name}`} onClick={() => onQuickView(asset)}>
                <EyeIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
              </IconButton>
            )
          )}
        </div>
      </div>
    </article>
  );
}

export function CreativeAssetGrid({
  assets,
  selectedIds = [],
  onToggleSelect,
  onToggleFavorite,
  onQuickView,
  onMenuAction,
}: {
  assets: CreativeAssetItem[];
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  onQuickView?: (asset: CreativeAssetItem) => void;
  onMenuAction?: (action: AssetMenuActionKind, asset: CreativeAssetItem) => void;
}) {
  return (
    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 w-full">
      {assets.map((a) => (
        <CreativeAssetCard
          key={a.id}
          asset={a}
          selected={selectedIds.includes(a.id)}
          onToggleSelect={onToggleSelect}
          onToggleFavorite={onToggleFavorite}
          onQuickView={onQuickView}
          onMenuAction={onMenuAction}
        />
      ))}
    </div>
  );
}

export function CreativeAssetListItem({
  asset,
  selected = false,
  onToggleSelect,
  onToggleFavorite,
  onQuickView,
  onMenuAction,
}: {
  asset: CreativeAssetItem;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  onQuickView?: (asset: CreativeAssetItem) => void;
  onMenuAction?: (action: AssetMenuActionKind, asset: CreativeAssetItem) => void;
}) {
  const menuItems = buildAssetMenuActions(asset, onQuickView, onMenuAction);

  return (
    <div
      className={`w-full flex items-center justify-between gap-2.5 sq-in-card-sm px-2.5 py-2 min-h-[50px] transition-colors ${
        selected
          ? 'bg-[#FDF0FA] dark:bg-[#231B24] ring-1 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]/60'
          : 'hover:bg-[#F7F7F5] dark:hover:bg-[#1B1B22]'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {onToggleSelect && (
          <button
            type="button"
            role="checkbox"
            aria-checked={selected}
            aria-label={`Select ${asset.name}`}
            onClick={() => onToggleSelect(asset.id)}
            className={`inline-flex h-6 w-6 sm:h-5 sm:w-5 shrink-0 items-center justify-center sq-chip cursor-pointer ${
              selected
                ? 'bg-[#141416] dark:bg-[#F7C6EE] text-white dark:text-[#160C15]'
                : 'bg-[#F2F2EF] dark:bg-[#23232B] border border-black/15 dark:border-white/20'
            }`}
          >
            {selected && <CheckIcon className="h-3 w-3" />}
          </button>
        )}
        <button
          type="button"
          onClick={() => onQuickView?.(asset)}
          onDoubleClick={() => onQuickView?.(asset)}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
        >
          <CreativeAssetTypeBadge kind={asset.kind} />
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{asset.name}</div>
            <div className="text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3] truncate">
              {[asset.dimensions, asset.duration, asset.lastModified].filter(Boolean).join(' · ')}
            </div>
          </div>
        </button>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {asset.size && <span className="text-[11.5px] font-tabular text-[#60605E] dark:text-[#9898A3]">{asset.size}</span>}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(asset.id)}
            aria-label={asset.favorite ? `Unfavorite ${asset.name}` : `Favorite ${asset.name}`}
            className="inline-flex h-8 w-8 items-center justify-center sq-control text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
          >
            {asset.favorite ? <HeartBold className="h-3.5 w-3.5 text-[#E16DCE]" /> : <HeartOutline className="h-3.5 w-3.5" />}
          </button>
        )}
        {onMenuAction && (
          <DropdownMenu
            align="right"
            items={menuItems}
            trigger={
              <button
                type="button"
                aria-label={`Actions for ${asset.name}`}
                className="inline-flex h-8 w-8 items-center justify-center sq-control text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
              >
                <MenuDotsIcon className="h-4 w-4" strokeWidth={1.8} />
              </button>
            }
          />
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * AssetSelectionBar (Multi-select actions with confirm on remove)
 * -------------------------------------------------------------------------- */
export function AssetSelectionBar({
  count,
  onAddToCollection,
  onAddToBoard,
  onMove,
  onRemove,
  onClear,
}: {
  count: number;
  onAddToCollection?: () => void;
  onAddToBoard?: () => void;
  onMove?: () => void;
  onRemove?: () => void;
  onClear: () => void;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  if (count <= 0) return null;
  return (
    <>
      <div className="w-full sq-topbar surface-topbar bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#141416] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold font-tabular">{count} selected</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {onAddToCollection && (
            <button type="button" onClick={onAddToCollection} className="inline-flex items-center gap-1 sq-btn-sm min-h-[34px] px-2.5 text-[11.5px] font-semibold bg-white/15 dark:bg-black/10 cursor-pointer">
              <Folder2Icon className="h-3.5 w-3.5" /> Collection
            </button>
          )}
          {onAddToBoard && (
            <button type="button" onClick={onAddToBoard} className="inline-flex items-center gap-1 sq-btn-sm min-h-[34px] px-2.5 text-[11.5px] font-semibold bg-white/15 dark:bg-black/10 cursor-pointer">
              <PaletteIcon className="h-3.5 w-3.5" /> Board
            </button>
          )}
          {onMove && (
            <button type="button" onClick={onMove} className="inline-flex items-center gap-1 sq-btn-sm min-h-[34px] px-2.5 text-[11.5px] font-semibold bg-white/15 dark:bg-black/10 cursor-pointer">
              <MoveToFolderIcon className="h-3.5 w-3.5" /> Move
            </button>
          )}
          {onRemove && (
            <button type="button" onClick={() => setConfirmOpen(true)} className="inline-flex items-center gap-1 sq-btn-sm min-h-[34px] px-2.5 text-[11.5px] font-semibold bg-[#C9443C] text-white cursor-pointer">
              <TrashBinMinimalisticIcon className="h-3.5 w-3.5" /> Remove
            </button>
          )}
          <button type="button" onClick={onClear} className="sq-btn-sm min-h-[34px] px-2 text-[11.5px] opacity-80 cursor-pointer">
            Clear
          </button>
        </div>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => onRemove?.()}
        title={`Remove ${count} selected assets?`}
        description="Selected items will be removed from this library view."
        confirmLabel="Remove"
        destructive
      />
    </>
  );
}

/* --------------------------------------------------------------------------
 * CreativeAssetDetailPanel, CreativeAssetInspector & AssetQuickView
 * Displays ONLY metadata fields actually present on the asset.
 * -------------------------------------------------------------------------- */
export function CreativeAssetDetailPanel({
  asset,
  onRename,
  onCopy,
  onUse,
}: {
  asset: CreativeAssetItem;
  onRename?: (nextName: string) => void;
  onCopy?: () => void;
  onUse?: () => void;
}) {
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(asset.name);

  return (
    <div className="space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <CreativeAssetTypeBadge kind={asset.kind} />
          {renaming ? (
            <div className="flex items-center gap-1.5 pt-1">
              <Input
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                controlSize="sm"
                aria-label="Rename asset"
              />
              <Button
                size="sm"
                variant="pastel"
                onClick={() => {
                  if (nameDraft.trim()) onRename?.(nameDraft.trim());
                  setRenaming(false);
                }}
              >
                Save
              </Button>
            </div>
          ) : (
            <h4 className="font-display text-[15px] font-semibold text-[#141416] dark:text-[#F5F5F7] break-words">
              {asset.name}
            </h4>
          )}
        </div>
      </div>

      <CreativeMetadata
        entries={[
          { label: 'Format', value: EXTENDED_ASSET_META[asset.kind].label },
          { label: 'File Size', value: asset.size, mono: true },
          { label: 'Dimensions', value: asset.dimensions, mono: true },
          { label: 'Resolution', value: asset.resolution, mono: true },
          { label: 'Color Profile', value: asset.colorProfile },
          { label: 'Duration', value: asset.duration, mono: true },
          { label: 'Font Family', value: asset.fontFamily },
          { label: 'Last Modified', value: asset.lastModified },
          { label: 'Imported', value: asset.importDate },
        ]}
      />

      {(asset.source || asset.license) && (
        <SourceAttribution
          data={{
            platform: asset.source,
            license: asset.license,
            importDate: asset.importDate,
            verified: Boolean(asset.license),
          }}
        />
      )}

      {asset.tags && asset.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {asset.tags.map((t) => (
            <AssetTag key={t} label={t} />
          ))}
        </div>
      )}

      {asset.relatedNames && asset.relatedNames.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-[#60605E] dark:text-[#9898A3]">Related Assets</div>
          <div className="flex flex-wrap gap-1.5">
            {asset.relatedNames.map((n) => (
              <Badge key={n} tone="blue">{n}</Badge>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {onUse && (
          <Button size="sm" variant="pastel" onClick={onUse}>
            Use in project
          </Button>
        )}
        {onRename && !renaming && (
          <Button size="sm" variant="soft" onClick={() => { setNameDraft(asset.name); setRenaming(true); }}>
            Rename
          </Button>
        )}
        {onCopy && (
          <Button size="sm" variant="ghost" leftIcon={<CopyIcon className="h-3.5 w-3.5" />} onClick={onCopy}>
            Copy name
          </Button>
        )}
      </div>
    </div>
  );
}

export function CreativeAssetInspector({
  asset,
  onRename,
  onCopy,
  onUse,
}: {
  asset: CreativeAssetItem;
  onRename?: (nextName: string) => void;
  onCopy?: () => void;
  onUse?: () => void;
}) {
  return (
    <aside className="w-full sq-inspector surface-inspector p-4 space-y-3.5">
      <CreativeAssetPreview asset={asset} className="aspect-[16/10]" />
      <CreativeAssetDetailPanel asset={asset} onRename={onRename} onCopy={onCopy} onUse={onUse} />
    </aside>
  );
}

export function AssetQuickView({
  asset,
  open,
  onClose,
  onUse,
  onCopy,
  onRename,
}: {
  asset: CreativeAssetItem | null;
  open: boolean;
  onClose: () => void;
  onUse?: () => void;
  onCopy?: () => void;
  onRename?: (nextName: string) => void;
}) {
  return (
    <Modal
      open={open && Boolean(asset)}
      onClose={onClose}
      title={asset?.name ?? 'Asset Preview'}
      description={asset ? EXTENDED_ASSET_META[asset.kind].label : undefined}
      size="lg"
    >
      {asset && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <CreativeAssetPreview asset={asset} className="aspect-[4/3]" />
          <CreativeAssetDetailPanel asset={asset} onUse={onUse} onCopy={onCopy} onRename={onRename} />
        </div>
      )}
    </Modal>
  );
}
