import React, { useState } from 'react';
import {
  CheckIcon,
  PauseIcon as PauseBold,
  PlayIcon as PlayBold,
  StopIcon as StopBold,
} from '@solar-icons/react/bold';
import {
  AltArrowDownIcon,
  AltArrowRightIcon,
  CheckCircleIcon,
  ClockCircleIcon,
  CloseCircleIcon,
  DangerTriangleIcon,
  MenuDotsIcon,
  RefreshIcon,
  RestartIcon,
  SettingsIcon,
  ShieldCheckIcon,
  TrashBinMinimalisticIcon,
  Tuning2Icon,
} from '@solar-icons/react/linear';
import { Badge, BadgeTone, EmptyState, ProgressBar, ProgressRing } from './DataDisplay';
import { Button, IconButton } from './Button';
import { ConfirmDialog, DropdownMenu, MenuAction } from './Overlays';

/* --------------------------------------------------------------------------
 * Shared Typed Task Model (Backend-agnostic UI contracts)
 * -------------------------------------------------------------------------- */
export type TaskState =
  | 'queued'
  | 'preparing'
  | 'running'
  | 'paused'
  | 'waiting'
  | 'waiting-for-approval'
  | 'retrying'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type TaskPriority = 'low' | 'normal' | 'high' | 'critical';

export interface TaskStep {
  id: string;
  label: string;
  status: 'done' | 'active' | 'pending' | 'failed';
  duration?: string;
}

export interface TaskTimelineEvent {
  id: string;
  label: string;
  time: string;
  detail?: string;
  tone?: 'neutral' | 'pink' | 'mint' | 'danger' | 'peach';
}

export interface TaskItem {
  id: string;
  title: string;
  subtitle?: string;
  tool?: string;
  state: TaskState;
  priority: TaskPriority;
  progress: number;
  eta?: string;
  speed?: string;
  elapsed?: string;
  completedAt?: string;
  waitingReason?: string;
  errorSummary?: string;
  retryAttempt?: number;
  maxRetries?: number;
  dependsOn?: string[];
  steps?: TaskStep[];
  timeline?: TaskTimelineEvent[];
  summary?: string;
  schedulingReason?: string;
  supportedStates?: TaskState[];
}

export interface TaskStateConfig {
  label: string;
  tone: BadgeTone;
  dotColor: string;
  ringColor: string;
  progressTone: 'pink' | 'yellow' | 'mint' | 'dark';
}

export const TASK_STATE_CONFIG: Record<TaskState, TaskStateConfig> = {
  queued: { label: 'Queued', tone: 'neutral', dotColor: '#8E8E9B', ringColor: '#8E8E9B', progressTone: 'dark' },
  preparing: { label: 'Preparing', tone: 'blue', dotColor: '#5EB4E2', ringColor: '#B0E0F7', progressTone: 'dark' },
  running: { label: 'Running', tone: 'pink', dotColor: '#E16DCE', ringColor: '#F7C6EE', progressTone: 'pink' },
  paused: { label: 'Paused', tone: 'peach', dotColor: '#E39A58', ringColor: '#FCD5B5', progressTone: 'yellow' },
  waiting: { label: 'Waiting', tone: 'neutral', dotColor: '#A0A0AA', ringColor: '#D0D0D6', progressTone: 'dark' },
  'waiting-for-approval': { label: 'Approval', tone: 'yellow', dotColor: '#C5CE38', ringColor: '#EDF485', progressTone: 'yellow' },
  retrying: { label: 'Retrying', tone: 'peach', dotColor: '#E28C4B', ringColor: '#FCD5B5', progressTone: 'yellow' },
  completed: { label: 'Completed', tone: 'mint', dotColor: '#48A96A', ringColor: '#BDE7C8', progressTone: 'mint' },
  failed: { label: 'Failed', tone: 'danger', dotColor: '#C9443C', ringColor: '#F28B82', progressTone: 'dark' },
  cancelled: { label: 'Cancelled', tone: 'neutral', dotColor: '#76767E', ringColor: '#76767E', progressTone: 'dark' },
};

/* --------------------------------------------------------------------------
 * Task Status Components
 * -------------------------------------------------------------------------- */
