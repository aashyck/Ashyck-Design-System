import { useEffect, useState } from 'react';
import {
  ActiveTasks,
  ActiveToolDisplay,
  BulkTaskActions,
  CancelledTasks,
  CompletedTasks,
  ConcurrentTaskView,
  DiagnosticDetails,
  ErrorLog,
  FailedTasks,
  PendingTasks,
  PrioritySelector,
  ResourceAllocationView,
  ResourceMonitorPanel,
  RetryExplanation,
  SchedulerOverview,
  Sheet,
  Tabs,
  TaskCard,
  TaskCircularProgress,
  TaskCompletionSummary,
  TaskControlsBar,
  TaskDashboardSummary,
  TaskDependencyView,
  TaskDetailsPanel,
  TaskEtaDisplay,
  TaskExecutionTimeline,
  TaskHistory,
  TaskItem,
  TaskLogEntry,
  TaskLogViewer,
  TaskPriority,
  TaskPriorityIndicator,
  TaskProgressBar,
  TaskQueue,
  TaskSchedulingExplanation,
  TaskSettingsButton,
  TaskSpeedIndicator,
  TaskState,
  TaskStateIndicator,
  TaskStatusBadge,
  TaskStepTracker,
  TaskTimeline,
  ToolInfo,
  ToolStatusCard,
  WaitingReasonIndicator,
  WarningLog,
} from './index';
import { DocCard } from './DocCard';
import { Button } from './Button';

export type Phase4Filter =
  | 'all'
  | 'task-overview'
  | 'task-status'
  | 'task-controls'
  | 'scheduler'
  | 'tools'
  | 'resources'
  | 'logs';

const ALL_STATES: TaskState[] = [
  'queued',
  'preparing',
  'running',
  'paused',
  'waiting',
  'waiting-for-approval',
  'retrying',
  'completed',
  'failed',
  'cancelled',
];

const INITIAL_TASKS: TaskItem[] = [
  {
    id: 't1',
    title: 'Generate synchronized animated captions for "5 ways i use AI as a content creator — final vertical master cut"',
    subtitle: 'Word-level timing with pastel yellow keyword emphasis',
    tool: 'Caption Engine',
    state: 'running',
    priority: 'high',
    progress: 64,
    eta: '18s',
    speed: '1.8× RT',
    elapsed: '31s',
    schedulingReason: 'Prioritized first because the final MP4 export depends on locked caption timings.',
    steps: [
      { id: 's1', label: 'Transcribe', status: 'done', duration: '11s' },
      { id: 's2', label: 'Align words', status: 'done', duration: '8s' },
      { id: 's3', label: 'Style overlay', status: 'active' },
      { id: 's4', label: 'Validate', status: 'pending' },
    ],
    timeline: [
      { id: 'e1', label: 'Queued by workflow', time: '11:40:02', detail: 'High priority inherited from export request', tone: 'neutral' },
      { id: 'e2', label: 'Started executing', time: '11:40:05', detail: 'Assigned dynamically when audio track locked', tone: 'pink' },
    ],
  },
  {
    id: 't2',
    title: 'Color grade B-roll clip stack (warm daylight preset)',
    subtitle: 'Applying balanced highlights across 6 studio clips',
    tool: 'Grade Pipeline',
    state: 'preparing',
    priority: 'normal',
    progress: 22,
    eta: '42s',
    speed: '24 fps',
    schedulingReason: 'Running concurrently with captioning because both touch independent tracks.',
  },
  {
    id: 't3',
    title: 'Approve AI-suggested thumbnail crop & contrast pass',
    subtitle: 'Requires creator confirmation before publishing cover',
    tool: 'Cover Composer',
    state: 'waiting-for-approval',
    priority: 'high',
    progress: 100,
    waitingReason: 'Waiting for your review before updating the cover frame.',
  },
  {
    id: 't4',
    title: 'Export 4K H.264 MP4 master',
    subtitle: '1080 × 1920 · 30 fps · Burned-in captions',
    tool: 'Media Encoder',
    state: 'waiting',
    priority: 'normal',
    progress: 0,
    waitingReason: 'Waiting on caption styling and B-roll grade to finish.',
    dependsOn: ['t1', 't2'],
  },
  {
    id: 't5',
    title: 'Upload proxy previews to Studio Drive',
    subtitle: 'Background sync for tablet review',
    tool: 'Cloud Sync',
    state: 'paused',
    priority: 'low',
    progress: 45,
    eta: 'Paused',
    schedulingReason: 'Paused manually to prioritize active rendering.',
  },
  {
    id: 't6',
    title: 'Auto-reframe wide desk clip to 9:16 vertical',
    subtitle: 'Face tracking lost anchor at 00:14',
    tool: 'Smart Reframe',
    state: 'failed',
    priority: 'normal',
    progress: 58,
    errorSummary: 'Frame 420 exceeded confidence threshold after sudden camera pan. Safe to retry with fallback tracker.',
  },
  {
    id: 't7',
    title: 'Normalize spoken voiceover loudness (-14 LUFS)',
    subtitle: 'Studio podcast clarity curve applied',
    tool: 'Audio Suite',
    state: 'completed',
    priority: 'normal',
    progress: 100,
    completedAt: '2m ago',
    summary: 'Peak limited to -1.2 dBTP · 0 clipping frames',
  },
  {
    id: 't8',
    title: 'Generate Spanish subtitle draft',
    subtitle: 'Stopped by user before translation pass',
    tool: 'Translation Engine',
    state: 'cancelled',
    priority: 'low',
    progress: 15,
  },
];

