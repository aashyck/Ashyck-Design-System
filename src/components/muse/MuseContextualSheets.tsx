import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftIcon,
  RefreshIcon,
  StarsMinimalisticIcon,
} from '@solar-icons/react/linear';
import {
  AiContextDomain,
  MockAiResult,
  buildMockAiResponse,
} from '../../data/museMockData';
import { Badge } from '../ds/DataDisplay';
import { Button } from '../ds/Button';
import { Input, Select } from '../ds/Inputs';
import { Tabs } from '../ds/Layout';
import { Sheet } from '../ds/Overlays';
import { AIInsightCard } from '../ds/Inspiration';
import { ApprovalRequest } from '../ds/Brand';
import { BeforeAfterComparison } from '../ds/CreativeShared';
import {
  CompletedTasks,
  FailedTasks,
  TaskCard,
  TaskDashboardSummary,
  TaskDetailsPanel,
  TaskHistory,
  TaskItem,
  TaskPriority,
} from '../ds/Tasks';
import { MuseStateNotice } from './MuseStateNotice';

export type MusePrimarySection = 'media' | 'library' | 'editor';

export interface MuseWorkspaceContext {
  primary: MusePrimarySection;
  sectionLabel?: string;
  secondary: string;
  selectedMediaTitle?: string;
  selectedAssetName?: string;
  activeBoardTitle?: string;
  activeBrandName?: string;
  projectTitle: string;
}

const DOMAIN_LABELS: { value: AiContextDomain; label: string }[] = [
  { value: 'media-analysis', label: 'Media Analysis' },
  { value: 'reference-analysis', label: 'Reference Analysis' },
  { value: 'asset-discovery', label: 'Asset Discovery' },
  { value: 'brand-review', label: 'Brand Review' },
  { value: 'creative-planning', label: 'Creative Planning' },
];

const DOMAIN_SUGGESTIONS: Record<AiContextDomain, string[]> = {
  'media-analysis': ['Analyze opening hook pacing', 'Flag redundant takes', 'Suggest cutaway markers'],
  'reference-analysis': ['Extract daylight palette', 'Check headline safe zone', 'Summarize mood direction'],
  'asset-discovery': ['Find matching brand assets', 'Check duplicate files', 'Assemble starter bundle'],
  'brand-review': ['Audit cover text contrast', 'Verify Pastel Yellow CTA rule', 'Check caption weight rules'],
  'creative-planning': ['Draft 4-beat story outline', 'Sync Brand tokens to Plan', 'Summarize attached resources'],
};

function inferDomainFromContext(ctx: MuseWorkspaceContext): AiContextDomain {
  if (ctx.primary === 'media') return 'media-analysis';
  if (ctx.primary === 'library') {
    if (ctx.secondary === 'assets') return 'asset-discovery';
    if (ctx.secondary === 'brand') return 'brand-review';
    return 'reference-analysis';
  }
  return ctx.secondary === 'analyze' ? 'media-analysis' : 'creative-planning';
}

/* --------------------------------------------------------------------------
 * Global Contextual AI Sheet (Frontend Demo Preview)
 * -------------------------------------------------------------------------- */