export function TaskStatusBadge({ state, className = '' }: { state: TaskState; className?: string }) {
  const cfg = TASK_STATE_CONFIG[state];
  const icon =
    state === 'completed' ? (
      <CheckCircleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
    ) : state === 'failed' ? (
      <CloseCircleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
    ) : state === 'retrying' ? (
      <RefreshIcon className="h-3.5 w-3.5 shrink-0 animate-spin" strokeWidth={1.8} />
    ) : state === 'waiting-for-approval' ? (
      <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
    ) : state === 'paused' ? (
      <PauseBold className="h-3 w-3 shrink-0" />
    ) : state === 'running' ? (
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current animate-pulse shrink-0" />
    ) : state === 'queued' || state === 'waiting' || state === 'preparing' ? (
      <ClockCircleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
    ) : null;

  return (
    <Badge tone={cfg.tone} className={`gap-1 ${className}`}>
      {icon}
      <span>{cfg.label}</span>
    </Badge>
  );
}

export function TaskStateIndicator({
  state,
  showLabel = true,
}: {
  state: TaskState;
  showLabel?: boolean;
}) {
  const cfg = TASK_STATE_CONFIG[state];
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE] whitespace-nowrap">
      <span
        aria-hidden="true"
        className={`h-2.5 w-2.5 rounded-full shrink-0 ${state === 'running' ? 'animate-pulse' : ''}`}
        style={{ backgroundColor: cfg.dotColor }}
      />
      {showLabel && <span>{cfg.label}</span>}
    </span>
  );
}

export function TaskProgressBar({
  state,
  progress,
  label,
}: {
  state: TaskState;
  progress: number;
  label?: string;
}) {
  const cfg = TASK_STATE_CONFIG[state];
  return <ProgressBar value={progress} label={label} tone={cfg.progressTone} />;
}

export function TaskCircularProgress({
  state,
  progress,
  size = 52,
}: {
  state: TaskState;
  progress: number;
  size?: number;
}) {
  const cfg = TASK_STATE_CONFIG[state];
  return <ProgressRing value={progress} size={size} strokeWidth={5} color={cfg.ringColor} />;
}

export function TaskEtaDisplay({ eta, elapsed }: { eta?: string; elapsed?: string }) {
  return (
    <div className="inline-flex items-center gap-2 text-[11.5px] font-tabular text-[#60605E] dark:text-[#9898A3] whitespace-nowrap">
      <ClockCircleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
      <span>{eta ? `ETA ${eta}` : elapsed ? `${elapsed} elapsed` : 'Calculating...'}</span>
    </div>
  );
}

export function TaskSpeedIndicator({ speed }: { speed?: string }) {
  if (!speed) return null;
  return (
    <span className="inline-flex items-center gap-1 sq-chip bg-[#F2F2EF] dark:bg-[#1E1E26] px-2 py-0.5 text-[11px] font-semibold font-tabular text-[#141416] dark:text-[#E8E8EE] whitespace-nowrap">
      {speed}
    </span>
  );
}

