import { useMemo, useState } from 'react';
import {
  AltArrowDownIcon,
  AltArrowRightIcon,
  CodeSquareIcon,
  CopyIcon,
  DangerTriangleIcon,
  DocumentTextIcon,
  FilterIcon,
  InfoCircleIcon,
  RefreshIcon,
} from '@solar-icons/react/linear';
import { Badge } from './DataDisplay';
import { Button } from './Button';
import { SearchInput } from './Inputs';

export type LogLevel = 'info' | 'warning' | 'error';

export interface TaskLogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  source?: string;
  message: string;
  details?: string;
}

export function CopyLogAction({
  text,
  onCopy,
}: {
  text: string;
  onCopy?: () => void;
}) {
  const handleCopy = () => {
    try {
      navigator.clipboard?.writeText(text);
    } catch {
      // Ignore clipboard restrictions inside sandboxed iframes
    }
    onCopy?.();
  };
  return (
    <Button size="sm" variant="soft" leftIcon={<CopyIcon className="h-3.5 w-3.5" />} onClick={handleCopy}>
      Copy log
    </Button>
  );
}

export function FilterLogs({
  value,
  onChange,
}: {
  value: 'all' | LogLevel;
  onChange: (next: 'all' | LogLevel) => void;
}) {
  const items: { id: 'all' | LogLevel; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'info', label: 'Info' },
    { id: 'warning', label: 'Warnings' },
    { id: 'error', label: 'Errors' },
  ];
  return (
    <div role="group" aria-label="Filter logs" className="inline-flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
      <FilterIcon className="h-3.5 w-3.5 text-[#60605E] dark:text-[#9898A3] mr-0.5 shrink-0" strokeWidth={1.8} />
      {items.map((it) => {
        const active = value === it.id;
        return (
          <button
            key={it.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(it.id)}
            className={`sq-btn-sm min-h-[34px] sm:min-h-0 px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'btn-tactile-soft bg-white dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0]'
            }`}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}

export function SearchLogs({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return <SearchInput value={value} onChange={onChange} placeholder="Search logs..." controlSize="sm" />;
}

export function ExpandableLogEntry({ entry }: { entry: TaskLogEntry }) {
  const [open, setOpen] = useState(false);
  const tone =
    entry.level === 'error'
      ? 'text-[#9A2C26] dark:text-[#F8B4AE]'
      : entry.level === 'warning'
        ? 'text-[#8F4D12] dark:text-[#FCD5B5]'
        : 'text-[#60605E] dark:text-[#9898A3]';

  return (
    <div className="sq-in-card-sm hover:bg-[#F7F7F5] dark:hover:bg-[#1B1B22] transition-colors">
      <button
        type="button"
        onClick={() => entry.details && setOpen((v) => !v)}
        aria-expanded={entry.details ? open : undefined}
        className={`w-full flex items-start gap-2.5 px-3 py-2 text-left text-[12px] ${entry.details ? 'cursor-pointer' : 'cursor-default'}`}
      >
        <span className="mt-0.5 shrink-0 w-3.5 text-[#8E8E9B]">
          {entry.details ? (
            open ? <AltArrowDownIcon className="h-3.5 w-3.5" strokeWidth={2} /> : <AltArrowRightIcon className="h-3.5 w-3.5" strokeWidth={2} />
          ) : null}
        </span>
        <span className="font-mono text-[11px] text-[#78756E] dark:text-[#8E8E9B] shrink-0 pt-[1px]">
          {entry.timestamp}
        </span>
        <span className={`font-semibold uppercase text-[10px] pt-[3px] w-11 shrink-0 ${tone}`}>
          {entry.level === 'warning' ? 'warn' : entry.level}
        </span>
        <span className="flex-1 min-w-0 font-mono text-[11.5px] text-[#141416] dark:text-[#E8E8EE] break-words leading-relaxed">
          {entry.source && <span className="text-[#60605E] dark:text-[#9898A3]">[{entry.source}] </span>}
          {entry.message}
        </span>
      </button>
      {open && entry.details && (
        <pre className="mx-3 mb-2.5 ml-9 sq-in-card-sm bg-[#F2F2EF] dark:bg-[#0D0D11] p-2.5 font-mono text-[11px] text-[#3A3A38] dark:text-[#C8C8D4] overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
          {entry.details}
        </pre>
      )}
    </div>
  );
}

export function ExecutionLog({
  entries,
  resizable = false,
  className = '',
}: {
  entries: TaskLogEntry[];
  resizable?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`w-full sq-card surface-card bg-white dark:bg-[#141418] p-1.5 min-h-[140px] max-h-[280px] overflow-y-auto scroll-adaptive surface-divide-y ${
        resizable ? 'md:resize-y md:max-h-[600px]' : ''
      } ${className}`}
    >
      {entries.length === 0 ? (
        <div className="px-4 py-6 text-center text-[12px] text-[#60605E] dark:text-[#9898A3]">
          No log entries match your filter.
        </div>
      ) : (
        entries.map((entry) => <ExpandableLogEntry key={entry.id} entry={entry} />)
      )}
    </div>
  );
}

export function ErrorLog({ entries }: { entries: TaskLogEntry[] }) {
  return <ExecutionLog entries={entries.filter((e) => e.level === 'error')} />;
}

export function WarningLog({ entries }: { entries: TaskLogEntry[] }) {
  return <ExecutionLog entries={entries.filter((e) => e.level === 'warning')} />;
}

export function DiagnosticDetails({
  title = 'Diagnostic Summary',
  items,
}: {
  title?: string;
  items: { label: string; value: string }[];
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5">
      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
        <CodeSquareIcon className="h-4 w-4" strokeWidth={1.8} />
        <span>{title}</span>
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-[#60605E] dark:text-[#9898A3]">{item.label}</dt>
            <dd className="font-mono text-[11.5px] font-medium text-[#141416] dark:text-[#F5F5F7] break-words">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function RetryExplanation({
  attempt,
  maxAttempts,
  reason,
  nextDelay,
}: {
  attempt: number;
  maxAttempts: number;
  reason: string;
  nextDelay?: string;
}) {
  return (
    <div className="w-full sq-card bg-[#FEF6EC] dark:bg-[#2C2117] border border-[#F5DCB9] dark:border-[#49341F] p-3.5 flex items-start gap-2.5 text-[12px]">
      <RefreshIcon className="h-4 w-4 text-[#8F4D12] dark:text-[#FCD5B5] mt-0.5 shrink-0" strokeWidth={1.8} />
      <div className="space-y-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[#6F390A] dark:text-[#FDE4CE]">
            Retry attempt {attempt} of {maxAttempts}
          </span>
          {nextDelay && <Badge tone="peach">Next in {nextDelay}</Badge>}
        </div>
        <p className="text-[#8F4D12] dark:text-[#FCD5B5] leading-relaxed">{reason}</p>
      </div>
    </div>
  );
}

export function TaskLogViewer({
  title = 'Execution Logs',
  entries,
  onCopyToast,
}: {
  title?: string;
  entries: TaskLogEntry[];
  onCopyToast?: () => void;
}) {
  const [level, setLevel] = useState<'all' | LogLevel>('all');
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      const okLevel = level === 'all' || e.level === level;
      const okQuery =
        !q ||
        e.message.toLowerCase().includes(q) ||
        (e.source ?? '').toLowerCase().includes(q) ||
        (e.details ?? '').toLowerCase().includes(q);
      return okLevel && okQuery;
    });
  }, [entries, level, search]);

  const rawText = filtered
    .map((e) => `${e.timestamp} [${e.level.toUpperCase()}] ${e.source ? `[${e.source}] ` : ''}${e.message}`)
    .join('\n');

  const errCount = entries.filter((e) => e.level === 'error').length;
  const warnCount = entries.filter((e) => e.level === 'warning').length;

  return (
    <div className="w-full sq-block surface-block p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((v) => !v)}
          className="inline-flex items-center gap-2 text-left cursor-pointer"
        >
          <DocumentTextIcon className="h-4 w-4 text-[#60605E] dark:text-[#9898A3]" strokeWidth={1.8} />
          <span className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</span>
          {errCount > 0 && (
            <Badge tone="danger" className="gap-1">
              <DangerTriangleIcon className="h-3 w-3" strokeWidth={1.8} />
              {errCount}
            </Badge>
          )}
          {warnCount > 0 && (
            <Badge tone="peach" className="gap-1">
              <InfoCircleIcon className="h-3 w-3" strokeWidth={1.8} />
              {warnCount}
            </Badge>
          )}
        </button>

        <div className="flex items-center gap-2">
          <CopyLogAction text={rawText} onCopy={onCopyToast} />
          <Button size="sm" variant="ghost" onClick={() => setCollapsed((v) => !v)}>
            {collapsed ? 'Expand' : 'Collapse'}
          </Button>
        </div>
      </div>

      {!collapsed && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="flex-1 min-w-0">
              <SearchLogs value={search} onChange={setSearch} />
            </div>
            <FilterLogs value={level} onChange={setLevel} />
          </div>
          <ExecutionLog entries={filtered} resizable />
          <div className="hidden md:flex justify-end text-[10.5px] text-[#78756E] dark:text-[#8E8E9B]">
            Drag bottom corner to resize log height · {filtered.length} entries
          </div>
        </>
      )}
    </div>
  );
}
