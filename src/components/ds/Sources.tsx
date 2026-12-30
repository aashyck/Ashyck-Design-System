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
import { Badge, ProgressBar } from './DataDisplay';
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
      className={`w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5 transition ${
        onSelect ? 'cursor-pointer' : ''
      } ${selected ? 'ring-2 ring-[#F9B4ED] dark:ring-[#F7C6EE]' : 'hover:bg-[#FAF9F7] dark:hover:bg-[#1A1A22]'}`}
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
}: {
  label: string;
  percent: number;
  sizeLabel?: string;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2">
      <ProgressBar label={label} value={percent} tone={percent >= 100 ? 'mint' : 'pink'} />
      {sizeLabel && (
        <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] font-tabular">{sizeLabel}</div>
      )}
    </div>
  );
}

export function DownloadQueueItem({
  title,
  size,
  progress,
  state,
  onRetry,
}: {
  title: string;
  size: string;
  progress: number;
  state: DownloadState;
  onRetry?: () => void;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <DownloadMinimalisticIcon className="h-4 w-4 text-[#60605E] dark:text-[#9898A3] shrink-0" strokeWidth={1.8} />
          <span className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{title}</span>
          <span className="text-[11px] text-[#60605E] dark:text-[#9898A3] font-tabular shrink-0">{size}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <DownloadStatus state={state} />
          {state === 'failed' && onRetry && (
            <Button size="sm" variant="soft" onClick={onRetry}>Retry</Button>
          )}
        </div>
      </div>
      {state === 'downloading' && <ProgressBar value={progress} tone="pink" />}
    </div>
  );
}
