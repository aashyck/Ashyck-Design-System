import {
  CheckCircleIcon,
  CloseCircleIcon,
  CpuBoltIcon,
  DangerTriangleIcon,
  DatabaseIcon,
  DownloadMinimalisticIcon,
  GraphUpIcon,
  ServerIcon,
  ShieldCheckIcon,
  SsdRoundIcon,
} from '@solar-icons/react/linear';
import { Badge, ProgressBar } from './DataDisplay';
import { Button } from './Button';

/* --------------------------------------------------------------------------
 * Tool & Execution Components (Generic across any tool/engine)
 * -------------------------------------------------------------------------- */
export type ToolAvailability = 'available' | 'busy' | 'unavailable';
export type ToolHealth = 'healthy' | 'degraded' | 'error';

export interface ToolInfo {
  id: string;
  name: string;
  category: string;
  version: string;
  latestVersion?: string;
  availability: ToolAvailability;
  health: ToolHealth;
  compatible: boolean;
  compatibilityNote?: string;
  activeJob?: string;
  errorDetail?: string;
  latencyMs?: number;
}

export function ToolAvailabilityIndicator({ status }: { status: ToolAvailability }) {
  const cfg = {
    available: { label: 'Ready', tone: 'mint' as const },
    busy: { label: 'Busy', tone: 'pink' as const },
    unavailable: { label: 'Unavailable', tone: 'danger' as const },
  }[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

export function ToolHealthStatus({ health }: { health: ToolHealth }) {
  const cfg = {
    healthy: { label: 'Healthy', cls: 'text-[#1E6A42] dark:text-[#BDE7C8]', icon: <CheckCircleIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> },
    degraded: { label: 'Degraded', cls: 'text-[#8F4D12] dark:text-[#FCD5B5]', icon: <DangerTriangleIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> },
    error: { label: 'Error', cls: 'text-[#9A2C26] dark:text-[#F8B4AE]', icon: <CloseCircleIcon className="h-3.5 w-3.5" strokeWidth={1.8} /> },
  }[health];
  return (
    <span className={`inline-flex items-center gap-1 text-[11.5px] font-semibold ${cfg.cls}`}>
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
}

export function ToolVersionInformation({ version, latestVersion }: { version: string; latestVersion?: string }) {
  const hasUpdate = Boolean(latestVersion && latestVersion !== version);
  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 text-[11.5px] font-tabular text-[#60605E] dark:text-[#9898A3]">
      <span>v{version}</span>
      {hasUpdate && <Badge tone="yellow">Update {latestVersion}</Badge>}
    </div>
  );
}

export function ToolUpdateStatus({
  current,
  latest,
  onUpdate,
}: {
  current: string;
  latest?: string;
  onUpdate?: () => void;
}) {
  const outdated = Boolean(latest && latest !== current);
  if (!outdated) {
    return (
      <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#1E6A42] dark:text-[#BDE7C8]">
        <CheckCircleIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
        Up to date (v{current})
      </span>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="yellow">v{latest} available</Badge>
      {onUpdate && (
        <Button size="sm" variant="soft" leftIcon={<DownloadMinimalisticIcon className="h-3.5 w-3.5" />} onClick={onUpdate}>
          Update
        </Button>
      )}
    </div>
  );
}

export function ToolCompatibilityIndicator({
  compatible,
  note,
}: {
  compatible: boolean;
  note?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1.5 text-[11.5px]">
      {compatible ? (
        <ShieldCheckIcon className="h-3.5 w-3.5 text-[#1E6A42] dark:text-[#BDE7C8] shrink-0" strokeWidth={1.8} />
      ) : (
        <DangerTriangleIcon className="h-3.5 w-3.5 text-[#9A2C26] dark:text-[#F8B4AE] shrink-0" strokeWidth={1.8} />
      )}
      <span className={compatible ? 'text-[#60605E] dark:text-[#9898A3]' : 'text-[#9A2C26] dark:text-[#F8B4AE] font-medium'}>
        {note ?? (compatible ? 'Compatible' : 'Version mismatch')}
      </span>
    </div>
  );
}

export function ToolErrorDetails({ detail }: { detail: string }) {
  return (
    <div className="sq-in-card-sm bg-[#FDF1F0] dark:bg-[#2A181A] px-3 py-2 text-[11.5px] text-[#9A2C26] dark:text-[#F8B4AE] leading-relaxed">
      {detail}
    </div>
  );
}

export function ActiveToolDisplay({ name, job }: { name: string; job: string }) {
  return (
    <div className="w-full sq-card surface-card bg-[#FDF0FA] dark:bg-[#231B24] p-3.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center sq-in-composer bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]">
          <CpuBoltIcon className="h-4 w-4" strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{name}</div>
          <div className="text-[11.5px] text-[#60605E] dark:text-[#C8B4C6] truncate">{job}</div>
        </div>
      </div>
      <Badge tone="pink">Active</Badge>
    </div>
  );
}

export function ToolExecutionDetails({ tool }: { tool: ToolInfo }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">Category</dt>
        <dd className="font-semibold text-[#141416] dark:text-[#F5F5F7]">{tool.category}</dd>
      </div>
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">Response</dt>
        <dd className="font-semibold font-tabular text-[#141416] dark:text-[#F5F5F7]">
          {tool.latencyMs ? `${tool.latencyMs} ms` : '—'}
        </dd>
      </div>
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">Health</dt>
        <dd className="mt-0.5"><ToolHealthStatus health={tool.health} /></dd>
      </div>
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">Version</dt>
        <dd className="mt-0.5"><ToolVersionInformation version={tool.version} latestVersion={tool.latestVersion} /></dd>
      </div>
    </dl>
  );
}

export function ToolStatusCard({
  tool,
  onUpdate,
}: {
  tool: ToolInfo;
  onUpdate?: () => void;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{tool.name}</h4>
          <p className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">{tool.category}</p>
        </div>
        <ToolAvailabilityIndicator status={tool.availability} />
      </div>
      <ToolExecutionDetails tool={tool} />
      {tool.activeJob && (
        <div className="sq-in-card-sm bg-[#FDF0FA] dark:bg-[#231B24] px-3 py-1.5 text-[11.5px] text-[#7A206E] dark:text-[#F7C6EE] truncate">
          Running: {tool.activeJob}
        </div>
      )}
      <ToolCompatibilityIndicator compatible={tool.compatible} note={tool.compatibilityNote} />
      {tool.errorDetail && <ToolErrorDetails detail={tool.errorDetail} />}
      {tool.latestVersion && tool.latestVersion !== tool.version && (
        <ToolUpdateStatus current={tool.version} latest={tool.latestVersion} onUpdate={onUpdate} />
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Resource Monitoring Components (Only displayed when data is provided)
 * -------------------------------------------------------------------------- */
export interface ResourceSnapshot {
  cpuPercent?: number;
  ramUsedGb?: number;
  ramTotalGb?: number;
  storageUsedGb?: number;
  storageTotalGb?: number;
  networkMbps?: number;
  history?: number[];
  isSample?: boolean;
}

function MetricCard({
  icon,
  label,
  valueText,
  percent,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  valueText: string;
  percent?: number;
  detail?: string;
}) {
  const tone = percent && percent > 85 ? 'yellow' : percent && percent > 65 ? 'pink' : 'mint';
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12px] font-medium text-[#60605E] dark:text-[#9898A3]">
          {icon}
          <span>{label}</span>
        </div>
        <span className="font-display text-[15px] font-bold font-tabular text-[#141416] dark:text-[#F5F5F7]">
          {valueText}
        </span>
      </div>
      {typeof percent === 'number' && <ProgressBar value={percent} tone={tone} />}
      {detail && <div className="text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3]">{detail}</div>}
    </div>
  );
}

export function CpuUsage({ percent }: { percent?: number }) {
  if (typeof percent !== 'number') return null;
  return (
    <MetricCard
      icon={<CpuBoltIcon className="h-4 w-4" strokeWidth={1.8} />}
      label="CPU"
      valueText={`${Math.round(percent)}%`}
      percent={percent}
    />
  );
}

export function RamUsage({ usedGb, totalGb }: { usedGb?: number; totalGb?: number }) {
  if (typeof usedGb !== 'number' || typeof totalGb !== 'number' || totalGb <= 0) return null;
  const pct = (usedGb / totalGb) * 100;
  return (
    <MetricCard
      icon={<DatabaseIcon className="h-4 w-4" strokeWidth={1.8} />}
      label="Memory"
      valueText={`${usedGb.toFixed(1)} GB`}
      percent={pct}
      detail={`of ${totalGb} GB available`}
    />
  );
}

export function StorageUsage({ usedGb, totalGb }: { usedGb?: number; totalGb?: number }) {
  if (typeof usedGb !== 'number' || typeof totalGb !== 'number' || totalGb <= 0) return null;
  const pct = (usedGb / totalGb) * 100;
  return (
    <MetricCard
      icon={<SsdRoundIcon className="h-4 w-4" strokeWidth={1.8} />}
      label="Storage"
      valueText={`${usedGb} GB`}
      percent={pct}
      detail={`of ${totalGb} GB workspace`}
    />
  );
}

export function NetworkActivity({ mbps }: { mbps?: number }) {
  if (typeof mbps !== 'number') return null;
  return (
    <MetricCard
      icon={<ServerIcon className="h-4 w-4" strokeWidth={1.8} />}
      label="Network"
      valueText={`${mbps.toFixed(1)} Mbps`}
      detail="Active transfer throughput"
    />
  );
}

export function ResourceWarning({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="w-full sq-card bg-[#FEF6EC] dark:bg-[#2C2117] border border-[#F5DCB9] dark:border-[#49341F] px-3.5 py-2.5 flex items-start gap-2.5 text-[12px] text-[#8F4D12] dark:text-[#FCD5B5]"
    >
      <DangerTriangleIcon className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.8} />
      <span>{message}</span>
    </div>
  );
}

export function ResourceHistoryChart({
  values,
  label = 'Load history',
}: {
  values?: number[];
  label?: string;
}) {
  if (!values || values.length === 0) return null;
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5">
      <div className="flex items-center justify-between text-[12px]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#141416] dark:text-[#F5F5F7]">
          <GraphUpIcon className="h-4 w-4" strokeWidth={1.8} />
          {label}
        </span>
        <span className="font-tabular text-[11px] text-[#60605E] dark:text-[#9898A3]">
          Peak {Math.max(...values)}%
        </span>
      </div>
      <div
        role="img"
        aria-label={`${label}: ${values.length} samples, peak ${Math.max(...values)}%`}
        className="flex items-end gap-1 h-16"
      >
        {values.map((v, i) => (
          <div
            key={i}
            style={{ height: `${Math.max(12, Math.min(100, v))}%` }}
            title={`${v}%`}
            className={`flex-1 sq-mini transition-all ${
              v > 80
                ? 'bg-[#F5D37B] dark:bg-[#EDF485]'
                : 'bg-[#F5A8E8] dark:bg-[#F7C6EE]/80'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function ResourceMonitorPanel({ snapshot }: { snapshot?: ResourceSnapshot }) {
  if (!snapshot) {
    return (
      <div className="w-full sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] p-4 text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
        Resource metrics are unavailable in this environment. Values appear only when supplied by an execution backend.
      </div>
    );
  }
  return (
    <div className="w-full space-y-3">
      {snapshot.isSample && (
        <div className="flex items-center gap-2 text-[11.5px] text-[#60605E] dark:text-[#9898A3]">
          <Badge tone="neutral">Sample data</Badge>
          <span>Showcase preview only — UI displays real values when supplied by an execution backend.</span>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <CpuUsage percent={snapshot.cpuPercent} />
        <RamUsage usedGb={snapshot.ramUsedGb} totalGb={snapshot.ramTotalGb} />
        <StorageUsage usedGb={snapshot.storageUsedGb} totalGb={snapshot.storageTotalGb} />
        <NetworkActivity mbps={snapshot.networkMbps} />
      </div>
      {snapshot.cpuPercent && snapshot.cpuPercent > 80 && (
        <ResourceWarning message="CPU load is elevated — the scheduler may defer non-urgent background tasks." />
      )}
      <ResourceHistoryChart values={snapshot.history} />
    </div>
  );
}
