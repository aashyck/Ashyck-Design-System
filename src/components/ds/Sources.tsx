import {
  CheckCircleIcon,
  ClockCircleIcon,
  CloudCheckIcon,
  CloudCrossIcon,
  CloudDownloadIcon,
  DangerTriangleIcon,
  DownloadMinimalisticIcon,
  LinkMinimalisticIcon,
  RefreshIcon,
} from '@solar-icons/react/linear';
import { Badge } from './DataDisplay';
import { Button, IconButton } from './Button';

export type AvailabilityStatus = 'online' | 'degraded' | 'offline';

export function SourceAvailabilityIndicator({
  status,
}: {
  status: AvailabilityStatus;
}) {
  const map = {
    online: { label: 'Available', tone: 'mint' as const, icon: <CloudCheckIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> },
    degraded: { label: 'Slow sync', tone: 'peach' as const, icon: <DangerTriangleIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> },
    offline: { label: 'Offline', tone: 'danger' as const, icon: <CloudCrossIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> },
  }[status];

  return (
    <Badge tone={map.tone} className="gap-1">
      {map.icon}
      <span>{map.label}</span>
    </Badge>
  );
}

export interface MediaSource {
  id: string;
  name: string;
  type: string;
  url: string;
  status: AvailabilityStatus;
  lastSynced: string;
  itemCount: number;
}