export function MuseAiSheet({
  open,
  onClose,
  context,
  onToast,
}: {
  open: boolean;
  onClose: () => void;
  context: MuseWorkspaceContext;
  onToast: (msg: string) => void;
}) {
  const [domain, setDomain] = useState<AiContextDomain>(() => inferDomainFromContext(context));
  const [prompt, setPrompt] = useState('');
  const [phase, setPhase] = useState<'idle' | 'thinking' | 'result' | 'error'>('idle');
  const [result, setResult] = useState<MockAiResult | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setDomain(inferDomainFromContext(context));
  }, [context.primary, context.secondary]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const resourceLabel = useMemo(() => {
    return (
      context.selectedMediaTitle ??
      context.selectedAssetName ??
      context.activeBoardTitle ??
      context.activeBrandName ??
      context.projectTitle
    );
  }, [context]);

  const runPrompt = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPrompt('');
    setPhase('thinking');
    timerRef.current = window.setTimeout(() => {
      setResult(buildMockAiResponse(domain, clean, resourceLabel));
      setPhase('result');
    }, 420);
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Contextual AI"
      description="Aware of your active workspace and selected resources (Demo Preview)."
    >
      <div className="space-y-4">
        <div className="sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#60605E] dark:text-[#9898A3]">
              Active Context
            </span>
            <Badge tone="blue">Demo Preview</Badge>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="pink">
              {(context.sectionLabel ?? context.primary).toUpperCase()} · {context.secondary}
            </Badge>
            <Badge tone="neutral">{context.projectTitle}</Badge>
            {context.selectedMediaTitle && <Badge tone="blue">Media: {context.selectedMediaTitle}</Badge>}
            {context.selectedAssetName && <Badge tone="blue">Asset: {context.selectedAssetName}</Badge>}
            {context.activeBoardTitle && <Badge tone="yellow">Board: {context.activeBoardTitle}</Badge>}
            {context.activeBrandName && <Badge tone="mint">Brand: {context.activeBrandName}</Badge>}
          </div>
          <Select
            label="AI Assistant Mode"
            value={domain}
            onChange={(v) => setDomain(v as AiContextDomain)}
            options={DOMAIN_LABELS}
          />
        </div>

        <div className="space-y-2">
          <div className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
            Suggested prompts for this context
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DOMAIN_SUGGESTIONS[domain].map((s) => (
              <Button
                key={s}
                size="sm"
                variant="soft"
                leftIcon={<StarsMinimalisticIcon className="h-3.5 w-3.5" strokeWidth={1.8} />}
                onClick={() => runPrompt(s)}
              >
                {s}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') runPrompt(prompt);
            }}
            placeholder={`Ask about ${resourceLabel}...`}
            aria-label="Contextual AI command"
            controlSize="md"
          />
          <Button variant="pastel" onClick={() => runPrompt(prompt)} disabled={!prompt.trim() || phase === 'thinking'}>
            Run
          </Button>
        </div>

        {phase === 'thinking' ? (
          <MuseStateNotice
            compact
            kind="processing"
            title="Generating contextual preview..."
            description={`Evaluating ${domain.replace('-', ' ')} against ${resourceLabel} (simulated frontend response).`}
          />
        ) : phase === 'error' ? (
          <MuseStateNotice
            compact
            kind="error"
            title="Simulated AI error state"
            description="Demo preview of error recovery when inference fails or times out."
            actionLabel="Retry Prompt"
            onAction={() => runPrompt(result?.prompt ?? DOMAIN_SUGGESTIONS[domain][0])}
          />
        ) : phase === 'result' && result ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                {result.headline}
              </div>
              <Button size="sm" variant="ghost" onClick={() => setPhase('error')}>
                Test Error
              </Button>
            </div>

            <AIInsightCard
              insight={`${result.recommendationTitle}: ${result.recommendationDetail} — ${result.summary}`}
              confidence={result.confidence}
              onDismiss={() => setPhase('idle')}
            />

            <BeforeAfterComparison
              beforeLabel={result.beforeLabel}
              afterLabel={result.afterLabel}
              before={<p>{result.beforeText}</p>}
              after={<p>{result.afterText}</p>}
              status={result.status}
            />

            <ApprovalRequest
              title={result.decisionTitle}
              summary={result.decisionSummary}
              status={result.status === 'ai-suggested' ? 'pending-review' : result.status}
              onApprove={() => {
                setResult((prev) => (prev ? { ...prev, status: 'approved' } : null));
                onToast('Approved demo AI suggestion');
              }}
              onReject={() => {
                setResult((prev) => (prev ? { ...prev, status: 'rejected' } : null));
                onToast('Declined demo AI suggestion');
              }}
            />
          </div>
        ) : (
          <MuseStateNotice
            compact
            kind="partial-availability"
            title="Demo preview ready"
            description="Select a suggested prompt or enter a command above to preview context-aware recommendations, comparisons, and approval cards."
          />
        )}
      </div>
    </Sheet>
  );
}

/* --------------------------------------------------------------------------
 * Global Tasks Drawer / Sheet (Frontend Demo Queue)
 * -------------------------------------------------------------------------- */