export function TaskStepTracker({ steps }: { steps: TaskStep[] }) {
  return (
    <ol className="w-full flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-1.5" aria-label="Task steps">
      {steps.map((step, idx) => {
        const isDone = step.status === 'done';
        const isActive = step.status === 'active';
        const isFailed = step.status === 'failed';
        return (
          <li key={step.id} className="flex items-center gap-2 min-w-0 sm:flex-1">
            <span
              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold font-tabular ${
                isDone
                  ? 'bg-[#BDE7C8] text-[#122618]'
                  : isActive
                    ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] ring-2 ring-inset ring-[#F9B4ED]/40'
                    : isFailed
                      ? 'bg-[#FCE8E6] dark:bg-[#3A1E20] text-[#9A2C26] dark:text-[#F8B4AE]'
                      : 'bg-[#ECECE8] dark:bg-[#22222A] text-[#60605E] dark:text-[#9898A3]'
              }`}
            >
              {isDone ? <CheckIcon className="h-3 w-3" /> : idx + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div
                className={`text-[12px] leading-tight truncate ${
                  isActive || isDone
                    ? 'font-semibold text-[#141416] dark:text-[#F5F5F7]'
                    : isFailed
                      ? 'font-semibold text-[#9A2C26] dark:text-[#F8B4AE]'
                      : 'text-[#60605E] dark:text-[#9898A3]'
                }`}
              >
                {step.label}
              </div>
              {step.duration && (
                <div className="text-[10.5px] font-tabular text-[#60605E] dark:text-[#9898A3]">{step.duration}</div>
              )}
            </div>
            {idx < steps.length - 1 && (
              <span className="hidden sm:block h-px w-4 shrink-0 bg-black/10 dark:bg-white/10" aria-hidden="true" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function TaskTimeline({ events }: { events: TaskTimelineEvent[] }) {
  return (
    <ol className="w-full space-y-2.5">
      {events.map((ev, idx) => {
        const dotCls =
          ev.tone === 'mint'
            ? 'bg-[#48A96A]'
            : ev.tone === 'pink'
              ? 'bg-[#E16DCE]'
              : ev.tone === 'danger'
                ? 'bg-[#C9443C]'
                : ev.tone === 'peach'
                  ? 'bg-[#E39A58]'
                  : 'bg-[#8E8E9B]';
        return (
          <li key={ev.id} className="flex items-start gap-3">
            <div className="flex flex-col items-center pt-1 shrink-0">
              <span className={`h-2.5 w-2.5 rounded-full ${dotCls}`} />
              {idx < events.length - 1 && <span className="w-px h-6 bg-black/10 dark:bg-white/10 mt-1" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
                  {ev.label}
                </span>
                <span className="text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3] shrink-0">
                  {ev.time}
                </span>
              </div>
              {ev.detail && (
                <p className="text-[11.5px] text-[#60605E] dark:text-[#9898A3] mt-0.5">{ev.detail}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function TaskCompletionSummary({
  title,
  duration,
  detail,
  onView,
}: {
  title: string;
  duration: string;
  detail: string;
  onView?: () => void;
}) {
  return (
    <div className="w-full sq-card bg-[#ECF8EF] dark:bg-[#16251C] border border-[#CDEBD5] dark:border-[#244230] p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center sq-control bg-[#BDE7C8] text-[#122618]">
          <CheckCircleIcon className="h-5 w-5" strokeWidth={1.9} />
        </span>
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-[#134227] dark:text-[#D1F2DA] truncate">{title}</div>
          <div className="text-[11.5px] text-[#286340] dark:text-[#9ED4AE] font-tabular">
            Finished in {duration} · {detail}
          </div>
        </div>
      </div>
      {onView && (
        <Button size="sm" variant="soft" onClick={onView}>
          View output
        </Button>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Task Controls (State-aware actions with confirmation on destructive ops)
 * -------------------------------------------------------------------------- */
export function PauseButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <Button
      size="sm"
      variant="soft"
      disabled={disabled}
      leftIcon={<PauseBold className="h-3.5 w-3.5" />}
      onClick={onClick}
    >
      Pause
    </Button>
  );
}

export function ResumeButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <Button
      size="sm"
      variant="pastel"
      disabled={disabled}
      leftIcon={<PlayBold className="h-3.5 w-3.5" />}
      onClick={onClick}
    >
      Resume
    </Button>
  );
}

export function RetryButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <Button
      size="sm"
      variant="pink"
      disabled={disabled}
      leftIcon={<RefreshIcon className="h-3.5 w-3.5" strokeWidth={2} />}
      onClick={onClick}
    >
      Retry
    </Button>
  );
}

export function RestartButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <Button
      size="sm"
      variant="soft"
      disabled={disabled}
      leftIcon={<RestartIcon className="h-3.5 w-3.5" strokeWidth={1.8} />}
      onClick={onClick}
    >
      Restart
    </Button>
  );
}

export function CancelButton({
  taskTitle,
  onConfirm,
  disabled,
}: {
  taskTitle: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  return (
    <>
      <Button
        size="sm"
        variant="danger"
        disabled={disabled}
        leftIcon={<StopBold className="h-3.5 w-3.5" />}
        onClick={() => setConfirmOpen(true)}
      >
        Cancel
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={onConfirm}
        title="Cancel this task?"
        description={`"${taskTitle}" will stop immediately. Any partial progress may need to restart.`}
        confirmLabel="Cancel task"
        destructive
      />
    </>
  );
}

export function PrioritySelector({
  value,
  onChange,
  ariaLabel = 'Task priority',
}: {
  value: TaskPriority;
  onChange: (p: TaskPriority) => void;
  ariaLabel?: string;
}) {
  const levels: { id: TaskPriority; label: string }[] = [
    { id: 'low', label: 'Low' },
    { id: 'normal', label: 'Normal' },
    { id: 'high', label: 'High' },
    { id: 'critical', label: 'Critical' },
  ];
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="inline-flex max-w-full overflow-x-auto no-scrollbar items-center gap-0.5 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-0.5"
    >
      {levels.map((lvl) => {
        const active = value === lvl.id;
        return (
          <button
            key={lvl.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(lvl.id)}
            className={`sq-tab min-h-[34px] sm:min-h-0 px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              active
                ? lvl.id === 'critical'
                  ? 'bg-[#FCE8E6] dark:bg-[#492528] text-[#9A2C26] dark:text-[#F8B4AE]'
                  : lvl.id === 'high'
                    ? 'bg-[#EDF485] text-[#141410]'
                    : 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-white'
            }`}
          >
            {lvl.label}
          </button>
        );
      })}
    </div>
  );
}

export function TaskSettingsButton({ onClick }: { onClick: () => void }) {
  return (
    <IconButton aria-label="Task settings" size="sm" variant="ghost" onClick={onClick}>
      <SettingsIcon className="h-4 w-4" strokeWidth={1.8} />
    </IconButton>
  );
}

export function ExpandTaskDetailsButton({
  expanded,
  onToggle,
}: {
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      className="inline-flex items-center gap-1 sq-btn-sm min-h-[36px] sm:min-h-0 px-2.5 py-1 text-[11.5px] font-medium text-[#60605E] dark:text-[#A4A4B0] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] hover:text-[#141416] dark:hover:text-[#F5F5F7] cursor-pointer whitespace-nowrap"
    >
      <span>{expanded ? 'Hide details' : 'Details'}</span>
      {expanded ? (
        <AltArrowDownIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
      ) : (
        <AltArrowRightIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
      )}
    </button>
  );
}

export function TaskActionMenu({
  task,
  onAction,
}: {
  task: TaskItem;
  onAction: (action: string, task: TaskItem) => void;
}) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const supports = (s: TaskState) => !task.supportedStates || task.supportedStates.includes(s);
  const items: MenuAction[] = [];
  if (task.state === 'running' && supports('paused')) {
    items.push({ id: 'pause', label: 'Pause task', icon: <PauseBold className="h-3.5 w-3.5" />, onSelect: () => onAction('pause', task) });
  }
  if (task.state === 'paused' && supports('running')) {
    items.push({ id: 'resume', label: 'Resume task', icon: <PlayBold className="h-3.5 w-3.5" />, onSelect: () => onAction('resume', task) });
  }
  if (task.state === 'failed' && supports('retrying')) {
    items.push({ id: 'retry', label: 'Retry task', icon: <RefreshIcon className="h-3.5 w-3.5" />, onSelect: () => onAction('retry', task) });
  }
  if ((task.state === 'completed' || task.state === 'cancelled') && supports('running')) {
    items.push({ id: 'restart', label: 'Restart task', icon: <RestartIcon className="h-3.5 w-3.5" />, onSelect: () => onAction('restart', task) });
  }
  items.push({ id: 'details', label: 'Inspect details', icon: <Tuning2Icon className="h-3.5 w-3.5" />, onSelect: () => onAction('details', task) });
  if (task.state !== 'completed' && task.state !== 'cancelled' && supports('cancelled')) {
    items.push({
      id: 'cancel',
      label: 'Cancel task',
      icon: <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />,
      danger: true,
      dividerBefore: true,
      onSelect: () => setConfirmCancel(true),
    });
  }

  return (
    <>
      <DropdownMenu
        align="right"
        items={items}
        trigger={
          <IconButton aria-label={`More actions for ${task.title}`} size="sm" variant="ghost">
            <MenuDotsIcon className="h-4 w-4" strokeWidth={1.8} />
          </IconButton>
        }
      />
      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={() => onAction('cancel', task)}
        title="Cancel this task?"
        description={`"${task.title}" will stop immediately. Any partial progress may need to restart.`}
        confirmLabel="Cancel task"
        destructive
      />
    </>
  );
}

export function TaskControlsBar({
  task,
  onPause,
  onResume,
  onCancel,
  onRetry,
  onRestart,
  onApprove,
}: {
  task: TaskItem;
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
  onRetry?: () => void;
  onRestart?: () => void;
  onApprove?: () => void;
}) {
  const supports = (s: TaskState) => !task.supportedStates || task.supportedStates.includes(s);
  const canPause = (task.state === 'running' || task.state === 'preparing') && supports('paused');
  const canResume = task.state === 'paused' && supports('running');
  const canRetry = task.state === 'failed' && supports('retrying');
  const canRestart = (task.state === 'completed' || task.state === 'cancelled') && supports('running');
  const canApprove = task.state === 'waiting-for-approval' && supports('completed');
  const canCancel =
    task.state !== 'completed' && task.state !== 'cancelled' && supports('cancelled');

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canApprove && onApprove && (
        <Button size="sm" variant="pastel" leftIcon={<CheckIcon className="h-3.5 w-3.5" />} onClick={onApprove}>
          Approve
        </Button>
      )}
      {canPause && onPause && <PauseButton onClick={onPause} />}
      {canResume && onResume && <ResumeButton onClick={onResume} />}
      {canRetry && onRetry && <RetryButton onClick={onRetry} />}
      {canRestart && onRestart && <RestartButton onClick={onRestart} />}
      {canCancel && onCancel && <CancelButton taskTitle={task.title} onConfirm={onCancel} />}
    </div>
  );
}

export function BulkTaskActions({
  selectedCount,
  onPauseAll,
  onResumeAll,
  onClearSelection,
  onCancelSelected,
}: {
  selectedCount: number;
  onPauseAll: () => void;
  onResumeAll: () => void;
  onClearSelection: () => void;
  onCancelSelected: () => void;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  if (selectedCount <= 0) return null;
  return (
    <>
      <div className="w-full sq-topbar surface-topbar bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#141416] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[12.5px] font-semibold font-tabular">
          {selectedCount} {selectedCount === 1 ? 'task' : 'tasks'} selected
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onPauseAll}
            className="sq-btn-sm min-h-[34px] px-3 text-[11.5px] font-semibold bg-white/15 dark:bg-black/10 hover:bg-white/25 dark:hover:bg-black/15 cursor-pointer"
          >
            Pause all
          </button>
          <button
            type="button"
            onClick={onResumeAll}
            className="sq-btn-sm min-h-[34px] px-3 text-[11.5px] font-semibold bg-[#EDF485] text-[#141410] cursor-pointer"
          >
            Resume all
          </button>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="sq-btn-sm min-h-[34px] px-3 text-[11.5px] font-semibold bg-[#C9443C] text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onClearSelection}
            className="sq-btn-sm min-h-[34px] px-2.5 text-[11.5px] opacity-80 hover:opacity-100 cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={onCancelSelected}
        title={`Cancel ${selectedCount} selected tasks?`}
        description="Running and queued items in your selection will stop immediately."
        confirmLabel="Cancel selected"
        destructive
      />
    </>
  );
}

/* --------------------------------------------------------------------------
 * Task Overview Components
 * -------------------------------------------------------------------------- */
export function TaskDashboardSummary({ tasks }: { tasks: TaskItem[] }) {
  const counts = {
    active: tasks.filter((t) => ['running', 'preparing', 'retrying'].includes(t.state)).length,
    pending: tasks.filter((t) => ['queued', 'waiting', 'waiting-for-approval', 'paused'].includes(t.state)).length,
    completed: tasks.filter((t) => t.state === 'completed').length,
    failed: tasks.filter((t) => t.state === 'failed').length,
  };
  const items = [
    { label: 'Active', value: counts.active, dot: '#E16DCE' },
    { label: 'Pending', value: counts.pending, dot: '#C5CE38' },
    { label: 'Completed', value: counts.completed, dot: '#48A96A' },
    { label: 'Attention', value: counts.failed, dot: '#C9443C' },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 w-full">
      {items.map((it) => (
        <div key={it.label} className="sq-card surface-card bg-white dark:bg-[#141418] p-3.5 sm:p-4 flex items-center justify-between gap-2">
          <div>
            <div className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">{it.label}</div>
            <div className="font-display text-[22px] sm:text-[24px] font-bold tracking-[-0.025em] text-[#141416] dark:text-[#F5F5F7] font-tabular leading-tight">
              {it.value}
            </div>
          </div>
          <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: it.dot }} aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}

export function TaskRow({
  task,
  selected = false,
  onToggleSelect,
  onOpen,
  onAction,
}: {
  task: TaskItem;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  onOpen?: (task: TaskItem) => void;
  onAction?: (action: string, task: TaskItem) => void;
}) {
  return (
    <div
      className={`w-full flex flex-wrap sm:flex-nowrap items-center gap-3 sq-in-card-sm px-3 py-2.5 transition-colors ${
        selected
          ? 'bg-[#FDF0FA] dark:bg-[#231B24] ring-1 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]/60'
          : 'hover:bg-[#F7F7F5] dark:hover:bg-[#1B1B22]'
      }`}
    >
      {onToggleSelect && (
        <button
          type="button"
          role="checkbox"
          aria-checked={selected}
          aria-label={`Select ${task.title}`}
          onClick={() => onToggleSelect(task.id)}
          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center sq-chip cursor-pointer transition-colors ${
            selected
              ? 'bg-[#141416] dark:bg-[#F7C6EE] text-white dark:text-[#160C15]'
              : 'bg-[#F2F2EF] dark:bg-[#23232B] border border-[#D2D2CD] dark:border-[#3A3A46]'
          }`}
        >
          {selected && <CheckIcon className="h-3 w-3" />}
        </button>
      )}
      <button
        type="button"
        onClick={() => onOpen?.(task)}
        className="flex-1 min-w-[160px] text-left cursor-pointer"
      >
        <div className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{task.title}</div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#60605E] dark:text-[#9898A3] mt-0.5">
          {task.tool && <span className="truncate">{task.tool}</span>}
          {task.eta && <span className="font-tabular">· ETA {task.eta}</span>}
          {task.waitingReason && <span className="truncate">· {task.waitingReason}</span>}
        </div>
      </button>
      <div className="flex items-center gap-2.5 ml-auto shrink-0">
        {task.state === 'running' || task.state === 'preparing' || task.state === 'paused' ? (
          <div className="w-20 hidden md:block">
            <TaskProgressBar state={task.state} progress={task.progress} />
          </div>
        ) : null}
        <TaskStatusBadge state={task.state} />
        {onAction && <TaskActionMenu task={task} onAction={onAction} />}
      </div>
    </div>
  );
}

