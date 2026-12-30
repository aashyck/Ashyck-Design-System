import React, { useEffect, useRef, useState } from 'react';
import {
  CheckIcon,
  HeartIcon as HeartBold,
  PauseIcon,
  PlayIcon,
  SkipNextIcon,
  SkipPreviousIcon,
} from '@solar-icons/react/bold';
import {
  CloudCheckIcon,
  CloudCrossIcon,
  CopyIcon,
  DownloadMinimalisticIcon,
  MenuDotsIcon,
  Pen2Icon,
  ScissorsIcon,
  SubtitlesIcon,
  TrashBinMinimalisticIcon,
  VolumeCrossIcon,
  VolumeLoudIcon,
} from '@solar-icons/react/linear';
import { HeartIcon as HeartOutline } from '@solar-icons/react/outline';
import { SCRIPT_LINES, WAVEFORM_BARS, formatTime } from '../../data/studioData';
import { Badge, BadgeTone } from './DataDisplay';
import { Button, IconButton } from './Button';
import { ContextMenu, DropdownMenu, MenuAction } from './Overlays';

export interface MediaItemData {
  id: string;
  title: string;
  src?: string;
  preview?: React.ReactNode;
  duration: string;
  resolution: string;
  fileSize: string;
  fps?: string;
  aspect?: string;
  recorded?: string;
  status?: { label: string; tone: BadgeTone };
  favorite?: boolean;
  tags?: string[];
  description?: string;
  sourceName?: string;
  sourceDomain?: string;
  sourceColor?: string;
  cloudSaved?: boolean;
}

/* --------------------------------------------------------------------------
 * MediaThumbnail (Composable base frame)
 * -------------------------------------------------------------------------- */