export function MediaSourceCard({
  source,
  selected = false,
  onSelect,
  onSync,
}: {
  source: MediaSource;
  selected?: boolean;
  onSelect?: (id: string) => void;
  onSync?: (id: string) => void;
}) {
  return (
    <div
      onClick={onSelect ? () => onSelect(source.id) : undefined}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(source.id);
              }
            }
          : undefined
      }
      className={`w-full sq-card surface-card bg-[#FAF9F7] dark:bg-[#14141A] p-3.5 space-y-2 transition-all duration-150 ${
        onSelect ? 'cursor-pointer' : ''
      } ${selected ? 'ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE] bg-white dark:bg-[#181821]' : 'hover:bg-[#F3F3EF] dark:hover:bg-[#181820]'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
            {source.name}
          </div>
          <div className="flex items-center gap-1.5 text-[11.5px] text-[#60605E] dark:text-[#9898A3] truncate">
            <LinkMinimalisticIcon className="h-3 w-3 shrink-0" strokeWidth={1.8} />
            <span className="truncate">{source.url}</span>
          </div>
        </div>
        <SourceAvailabilityIndicator status={source.status} />
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 text-[11.5px] text-[#60605E] dark:text-[#9898A3] font-tabular">
        <span>{source.type} · {source.itemCount} assets · Synced {source.lastSynced}</span>
        {onSync && (
          <IconButton
            aria-label={`Sync ${source.name}`}
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onSync(source.id);
            }}
          >
            <RefreshIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
          </IconButton>
        )}
      </div>
    </div>
  );
}

export function SourceSelector({
  sources,
  value,
  onChange,
}: {
  sources: MediaSource[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Media source" className="flex flex-wrap gap-2">
      {sources.map((s) => {
        const active = s.id === value;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(s.id)}
            className={`inline-flex items-center gap-2 sq-btn-sm px-3 py-1.5 text-[12px] font-semibold cursor-pointer transition-colors ${
              active
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'btn-tactile-soft surface-card bg-white dark:bg-[#1B1B22] text-[#141416] dark:text-[#E4E4EC]'
            }`}
          >
            <span>{s.name}</span>
            <span className={`font-tabular text-[10.5px] ${active ? 'opacity-70' : 'text-[#60605E] dark:text-[#9898A3]'}`}>
              {s.itemCount}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function SourceInformation({ source }: { source: MediaSource }) {
  return (
    <dl className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px]">
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">Provider</dt>
        <dd className="font-semibold text-[#141416] dark:text-[#F5F5F7] mt-0.5">{source.name}</dd>
      </div>
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">Source Type</dt>
        <dd className="font-semibold text-[#141416] dark:text-[#F5F5F7] mt-0.5">{source.type}</dd>
      </div>
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">Assets</dt>
        <dd className="font-semibold font-tabular text-[#141416] dark:text-[#F5F5F7] mt-0.5">{source.itemCount}</dd>
      </div>
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">Status</dt>
        <dd className="mt-0.5"><SourceAvailabilityIndicator status={source.status} /></dd>
      </div>
    </dl>
  );
}

export interface SourceHistoryEntry {
  id: string;
  event: string;
  time: string;
  detail: string;
}

export function SourceHistory({ entries }: { entries: SourceHistoryEntry[] }) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 surface-divide-y">
      {entries.map((entry) => (
        <div key={entry.id} className="py-2 first:pt-0 last:pb-0 flex items-start justify-between gap-3 text-[12px]">
          <div className="flex items-start gap-2 min-w-0">
            <ClockCircleIcon className="h-3.5 w-3.5 text-[#60605E] dark:text-[#9898A3] mt-0.5 shrink-0" strokeWidth={1.8} />
            <div className="min-w-0">
              <div className="font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{entry.event}</div>
              <div className="text-[#60605E] dark:text-[#9898A3] text-[11.5px]">{entry.detail}</div>
            </div>
          </div>
          <span className="font-tabular text-[11px] text-[#60605E] dark:text-[#9898A3] shrink-0">{entry.time}</span>
        </div>
      ))}
    </div>
  );
}

export type DownloadState = 'queued' | 'downloading' | 'done' | 'failed';

export function DownloadStatus({ state }: { state: DownloadState }) {
  if (state === 'done') {
    return (
      <Badge tone="mint" className="gap-1">
        <CheckCircleIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
        <span>Complete</span>
      </Badge>
    );
  }
  if (state === 'downloading') {
    return (
      <Badge tone="pink" className="gap-1">
        <CloudDownloadIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
        <span>Downloading</span>
      </Badge>
    );
  }
  if (state === 'failed') {
    return (
      <Badge tone="danger" className="gap-1">
        <DangerTriangleIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
        <span>Failed</span>
      </Badge>
    );
  }
  return (
    <Badge tone="neutral" className="gap-1">
      <ClockCircleIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
      <span>Queued</span>
    </Badge>
  );
}

export function DownloadProgress({
  label,
  percent,
  sizeLabel,
  thumbnail,
}: {
  label: string;
  percent: number;
  sizeLabel?: string;
  thumbnail?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="w-full sq-block surface-block p-3.5 flex items-center gap-3.5">
      {thumbnail ? (
        <div className="h-12 w-20 sq-swatch overflow-hidden shrink-0 bg-[#1B1B22]">
          <img src={thumbnail} alt="" className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className="h-12 w-12 sq-swatch bg-[#FDF0FA] dark:bg-[#231B24] flex items-center justify-center shrink-0">
          <DownloadMinimalisticIcon className="h-5 w-5 text-[#9E2E8F] dark:text-[#F7C6EE]" strokeWidth={1.8} />
        </div>
      )}
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[12px]">
          <span className="font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{label}</span>
          <span className="font-mono font-semibold font-tabular text-[#141416] dark:text-[#EDF485] shrink-0">
            {Math.round(clamped)}%
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-black/[0.08] dark:bg-white/[0.08] overflow-hidden shadow-[inset_0_1px_2px_rgba(0,0,0,0.18)]">
          <div
            style={{ width: `${clamped}%` }}
            className={`h-full rounded-full transition-[width] duration-300 ease-out ${
              clamped >= 100 ? 'bg-[#BDE7C8]' : 'ds-progress-gradient'
            }`}
          />
        </div>
        {sizeLabel && (
          <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] font-tabular truncate">{sizeLabel}</div>
        )}
      </div>
    </div>
  );
}

export function DownloadQueueItem({
  title,
  size,
  progress,
  state,
  thumbnail,
  sourceHost,
  onRetry,
}: {
  title: string;
  size: string;
  progress: number;
  state: DownloadState;
  thumbnail?: string;
  sourceHost?: string;
  onRetry?: () => void;
}) {
  const clamped = Math.max(0, Math.min(100, progress));
  return (
    <div className="group card-lift-subtle w-full sq-card surface-card bg-[#FAF9F7] dark:bg-[#14141A] p-2.5 sm:p-3 flex items-center gap-3">
      {/* Thumbnail with subtle hover zoom */}
      <div className="relative h-12 w-[74px] sm:h-12 sm:w-20 sq-swatch overflow-hidden shrink-0 bg-[#ECECE8] dark:bg-[#1D1D25]">
        {thumbnail ? (
          <img src={thumbnail} alt={title} loading="lazy" className="card-lift-img h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <DownloadMinimalisticIcon className="h-4.5 w-4.5 text-[#60605E] dark:text-[#9898A3]" strokeWidth={1.8} />
          </div>
        )}
        {state === 'downloading' && (
          <span className="absolute bottom-1 left-1 sq-chip bg-black/75 backdrop-blur-xs px-1 py-0.5 text-[9px] font-bold font-tabular text-[#EDF485] leading-none">
            {Math.round(clamped)}%
          </span>
        )}
      </div>

      {/* Title, meta, and animated gradient progress bar */}
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
                {title}
              </span>
            </div>
            <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] font-tabular truncate">
              {sourceHost ? `${sourceHost} · ` : ''}{size}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <DownloadStatus state={state} />
            {state === 'failed' && onRetry && (
              <Button size="sm" variant="soft" onClick={onRetry}>Retry</Button>
            )}
          </div>
        </div>

        <div className="h-1.5 w-full rounded-full bg-black/[0.07] dark:bg-white/[0.08] overflow-hidden">
          {state === 'downloading' ? (
            <div
              style={{ width: `${Math.max(8, clamped)}%` }}
              className="h-full rounded-full ds-progress-gradient transition-[width] duration-300 ease-out"
            />
          ) : state === 'done' ? (
            <div className="h-full w-full rounded-full bg-[#68C784] dark:bg-[#BDE7C8]" />
          ) : state === 'failed' ? (
            <div
              style={{ width: `${Math.max(16, clamped)}%` }}
              className="h-full rounded-full bg-[#E06C65]"
            />
          ) : (
            <div
              style={{ width: `${Math.max(6, clamped)}%` }}
              className="h-full rounded-full bg-[#B0E0F7]/70 dark:bg-[#B0E0F7]/45"
            />
          )}
        </div>
      </div>
    </div>
  );
}
