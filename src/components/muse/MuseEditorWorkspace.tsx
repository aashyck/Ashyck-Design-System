import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AltArrowDownIcon,
  AltArrowUpIcon,
} from '@solar-icons/react/outline';
import {
  CheckCircleIcon,
  CloseCircleIcon,
  StarsMinimalisticIcon,
} from '@solar-icons/react/linear';
import { Accordion, Badge, ProgressBar } from '../ds/DataDisplay';
import { Button, IconButton } from '../ds/Button';
import { Input, Select, Switch, Textarea } from '../ds/Inputs';
import { Tabs } from '../ds/Layout';
import { ConfirmDialog, Sheet } from '../ds/Overlays';
import {
  ColorTokenPicker,
  CreativeAssetPicker,
  LogoPicker,
  ReferencePicker,
} from '../ds/ResourcePickers';
import type { LogoVariantId } from '../ds/Brand';
import { ApprovalRequest } from '../ds/Brand';
import type { CreativeAssetItem } from '../ds/CreativeAssets';
import type { CreativeReference } from '../ds/Inspiration';
import { AIInsightCard } from '../ds/Inspiration';
import { ApprovalStatus, ConfidenceIndicator } from '../ds/CreativeShared';
import { TaskCompletionSummary, TaskStepTracker } from '../ds/Tasks';
import type { BrollClip } from '../../data/studioData';
import { SCRIPT_LINES } from '../../data/studioData';
import { EXPORT_PRESETS } from '../../data/museMockData';
import { MuseStateNotice } from './MuseStateNotice';
import { MuseTimelineEditor } from './timeline/MuseTimelineEditor';

export type EditorTab = 'analyze' | 'plan' | 'timeline' | 'export';