export function TaskCard({
  task,
  defaultExpanded = false,
  onAction,
  onOpenDetails,
}: {
  task: TaskItem;
  defaultExpanded?: boolean;
  onAction?: (action: string, task: TaskItem) => void;
  onOpenDetails?: (task: TaskItem) => void;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const showProgress =
    task.state === 'running' ||
    task.state === 'preparing' ||
    task.state === 'paused' ||
    task.state === 'retrying';

  return (
    <article className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-3">
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] leading-snug break-words">
              {task.title}
            </h4>
            <TaskStatusBadge state={task.state} />
          </div>
          {task.subtitle && (
            <p className="mt-0.5 text-[12px] text-[#60605E] dark:text-[#9898A3] line-clamp-2">{task.subtitle}</p>
          )}
        </div>
        {onAction && <TaskActionMenu task={task} onAction={onAction} />}
      </div>

      {showProgress && (
        <div className="space-y-1.5">
          <TaskProgressBar state={task.state} progress={task.progress} label={task.tool ?? 'Processing'} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <TaskEtaDisplay eta={task.eta} elapsed={task.elapsed} />
            <TaskSpeedIndicator speed={task.speed} />
          </div>
        </div>
      )}

      {task.waitingReason && (task.state === 'waiting' || task.state === 'waiting-for-approval' || task.state === 'queued') && (
        <div className="flex items-start gap-2 sq-in-card-sm bg-[#F4F4F2] dark:bg-[#1C1C23] px-3 py-2 text-[11.5px] text-[#60605E] dark:text-[#B4B4BE]">
          <ClockCircleIcon className="h-3.5 w-3.5 mt-0.5 shrink-0" strokeWidth={1.8} />
          <span>{task.waitingReason}</span>
        </div>
      )}

      {task.state === 'failed' && task.errorSummary && (
        <div className="flex items-start gap-2 sq-in-card-sm bg-[#FDF1F0] dark:bg-[#2A181A] px-3 py-2 text-[11.5px] text-[#9A2C26] dark:text-[#F8B4AE]">
          <DangerTriangleIcon className="h-3.5 w-3.5 mt-0.5 shrink-0" strokeWidth={1.8} />
          <span>{task.errorSummary}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <TaskControlsBar
          task={task}
          onPause={() => onAction?.('pause', task)}
          onResume={() => onAction?.('resume', task)}
          onCancel={() => onAction?.('cancel', task)}
          onRetry={() => onAction?.('retry', task)}
          onRestart={() => onAction?.('restart', task)}
          onApprove={() => onAction?.('approve', task)}
        />
        <div className="flex items-center gap-1 ml-auto">
          <ExpandTaskDetailsButton expanded={expanded} onToggle={() => setExpanded((v) => !v)} />
          {onOpenDetails && (
            <Button size="sm" variant="ghost" onClick={() => onOpenDetails(task)}>
              Inspect
            </Button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="pt-3 surface-divider-t space-y-3">
          {task.steps && <TaskStepTracker steps={task.steps} />}
          {task.schedulingReason && (
            <p className="text-[11.5px] text-[#60605E] dark:text-[#9898A3] leading-relaxed">
              <strong className="font-semibold text-[#141416] dark:text-[#F5F5F7]">Scheduler note:</strong>{' '}
              {task.schedulingReason}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export function TaskList({
  tasks,
  selectedIds = [],
  onToggleSelect,
  onOpen,
  onAction,
  emptyTitle = 'No tasks here',
  emptyDescription = 'New jobs will appear here automatically.',
}: {
  tasks: TaskItem[];
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onOpen?: (task: TaskItem) => void;
  onAction?: (action: string, task: TaskItem) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (tasks.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-1.5 space-y-0.5">
      {tasks.map((t) => (
        <TaskRow
          key={t.id}
          task={t}
          selected={selectedIds.includes(t.id)}
          onToggleSelect={onToggleSelect}
          onOpen={onOpen}
          onAction={onAction}
        />
      ))}
    </div>
  );
}

export function TaskQueue(props: React.ComponentProps<typeof TaskList>) {
  return <TaskList {...props} emptyTitle="Queue is clear" emptyDescription="No pending or running jobs waiting right now." />;
}

export function ActiveTasks({ tasks, onAction, onOpen }: { tasks: TaskItem[]; onAction?: (a: string, t: TaskItem) => void; onOpen?: (t: TaskItem) => void }) {
  const items = tasks.filter((t) => ['running', 'preparing', 'retrying'].includes(t.state));
  return <TaskList tasks={items} onAction={onAction} onOpen={onOpen} emptyTitle="No active tasks" emptyDescription="Nothing is actively executing." />;
}

export function PendingTasks({ tasks, onAction, onOpen }: { tasks: TaskItem[]; onAction?: (a: string, t: TaskItem) => void; onOpen?: (t: TaskItem) => void }) {
  const items = tasks.filter((t) => ['queued', 'waiting', 'waiting-for-approval', 'paused'].includes(t.state));
  return <TaskList tasks={items} onAction={onAction} onOpen={onOpen} emptyTitle="No pending tasks" emptyDescription="All queued items have finished." />;
}

export function CompletedTasks({ tasks, onAction, onOpen }: { tasks: TaskItem[]; onAction?: (a: string, t: TaskItem) => void; onOpen?: (t: TaskItem) => void }) {
  const items = tasks.filter((t) => t.state === 'completed');
  return <TaskList tasks={items} onAction={onAction} onOpen={onOpen} emptyTitle="No completed tasks" emptyDescription="Finished jobs will collect here." />;
}

export function FailedTasks({ tasks, onAction, onOpen }: { tasks: TaskItem[]; onAction?: (a: string, t: TaskItem) => void; onOpen?: (t: TaskItem) => void }) {
  const items = tasks.filter((t) => t.state === 'failed');
  return <TaskList tasks={items} onAction={onAction} onOpen={onOpen} emptyTitle="No failed tasks" emptyDescription="Everything is running smoothly." />;
}

export function CancelledTasks({ tasks, onAction, onOpen }: { tasks: TaskItem[]; onAction?: (a: string, t: TaskItem) => void; onOpen?: (t: TaskItem) => void }) {
  const items = tasks.filter((t) => t.state === 'cancelled');
  return <TaskList tasks={items} onAction={onAction} onOpen={onOpen} emptyTitle="No cancelled tasks" emptyDescription="Cancelled runs appear here." />;
}

export function TaskHistory({ tasks, onOpen }: { tasks: TaskItem[]; onOpen?: (t: TaskItem) => void }) {
  const items = tasks.filter((t) => t.state === 'completed' || t.state === 'failed' || t.state === 'cancelled');
  return <TaskList tasks={items} onOpen={onOpen} emptyTitle="No history yet" emptyDescription="Completed, failed, and cancelled runs appear here." />;
}

export function TaskDetailsPanel({
  task,
  onAction,
  onPriorityChange,
}: {
  task: TaskItem;
  onAction?: (action: string, task: TaskItem) => void;
  onPriorityChange?: (id: string, p: TaskPriority) => void;
}) {
  return (
    <div className="w-full space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <TaskStatusBadge state={task.state} />
          <h3 className="font-display text-[17px] font-semibold text-[#141416] dark:text-[#F5F5F7] leading-snug break-words">
            {task.title}
          </h3>
          {task.subtitle && <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">{task.subtitle}</p>}
        </div>
        <TaskCircularProgress state={task.state} progress={task.progress} />
      </div>

      <TaskProgressBar state={task.state} progress={task.progress} label={task.tool ?? 'Execution progress'} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <TaskEtaDisplay eta={task.eta} elapsed={task.elapsed} />
        <TaskSpeedIndicator speed={task.speed} />
      </div>

      {onPriorityChange && (
        <div className="space-y-1.5">
          <div className="text-[11.5px] font-semibold text-[#60605E] dark:text-[#9898A3]">Priority</div>
          <PrioritySelector value={task.priority} onChange={(p) => onPriorityChange(task.id, p)} />
        </div>
      )}

      {task.schedulingReason && (
        <div className="sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3.5 text-[12px] text-[#60605E] dark:text-[#B4B4BE] leading-relaxed">
          <div className="font-semibold text-[#141416] dark:text-[#F5F5F7] mb-0.5">Why scheduled now</div>
          {task.schedulingReason}
        </div>
      )}

      {task.steps && (
        <div className="space-y-2">
          <div className="text-[11.5px] font-semibold text-[#60605E] dark:text-[#9898A3]">Steps</div>
          <TaskStepTracker steps={task.steps} />
        </div>
      )}

      {task.timeline && (
        <div className="space-y-2">
          <div className="text-[11.5px] font-semibold text-[#60605E] dark:text-[#9898A3]">Timeline</div>
          <TaskTimeline events={task.timeline} />
        </div>
      )}

      <div className="pt-2 surface-divider-t">
        <TaskControlsBar
          task={task}
          onPause={() => onAction?.('pause', task)}
          onResume={() => onAction?.('resume', task)}
          onCancel={() => onAction?.('cancel', task)}
          onRetry={() => onAction?.('retry', task)}
          onRestart={() => onAction?.('restart', task)}
          onApprove={() => onAction?.('approve', task)}
        />
      </div>
    </div>
  );
}