export function MediaThumbnail({
  src,
  alt,
  preview,
  duration,
  aspect = 'aspect-[4/3]',
  selected = false,
  hoverPlay = true,
  className = '',
}: {
  src?: string;
  alt: string;
  preview?: React.ReactNode;
  duration?: string;
  aspect?: string;
  selected?: boolean;
  hoverPlay?: boolean;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  return (
    <div
      className={`relative w-full ${aspect} sq-media surface-media overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22] ${
        selected ? 'ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]' : ''
      } ${className}`}
    >
      {preview ? (
        <div className="h-full w-full">{preview}</div>
      ) : src && !imgError ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="card-lift-img h-full w-full object-cover"
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center bg-[#ECECE8] dark:bg-[#1D1D25] text-[11px] font-medium text-[#60605E] dark:text-[#9898A3] px-2 text-center">
          {alt}
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

      {hoverPlay && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/22">
          <span className="relative inline-flex items-center justify-center">
            <span
              aria-hidden="true"
              className="ds-play-ring-pulse absolute inset-0 rounded-full bg-[#F7C6EE]/65"
            />
            <span className="ds-play-preview-btn relative inline-flex h-10 w-10 items-center justify-center sq-round bg-white/95 backdrop-blur-md text-[#111115] shadow-[0_8px_24px_rgba(0,0,0,0.42)] ring-1 ring-inset ring-black/10">
              <PlayIcon className="h-4 w-4 translate-x-[1px]" />
            </span>
          </span>
        </div>
      )}

      {duration && (
        <span className="pointer-events-none absolute bottom-2 left-2 sq-chip bg-black/72 px-1.5 py-0.5 text-[10.5px] font-semibold text-white font-tabular leading-none">
          {duration}
        </span>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * MediaMetadata (Unboxed clean typographic metadata)
 * -------------------------------------------------------------------------- */
export function MediaMetadata({
  items,
  className = '',
}: {
  items: (string | undefined)[];
  className?: string;
}) {
  const valid = items.filter(Boolean) as string[];
  return (
    <div className={`flex flex-wrap items-center gap-1.5 text-[11.5px] text-[#60605E] dark:text-[#9898A3] font-tabular ${className}`}>
      {valid.map((item, idx) => (
        <React.Fragment key={`${item}-${idx}`}>
          {idx > 0 && <span aria-hidden="true">·</span>}
          <span>{item}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * MediaCard (Composes Thumbnail, Badge, Metadata, Action Buttons, ContextMenu)
 * -------------------------------------------------------------------------- */
export function MediaCard({
  item,
  selected = false,
  selectable = false,
  aspectClass = 'aspect-[16/9]',
  onSelect,
  onToggleFavorite,
  onToggleCloud,
  onEdit,
  onAction,
}: {
  item: MediaItemData;
  selected?: boolean;
  selectable?: boolean;
  aspectClass?: string;
  onSelect?: (item: MediaItemData) => void;
  onToggleFavorite?: (id: string) => void;
  onToggleCloud?: (id: string) => void;
  onEdit?: (item: MediaItemData) => void;
  onAction?: (action: string, item: MediaItemData) => void;
}) {
  const menuItems: MenuAction[] = [
    { id: 'preview', label: 'Play in Player', icon: <PlayIcon className="h-3.5 w-3.5" />, onSelect: () => onAction?.('preview', item) },
    { id: 'details', label: 'View Details', onSelect: () => onAction?.('details', item) },
    { id: 'edit', label: 'Edit Clip Info', icon: <Pen2Icon className="h-3.5 w-3.5" />, onSelect: () => onEdit?.(item) },
    { id: 'dup', label: 'Duplicate clip', icon: <CopyIcon className="h-3.5 w-3.5" />, onSelect: () => onAction?.('duplicate', item) },
    { id: 'dl', label: 'Queue Download', icon: <DownloadMinimalisticIcon className="h-3.5 w-3.5" />, onSelect: () => onAction?.('download', item) },
    { id: 'del', label: 'Remove', icon: <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />, danger: true, dividerBefore: true, onSelect: () => onAction?.('remove', item) },
  ];

  const sourceLetter = (item.sourceName ?? item.sourceDomain ?? 'M').slice(0, 1).toUpperCase();
  const isCloudSaved = item.cloudSaved ?? true;

  return (
    <ContextMenu items={menuItems}>
      <article className="group flex flex-col gap-2">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onSelect?.(item)}
          onDoubleClick={() => onAction?.('preview', item)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect?.(item);
            }
          }}
          className="card-lift relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F7C6EE] sq-media"
        >
          <MediaThumbnail
            src={item.src}
            preview={item.preview}
            alt={item.title}
            duration={item.duration}
            aspect={aspectClass}
            selected={selected}
          />

          {selectable && (
            <span
              className={`absolute top-2 left-2 inline-flex h-6 w-6 sm:h-5 sm:w-5 items-center justify-center sq-chip transition-colors ${
                selected
                  ? 'bg-[#141416] dark:bg-[#F7C6EE] text-white dark:text-[#160C15]'
                  : 'bg-white/88 dark:bg-[#141418]/85 border border-black/15 dark:border-white/20'
              }`}
            >
              {selected && <CheckIcon className="h-3 w-3" />}
            </span>
          )}

          {onToggleFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(item.id);
              }}
              aria-label={item.favorite ? `Unfavorite ${item.title}` : `Favorite ${item.title}`}
              className={`absolute top-2 right-2 inline-flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center sq-round cursor-pointer transition-colors ${
                item.favorite
                  ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                  : 'bg-white/90 dark:bg-[#141418]/85 text-[#161618] dark:text-[#F5F5F7] hover:bg-white dark:hover:bg-[#1E1E26]'
              }`}
            >
              {item.favorite ? <HeartBold className="h-3.5 w-3.5" /> : <HeartOutline className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>

        <div className="px-0.5 space-y-1">
          <div className="flex items-center justify-between gap-1.5">
            <h4 className="font-display text-[13px] font-semibold tracking-[-0.01em] text-[#141416] dark:text-[#F5F5F7] truncate">
              {item.title}
            </h4>
            <div className="flex items-center gap-1 shrink-0">
              {item.status && <Badge tone={item.status.tone}>{item.status.label}</Badge>}
              {onAction && (
                <DropdownMenu
                  align="right"
                  items={menuItems}
                  trigger={
                    <button
                      type="button"
                      aria-label={`Actions for ${item.title}`}
                      className="inline-flex h-6 w-6 items-center justify-center sq-control text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] hover:text-[#141416] dark:hover:text-[#F5F5F7] cursor-pointer"
                    >
                      <MenuDotsIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
                    </button>
                  }
                />
              )}
            </div>
          </div>

          <MediaMetadata items={[item.resolution, item.fileSize, item.recorded]} />

          {/* Source favicon, Cloud save status & Edit button */}
          {(item.sourceName || item.sourceDomain || onToggleCloud || onEdit) && (
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  style={{ backgroundColor: item.sourceColor ?? '#F7C6EE' }}
                  aria-hidden="true"
                  className="inline-flex h-4 w-4 items-center justify-center rounded-[4px] text-[9px] font-bold text-[#141416] shrink-0"
                >
                  {sourceLetter}
                </span>
                <span className="text-[11px] text-[#60605E] dark:text-[#9898A3] truncate">
                  {item.sourceDomain ?? item.sourceName ?? 'studio.local'}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCloud?.(item.id);
                  }}
                  title={isCloudSaved ? 'Saved in Cloud (click to toggle)' : 'Local only (click to save in Cloud)'}
                  aria-label={isCloudSaved ? 'Saved in Cloud' : 'Not saved in Cloud'}
                  className={`inline-flex items-center gap-1 h-5.5 px-1.5 sq-chip text-[10px] font-medium transition-colors cursor-pointer ring-1 ring-inset ${
                    isCloudSaved
                      ? 'bg-[#BDE7C8]/35 text-[#185832] ring-[#72B886]/30 dark:bg-[#BDE7C8]/12 dark:text-[#BDE7C8] dark:ring-[#BDE7C8]/22'
                      : 'bg-black/[0.04] text-[#60605E] ring-black/[0.06] dark:bg-white/[0.05] dark:text-[#9393A0] dark:ring-white/[0.08] hover:text-[#141416] dark:hover:text-white'
                  }`}
                >
                  {isCloudSaved ? (
                    <CloudCheckIcon className="h-3 w-3" strokeWidth={1.9} />
                  ) : (
                    <CloudCrossIcon className="h-3 w-3" strokeWidth={1.9} />
                  )}
                  <span className="hidden sm:inline">{isCloudSaved ? 'Cloud' : 'Local'}</span>
                </button>

                {onEdit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(item);
                    }}
                    title="Edit clip info"
                    aria-label={`Edit ${item.title}`}
                    className="inline-flex h-5.5 w-5.5 items-center justify-center sq-chip bg-black/[0.06] dark:bg-white/[0.07] text-[#60605E] dark:text-[#A4A4B0] hover:bg-[#F9B4ED] hover:text-[#160C15] dark:hover:bg-[#F7C6EE] dark:hover:text-[#160C15] cursor-pointer transition-colors"
                  >
                    <Pen2Icon className="h-3 w-3" strokeWidth={1.8} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </article>
    </ContextMenu>
  );
}

/* --------------------------------------------------------------------------
 * MediaGrid & MediaList
 * -------------------------------------------------------------------------- */
export function MediaGrid({
  items,
  selectedIds = [],
  selectable = false,
  aspectClass = 'aspect-[16/9]',
  columnsClassName,
  onSelect,
  onToggleFavorite,
  onToggleCloud,
  onEdit,
  onAction,
}: {
  items: MediaItemData[];
  selectedIds?: string[];
  selectable?: boolean;
  aspectClass?: string;
  columnsClassName?: string;
  onSelect?: (item: MediaItemData) => void;
  onToggleFavorite?: (id: string) => void;
  onToggleCloud?: (id: string) => void;
  onEdit?: (item: MediaItemData) => void;
  onAction?: (action: string, item: MediaItemData) => void;
}) {
  const defaultCols =
    aspectClass === 'aspect-[9/16]'
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
  return (
    <div className={`grid ${columnsClassName ?? defaultCols} gap-3.5 w-full`}>
      {items.map((item) => (
        <MediaCard
          key={item.id}
          item={item}
          selected={selectedIds.includes(item.id)}
          selectable={selectable}
          aspectClass={aspectClass}
          onSelect={onSelect}
          onToggleFavorite={onToggleFavorite}
          onToggleCloud={onToggleCloud}
          onEdit={onEdit}
          onAction={onAction}
        />
      ))}
    </div>
  );
}

export function MediaList({
  items,
  selectedIds = [],
  onSelect,
  onToggleFavorite,
  onToggleCloud,
  onEdit,
  onAction,
}: {
  items: MediaItemData[];
  selectedIds?: string[];
  onSelect?: (item: MediaItemData) => void;
  onToggleFavorite?: (id: string) => void;
  onToggleCloud?: (id: string) => void;
  onEdit?: (item: MediaItemData) => void;
  onAction?: (action: string, item: MediaItemData) => void;
}) {
  return (
    <div className="w-full sq-block surface-block p-1.5 space-y-1">
      {items.map((item) => {
        const active = selectedIds.includes(item.id);
        const isCloudSaved = item.cloudSaved ?? true;
        const sourceLetter = (item.sourceName ?? item.sourceDomain ?? 'M').slice(0, 1).toUpperCase();
        const menuItems: MenuAction[] = [
          { id: 'preview', label: 'Play in Player', icon: <PlayIcon className="h-3.5 w-3.5" />, onSelect: () => onAction?.('preview', item) },
          { id: 'details', label: 'View Details', onSelect: () => onAction?.('details', item) },
          { id: 'edit', label: 'Edit Clip Info', icon: <Pen2Icon className="h-3.5 w-3.5" />, onSelect: () => onEdit?.(item) },
          { id: 'dup', label: 'Duplicate clip', icon: <CopyIcon className="h-3.5 w-3.5" />, onSelect: () => onAction?.('duplicate', item) },
          { id: 'dl', label: 'Queue Download', icon: <DownloadMinimalisticIcon className="h-3.5 w-3.5" />, onSelect: () => onAction?.('download', item) },
          { id: 'del', label: 'Remove', icon: <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />, danger: true, dividerBefore: true, onSelect: () => onAction?.('remove', item) },
        ];
        return (
          <div
            key={item.id}
            className={`group card-lift-subtle w-full flex items-center gap-2.5 sq-in-card-sm p-2 transition-colors ${
              active
                ? 'bg-[#FDF0FA] dark:bg-[#231B24] ring-1 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]/60'
                : 'hover:bg-[#F7F7F4] dark:hover:bg-[#181820]'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelect?.(item)}
              onDoubleClick={() => onAction?.('preview', item)}
              className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-16 shrink-0">
                <MediaThumbnail src={item.src} preview={item.preview} alt={item.title} aspect="aspect-[4/3]" hoverPlay={false} />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{item.title}</div>
                <MediaMetadata items={[item.duration, item.resolution, item.fileSize]} />
                {(item.sourceName || item.sourceDomain) && (
                  <div className="flex items-center gap-1.5 text-[10.5px] text-[#60605E] dark:text-[#9898A3]">
                    <span
                      style={{ backgroundColor: item.sourceColor ?? '#F7C6EE' }}
                      aria-hidden="true"
                      className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] text-[8px] font-bold text-[#141416] shrink-0"
                    >
                      {sourceLetter}
                    </span>
                    <span className="truncate">{item.sourceDomain ?? item.sourceName}</span>
                  </div>
                )}
              </div>
            </button>
            <div className="flex items-center gap-1.5 shrink-0">
              {item.status && <Badge tone={item.status.tone}>{item.status.label}</Badge>}
              {onToggleCloud && (
                <button
                  type="button"
                  onClick={() => onToggleCloud(item.id)}
                  title={isCloudSaved ? 'Saved in Cloud' : 'Local only'}
                  aria-label={isCloudSaved ? 'Saved in Cloud' : 'Local only'}
                  className={`inline-flex h-6 w-6 items-center justify-center sq-chip cursor-pointer transition-colors ring-1 ring-inset ${
                    isCloudSaved
                      ? 'bg-[#BDE7C8]/35 text-[#185832] ring-[#72B886]/30 dark:bg-[#BDE7C8]/12 dark:text-[#BDE7C8] dark:ring-[#BDE7C8]/22'
                      : 'bg-black/[0.04] text-[#60605E] ring-black/[0.06] dark:bg-white/[0.05] dark:text-[#9393A0] dark:ring-white/[0.08]'
                  }`}
                >
                  {isCloudSaved ? <CloudCheckIcon className="h-3.5 w-3.5" /> : <CloudCrossIcon className="h-3.5 w-3.5" />}
                </button>
              )}
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  title="Edit clip info"
                  aria-label={`Edit ${item.title}`}
                  className="inline-flex h-6 w-6 items-center justify-center sq-chip bg-black/[0.06] dark:bg-white/[0.07] text-[#60605E] dark:text-[#A4A4B0] hover:bg-[#F9B4ED] hover:text-[#160C15] dark:hover:bg-[#F7C6EE] dark:hover:text-[#160C15] cursor-pointer transition-colors"
                >
                  <Pen2Icon className="h-3 w-3" />
                </button>
              )}
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(item.id)}
                  aria-label={item.favorite ? `Unfavorite ${item.title}` : `Favorite ${item.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center sq-control text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
                >
                  {item.favorite ? <HeartBold className="h-4 w-4 text-[#E16DCE]" /> : <HeartOutline className="h-4 w-4" />}
                </button>
              )}
              {onAction && (
                <DropdownMenu
                  align="right"
                  items={menuItems}
                  trigger={
                    <button
                      type="button"
                      aria-label={`Actions for ${item.title}`}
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
      })}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * MediaPreview, MediaInfoPanel & MediaInspector
 * -------------------------------------------------------------------------- */
export function MediaPreview({
  item,
  children,
}: {
  item: MediaItemData;
  children?: React.ReactNode;
}) {
  return (
    <div className="w-full sq-block surface-stage p-3.5 sm:p-4 flex flex-col gap-3">
      <div className="relative w-full aspect-[16/9] max-h-[260px] sq-media surface-media overflow-hidden bg-[#141418]">
        {item.preview ? (
          item.preview
        ) : item.src ? (
          <img src={item.src} alt={item.title} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
        ) : null}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 to-transparent" />
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-white">
          <span className="font-display text-[13px] font-semibold truncate">{item.title}</span>
          <span className="sq-chip bg-black/60 px-2 py-0.5 text-[10.5px] font-tabular font-semibold">{item.duration}</span>
        </div>
      </div>
      {children}
    </div>
  );
}

export function MediaInfoPanel({ item }: { item: MediaItemData }) {
  const rows = [
    ['Resolution', item.resolution],
    ['Duration', item.duration],
    ['File Size', item.fileSize],
    ['Frame Rate', item.fps ?? '30 fps'],
    ['Aspect Ratio', item.aspect ?? '9:16'],
    ['Recorded', item.recorded ?? 'Today'],
  ];
  return (
    <dl className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[12px]">
      {rows.map(([label, value]) => (
        <div key={label} className="space-y-0.5">
          <dt className="text-[#60605E] dark:text-[#9898A3]">{label}</dt>
          <dd className="font-semibold text-[#141416] dark:text-[#F5F5F7] font-tabular">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function MediaInspector({
  item,
  onAction,
}: {
  item: MediaItemData;
  onAction?: (action: string) => void;
}) {
  return (
    <aside className="w-full sq-inspector surface-inspector p-4 space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="font-display text-[14.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{item.title}</h4>
          <MediaMetadata items={[item.resolution, item.duration]} />
        </div>
        {item.status && <Badge tone={item.status.tone}>{item.status.label}</Badge>}
      </div>
      <MediaThumbnail src={item.src} preview={item.preview} alt={item.title} aspect="aspect-[16/10]" hoverPlay={false} />
      <MediaInfoPanel item={item} />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="pastel" leftIcon={<PlayIcon className="h-3.5 w-3.5" />} onClick={() => onAction?.('Use in timeline')}>
          Use clip
        </Button>
        <Button size="sm" variant="soft" leftIcon={<DownloadMinimalisticIcon className="h-3.5 w-3.5" />} onClick={() => onAction?.('Download')}>
          Download
        </Button>
      </div>
    </aside>
  );
}

/* --------------------------------------------------------------------------
 * Video & Audio Playback Primitives
 * -------------------------------------------------------------------------- */
export function TimelineScrubber({
  value,
  duration,
  onChange,
}: {
  value: number;
  duration: number;
  onChange: (next: number) => void;
}) {
  const pct = duration <= 0 ? 0 : Math.max(0, Math.min(100, (value / duration) * 100));
  return (
    <div className="w-full flex items-center gap-2.5">
      <span className="font-tabular text-[11px] font-medium text-[#60605E] dark:text-[#9898A3] w-8 shrink-0">
        {formatTime(value)}
      </span>
      <div className="relative flex-1 h-10 sm:h-6 flex items-center">
        <div className="w-full h-1.5 rounded-full bg-[#E3E3DE] dark:bg-[#262630] overflow-hidden">
          <div className="h-full bg-[#F5A8E8] dark:bg-[#F7C6EE] rounded-full" style={{ width: `${pct}%` }} />
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 sm:h-3.5 sm:w-3.5 rounded-full bg-[#141416] dark:bg-[#F5F5F7] shadow-sm"
          style={{ left: `${pct}%` }}
        />
        <input
          type="range"
          min={0}
          max={duration}
          step={0.1}
          value={value}
          aria-label="Timeline scrubber"
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer touch-pan-x"
        />
      </div>
      <span className="font-tabular text-[11px] text-[#60605E] dark:text-[#9898A3] w-8 text-right shrink-0">
        {formatTime(duration)}
      </span>
    </div>
  );
}

export function VolumeControl({
  volume,
  muted,
  onVolumeChange,
  onToggleMute,
}: {
  volume: number;
  muted: boolean;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
}) {
  const effective = muted ? 0 : volume;
  return (
    <div className="inline-flex items-center gap-2">
      <IconButton
        aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        size="sm"
        variant="ghost"
        onClick={onToggleMute}
      >
        {muted || volume === 0 ? (
          <VolumeCrossIcon className="h-4 w-4" strokeWidth={1.8} />
        ) : (
          <VolumeLoudIcon className="h-4 w-4" strokeWidth={1.8} />
        )}
      </IconButton>
      <div className="relative w-20 h-9 sm:h-5 flex items-center">
        <div className="w-full h-1 rounded-full bg-[#E3E3DE] dark:bg-[#2A2A34] overflow-hidden">
          <div className="h-full bg-[#141416] dark:bg-[#F5F5F7]" style={{ width: `${effective}%` }} />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={effective}
          aria-label="Volume"
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
    </div>
  );
}

export function PlaybackSpeedSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (speed: number) => void;
}) {
  const speeds = [0.5, 1, 1.25, 1.5, 2];
  return (
    <div role="group" aria-label="Playback speed" className="inline-flex max-w-full overflow-x-auto no-scrollbar items-center gap-0.5 sq-chip bg-[#ECECE8] dark:bg-[#09090C] p-0.5">
      {speeds.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          className={`sq-mini min-h-[32px] sm:min-h-0 px-2 py-1 text-[11px] font-tabular cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
            value === s
              ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold'
              : 'text-[#60605E] dark:text-[#A4A4B0] font-medium hover:text-[#141416] dark:hover:text-white'
          }`}
        >
          {s}×
        </button>
      ))}
    </div>
  );
}

export function SubtitleControl({
  enabled,
  onToggle,
}: {
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      className={`inline-flex items-center gap-1.5 sq-btn-sm px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
        enabled
          ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
          : 'btn-tactile-soft surface-card bg-white dark:bg-[#1E1E25] text-[#60605E] dark:text-[#A4A4B0]'
      }`}
    >
      <SubtitlesIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
      <span>CC</span>
    </button>
  );
}

export function QualitySelector({
  value,
  onChange,
}: {
  value: '720p' | '1080p' | '4K';
  onChange: (q: '720p' | '1080p' | '4K') => void;
}) {
  return (
    <div role="group" aria-label="Video quality" className="inline-flex items-center gap-0.5 sq-chip bg-[#ECECE8] dark:bg-[#09090C] p-0.5">
      {(['720p', '1080p', '4K'] as const).map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => onChange(q)}
          className={`sq-mini px-2 py-1 text-[11px] font-tabular cursor-pointer transition-colors ${
            value === q
              ? 'bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#121216] font-bold'
              : 'text-[#60605E] dark:text-[#A4A4B0] font-medium hover:text-[#141416] dark:hover:text-white'
          }`}
        >
          {q}
        </button>
      ))}
    </div>
  );
}

export function PlayerControls({
  playing,
  onTogglePlay,
  onSkipBack,
  onSkipForward,
  volume,
  muted,
  onVolumeChange,
  onToggleMute,
  speed,
  onSpeedChange,
  captions,
  onToggleCaptions,
  quality,
  onQualityChange,
}: {
  playing: boolean;
  onTogglePlay: () => void;
  onSkipBack?: () => void;
  onSkipForward?: () => void;
  volume: number;
  muted: boolean;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  speed: number;
  onSpeedChange: (s: number) => void;
  captions: boolean;
  onToggleCaptions: () => void;
  quality: '720p' | '1080p' | '4K';
  onQualityChange: (q: '720p' | '1080p' | '4K') => void;
}) {
  return (
    <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-1.5">
        <IconButton aria-label="Previous" size="sm" variant="ghost" onClick={onSkipBack}>
          <SkipPreviousIcon className="h-3.5 w-3.5" />
        </IconButton>
        <IconButton aria-label={playing ? 'Pause' : 'Play'} size="md" variant="dark" onClick={onTogglePlay}>
          {playing ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4 translate-x-[0.5px]" />}
        </IconButton>
        <IconButton aria-label="Next" size="sm" variant="ghost" onClick={onSkipForward}>
          <SkipNextIcon className="h-3.5 w-3.5" />
        </IconButton>
        <VolumeControl volume={volume} muted={muted} onVolumeChange={onVolumeChange} onToggleMute={onToggleMute} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SubtitleControl enabled={captions} onToggle={onToggleCaptions} />
        <PlaybackSpeedSelector value={speed} onChange={onSpeedChange} />
        <QualitySelector value={quality} onChange={onQualityChange} />
      </div>
    </div>
  );
}

export function WaveformViewer({
  progress,
  onSeek,
  bars = WAVEFORM_BARS.slice(0, 48),
}: {
  progress: number;
  onSeek: (ratio: number) => void;
  bars?: number[];
}) {
  return (
    <div className="w-full h-14 sq-control surface-card bg-white dark:bg-[#141418] px-3 py-2.5 flex items-center gap-[2px]">
      {bars.map((amp, i) => {
        const ratio = i / Math.max(1, bars.length - 1);
        const passed = ratio <= progress;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onSeek(ratio)}
            aria-label={`Seek waveform ${Math.round(ratio * 100)}%`}
            className="h-full flex-1 flex items-center cursor-pointer group"
          >
            <span
              style={{ height: `${Math.max(18, Math.round(amp * 100))}%` }}
              className={`w-full rounded-full transition-colors ${
                passed
                  ? 'bg-[#F5A8E8] dark:bg-[#F7C6EE]'
                  : 'bg-[#DADAD5] dark:bg-[#2E2E38] group-hover:bg-[#BEBEB7] dark:group-hover:bg-[#424250]'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

export function VideoPlayer({
  src,
  title,
  duration = 38,
  playing: controlledPlaying,
  onPlayingChange,
  time: controlledTime,
  onTimeChange,
  onPrevClip,
  onNextClip,
  keyboardActive = false,
}: {
  src: string;
  title: string;
  duration?: number;
  playing?: boolean;
  onPlayingChange?: (next: boolean) => void;
  time?: number;
  onTimeChange?: (next: number) => void;
  onPrevClip?: () => void;
  onNextClip?: () => void;
  keyboardActive?: boolean;
}) {
  const [localPlaying, setLocalPlaying] = useState(false);
  const [localTime, setLocalTime] = useState(6.4);
  const [volume, setVolume] = useState(78);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [subtitleTrack, setSubtitleTrack] = useState<'en' | 'es' | 'off'>('en');
  const [quality, setQuality] = useState<'720p' | '1080p' | '4K'>('4K');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const playing = controlledPlaying ?? localPlaying;
  const setPlaying = (next: boolean | ((prev: boolean) => boolean)) => {
    const val = typeof next === 'function' ? next(playing) : next;
    if (onPlayingChange) onPlayingChange(val);
    else setLocalPlaying(val);
  };

  const time = controlledTime ?? localTime;
  const setTime = (next: number | ((prev: number) => number)) => {
    const val = typeof next === 'function' ? next(time) : next;
    const clamped = Math.max(0, Math.min(duration, val));
    if (onTimeChange) onTimeChange(clamped);
    else setLocalTime(clamped);
  };

  const timeRef = useRef(time);
  const stateRef = useRef({ playing, duration, volume, subtitleTrack, fullscreen });
  stateRef.current = { playing, duration, volume, subtitleTrack, fullscreen };

  useEffect(() => {
    timeRef.current = time;
  }, [time]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = ((now - last) / 1000) * speed;
      last = now;
      const next = timeRef.current + dt;
      if (next >= duration) {
        timeRef.current = 0;
        setTime(0);
        setPlaying(false);
        return;
      }
      timeRef.current = next;
      setTime(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, duration]);

  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = e.key;
      if (key === ' ') {
        e.preventDefault();
        setPlaying(!stateRef.current.playing);
      } else if (key === 'ArrowLeft') {
        e.preventDefault();
        setTime(Math.max(0, timeRef.current - 5));
      } else if (key === 'ArrowRight') {
        e.preventDefault();
        setTime(Math.min(stateRef.current.duration, timeRef.current + 5));
      } else if (key === 'ArrowUp') {
        e.preventDefault();
        setMuted(false);
        setVolume((v) => Math.min(100, v + 10));
      } else if (key === 'ArrowDown') {
        e.preventDefault();
        setVolume((v) => Math.max(0, v - 10));
      } else if (key === 'm' || key === 'M') {
        e.preventDefault();
        setMuted((m) => !m);
      } else if (key === 'f' || key === 'F') {
        e.preventDefault();
        setFullscreen((f) => !f);
      } else if (key === 'c' || key === 'C') {
        e.preventDefault();
        setSubtitleTrack((s) => (s === 'en' ? 'es' : s === 'es' ? 'off' : 'en'));
      } else if (key === '[') {
        e.preventDefault();
        onPrevClip?.();
      } else if (key === ']') {
        e.preventDefault();
        onNextClip?.();
      } else if (key === 'Escape' && stateRef.current.fullscreen) {
        e.preventDefault();
        setFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keyboardActive, onPrevClip, onNextClip]);

  const captionsEnabled = subtitleTrack !== 'off';
  const activeLine =
    [...SCRIPT_LINES].reverse().find((l) => time >= l.time) ?? SCRIPT_LINES[0];
  const captionText =
    subtitleTrack === 'es'
      ? `(${activeLine.label}) ${activeLine.hookMain} — vista previa de subtítulos`
      : activeLine.text;

  const cycleSubtitles = () =>
    setSubtitleTrack((s) => (s === 'en' ? 'es' : s === 'es' ? 'off' : 'en'));

  return (
    <div className="w-full sq-block surface-block p-3.5 sm:p-4 space-y-3">
      <div className="relative aspect-[16/9] max-h-[260px] w-full sq-media overflow-hidden bg-[#141418]">
        <img src={src} alt={title} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 to-transparent" />
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {captionsEnabled && (
            <span className="sq-chip bg-black/65 px-2 py-1 text-[10px] font-semibold uppercase text-white">
              CC: {subtitleTrack}
            </span>
          )}
          <button
            type="button"
            onClick={() => setFullscreen(true)}
            aria-label="Open fullscreen video preview (F)"
            className="sq-chip bg-black/65 px-2.5 py-1.5 text-[10.5px] font-semibold text-white min-h-[32px] cursor-pointer"
          >
            Full
          </button>
        </div>
        {captionsEnabled && (
          <div className="pointer-events-none absolute bottom-4 inset-x-4 text-center">
            <span className="inline-block sq-chip bg-black/75 px-3 py-1 text-[12px] sm:text-[12.5px] font-medium text-white">
              &ldquo;{captionText}&rdquo;
            </span>
          </div>
        )}
      </div>
      <TimelineScrubber value={time} duration={duration} onChange={setTime} />
      <div className="flex sm:hidden items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <IconButton aria-label="Previous clip or -5s" size="sm" variant="ghost" onClick={() => (onPrevClip ? onPrevClip() : setTime((t) => Math.max(0, t - 5)))}>
            <SkipPreviousIcon className="h-4 w-4" />
          </IconButton>
          <IconButton aria-label={playing ? 'Pause' : 'Play'} size="md" variant="dark" onClick={() => setPlaying((p) => !p)}>
            {playing ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4 translate-x-[0.5px]" />}
          </IconButton>
          <IconButton aria-label="Next clip or +5s" size="sm" variant="ghost" onClick={() => (onNextClip ? onNextClip() : setTime((t) => Math.min(duration, t + 5)))}>
            <SkipNextIcon className="h-4 w-4" />
          </IconButton>
        </div>
        <div className="flex items-center gap-1.5">
          <SubtitleControl enabled={captionsEnabled} onToggle={cycleSubtitles} />
          <Button size="sm" variant="soft" onClick={() => setSettingsOpen((v) => !v)}>
            {settingsOpen ? 'Hide' : `${speed}× · ${quality}`}
          </Button>
        </div>
      </div>
      {settingsOpen && (
        <div className="flex sm:hidden flex-wrap items-center gap-2 pt-1 surface-divider-t">
          <VolumeControl
            volume={volume}
            muted={muted}
            onVolumeChange={(v) => { setVolume(v); if (muted && v > 0) setMuted(false); }}
            onToggleMute={() => setMuted((m) => !m)}
          />
          <PlaybackSpeedSelector value={speed} onChange={setSpeed} />
          <QualitySelector value={quality} onChange={setQuality} />
        </div>
      )}
      <div className="hidden sm:block">
      <PlayerControls
        playing={playing}
        onTogglePlay={() => setPlaying((p) => !p)}
        onSkipBack={() => (onPrevClip ? onPrevClip() : setTime((t) => Math.max(0, t - 5)))}
        onSkipForward={() => (onNextClip ? onNextClip() : setTime((t) => Math.min(duration, t + 5)))}
        volume={volume}
        muted={muted}
        onVolumeChange={(v) => { setVolume(v); if (muted && v > 0) setMuted(false); }}
        onToggleMute={() => setMuted((m) => !m)}
        speed={speed}
        onSpeedChange={setSpeed}
        captions={captionsEnabled}
        onToggleCaptions={cycleSubtitles}
        quality={quality}
        onQualityChange={setQuality}
      />
      </div>
      {fullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen: ${title}`}
          className="fixed inset-0 z-50 bg-black/92 flex flex-col items-center justify-center p-4 gap-4"
        >
          <img src={src} alt={title} referrerPolicy="no-referrer" className="max-h-[75dvh] w-auto max-w-full sq-media object-contain" />
          {captionsEnabled && (
            <div className="sq-chip bg-black/75 px-3 py-1 text-[13px] font-medium text-white">
              &ldquo;{captionText}&rdquo;
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button variant="pastel" onClick={() => setPlaying((p) => !p)}>
              {playing ? 'Pause' : 'Play'}
            </Button>
            <Button variant="soft" onClick={cycleSubtitles}>
              CC: {subtitleTrack.toUpperCase()}
            </Button>
            <Button variant="soft" onClick={() => setFullscreen(false)}>
              Close fullscreen
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AudioPlayer({
  title,
  artist,
  duration = 38,
}: {
  title: string;
  artist: string;
  duration?: number;
}) {
  const [playing, setPlaying] = useState(false);
  const [ratio, setRatio] = useState(0.32);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setRatio((r) => (r >= 0.99 ? 0 : Math.min(1, r + 0.015)));
    }, 150);
    return () => window.clearInterval(id);
  }, [playing]);

  return (
    <div className="w-full sq-block surface-block p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <IconButton aria-label={playing ? 'Pause audio' : 'Play audio'} variant="pink" onClick={() => setPlaying((p) => !p)}>
            {playing ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4 translate-x-[0.5px]" />}
          </IconButton>
          <div className="min-w-0">
            <div className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{title}</div>
            <div className="text-[11.5px] text-[#60605E] dark:text-[#9898A3] truncate">{artist}</div>
          </div>
        </div>
        <span className="font-tabular text-[11.5px] text-[#60605E] dark:text-[#9898A3] shrink-0">
          {formatTime(ratio * duration)} / {formatTime(duration)}
        </span>
      </div>
      <WaveformViewer progress={ratio} onSeek={setRatio} />
    </div>
  );
}

export function FrameViewer({
  frames,
  selectedIndex,
  onSelect,
}: {
  frames: { id: string; label: string; src: string }[];
  selectedIndex: number;
  onSelect: (idx: number) => void;
}) {
  return (
    <div className="w-full space-y-2">
      <div className="flex items-center gap-1.5 overflow-x-auto scroll-adaptive pb-1">
        {frames.map((frame, i) => {
          const active = i === selectedIndex;
          return (
            <button
              key={frame.id}
              type="button"
              onClick={() => onSelect(i)}
              className={`relative w-24 shrink-0 aspect-[4/3] sq-clip overflow-hidden cursor-pointer transition ${
                active
                  ? 'ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE] z-10'
                  : 'opacity-75 hover:opacity-100'
              }`}
            >
              <img src={frame.src} alt={frame.label} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              <span className="absolute bottom-1 left-1 sq-mini bg-black/72 px-1 py-0.5 text-[9.5px] font-tabular font-semibold text-white">
                {frame.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Media Comparison Components
 * -------------------------------------------------------------------------- */
export function ABMediaComparison({
  originalSrc,
  editedSrc,
  originalLabel = 'Original',
  editedLabel = 'Edited',
}: {
  originalSrc: string;
  editedSrc?: string;
  originalLabel?: string;
  editedLabel?: string;
}) {
  const [split, setSplit] = useState(50);
  return (
    <div className="relative w-full aspect-[16/9] max-h-[240px] sq-media overflow-hidden select-none bg-[#141418]">
      <img
        src={editedSrc ?? originalSrc}
        alt={editedLabel}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover saturate-[1.28] contrast-[1.08] brightness-[1.05]"
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      >
        <img
          src={originalSrc}
          alt={originalLabel}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover grayscale-[0.25] brightness-[0.94]"
        />
      </div>

      <span className="pointer-events-none absolute top-2.5 left-2.5 sq-chip bg-black/65 px-2 py-0.5 text-[10.5px] font-semibold text-white">
        {originalLabel}
      </span>
      <span className="pointer-events-none absolute top-2.5 right-2.5 sq-chip bg-[#EDF485] px-2 py-0.5 text-[10.5px] font-bold text-[#141410]">
        {editedLabel}
      </span>

      <div
        className="pointer-events-none absolute inset-y-0 w-[2px] bg-white shadow"
        style={{ left: `calc(${split}% - 1px)` }}
      >
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-white text-[#141416] shadow-md">
          <ScissorsIcon className="h-4 w-4 sm:h-3.5 sm:w-3.5 rotate-90" strokeWidth={1.8} />
        </span>
      </div>

      <input
        type="range"
        min={5}
        max={95}
        value={split}
        aria-label="Compare original and edited media"
        onChange={(e) => setSplit(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
      />
    </div>
  );
}

export function OriginalVsEditedPreview({
  src,
  label = 'Color Grade Pass',
}: {
  src: string;
  label?: string;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
      <div className="space-y-1.5">
        <span className="text-[11.5px] font-semibold text-[#60605E] dark:text-[#9898A3]">Original</span>
        <div className="aspect-[4/3] sq-media overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22]">
          <img src={src} alt="Original" referrerPolicy="no-referrer" className="h-full w-full object-cover brightness-[0.93] saturate-[0.82]" />
        </div>
      </div>
      <div className="space-y-1.5">
        <span className="text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Edited · {label}</span>
        <div className="aspect-[4/3] sq-media overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22] ring-1 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]/60">
          <img src={src} alt="Edited" referrerPolicy="no-referrer" className="h-full w-full object-cover brightness-[1.06] saturate-[1.22] contrast-[1.05]" />
        </div>
      </div>
    </div>
  );
}

export function MediaVariantSelector({
  variants,
  value,
  onChange,
}: {
  variants: { id: string; label: string; meta: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Media variants" className="flex flex-wrap items-center gap-2">
      {variants.map((v) => {
        const active = v.id === value;
        return (
          <button
            key={v.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(v.id)}
            className={`sq-control px-3.5 py-2 text-left cursor-pointer transition-colors ${
              active
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'btn-tactile-soft surface-card bg-white dark:bg-[#18181F] text-[#141416] dark:text-[#F5F5F7] hover:bg-[#EFEFED] dark:hover:bg-[#22222B]'
            }`}
          >
            <div className="text-[12.5px] font-semibold leading-tight">{v.label}</div>
            <div className={`text-[10.5px] font-tabular ${active ? 'text-[#160C15]/70' : 'text-[#60605E] dark:text-[#9898A3]'}`}>
              {v.meta}
            </div>
          </button>
        );
      })}
    </div>
  );
}