const SAMPLE_TOOLS: ToolInfo[] = [
  {
    id: 'tool-1',
    name: 'Caption Engine',
    category: 'Speech & Typography',
    version: '2.4.1',
    latestVersion: '2.5.0',
    availability: 'busy',
    health: 'healthy',
    compatible: true,
    activeJob: 'Word-level sync · 5 ways i use AI',
    latencyMs: 142,
  },
  {
    id: 'tool-2',
    name: 'Media Encoder',
    category: 'Video Output',
    version: '4.1.0',
    latestVersion: '4.1.0',
    availability: 'available',
    health: 'healthy',
    compatible: true,
    latencyMs: 88,
  },
  {
    id: 'tool-3',
    name: 'Smart Reframe',
    category: 'Computer Vision',
    version: '1.8.2',
    latestVersion: '2.0.0',
    availability: 'unavailable',
    health: 'error',
    compatible: false,
    compatibilityNote: 'Requires engine runtime 2.x for fallback tracker',
    errorDetail: 'Last run exited at frame 420: subject tracking confidence dropped below 0.35.',
  },
];

const SAMPLE_LOGS: TaskLogEntry[] = [
  { id: 'l1', timestamp: '11:40:02', level: 'info', source: 'Scheduler', message: 'Evaluated 8 jobs; prioritized caption sync ahead of final export.' },
  { id: 'l2', timestamp: '11:40:03', level: 'info', source: 'Scheduler', message: 'Confirmed audio normalization completed; releasing dependent caption slot.' },
  { id: 'l3', timestamp: '11:40:05', level: 'info', source: 'Caption', message: 'Loaded transcript model and began word alignment across 38.0s timeline.' },
  { id: 'l4', timestamp: '11:40:09', level: 'info', source: 'Grade', message: 'Preparing warm daylight LUT stack across 6 selected B-roll clips.' },
  { id: 'l5', timestamp: '11:40:12', level: 'info', source: 'Grade', message: 'Allocated parallel execution lane dynamically with available memory headroom.' },
  { id: 'l6', timestamp: '11:40:16', level: 'info', source: 'Caption', message: 'Aligned 42 spoken words (00:00.0 – 00:14.2) with 98% confidence.' },
  { id: 'l7', timestamp: '11:40:19', level: 'warning', source: 'Resources', message: 'Memory allocation peaked near 78% during concurrent color grade pass.', details: 'Active pipelines:\n  - caption_engine: 1.9 GB\n  - grade_pipeline: 2.8 GB\n  - preview_cache: 0.9 GB\nAction: deferred low-priority proxy upload automatically.' },
  { id: 'l8', timestamp: '11:40:22', level: 'info', source: 'Cloud Sync', message: 'Paused proxy upload cleanly at 45% to keep interactive preview responsive.' },
  { id: 'l9', timestamp: '11:40:25', level: 'info', source: 'Cover', message: 'Generated 3 candidate thumbnail crops; waiting for creator approval.' },
  { id: 'l10', timestamp: '11:40:28', level: 'error', source: 'Reframe', message: 'Tracking anchor lost at frame 420 (00:14.0).', details: 'Error code: TRACK_CONF_LOW\nThreshold: 0.35\nObserved: 0.21\nSuggested action: Retry with fallback center-weighted framing or pin manual keyframe.' },
  { id: 'l11', timestamp: '11:40:30', level: 'warning', source: 'Reframe', message: 'Automatic fallback tracker queued for retry attempt 2 of 3 (4s backoff).' },
  { id: 'l12', timestamp: '11:40:31', level: 'info', source: 'Audio', message: 'Loudness normalization finished at -14.0 LUFS with true peak -1.2 dBTP.' },
  { id: 'l13', timestamp: '11:40:33', level: 'info', source: 'Caption', message: 'Applying pastel yellow emphasis tokens to high-impact hook words.' },
  { id: 'l14', timestamp: '11:40:34', level: 'info', source: 'Caption', message: 'Completed 64% of overlay styling pass (24.3s / 38.0s).' },
];