export function MuseTasksSheet({
  open,
  onClose,
  tasks,
  onTaskAction,
  onPriorityChange,
  onAddTask,
  onResetDemo,
}: {
  open: boolean;
  onClose: () => void;
  tasks: TaskItem[];
  onTaskAction: (action: string, task: TaskItem) => void;
  onPriorityChange: (id: string, p: TaskPriority) => void;
  onAddTask?: (task: TaskItem) => void;
  onResetDemo: () => void;
}) {
  const [filterTab, setFilterTab] = useState<'all' | 'active' | 'pending' | 'completed' | 'failed' | 'history'>('all');
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTool, setNewTool] = useState('Scene Scanner');
  const [newPriority, setNewPriority] = useState<TaskPriority>('normal');

  const inspectedTask = inspectedId ? tasks.find((t) => t.id === inspectedId) ?? null : null;

  const filteredTasks = useMemo(() => {
    if (filterTab === 'active') return tasks.filter((t) => ['running', 'preparing', 'retrying'].includes(t.state));
    if (filterTab === 'pending') return tasks.filter((t) => ['queued', 'waiting', 'waiting-for-approval', 'paused'].includes(t.state));
    if (filterTab === 'completed') return tasks.filter((t) => t.state === 'completed');
    if (filterTab === 'failed') return tasks.filter((t) => t.state === 'failed');
    return tasks;
  }, [tasks, filterTab]);

  const handleCreateTask = () => {
    const clean = newTitle.trim();
    if (!clean || !onAddTask) return;
    const item: TaskItem = {
      id: `task-${Date.now().toString(36)}`,
      title: clean,
      subtitle: `${newTool} · Session Demo Task`,
      tool: newTool,
      state: 'running',
      priority: newPriority,
      progress: 14,
      eta: '12s',
      speed: '1.8× realtime',
      supportedStates: ['running', 'paused', 'completed', 'cancelled'],
      steps: [
        { id: 's1', label: 'Initialize pass', status: 'done', duration: '1s' },
        { id: 's2', label: 'Execute demo job', status: 'active' },
      ],
    };
    onAddTask(item);
    setNewTitle('');
    setCreating(false);
    setFilterTab('all');
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={inspectedTask ? 'Task Details' : 'Workspace Tasks'}
      description="Live demo queue across Media, Library, and Editor."
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {inspectedTask ? (
              <Button
                size="sm"
                variant="soft"
                leftIcon={<ArrowLeftIcon className="h-3.5 w-3.5" />}
                onClick={() => setInspectedId(null)}
              >
                Back to Queue
              </Button>
            ) : (
              <Badge tone="blue">Demo Queue</Badge>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {!inspectedTask && onAddTask && (
              <Button size="sm" variant="soft" onClick={() => setCreating((v) => !v)}>
                {creating ? 'Close Form' : 'New Demo Task'}
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<RefreshIcon className="h-3.5 w-3.5" />}
              onClick={() => {
                setInspectedId(null);
                onResetDemo();
              }}
            >
              Reset Demo
            </Button>
          </div>
        </div>

        {creating && !inspectedTask && onAddTask && (
          <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-3.5 space-y-2.5">
            <Input
              label="Task Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateTask();
              }}
              placeholder="e.g. Auto-reframe vertical reels"
              controlSize="sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Select
                label="Tool"
                value={newTool}
                onChange={setNewTool}
                options={[
                  { value: 'Scene Scanner', label: 'Scene Scanner' },
                  { value: 'Asset Indexer', label: 'Asset Indexer' },
                  { value: 'Brand Consistency', label: 'Brand Consistency' },
                  { value: 'Export Preview', label: 'Export Preview' },
                ]}
              />
              <Select
                label="Priority"
                value={newPriority}
                onChange={(v) => setNewPriority(v as TaskPriority)}
                options={[
                  { value: 'high', label: 'High Priority' },
                  { value: 'normal', label: 'Normal' },
                  { value: 'low', label: 'Low' },
                ]}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="ghost" onClick={() => setCreating(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="pastel" disabled={!newTitle.trim()} onClick={handleCreateTask}>
                Queue Task
              </Button>
            </div>
          </div>
        )}

        {inspectedTask ? (
          <TaskDetailsPanel
            task={inspectedTask}
            onAction={onTaskAction}
            onPriorityChange={onPriorityChange}
          />
        ) : (
          <>
            <TaskDashboardSummary tasks={tasks} />

            <Tabs
              variant="segmented"
              size="sm"
              ariaLabel="Filter workspace tasks"
              value={filterTab}
              onChange={setFilterTab}
              items={[
                { id: 'all', label: 'All', count: tasks.length },
                { id: 'active', label: 'Active' },
                { id: 'pending', label: 'Pending' },
                { id: 'completed', label: 'Done' },
                { id: 'failed', label: 'Failed' },
                { id: 'history', label: 'History' },
              ]}
            />

            {filterTab === 'completed' ? (
              <CompletedTasks
                tasks={tasks}
                onAction={onTaskAction}
                onOpen={(t) => setInspectedId(t.id)}
              />
            ) : filterTab === 'failed' ? (
              <FailedTasks
                tasks={tasks}
                onAction={onTaskAction}
                onOpen={(t) => setInspectedId(t.id)}
              />
            ) : filterTab === 'history' ? (
              <TaskHistory tasks={tasks} onOpen={(t) => setInspectedId(t.id)} />
            ) : filteredTasks.length === 0 ? (
              <MuseStateNotice
                compact
                kind="empty"
                title="No tasks in this view"
                description="Reset demo tasks or switch filters to inspect queued and running jobs."
                actionLabel="Reset Demo Tasks"
                onAction={onResetDemo}
              />
            ) : (
              <div className="space-y-2.5">
                {filteredTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onAction={(action, t) => {
                      if (action === 'details') {
                        setInspectedId(t.id);
                        return;
                      }
                      onTaskAction(action, t);
                    }}
                    onOpenDetails={(t) => setInspectedId(t.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Sheet>
  );
}