export function MuseEditorWorkspace({
  tab,
  projectTitle,
  clips,
  sharedAssets = [],
  sharedRefs = [],
  attachedMediaIds,
  attachedAssetNames,
  pickedRefs: controlledRefs,
  onPickedRefsChange,
  pickedLogo: controlledLogo,
  onPickedLogoChange,
  pickedColors: controlledColors,
  onPickedColorsChange,
  onAttachMedia,
  onAttachAssetNames,
  onAttachAssetName,
  onGoToMedia,
  onGoToLibrary,
  onRecordUndoSnapshot,
  onExportPreviewDone,
  onToast,
}: {
  tab: EditorTab;
  projectTitle: string;
  clips: BrollClip[];
  sharedAssets?: CreativeAssetItem[];
  sharedRefs?: CreativeReference[];
  attachedMediaIds: string[];
  attachedAssetNames: string[];
  pickedRefs?: string[];
  onPickedRefsChange?: (ids: string[]) => void;
  pickedLogo?: LogoVariantId;
  onPickedLogoChange?: (logo: LogoVariantId) => void;
  pickedColors?: string[];
  onPickedColorsChange?: (ids: string[]) => void;
  onAttachMedia: (ids: string[]) => void;
  onAttachAssetNames?: (names: string[]) => void;
  onAttachAssetName: (name: string) => void;
  onGoToMedia: () => void;
  onGoToLibrary: () => void;
  onRecordUndoSnapshot?: (label: string) => void;
  onExportPreviewDone?: (summary: string) => void;
  onToast: (msg: string) => void;
}) {
  const [pickerOpen, setPickerOpen] = useState<'media' | 'asset' | 'ref' | 'brand' | null>(null);
  const [localRefs, setLocalRefs] = useState<string[]>([]);
  const [localLogo, setLocalLogo] = useState<LogoVariantId>('primary');
  const [localColors, setLocalColors] = useState<string[]>(['c1', 'c2']);

  /* Analyze state */
  const [focusedClipId, setFocusedClipId] = useState<string | null>(attachedMediaIds[0] ?? clips[0]?.id ?? null);
  const [cfgTranscript, setCfgTranscript] = useState(true);
  const [cfgScenes, setCfgScenes] = useState(true);
  const [cfgPacing, setCfgPacing] = useState(true);
  const [cfgColor, setCfgColor] = useState(false);
  const [analyzeStatus, setAnalyzeStatus] = useState<'ready' | 'loading' | 'results' | 'error'>('results');
  const [cueDecisions, setCueDecisions] = useState<Record<string, 'accepted' | 'dismissed'>>({});
  const analyzeTimerRef = useRef<number | null>(null);

  /* Plan state */
  const [brief, setBrief] = useState(
    'Open with a warm 2.4s studio hook, cut into command-center analytics proof at 0:06, and keep captions aligned with Outfit Display.',
  );
  const [planLoading, setPlanLoading] = useState(false);
  const [planApproval, setPlanApproval] = useState<ApprovalStatus>('pending-review');
  const [planSteps, setPlanSteps] = useState([
    { id: 'ps1', label: '0:00 Hook', status: 'done' as const, duration: '2.4s' },
    { id: 'ps2', label: '0:06 Screen Proof', status: 'active' as const, duration: '8.2s' },
    { id: 'ps3', label: '0:15 Style Match', status: 'pending' as const, duration: '6.5s' },
    { id: 'ps4', label: '0:28 Recap', status: 'pending' as const, duration: '9.0s' },
  ]);
  const planTimerRef = useRef<number | null>(null);

  /* Export preview state (settings & preview only — NO real export) */
  const [activePresetId, setActivePresetId] = useState<string>('yt-shorts');
  const [exportRes, setExportRes] = useState('1080p');
  const [exportFps, setExportFps] = useState('30');
  const [exportFormat, setExportFormat] = useState('mp4');
  const [exportQuality, setExportQuality] = useState('balanced');
  const [exportDest, setExportDest] = useState<'local' | 'cloud' | 'social'>('social');
  const [audioRate, setAudioRate] = useState('48k');
  const [burnCaptions, setBurnCaptions] = useState(false);
  const [exportPhase, setExportPhase] = useState<'idle' | 'running' | 'done' | 'error'>('idle');
  const [exportProgress, setExportProgress] = useState(0);
  const [confirmExportOpen, setConfirmExportOpen] = useState(false);
  const exportTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (analyzeTimerRef.current) window.clearTimeout(analyzeTimerRef.current);
      if (planTimerRef.current) window.clearTimeout(planTimerRef.current);
      if (exportTimerRef.current) window.clearInterval(exportTimerRef.current);
    };
  }, []);

  const pickedRefs = controlledRefs ?? localRefs;
  const setPickedRefs = onPickedRefsChange ?? setLocalRefs;
  const pickedLogo = controlledLogo ?? localLogo;
  const setPickedLogo = onPickedLogoChange ?? setLocalLogo;
  const pickedColors = controlledColors ?? localColors;
  const setPickedColors = onPickedColorsChange ?? setLocalColors;

  const attachedClips = clips.filter((c) => attachedMediaIds.includes(c.id));

  const estimatedSizeLabel = useMemo(() => {
    const base = exportRes === '2160p' ? 92 : exportRes === '1080p' ? 38 : 19;
    const fpsMult = exportFps === '60' ? 1.45 : exportFps === '30' ? 1 : 0.85;
    const fmtMult = exportFormat === 'mov' ? 2.1 : exportFormat === 'webm' ? 0.82 : 1;
    const qualMult = exportQuality === 'master' ? 1.4 : exportQuality === 'web' ? 0.72 : 1;
    const mb = Math.round(base * fpsMult * fmtMult * qualMult);
    const bitrate = exportRes === '2160p' ? '36 Mbps' : exportRes === '1080p' ? '14 Mbps' : '7 Mbps';
    return { size: `~${mb} MB`, bitrate };
  }, [exportRes, exportFps, exportFormat, exportQuality]);

  const runDemoAnalysis = () => {
    if (analyzeTimerRef.current) window.clearTimeout(analyzeTimerRef.current);
    setAnalyzeStatus('loading');
    analyzeTimerRef.current = window.setTimeout(() => {
      setAnalyzeStatus('results');
      onToast('Demo media analysis complete');
    }, 500);
  };

  const runDemoPlan = () => {
    if (planTimerRef.current) window.clearTimeout(planTimerRef.current);
    setPlanLoading(true);
    planTimerRef.current = window.setTimeout(() => {
      setPlanLoading(false);
      setPlanApproval('pending-review');
      setPlanSteps([
        { id: 'ps1', label: '0:00 Studio Hook', status: 'done', duration: '2.4s' },
        { id: 'ps2', label: '0:06 Proof Cutaway', status: 'done', duration: '7.6s' },
        { id: 'ps3', label: '0:14 Style Overlay', status: 'active', duration: '6.8s' },
        { id: 'ps4', label: '0:24 Recap & Save', status: 'pending', duration: '11.2s' },
      ]);
      onToast('Generated 4-beat Demo Plan outline');
    }, 500);
  };

  const startDemoExport = () => {
    if (exportTimerRef.current) window.clearInterval(exportTimerRef.current);
    setExportPhase('running');
    setExportProgress(12);
    exportTimerRef.current = window.setInterval(() => {
      setExportProgress((prev) => {
        if (prev >= 100) {
          if (exportTimerRef.current) window.clearInterval(exportTimerRef.current);
          exportTimerRef.current = null;
          setExportPhase('done');
          const summary = `${exportRes} ${exportFormat.toUpperCase()} (${estimatedSizeLabel.size})`;
          onExportPreviewDone?.(summary);
          onToast('Export settings preview finished (no file written)');
          return 100;
        }
        return Math.min(100, prev + 22);
      });
    }, 220);
  };

  const handleMovePlanStep = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= planSteps.length) return;
    setPlanSteps((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  const acceptedCuesCount = Object.values(cueDecisions).filter((v) => v === 'accepted').length;
  const dismissedCuesCount = Object.values(cueDecisions).filter((v) => v === 'dismissed').length;

  const SharedResourceStrip = (
    <div className="sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
          <span className="font-semibold text-[#141416] dark:text-[#F5F5F7]">Attached context:</span>
          <Badge tone="blue">{attachedClips.length} Media</Badge>
          <Badge tone="pink">{attachedAssetNames.length} Assets</Badge>
          <Badge tone="yellow">{pickedRefs.length} Refs</Badge>
          <Badge tone="mint">Logo: {pickedLogo}</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="soft" onClick={() => setPickerOpen('media')}>Select Media</Button>
          <Button size="sm" variant="soft" onClick={() => setPickerOpen('asset')}>Select Asset</Button>
          <Button size="sm" variant="soft" onClick={() => setPickerOpen('ref')}>Select Ref</Button>
          <Button size="sm" variant="soft" onClick={() => setPickerOpen('brand')}>Brand</Button>
        </div>
      </div>

      {(attachedClips.length > 0 || attachedAssetNames.length > 0 || pickedRefs.length > 0) && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-black/[0.06] dark:border-white/[0.06]">
          {attachedClips.map((c) => (
            <span
              key={`att-m-${c.id}`}
              className="inline-flex items-center gap-1 sq-chip bg-white dark:bg-[#1B1B22] px-2 py-0.5 text-[11px] font-medium text-[#141416] dark:text-[#F5F5F7]"
            >
              <span>Media: {c.title}</span>
              <button
                type="button"
                aria-label={`Detach ${c.title}`}
                onClick={() => {
                  onRecordUndoSnapshot?.(`Detach ${c.title}`);
                  onAttachMedia(attachedMediaIds.filter((id) => id !== c.id));
                }}
                className="opacity-65 hover:opacity-100 cursor-pointer"
              >
                ×
              </button>
            </span>
          ))}
          {attachedAssetNames.map((name) => (
            <span
              key={`att-a-${name}`}
              className="inline-flex items-center gap-1 sq-chip bg-white dark:bg-[#1B1B22] px-2 py-0.5 text-[11px] font-medium text-[#141416] dark:text-[#F5F5F7]"
            >
              <span>Asset: {name}</span>
              {onAttachAssetNames && (
                <button
                  type="button"
                  aria-label={`Detach ${name}`}
                  onClick={() => {
                    onRecordUndoSnapshot?.(`Detach ${name}`);
                    onAttachAssetNames(attachedAssetNames.filter((x) => x !== name));
                  }}
                  className="opacity-65 hover:opacity-100 cursor-pointer"
                >
                  ×
                </button>
              )}
            </span>
          ))}
          {pickedRefs.map((refId) => {
            const refObj = sharedRefs.find((r) => r.id === refId);
            return (
              <span
                key={`att-r-${refId}`}
                className="inline-flex items-center gap-1 sq-chip bg-white dark:bg-[#1B1B22] px-2 py-0.5 text-[11px] font-medium text-[#141416] dark:text-[#F5F5F7]"
              >
                <span>Ref: {refObj?.title ?? refId}</span>
                <button
                  type="button"
                  aria-label={`Detach ${refObj?.title ?? refId}`}
                  onClick={() => {
                    onRecordUndoSnapshot?.('Detach Inspiration ref');
                    setPickedRefs(pickedRefs.filter((x) => x !== refId));
                  }}
                  className="opacity-65 hover:opacity-100 cursor-pointer"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive pb-4">
      <div className={`${tab === 'timeline' ? 'w-full max-w-none' : 'max-w-[1200px]'} mx-auto space-y-4`}>
        {tab !== 'timeline' && SharedResourceStrip}

        {/* ------------------------------------------------------------------
         * 1. Editor -> Analyze
         * ------------------------------------------------------------------ */}
        {tab === 'analyze' && (
          <section className="sq-block surface-block p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-[19px] sm:text-[20px] font-bold tracking-[-0.02em] text-[#141416] dark:text-[#F5F5F7]">
                    Analyze — {projectTitle}
                  </h2>
                  <Badge tone="blue">Demo Preview</Badge>
                </div>
                <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                  Inspect attached source clips, configure demo analysis passes, and review scene timing cues.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Tabs
                  variant="segmented"
                  size="sm"
                  ariaLabel="Analyze preview state"
                  value={analyzeStatus === 'loading' ? 'ready' : analyzeStatus}
                  onChange={(v) => setAnalyzeStatus(v)}
                  items={[
                    { id: 'results', label: 'Results' },
                    { id: 'ready', label: 'Idle' },
                    { id: 'error', label: 'Error' },
                  ]}
                />
                <Button
                  size="sm"
                  variant="pastel"
                  disabled={attachedClips.length === 0 || analyzeStatus === 'loading'}
                  leftIcon={<StarsMinimalisticIcon className="h-3.5 w-3.5" strokeWidth={1.9} />}
                  onClick={runDemoAnalysis}
                >
                  Run Demo Analysis
                </Button>
              </div>
            </div>

            {attachedClips.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {attachedClips.map((c) => {
                  const active = c.id === (focusedClipId ?? attachedClips[0]?.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setFocusedClipId(c.id)}
                      className={`text-left sq-card surface-card p-2.5 flex items-center gap-3 cursor-pointer transition ${
                        active
                          ? 'bg-[#FDF0FA] dark:bg-[#231B24] ring-2 ring-[#F9B4ED] dark:ring-[#F7C6EE]'
                          : 'bg-[#FAF9F7] dark:bg-[#111115]'
                      }`}
                    >
                      <img src={c.image} alt={c.title} loading="lazy" className="h-12 w-16 sq-swatch object-cover shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{c.title}</div>
                        <div className="text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3]">{c.duration} · {c.resolution}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <MuseStateNotice
                kind="empty"
                title="No media attached for analysis"
                description="Select clips from your Media Collection to inspect transcript and cut suggestions."
                actionLabel="Browse Media"
                onAction={onGoToMedia}
              />
            )}

            {/* Configuration Switches */}
            <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-3.5 flex flex-wrap items-center gap-4">
              <Switch size="sm" checked={cfgTranscript} onChange={setCfgTranscript} label="Transcript Beats" />
              <Switch size="sm" checked={cfgScenes} onChange={setCfgScenes} label="Scene Cuts" />
              <Switch size="sm" checked={cfgPacing} onChange={setCfgPacing} label="Pacing Check" />
              <Switch size="sm" checked={cfgColor} onChange={setCfgColor} label="Color Mood" />
            </div>

            {analyzeStatus === 'loading' ? (
              <MuseStateNotice kind="loading" title="Running simulated scene & transcript scan..." />
            ) : analyzeStatus === 'error' ? (
              <MuseStateNotice
                kind="error"
                title="Demo analysis error state"
                description="Simulated media worker timeout. Retry to inspect the demo analysis breakdown."
                actionLabel="Retry Analysis"
                onAction={runDemoAnalysis}
              />
            ) : analyzeStatus === 'ready' ? (
              <MuseStateNotice
                compact
                kind="partial-availability"
                title="Ready to analyze"
                description="Click Run Demo Analysis above to preview mock scene markers and pacing confidence."
              />
            ) : attachedClips.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-4 items-start">
                <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                        Detected Scene Timestamps
                      </h3>
                      {(acceptedCuesCount > 0 || dismissedCuesCount > 0) && (
                        <Badge tone="mint">
                          {acceptedCuesCount} accepted · {dismissedCuesCount} dismissed
                        </Badge>
                      )}
                    </div>
                    <ConfidenceIndicator percent={89} />
                  </div>
                  <div className="space-y-1.5">
                    {SCRIPT_LINES.slice(0, 5).map((line) => {
                      const decision = cueDecisions[line.id];
                      return (
                        <div
                          key={line.id}
                          className={`sq-in-card-sm bg-white dark:bg-[#18181F] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[12px] ${
                            decision === 'accepted'
                              ? 'ring-1 ring-[#BDE7C8]'
                              : decision === 'dismissed'
                                ? 'opacity-55'
                                : ''
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <span className="font-mono font-bold text-[#9E2E8F] dark:text-[#F7C6EE] mr-2">
                              {line.label}
                            </span>
                            <span className="text-[#141416] dark:text-[#F5F5F7]">{line.text}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Badge tone="neutral">{line.hookMain}</Badge>
                            <IconButton
                              size="sm"
                              variant={decision === 'accepted' ? 'pink' : 'ghost'}
                              aria-label={`Accept cue at ${line.label}`}
                              title="Accept cue"
                              onClick={() => {
                                setCueDecisions((prev) => ({
                                  ...prev,
                                  [line.id]: prev[line.id] === 'accepted' ? undefined : 'accepted',
                                } as Record<string, 'accepted' | 'dismissed'>));
                                onToast(`Updated cue at ${line.label}`);
                              }}
                            >
                              <CheckCircleIcon className="h-3.5 w-3.5" />
                            </IconButton>
                            <IconButton
                              size="sm"
                              variant={decision === 'dismissed' ? 'soft' : 'ghost'}
                              aria-label={`Dismiss cue at ${line.label}`}
                              title="Dismiss cue"
                              onClick={() => {
                                setCueDecisions((prev) => ({
                                  ...prev,
                                  [line.id]: prev[line.id] === 'dismissed' ? undefined : 'dismissed',
                                } as Record<string, 'accepted' | 'dismissed'>));
                              }}
                            >
                              <CloseCircleIcon className="h-3.5 w-3.5" />
                            </IconButton>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <AIInsightCard
                    insight="First 2.4 seconds deliver the strongest hook clarity; tighten the pause at 0:06 before introducing the command-center screen recording."
                    confidence={89}
                  />
                  <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-3.5 text-[12px] text-[#60605E] dark:text-[#9898A3] space-y-1">
                    <div className="font-semibold text-[#141416] dark:text-[#F5F5F7]">Active Configuration</div>
                    <div>
                      {[
                        cfgTranscript && 'Transcript',
                        cfgScenes && 'Scene Cuts',
                        cfgPacing && 'Pacing',
                        cfgColor && 'Color Mood',
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'None selected'}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </section>
        )}

        {/* ------------------------------------------------------------------
         * 2. Editor -> Plan
         * ------------------------------------------------------------------ */}
        {tab === 'plan' && (
          <section className="sq-block surface-block p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-[19px] sm:text-[20px] font-bold tracking-[-0.02em] text-[#141416] dark:text-[#F5F5F7]">
                    Creative Plan
                  </h2>
                  <Badge tone="blue">Demo Preview</Badge>
                </div>
                <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                  Unite your brief, Inspiration references, Brand tokens, and Library assets into a reviewed beat outline.
                </p>
              </div>
              <Button
                size="sm"
                variant="pastel"
                disabled={planLoading}
                leftIcon={<StarsMinimalisticIcon className="h-3.5 w-3.5" strokeWidth={1.9} />}
                onClick={runDemoPlan}
              >
                {planLoading ? 'Drafting...' : 'Generate Demo Plan'}
              </Button>
            </div>

            <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <img
                src={attachedClips[0]?.image ?? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80'}
                alt="Creative Brief Thumbnail"
                className="h-16 w-24 sm:h-20 sm:w-28 sq-swatch object-cover shrink-0 shadow-sm"
              />
              <div className="flex-1 min-w-0">
                <Textarea
                  label="Creative Brief &amp; Story Angle"
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  rows={2}
                  helperText="Frames the simulated 4-beat workflow outline and pacing cues below."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 sq-mini bg-[#B0E0F7] dark:bg-[#1C2C38] flex items-center justify-center text-[11px] font-bold text-[#102530] dark:text-[#B0E0F7]">
                    Ref
                  </span>
                  <div>
                    <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Inspiration References</div>
                    <p className="text-[11px] text-[#60605E] dark:text-[#9898A3]">
                      {pickedRefs.length > 0 ? `${pickedRefs.length} reference(s) linked` : 'No references linked yet'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setPickerOpen('ref')}
                    className="flex-1 sq-btn-sm h-8 px-2.5 text-[11.5px] font-semibold shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] bg-[#EFEEEA] dark:bg-[#111115] text-[#141416] dark:text-[#F5F5F7] hover:bg-[#E5E4E0] dark:hover:bg-[#1A1A22] cursor-pointer"
                  >
                    Pick Refs
                  </button>
                  <button
                    type="button"
                    onClick={onGoToLibrary}
                    className="flex-1 sq-btn-sm h-8 px-2.5 text-[11.5px] font-semibold shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] bg-[#EFEEEA] dark:bg-[#111115] text-[#141416] dark:text-[#F5F5F7] hover:bg-[#E5E4E0] dark:hover:bg-[#1A1A22] cursor-pointer"
                  >
                    Library
                  </button>
                </div>
              </div>

              <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 sq-mini bg-[#F7C6EE] dark:bg-[#321C2F] flex items-center justify-center text-[11px] font-bold text-[#160C15] dark:text-[#F7C6EE]">
                    Br
                  </span>
                  <div>
                    <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Brand Direction</div>
                    <p className="text-[11px] text-[#60605E] dark:text-[#9898A3]">
                      Logo: {pickedLogo} · {pickedColors.length} tokens
                    </p>
                  </div>
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setPickerOpen('brand')}
                    className="w-full sq-btn-sm h-8 px-2.5 text-[11.5px] font-semibold shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] bg-[#EFEEEA] dark:bg-[#111115] text-[#141416] dark:text-[#F5F5F7] hover:bg-[#E5E4E0] dark:hover:bg-[#1A1A22] cursor-pointer"
                  >
                    Adjust brand
                  </button>
                </div>
              </div>

              <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 sq-mini bg-[#EDF485] dark:bg-[#2A2C18] flex items-center justify-center text-[11px] font-bold text-[#141410] dark:text-[#EDF485]">
                    Ast
                  </span>
                  <div>
                    <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Project Assets</div>
                    <p className="text-[11px] text-[#60605E] dark:text-[#9898A3] truncate max-w-[170px]">
                      {attachedAssetNames.length > 0 ? attachedAssetNames.join(', ') : 'No assets attached'}
                    </p>
                  </div>
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setPickerOpen('asset')}
                    className="w-full sq-btn-sm h-8 px-2.5 text-[11.5px] font-semibold shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] bg-[#EFEEEA] dark:bg-[#111115] text-[#141416] dark:text-[#F5F5F7] hover:bg-[#E5E4E0] dark:hover:bg-[#1A1A22] cursor-pointer"
                  >
                    Attach asset
                  </button>
                </div>
              </div>
            </div>

            {planLoading ? (
              <MuseStateNotice kind="loading" title="Building 4-beat creative outline (Demo)..." />
            ) : (
              <div className="space-y-3">
                <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                      Beat Workflow Outline
                    </h3>
                    <Badge tone="pink">4 Beats · 26.1s est.</Badge>
                  </div>
                  <TaskStepTracker steps={planSteps} />

                  <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.06] space-y-1.5">
                    <div className="text-[11px] font-semibold text-[#60605E] dark:text-[#9898A3]">
                      Edit or Reorder Story Beats
                    </div>
                    {planSteps.map((step, idx) => (
                      <div key={step.id} className="flex items-center gap-2">
                        <span className="w-6 text-center font-mono text-[11px] font-bold text-[#60605E] dark:text-[#9898A3]">
                          {idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <Input
                            value={step.label}
                            onChange={(e) => {
                              const nextVal = e.target.value;
                              setPlanSteps((prev) =>
                                prev.map((s) => (s.id === step.id ? { ...s, label: nextVal } : s)),
                              );
                            }}
                            aria-label={`Beat ${idx + 1} label`}
                            controlSize="sm"
                          />
                        </div>
                        <span className="text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3] w-10 text-right shrink-0">
                          {step.duration}
                        </span>
                        <IconButton
                          size="sm"
                          variant="ghost"
                          aria-label={`Move beat ${idx + 1} up`}
                          disabled={idx === 0}
                          onClick={() => handleMovePlanStep(idx, -1)}
                        >
                          <AltArrowUpIcon className="h-3.5 w-3.5" />
                        </IconButton>
                        <IconButton
                          size="sm"
                          variant="ghost"
                          aria-label={`Move beat ${idx + 1} down`}
                          disabled={idx === planSteps.length - 1}
                          onClick={() => handleMovePlanStep(idx, 1)}
                        >
                          <AltArrowDownIcon className="h-3.5 w-3.5" />
                        </IconButton>
                      </div>
                    ))}
                  </div>
                </div>

                <ApprovalRequest
                  title="Approve Creative Plan Outline?"
                  summary="Confirming stages these beat markers in the Timeline UI presentation shell (Demo)."
                  status={planApproval}
                  onApprove={() => {
                    setPlanApproval('approved');
                    onToast('Approved creative plan outline');
                  }}
                  onReject={() => {
                    setPlanApproval('rejected');
                    onToast('Marked plan for revision');
                  }}
                />
              </div>
            )}
          </section>
        )}

        {/* ------------------------------------------------------------------
         * 3. Editor -> Timeline (Frontend UI Demonstration Workspace)
         * ------------------------------------------------------------------ */}
        {tab === 'timeline' && (
          <MuseTimelineEditor onToast={onToast} />
        )}

        {/* ------------------------------------------------------------------
         * 4. Editor -> Export (Settings & Preview Only)
         * ------------------------------------------------------------------ */}
        {tab === 'export' && (
          <section className="sq-block surface-block p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-[19px] sm:text-[20px] font-bold tracking-[-0.02em] text-[#141416] dark:text-[#F5F5F7]">
                    Export Configuration
                  </h2>
                  <Badge tone="yellow">Settings &amp; Preview Only</Badge>
                </div>
                <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                  Configure export parameters, destination preset, and test export preview UI — no real file encoding runs.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => setExportPhase((p) => (p === 'error' ? 'idle' : 'error'))}
                >
                  {exportPhase === 'error' ? 'Reset' : 'Test Error'}
                </Button>
                <Button
                  size="sm"
                  variant="pastel"
                  disabled={exportPhase === 'running'}
                  onClick={() => setConfirmExportOpen(true)}
                >
                  {exportPhase === 'running' ? 'Previewing...' : 'Run Export Preview'}
                </Button>
              </div>
            </div>

            {attachedClips.length === 0 && (
              <MuseStateNotice
                compact
                kind="partial-availability"
                title="No media clips attached to project"
                description="Export preview uses the UI presentation shell. Attach clips in Media if you want clip metadata reflected."
                actionLabel="Select Media"
                onAction={() => setPickerOpen('media')}
              />
            )}

            {/* Named Export Presets */}
            <div className="space-y-1.5">
              <div className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                Quick Output Presets
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {EXPORT_PRESETS.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setActivePresetId(preset.id);
                        setExportRes(preset.res);
                        setExportFps(preset.fps);
                        setExportFormat(preset.format);
                        setExportQuality(preset.quality);
                        setExportDest(preset.dest);
                        onToast(`Applied preset "${preset.label}"`);
                      }}
                      className={`text-left sq-card surface-card p-3 cursor-pointer transition ${
                        active
                          ? 'bg-[#FDF0FA] dark:bg-[#231B24] ring-2 ring-[#F9B4ED] dark:ring-[#F7C6EE]'
                          : 'bg-[#FAF9F7] dark:bg-[#111115]'
                      }`}
                    >
                      <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{preset.label}</div>
                      <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] mt-0.5">{preset.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <span className="text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]">Resolution</span>
                <div className="shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] bg-[#EFEEEA] dark:bg-[#111115] sq-control p-1">
                  <Select
                    value={exportRes}
                    onChange={setExportRes}
                    options={[
                      { value: '2160p', label: '4K UHD (2160p)' },
                      { value: '1080p', label: '1080p Full HD' },
                      { value: '720p', label: '720p Draft' },
                    ]}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]">Frame Rate</span>
                <div className="shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] bg-[#EFEEEA] dark:bg-[#111115] sq-control p-1">
                  <Select
                    value={exportFps}
                    onChange={setExportFps}
                    options={[
                      { value: '24', label: '24 fps (Cinema)' },
                      { value: '30', label: '30 fps (Standard)' },
                      { value: '60', label: '60 fps (Smooth)' },
                    ]}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]">Format</span>
                <div className="shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] bg-[#EFEEEA] dark:bg-[#111115] sq-control p-1">
                  <Select
                    value={exportFormat}
                    onChange={setExportFormat}
                    options={[
                      { value: 'mp4', label: 'MP4 (H.264)' },
                      { value: 'mov', label: 'MOV (ProRes)' },
                      { value: 'webm', label: 'WebM (VP9)' },
                    ]}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]">Quality Preset</span>
                <div className="shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] bg-[#EFEEEA] dark:bg-[#111115] sq-control p-1">
                  <Select
                    value={exportQuality}
                    onChange={setExportQuality}
                    options={[
                      { value: 'master', label: 'Master Archive' },
                      { value: 'balanced', label: 'Balanced Creator' },
                      { value: 'web', label: 'Web Lightweight' },
                    ]}
                  />
                </div>
              </div>
            </div>

            <Accordion
              items={[
                {
                  id: 'adv-export',
                  title: 'Advanced Output Settings (Preview Only)',
                  content: (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <Select
                        label="Audio Sample Rate"
                        value={audioRate}
                        onChange={setAudioRate}
                        options={[
                          { value: '48k', label: '48 kHz (Video Standard)' },
                          { value: '44k', label: '44.1 kHz (Music)' },
                        ]}
                      />
                      <div className="flex flex-col justify-end">
                        <div className="sq-in-card-sm bg-[#F7F7F5] dark:bg-[#1B1B22] px-3 py-2 text-[11.5px]">
                          <span className="text-[#60605E] dark:text-[#9898A3]">Color Space: </span>
                          <strong className="text-[#141416] dark:text-[#F5F5F7]">Rec.709 (sRGB)</strong>
                        </div>
                      </div>
                      <div className="flex items-end pb-1">
                        <Switch
                          size="sm"
                          checked={burnCaptions}
                          onChange={setBurnCaptions}
                          label="Burn-in captions preview"
                        />
                      </div>
                    </div>
                  ),
                },
              ]}
            />

            {/* Destination Cards */}
            <div className="space-y-1.5">
              <div className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                Export Destination (Demo)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'local', title: 'Local Export (Demo)', detail: 'Downloads folder preview · No write' },
                    { id: 'cloud', title: 'Muse Cloud (Demo)', detail: 'Shared review link preview' },
                    { id: 'social', title: 'Social Draft (Demo)', detail: '9:16 vertical safe-zone preset' },
                  ] as const
                ).map((d) => {
                  const active = exportDest === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setExportDest(d.id)}
                      className={`text-left sq-card surface-card p-3.5 cursor-pointer transition ${
                        active
                          ? 'bg-[#FDF0FA] dark:bg-[#231B24] ring-2 ring-[#F9B4ED] dark:ring-[#F7C6EE]'
                          : 'bg-[#FAF9F7] dark:bg-[#111115]'
                      }`}
                    >
                      <div className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{d.title}</div>
                      <div className="text-[11.5px] text-[#60605E] dark:text-[#9898A3] mt-0.5">{d.detail}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                ['Estimated File Size', estimatedSizeLabel.size],
                ['Target Bitrate', estimatedSizeLabel.bitrate],
                ['Attached Media', `${attachedClips.length} clip(s)`],
                ['Brand Kit', `${pickedLogo} · ${pickedColors.length} tokens`],
              ].map(([k, v]) => (
                <div key={k} className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-3">
                  <div className="text-[11px] text-[#60605E] dark:text-[#9898A3]">{k}</div>
                  <div className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7] font-tabular truncate">
                    {v}
                  </div>
                </div>
              ))}
            </div>

            {exportPhase === 'running' && (
              <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-4 space-y-2">
                <ProgressBar
                  label={`Simulating ${exportRes} ${exportFormat.toUpperCase()} preview...`}
                  value={exportProgress}
                  tone="pink"
                />
              </div>
            )}

            {exportPhase === 'done' && (
              <TaskCompletionSummary
                title={`Demo Export Preview Ready (${exportRes} ${exportFormat.toUpperCase()})`}
                duration="2.1s"
                detail={`Estimated ${estimatedSizeLabel.size} · UI preview only (no MP4 file generated)`}
                onView={() => onToast('Preview only — encoding backend connects in Muse phase')}
              />
            )}

            {exportPhase === 'error' && (
              <MuseStateNotice
                kind="error"
                title="Export encoder unavailable (Demo Error)"
                description="Simulated encoding timeout while checking output preset. Click Retry to run preview again."
                actionLabel="Retry Preview"
                onAction={startDemoExport}
              />
            )}
          </section>
        )}
      </div>

      <ConfirmDialog
        open={confirmExportOpen}
        onClose={() => setConfirmExportOpen(false)}
        onConfirm={startDemoExport}
        title="Run Demo Export Preview?"
        description={`Simulates a ${exportRes} ${exportFormat.toUpperCase()} (${estimatedSizeLabel.size}) output pass to ${exportDest} destination. No real file encoding executes.`}
        confirmLabel="Start Preview"
      />

      {/* Cross-Workspace Pickers */}
      <Sheet
        open={pickerOpen !== null}
        onClose={() => setPickerOpen(null)}
        title={
          pickerOpen === 'media'
            ? 'Select Media from Collection'
            : pickerOpen === 'asset'
              ? 'Select Asset from Library'
              : pickerOpen === 'ref'
                ? 'Select Inspiration Reference'
                : 'Select Brand Elements'
        }
        description="Shared Library resources linked directly into this Editor workspace."
      >
        {pickerOpen === 'media' && (
          <CreativeAssetPicker
            multi
            selectedIds={attachedMediaIds}
            onChange={onAttachMedia}
            onConfirm={() => {
              setPickerOpen(null);
              onToast('Updated attached Media');
            }}
            items={clips.map((c) => ({
              id: c.id,
              label: c.title,
              subtitle: `${c.duration} · ${c.resolution}`,
            }))}
          />
        )}
        {pickerOpen === 'asset' && (
          <CreativeAssetPicker
            multi
            selectedIds={attachedAssetNames}
            onChange={(ids) => {
              if (onAttachAssetNames) {
                onAttachAssetNames(ids);
              } else if (ids[0]) {
                onAttachAssetName(ids[0]);
              }
            }}
            onConfirm={() => {
              setPickerOpen(null);
              onToast('Updated attached Assets');
            }}
            items={sharedAssets.map((a) => ({
              id: a.name,
              label: a.name,
              subtitle: [a.size, a.kind.toUpperCase()].filter(Boolean).join(' · '),
            }))}
          />
        )}
        {pickerOpen === 'ref' && (
          <ReferencePicker
            multi
            selectedIds={pickedRefs}
            onChange={setPickedRefs}
            onConfirm={() => {
              setPickerOpen(null);
              onToast('Linked Inspiration references');
            }}
            items={sharedRefs.map((r) => ({
              id: r.id,
              label: r.title,
              subtitle: `${r.category} · ${r.source?.verified ? 'Verified' : 'Unverified'}`,
            }))}
          />
        )}
        {pickerOpen === 'brand' && (
          <div className="space-y-4">
            <LogoPicker value={pickedLogo} onChange={setPickedLogo} />
            <ColorTokenPicker
              tokens={[
                { id: 'c1', name: 'Pastel Pink', hex: '#F7C6EE', role: 'primary' },
                { id: 'c2', name: 'Pastel Yellow', hex: '#EDF485', role: 'secondary' },
                { id: 'c3', name: 'Soft Mint', hex: '#BDE7C8', role: 'semantic' },
              ]}
              selectedIds={pickedColors}
              onChange={setPickedColors}
              onConfirm={() => {
                setPickerOpen(null);
                onToast('Updated Brand tokens');
              }}
            />
          </div>
        )}
      </Sheet>
    </div>
  );
}

