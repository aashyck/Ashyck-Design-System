import {
  BoltIcon,
  ClockCircleIcon,
  DangerTriangleIcon,
  InfoCircleIcon,
  LayersMinimalisticIcon,
} from '@solar-icons/react/linear';
import { Badge } from './DataDisplay';
import { TaskItem, TaskPriority, TaskStatusBadge } from './Tasks';

/* --------------------------------------------------------------------------
 * TaskPriorityIndicator
 * -------------------------------------------------------------------------- */
export function TaskPriorityIndicator({ priority }: { priority: TaskPriority }) {
  const cfg = {
    low: { label: 'Low', tone: 'neutral' as const },
    normal: { label: 'Normal', tone: 'blue' as const },
    high: { label: 'High', tone: 'yellow' as const },
    critical: { label: 'Critical', tone: 'danger' as const },
  }[priority];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

/* --------------------------------------------------------------------------
 * WaitingReasonIndicator
 * -------------------------------------------------------------------------- */
export function WaitingReasonIndicator({
  reason,
  kind = 'dependency',
}: {
  reason: string;
  kind?: 'dependency' | 'resource' | 'approval' | 'schedule';
}) {
  const icon =
    kind === 'resource' ? (
      <DangerTriangleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
    ) : kind === 'approval' ? (
      <InfoCircleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
    ) : (
      <ClockCircleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
    );
  const bg =
    kind === 'resource'
      ? 'bg-[#FEF6EC] dark:bg-[#2C2117] text-[#8F4D12] dark:text-[#FCD5B5]'
      : kind === 'approval'
        ? 'bg-[#FDFDE6] dark:bg-[#282A14] text-[#5B5F0A] dark:text-[#EDF485]'
        : 'bg-[#F4F4F2] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#B4B4BE]';
  return (
    <div className={`inline-flex items-start gap-2 sq-in-card-sm px-3 py-2 text-[12px] ${bg}`}>
      <span className="mt-0.5">{icon}</span>
      <span>{reason}</span>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * TaskSchedulingExplanation
 * -------------------------------------------------------------------------- */
export function TaskSchedulingExplanation({
  title,
  reason,
  factors,
}: {
  title: string;
  reason: string;
  factors?: string[];
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center sq-in-composer bg-[#FDF0FA] dark:bg-[#2A1D2B] text-[#9E2E8F] dark:text-[#F7C6EE]">
          <BoltIcon className="h-4 w-4" strokeWidth={1.8} />
        </span>
        <h4 className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h4>
      </div>
      <p className="text-[12.5px] text-[#60605E] dark:text-[#A4A4B0] leading-relaxed">{reason}</p>
      {factors && factors.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {factors.map((f) => (
            <Badge key={f} tone="neutral">
              {f}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * SchedulerOverview (Dynamic — no hardcoded concurrency cap)
 * -------------------------------------------------------------------------- */
export function SchedulerOverview({
  runningCount,
  waitingCount,
  dependencyCount,
  modeLabel = 'Adaptive',
  summary,
}: {
  runningCount: number;
  waitingCount: number;
  dependencyCount: number;
  modeLabel?: string;
  summary: string;
}) {
  return (
    <div className="w-full sq-block surface-block p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-display text-[15px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
              AI Scheduler
            </h4>
            <Badge tone="pink">{modeLabel}</Badge>
          </div>
          <p className="mt-1 text-[12.5px] text-[#60605E] dark:text-[#9898A3]">{summary}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="sq-in-block-md surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3">
          <div className="text-[11px] text-[#60605E] dark:text-[#9898A3]">Running now</div>
          <div className="font-display text-[20px] font-bold font-tabular text-[#141416] dark:text-[#F5F5F7]">{runningCount}</div>
        </div>
        <div className="sq-in-block-md surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3">
          <div className="text-[11px] text-[#60605E] dark:text-[#9898A3]">Waiting</div>
          <div className="font-display text-[20px] font-bold font-tabular text-[#141416] dark:text-[#F5F5F7]">{waitingCount}</div>
        </div>
        <div className="sq-in-block-md surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3">
          <div className="text-[11px] text-[#60605E] dark:text-[#9898A3]">Dependencies</div>
          <div className="font-display text-[20px] font-bold font-tabular text-[#141416] dark:text-[#F5F5F7]">{dependencyCount}</div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * TaskDependencyView
 * -------------------------------------------------------------------------- */
export interface DependencyNode {
  id: string;
  label: string;
  state: TaskItem['state'];
  dependsOn?: string;
}

export function TaskDependencyView({ nodes }: { nodes: DependencyNode[] }) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5">
      <div className="flex items-center gap-2 text-[12px] font-semibold text-[#60605E] dark:text-[#9898A3]">
        <LayersMinimalisticIcon className="h-4 w-4" strokeWidth={1.8} />
        <span>Dependency Chain</span>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {nodes.map((node, idx) => (
          <div key={node.id} className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0">
            <div className="sq-in-card-sm surface-card bg-[#F7F7F5] dark:bg-[#111115] px-3 py-2.5 min-w-[160px] space-y-1">
              <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{node.label}</div>
              <TaskStatusBadge state={node.state} />
            </div>
            {idx < nodes.length - 1 && (
              <span className="text-[11px] font-semibold text-[#8E8E9B] text-center shrink-0">
                <span className="sm:hidden">↓</span>
                <span className="hidden sm:inline">→</span>
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ConcurrentTaskView
 * -------------------------------------------------------------------------- */
export function ConcurrentTaskView({ tasks }: { tasks: TaskItem[] }) {
  const running = tasks.filter((t) => ['running', 'preparing'].includes(t.state));
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          Parallel Execution Lanes
        </span>
        <span className="text-[11px] text-[#60605E] dark:text-[#9898A3]">
          Dynamic · {running.length} active
        </span>
      </div>
      {running.length === 0 ? (
        <div className="sq-in-card-sm bg-[#F7F7F5] dark:bg-[#111115] px-3.5 py-4 text-[12px] text-[#60605E] dark:text-[#9898A3]">
          No parallel tasks executing right now — lanes scale automatically when jobs start.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {running.map((t, idx) => (
            <div key={t.id} className="sq-in-card-sm surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#60605E] dark:text-[#9898A3] font-tabular">
                <span>Lane {idx + 1}</span>
                <span>{Math.round(t.progress)}%</span>
              </div>
              <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{t.title}</div>
              <div className="h-1.5 w-full rounded-full bg-[#E3E3DE] dark:bg-[#262630] overflow-hidden">
                <div className="h-full bg-[#F5A8E8] dark:bg-[#F7C6EE] rounded-full" style={{ width: `${t.progress}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ResourceAllocationView
 * -------------------------------------------------------------------------- */
export interface AllocationSlice {
  id: string;
  label: string;
  percent: number;
  color: string;
}

export function ResourceAllocationView({
  title = 'Dynamic Allocation',
  slices,
  note,
}: {
  title?: string;
  slices: AllocationSlice[];
  note?: string;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</span>
        {note && <span className="text-[11px] text-[#60605E] dark:text-[#9898A3]">{note}</span>}
      </div>
      <div className="flex h-3 w-full sq-mini overflow-hidden bg-[#ECECE8] dark:bg-[#22222A]">
        {slices.map((s) => (
          <div
            key={s.id}
            style={{ width: `${s.percent}%`, backgroundColor: s.color }}
            title={`${s.label}: ${s.percent}%`}
            className="h-full transition-[width] duration-200"
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11.5px]">
        {slices.map((s) => (
          <div key={s.id} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
            <span className="text-[#141416] dark:text-[#E8E8EE] font-medium">{s.label}</span>
            <span className="font-tabular text-[#60605E] dark:text-[#9898A3]">{s.percent}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * TaskExecutionTimeline (Horizontal visual schedule)
 * -------------------------------------------------------------------------- */
export interface ExecutionBar {
  id: string;
  label: string;
  startPct: number;
  widthPct: number;
  color: string;
  status: string;
}

export function TaskExecutionTimeline({ bars }: { bars: ExecutionBar[] }) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5 overflow-x-auto no-scrollbar">
      <div className="min-w-[360px] space-y-2">
        <div className="flex justify-between text-[10.5px] font-tabular text-[#60605E] dark:text-[#9898A3]">
          <span>Now</span>
          <span>+1m</span>
          <span>+2m</span>
          <span>+3m</span>
          <span>+4m</span>
        </div>
        {bars.map((bar) => (
          <div key={bar.id} className="flex items-center gap-2.5">
            <span className="w-28 text-[11.5px] font-medium text-[#141416] dark:text-[#E8E8EE] truncate shrink-0">
              {bar.label}
            </span>
            <div className="relative flex-1 h-6 sq-clip bg-[#F2F2EF] dark:bg-[#1C1C23]">
              <div
                style={{
                  left: `${bar.startPct}%`,
                  width: `${bar.widthPct}%`,
                  backgroundColor: bar.color,
                }}
                className="absolute inset-y-0.5 sq-mini px-2 flex items-center text-[10.5px] font-semibold text-[#141416] truncate"
              >
                {bar.status}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