export function Phase4Showcase({
  section,
  query,
  onToast,
}: {
  section: Phase4Filter;
  query: string;
  onToast: (msg: string) => void;
}) {
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [overviewTab, setOverviewTab] = useState<'queue' | 'active' | 'pending' | 'completed' | 'failed' | 'cancelled' | 'history'>('queue');
  const [activeDetails, setActiveDetails] = useState<TaskItem | null>(null);
  const [demoPriority, setDemoPriority] = useState<TaskPriority>('high');
  const [simulating, setSimulating] = useState(false);
  const [showResourceSample, setShowResourceSample] = useState(true);

  const q = query.trim().toLowerCase();
  const match = (cat: Exclude<Phase4Filter, 'all'>, kw: string) => {
    if (section !== 'all' && section !== cat) return false;
    if (!q) return true;
    return kw.toLowerCase().includes(q);
  };

  useEffect(() => {
    if (!simulating) return;
    const id = window.setInterval(() => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.state !== 'running' && t.state !== 'preparing') return t;
          const next = Math.min(100, t.progress + 4);
          return next >= 100
            ? { ...t, progress: 100, state: 'completed', eta: undefined, completedAt: 'Just now' }
            : { ...t, progress: next };
        }),
      );
    }, 600);
    return () => window.clearInterval(id);
  }, [simulating]);

  const handleTaskAction = (action: string, task: TaskItem) => {
    if (action === 'details') {
      setActiveDetails(task);
      return;
    }
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== task.id) return t;
        if (action === 'pause') return { ...t, state: 'paused', eta: 'Paused' };
        if (action === 'resume') return { ...t, state: 'running', eta: '24s' };
        if (action === 'cancel') return { ...t, state: 'cancelled', eta: undefined };
        if (action === 'retry') return { ...t, state: 'retrying', errorSummary: undefined, progress: Math.max(10, t.progress - 10) };
        if (action === 'restart') return { ...t, state: 'running', progress: 8, eta: '36s' };
        if (action === 'approve') return { ...t, state: 'completed', waitingReason: undefined, completedAt: 'Just now' };
        return t;
      }),
    );
    const labelMap: Record<string, string> = {
      pause: 'Paused',
      resume: 'Resumed',
      cancel: 'Cancelled',
      retry: 'Retrying',
      restart: 'Restarted',
      approve: 'Approved',
    };
    onToast(`${labelMap[action] ?? 'Updated'} "${task.title.slice(0, 32)}${task.title.length > 32 ? '…' : ''}"`);
  };

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const currentDetailTask = activeDetails ? tasks.find((t) => t.id === activeDetails.id) ?? activeDetails : null;

  const showOverview = match('task-overview', 'task dashboard summary queue list card row details active pending completed failed cancelled history');
  const showStatus = match('task-status', 'task status badge state indicator progress bar circular step tracker timeline eta speed completion summary');
  const showControls = match('task-controls', 'pause resume cancel retry restart priority selector settings bulk actions expand details menu');
  const showScheduler = match('scheduler', 'scheduler overview priority dependency concurrent parallel resource allocation execution timeline explanation waiting reason');
  const showTools = match('tools', 'tool status card availability active execution details version health error compatibility update');
  const showResources = match('resources', 'cpu ram memory storage network resource warning history chart monitor telemetry');
  const showLogs = match('logs', 'task log viewer execution error warning diagnostic expandable copy filter search retry explanation');

  if (!showOverview && !showStatus && !showControls && !showScheduler && !showTools && !showResources && !showLogs) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* 1. Task Overview */}
      {showOverview && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
                Task Overview
              </h2>
              <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                Summary counts, interactive queue, state tabs, expandable cards, and bottom-sheet task inspector.
              </p>
            </div>
            <Button
              size="sm"
              variant={simulating ? 'pink' : 'soft'}
              onClick={() => {
                setSimulating((v) => !v);
                onToast(simulating ? 'Paused demo progress tick' : 'Simulating live task progress');
              }}
            >
              {simulating ? 'Stop progress demo' : 'Simulate progress'}
            </Button>
          </div>

          <DocCard
            title="Task Dashboard Summary & Filtered Queue"
            description="Dynamic summary KPIs, multi-select bulk bar, and tabbed views for every task group."
            code={`<TaskDashboardSummary tasks={tasks} />\n<TaskQueue tasks={tasks} selectedIds={selectedIds} onToggleSelect={toggle} onAction={handleAction} />`}
            docs={{
              props: 'tasks, selectedIds?, onToggleSelect?, onOpen?, onAction?',
              usage: 'Combine summary KPIs, bulk controls, and filtered tabs to monitor multi-step AI workflows.',
              a11y: 'Checkboxes and tab switches support keyboard navigation with clear ARIA labels.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <TaskDashboardSummary tasks={tasks} />

              <BulkTaskActions
                selectedCount={selectedIds.length}
                onPauseAll={() => {
                  setTasks((prev) => prev.map((t) => (selectedIds.includes(t.id) && (t.state === 'running' || t.state === 'preparing') ? { ...t, state: 'paused' } : t)));
                  onToast('Paused selected active tasks');
                }}
                onResumeAll={() => {
                  setTasks((prev) => prev.map((t) => (selectedIds.includes(t.id) && t.state === 'paused' ? { ...t, state: 'running' } : t)));
                  onToast('Resumed selected paused tasks');
                }}
                onCancelSelected={() => {
                  setTasks((prev) => prev.map((t) => (selectedIds.includes(t.id) ? { ...t, state: 'cancelled' } : t)));
                  setSelectedIds([]);
                  onToast('Cancelled selected tasks');
                }}
                onClearSelection={() => setSelectedIds([])}
              />

              <Tabs
                variant="segmented"
                size="sm"
                ariaLabel="Task queue filters"
                value={overviewTab}
                onChange={setOverviewTab}
                items={[
                  { id: 'queue', label: 'Queue', count: tasks.length },
                  { id: 'active', label: 'Active' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'completed', label: 'Done' },
                  { id: 'failed', label: 'Failed' },
                  { id: 'cancelled', label: 'Cancelled' },
                  { id: 'history', label: 'History' },
                ]}
              />

              {overviewTab === 'queue' && (
                <TaskQueue
                  tasks={tasks}
                  selectedIds={selectedIds}
                  onToggleSelect={toggleSelect}
                  onOpen={(t) => setActiveDetails(t)}
                  onAction={handleTaskAction}
                />
              )}
              {overviewTab === 'active' && <ActiveTasks tasks={tasks} onOpen={setActiveDetails} onAction={handleTaskAction} />}
              {overviewTab === 'pending' && <PendingTasks tasks={tasks} onOpen={setActiveDetails} onAction={handleTaskAction} />}
              {overviewTab === 'completed' && <CompletedTasks tasks={tasks} onOpen={setActiveDetails} onAction={handleTaskAction} />}
              {overviewTab === 'failed' && <FailedTasks tasks={tasks} onOpen={setActiveDetails} onAction={handleTaskAction} />}
              {overviewTab === 'cancelled' && <CancelledTasks tasks={tasks} onOpen={setActiveDetails} onAction={handleTaskAction} />}
              {overviewTab === 'history' && <TaskHistory tasks={tasks} onOpen={setActiveDetails} />}
            </div>
          </DocCard>

          <DocCard
            title="Expandable Task Cards"
            description="Mobile-first cards handling long titles, state-aware actions, waiting reasons, and step expansion."
            code={`<TaskCard task={task} defaultExpanded onAction={handleAction} onOpenDetails={setActive} />`}
            docs={{
              props: 'task, defaultExpanded?, onAction?, onOpenDetails?',
              usage: 'Use for rich mobile-first task items with progressive step disclosure.',
              a11y: 'Expand toggle exposes aria-expanded and keeps touch targets >= 44px on mobile.',
            }}
            onToast={onToast}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 w-full">
              <TaskCard task={tasks[0]} defaultExpanded onAction={handleTaskAction} onOpenDetails={setActiveDetails} />
              <TaskCard task={tasks[5]} onAction={handleTaskAction} onOpenDetails={setActiveDetails} />
            </div>
          </DocCard>
        </section>
      )}

      {/* 2. Task Status */}
      {showStatus && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Task Status
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              All 10 configurable states, linear &amp; circular progress, ETA, speed, step tracker, timeline, and completion summary.
            </p>
          </div>
          <DocCard
            title="All Configurable Task States"
            description="Status badges and minimal dot indicators covering every lifecycle state."
            code={`<TaskStatusBadge state="waiting-for-approval" />\n<TaskStateIndicator state="running" />`}
            docs={{
              variants: 'queued, preparing, running, paused, waiting, waiting-for-approval, retrying, completed, failed, cancelled',
              usage: 'Use badges in cards and headers; use dot indicators in compact rows.',
              a11y: 'Color is always paired with crisp text labels so state never relies on color alone.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <div className="flex flex-wrap gap-2">
                {ALL_STATES.map((s) => (
                  <TaskStatusBadge key={s} state={s} />
                ))}
              </div>
              <div className="flex flex-wrap gap-4 pt-1">
                {ALL_STATES.map((s) => (
                  <TaskStateIndicator key={s} state={s} />
                ))}
              </div>
            </div>
          </DocCard>

          <DocCard
            title="Progress, ETA, Speed, Steps & Completion"
            description="Calm visual feedback for ongoing and completed executions."
            code={`<TaskProgressBar state="running" progress={64} label="Caption sync" />\n<TaskCircularProgress state="running" progress={64} />`}
            docs={{
              props: 'state, progress, label?, eta?, speed?, steps?, events?',
              usage: 'Pair linear/circular progress with optional ETA, speed, and step milestones.',
              a11y: 'Progress bars expose role="progressbar" with aria-valuenow, min, and max.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <TaskCircularProgress state="running" progress={64} />
                <TaskCircularProgress state="paused" progress={45} />
                <TaskCircularProgress state="completed" progress={100} />
                <div className="flex-1 min-w-[200px] space-y-2">
                  <TaskProgressBar state="running" progress={64} label="Synchronized captions" />
                  <div className="flex flex-wrap items-center gap-3">
                    <TaskEtaDisplay eta="18s" />
                    <TaskSpeedIndicator speed="1.8× RT" />
                  </div>
                </div>
              </div>
              {tasks[0].steps && <TaskStepTracker steps={tasks[0].steps} />}
              {tasks[0].timeline && <TaskTimeline events={tasks[0].timeline} />}
              <TaskCompletionSummary
                title="Voiceover loudness normalized"
                duration="9s"
                detail="-14.0 LUFS target reached"
                onView={() => onToast('Opened audio output preview')}
              />
            </div>
          </DocCard>
        </section>
      )}

      {/* 3. Task Controls */}
      {showControls && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Task Controls
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Only relevant actions appear for each state; Cancel always confirms before stopping work.
            </p>
          </div>
          <DocCard
            title="State-Aware Controls & Priority"
            description="Compare controls rendered for Running, Paused, Failed, and Completed tasks."
            code={`<TaskControlsBar task={task} onPause={...} onCancel={...} onRetry={...} />\n<PrioritySelector value={priority} onChange={setPriority} />`}
            docs={{
              props: 'task, onPause?, onResume?, onCancel?, onRetry?, onRestart?, onApprove?',
              usage: 'Render only valid actions for each task state; confirm destructive cancels.',
              a11y: 'Cancel invokes ConfirmDialog with keyboard Escape and focus management.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { label: 'Running state', t: { ...tasks[0], state: 'running' as const } },
                  { label: 'Paused state', t: { ...tasks[0], state: 'paused' as const } },
                  { label: 'Failed state', t: { ...tasks[0], state: 'failed' as const } },
                  { label: 'Completed state', t: { ...tasks[0], state: 'completed' as const } },
                ].map(({ label, t }) => (
                  <div key={label} className="sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{label}</span>
                      <TaskStatusBadge state={t.state} />
                    </div>
                    <TaskControlsBar
                      task={t}
                      onPause={() => onToast('Pause triggered')}
                      onResume={() => onToast('Resume triggered')}
                      onCancel={() => onToast('Cancel confirmed')}
                      onRetry={() => onToast('Retry triggered')}
                      onRestart={() => onToast('Restart triggered')}
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <PrioritySelector value={demoPriority} onChange={(p) => { setDemoPriority(p); onToast(`Priority set to ${p}`); }} />
                <TaskPriorityIndicator priority={demoPriority} />
                <TaskSettingsButton onClick={() => onToast('Opened task settings popover')} />
              </div>
            </div>
          </DocCard>
        </section>
      )}

      {/* 4. Scheduler Visualization */}
      {showScheduler && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Scheduler
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Communicates dynamic AI ordering, dependencies, parallel execution, waiting reasons, and resource balance without fixed concurrency caps.
            </p>
          </div>
          <DocCard
            title="Adaptive AI Scheduler Overview & Dependencies"
            description="Shows why a task runs first, what runs in parallel, and what waits."
            code={`<SchedulerOverview runningCount={2} waitingCount={3} dependencyCount={2} summary="..." />\n<TaskDependencyView nodes={nodes} />`}
            docs={{
              props: 'runningCount, waitingCount, dependencyCount, summary, nodes?, bars?, slices?',
              usage: 'Explain adaptive ordering, parallel lanes, dependencies, and waiting reasons dynamically.',
              a11y: 'Dependency nodes and schedule bars include descriptive text labels.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <SchedulerOverview
                runningCount={tasks.filter((t) => ['running', 'preparing'].includes(t.state)).length}
                waitingCount={tasks.filter((t) => ['waiting', 'queued', 'waiting-for-approval'].includes(t.state)).length}
                dependencyCount={2}
                summary="Automatically balancing caption alignment and color grading in parallel while deferring heavy 4K export until dependencies clear."
              />
              <ConcurrentTaskView tasks={tasks} />
              <TaskDependencyView
                nodes={[
                  { id: 'd1', label: 'Audio Normalize', state: 'completed' },
                  { id: 'd2', label: 'Caption Sync', state: tasks[0].state },
                  { id: 'd3', label: '4K Master Export', state: 'waiting' },
                ]}
              />
              <TaskExecutionTimeline
                bars={[
                  { id: 'b1', label: 'Caption sync', startPct: 0, widthPct: 48, color: '#F7C6EE', status: 'Running' },
                  { id: 'b2', label: 'B-roll grade', startPct: 10, widthPct: 42, color: '#B0E0F7', status: 'Parallel' },
                  { id: 'b3', label: '4K Export', startPct: 52, widthPct: 40, color: '#EDF485', status: 'Queued after deps' },
                ]}
              />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <TaskSchedulingExplanation
                  title="Why Caption Sync runs first"
                  reason="The final export cannot burn in subtitles until word-level timings finish. Running it immediately shortens total wall time."
                  factors={['Critical path', 'Independent track', 'Moderate memory']}
                />
                <ResourceAllocationView
                  note="Sample allocation"
                  slices={[
                    { id: 'a1', label: 'Caption Engine', percent: 34, color: '#F7C6EE' },
                    { id: 'a2', label: 'Grade Pipeline', percent: 41, color: '#B0E0F7' },
                    { id: 'a3', label: 'Headroom', percent: 25, color: '#BDE7C8' },
                  ]}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <WaitingReasonIndicator kind="dependency" reason="Waiting for Caption Sync to reach 100%" />
                <WaitingReasonIndicator kind="resource" reason="Deferred until memory headroom exceeds 25%" />
                <WaitingReasonIndicator kind="approval" reason="Waiting for creator cover confirmation" />
              </div>
            </div>
          </DocCard>
        </section>
      )}

      {/* 5. Tools & Execution */}
      {showTools && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Tools
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Reusable status cards, health checks, versions, compatibility notices, errors, and update prompts for any execution tool.
            </p>
          </div>
          <DocCard
            title="Tool Status Cards & Active Execution"
            description="Generic tool diagnostics with update actions and compatibility badges."
            code={`<ActiveToolDisplay name="Caption Engine" job="Word-level sync" />\n<ToolStatusCard tool={tool} onUpdate={...} />`}
            docs={{
              props: 'tool: ToolInfo, onUpdate?, name, job',
              usage: 'Display availability, version, compatibility, health, and errors for any tool.',
              a11y: 'Action buttons and status pills meet contrast ratios in Light and Dark modes.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <ActiveToolDisplay name="Caption Engine" job="Word-level sync · 64% complete" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {SAMPLE_TOOLS.map((tool) => (
                  <ToolStatusCard
                    key={tool.id}
                    tool={tool}
                    onUpdate={() => onToast(`Queued update for ${tool.name}`)}
                  />
                ))}
              </div>
            </div>
          </DocCard>
        </section>
      )}

      {/* 6. Resources */}
      {showResources && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
                Resources
              </h2>
              <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                Displays CPU, memory, storage, network, warnings, and load history only when supplied by an actual execution environment.
              </p>
            </div>
            <Button
              size="sm"
              variant="soft"
              onClick={() => setShowResourceSample((v) => !v)}
            >
              {showResourceSample ? 'Show unavailable state' : 'Show sample data'}
            </Button>
          </div>
          <DocCard
            title="Resource Monitoring (Sample Data Only)"
            description="Shows graceful empty handling when no live environment data is provided."
            code={`<ResourceMonitorPanel snapshot={sampleSnapshot} />`}
            docs={{
              props: 'snapshot?: ResourceSnapshot | null',
              usage: 'Renders meters and history charts only when data is provided; clearly marks sample data.',
              a11y: 'Meter tracks use clear numeric readouts alongside warning states.',
            }}
            onToast={onToast}
          >
            <ResourceMonitorPanel
              snapshot={
                showResourceSample
                  ? {
                      cpuPercent: 84,
                      ramUsedGb: 11.4,
                      ramTotalGb: 16,
                      storageUsedGb: 128,
                      storageTotalGb: 256,
                      networkMbps: 42.6,
                      history: [24, 38, 46, 55, 62, 74, 84, 79, 68, 72, 81, 84],
                      isSample: true,
                    }
                  : undefined
              }
            />
          </DocCard>
        </section>
      )}

      {/* 7. Logs & Diagnostics */}
      {showLogs && (
        <section className="space-y-3">
          <div className="px-1">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
              Logs
            </h2>
            <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              Collapsible, searchable, filterable execution logs with expandable stack details, copy actions, and retry explanations.
            </p>
          </div>
          <DocCard
            title="Interactive Task Log Viewer & Diagnostics"
            description="Supports long logs smoothly without overwhelming the workspace."
            code={`<TaskLogViewer entries={logs} onCopyToast={...} />\n<RetryExplanation attempt={2} maxAttempts={3} reason="..." />`}
            docs={{
              props: 'entries: TaskLogEntry[], onCopyToast?, attempt, maxAttempts, reason',
              usage: 'Provide filterable, searchable logs with expandable details and copy actions.',
              a11y: 'Expandable log rows announce aria-expanded and support keyboard activation.',
            }}
            onToast={onToast}
          >
            <div className="w-full space-y-3">
              <RetryExplanation
                attempt={2}
                maxAttempts={3}
                nextDelay="4s"
                reason="Tracking confidence dipped below 0.35 on a fast camera pan. Retrying with fallback center-weighted framing."
              />
              <TaskLogViewer entries={SAMPLE_LOGS} onCopyToast={() => onToast('Copied filtered logs')} />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <div className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Errors only</div>
                  <ErrorLog entries={SAMPLE_LOGS} />
                </div>
                <div className="space-y-1.5">
                  <div className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Warnings only</div>
                  <WarningLog entries={SAMPLE_LOGS} />
                </div>
              </div>
              <DiagnosticDetails
                items={[
                  { label: 'Run ID', value: 'run_2026_1230_04a9' },
                  { label: 'Worker', value: 'Adaptive Execution Pool' },
                  { label: 'Duration', value: '31.4s' },
                  { label: 'Retry Policy', value: 'Exponential (max 3)' },
                ]}
              />
            </div>
          </DocCard>
        </section>
      )}

      {/* Bottom-Sheet Task Details Panel (Mobile & Desktop) */}
      <Sheet
        open={Boolean(currentDetailTask)}
        onClose={() => setActiveDetails(null)}
        title="Task Details"
        description={currentDetailTask?.tool ?? 'Execution details & controls'}
      >
        {currentDetailTask && (
          <TaskDetailsPanel
            task={currentDetailTask}
            onAction={handleTaskAction}
            onPriorityChange={(id, p) => {
              setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, priority: p } : t)));
              onToast(`Priority updated to ${p}`);
            }}
          />
        )}
      </Sheet>
    </div>
  );
}
