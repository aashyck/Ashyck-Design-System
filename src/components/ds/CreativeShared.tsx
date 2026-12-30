import React, { useState } from 'react';
import { CheckIcon } from '@solar-icons/react/bold';
import {
  ArrowRightUpIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockCircleIcon,
  CloseCircleIcon,
  CopyIcon,
  DangerTriangleIcon,
  GlobalIcon,
  LayersIcon,
  LinkIcon,
  NotesIcon,
  PinIcon,
  ShieldCheckIcon,
  StarsMinimalisticIcon,
  TrashBinMinimalisticIcon,
  UserIcon,
} from '@solar-icons/react/linear';
import { Badge, BadgeTone } from './DataDisplay';
import { Button, IconButton } from './Button';
import { Input, Slider } from './Inputs';

/* --------------------------------------------------------------------------
 * ApprovalStatus & ApprovalIndicator
 * Clearly separates Approved, Pending Review, AI Suggested, Rejected, Outdated.
 * -------------------------------------------------------------------------- */
export type ApprovalStatus =
  | 'approved'
  | 'pending-review'
  | 'ai-suggested'
  | 'rejected'
  | 'outdated';

export const APPROVAL_META: Record<
  ApprovalStatus,
  { label: string; tone: BadgeTone; icon: React.ReactNode; description: string }
> = {
  approved: {
    label: 'Approved',
    tone: 'mint',
    icon: <CheckCircleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />,
    description: 'Verified and approved for active brand use.',
  },
  'pending-review': {
    label: 'Pending Review',
    tone: 'yellow',
    icon: <ClockCircleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />,
    description: 'Awaiting human approval before becoming a rule.',
  },
  'ai-suggested': {
    label: 'AI Suggested',
    tone: 'pink',
    icon: <StarsMinimalisticIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />,
    description: 'Proposed automatically — not yet approved.',
  },
  rejected: {
    label: 'Rejected',
    tone: 'danger',
    icon: <CloseCircleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />,
    description: 'Reviewed and declined for this brand.',
  },
  outdated: {
    label: 'Outdated',
    tone: 'neutral',
    icon: <DangerTriangleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />,
    description: 'Superseded by a newer revision.',
  },
};

export function ApprovalIndicator({
  status,
  showDescription = false,
  className = '',
}: {
  status: ApprovalStatus;
  showDescription?: boolean;
  className?: string;
}) {
  const meta = APPROVAL_META[status];
  if (!showDescription) {
    return (
      <Badge tone={meta.tone} className={`gap-1 ${className}`}>
        {meta.icon}
        <span>{meta.label}</span>
      </Badge>
    );
  }
  return (
    <div className={`inline-flex flex-col gap-1 ${className}`}>
      <Badge tone={meta.tone} className="gap-1 w-fit">
        {meta.icon}
        <span>{meta.label}</span>
      </Badge>
      <span className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">{meta.description}</span>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ConfidenceIndicator (For AI-generated analysis/suggestions only)
 * -------------------------------------------------------------------------- */
export function ConfidenceIndicator({
  percent,
  label = 'AI confidence',
}: {
  percent?: number;
  label?: string;
}) {
  if (typeof percent !== 'number') {
    return (
      <Badge tone="neutral" className="gap-1">
        <span>Not analyzed</span>
      </Badge>
    );
  }
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const tone = clamped >= 80 ? 'bg-[#48A96A]' : clamped >= 55 ? 'bg-[#E16DCE]' : 'bg-[#E39A58]';
  return (
    <div className="inline-flex items-center gap-2 text-[11.5px] text-[#60605E] dark:text-[#9898A3]">
      <span className="whitespace-nowrap">{label}</span>
      <span className="h-1.5 w-16 rounded-full bg-[#E5E5E0] dark:bg-[#262630] overflow-hidden shrink-0">
        <span className={`block h-full rounded-full ${tone}`} style={{ width: `${clamped}%` }} />
      </span>
      <span className="font-tabular font-semibold text-[#141416] dark:text-[#F5F5F7]">{clamped}%</span>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * GradientPreview & GradientEditorUI
 * -------------------------------------------------------------------------- */
export interface GradientSpec {
  from: string;
  to: string;
  angle: number;
  label?: string;
}

export function GradientPreview({
  spec,
  height = 'h-20',
  onCopy,
}: {
  spec: GradientSpec;
  height?: string;
  onCopy?: (css: string) => void;
}) {
  const css = `linear-gradient(${spec.angle}deg, ${spec.from}, ${spec.to})`;
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-2.5 space-y-2">
      <div
        style={{ background: css }}
        className={`${height} w-full sq-in-card-sm border border-black/5 dark:border-white/10`}
        aria-label={spec.label ?? `Gradient from ${spec.from} to ${spec.to} at ${spec.angle} degrees`}
      />
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="min-w-0">
          {spec.label && (
            <div className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{spec.label}</div>
          )}
          <div className="font-mono text-[10.5px] text-[#60605E] dark:text-[#9898A3] truncate">{css}</div>
        </div>
        {onCopy && (
          <IconButton
            size="sm"
            variant="ghost"
            aria-label="Copy gradient CSS"
            onClick={() => {
              try {
                navigator.clipboard?.writeText(css);
              } catch {
                // Ignore iframe clipboard denial
              }
              onCopy(css);
            }}
          >
            <CopyIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
          </IconButton>
        )}
      </div>
    </div>
  );
}

const GRADIENT_PRESETS = ['#F7C6EE', '#EDF485', '#B0E0F7', '#BDE7C8', '#FCD5B5', '#DCC9F7'];

export function GradientEditorUI({
  initial = { from: '#F7C6EE', to: '#EDF485', angle: 135, label: 'Custom Blend' },
  onChange,
  onToast,
}: {
  initial?: GradientSpec;
  onChange?: (next: GradientSpec) => void;
  onToast?: (msg: string) => void;
}) {
  const [spec, setSpec] = useState<GradientSpec>(initial);
  const update = (patch: Partial<GradientSpec>) => {
    const next = { ...spec, ...patch };
    setSpec(next);
    onChange?.(next);
  };

  return (
    <div className="w-full sq-block surface-block p-4 space-y-3.5">
      <GradientPreview
        spec={spec}
        height="h-24"
        onCopy={(css) => onToast?.(`Copied ${css}`)}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <div className="text-[11.5px] font-semibold text-[#60605E] dark:text-[#9898A3]">Start stop</div>
          <div className="flex flex-wrap gap-1.5">
            {GRADIENT_PRESETS.map((hex) => (
              <button
                key={`from-${hex}`}
                type="button"
                aria-label={`Set start color ${hex}`}
                aria-pressed={spec.from === hex}
                onClick={() => update({ from: hex })}
                style={{ backgroundColor: hex }}
                className={`h-7 w-7 sq-mini border border-black/10 cursor-pointer flex items-center justify-center ${
                  spec.from === hex ? 'ring-2 ring-inset ring-[#141416] dark:ring-white' : ''
                }`}
              >
                {spec.from === hex && <CheckIcon className="h-3 w-3 text-[#141416]" />}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="text-[11.5px] font-semibold text-[#60605E] dark:text-[#9898A3]">End stop</div>
          <div className="flex flex-wrap gap-1.5">
            {GRADIENT_PRESETS.map((hex) => (
              <button
                key={`to-${hex}`}
                type="button"
                aria-label={`Set end color ${hex}`}
                aria-pressed={spec.to === hex}
                onClick={() => update({ to: hex })}
                style={{ backgroundColor: hex }}
                className={`h-7 w-7 sq-mini border border-black/10 cursor-pointer flex items-center justify-center ${
                  spec.to === hex ? 'ring-2 ring-inset ring-[#141416] dark:ring-white' : ''
                }`}
              >
                {spec.to === hex && <CheckIcon className="h-3 w-3 text-[#141416]" />}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Slider
        label="Angle"
        min={0}
        max={360}
        value={spec.angle}
        onChange={(angle) => update({ angle })}
        unit="°"
      />
    </div>
  );
}

/* --------------------------------------------------------------------------
 * SpacingTokenPreview & LayoutTokenPreview
 * -------------------------------------------------------------------------- */
export interface SpacingToken {
  name: string;
  px: number;
  usage: string;
}

export function SpacingTokenPreview({ tokens }: { tokens: SpacingToken[] }) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5">
      <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Spacing Scale</div>
      <div className="space-y-2">
        {tokens.map((t) => (
          <div key={t.name} className="flex items-center gap-3 text-[12px]">
            <span className="w-16 font-mono text-[11px] font-semibold text-[#141416] dark:text-[#F5F5F7] shrink-0">
              {t.name}
            </span>
            <span className="w-10 font-tabular text-[11px] text-[#60605E] dark:text-[#9898A3] shrink-0">
              {t.px}px
            </span>
            <div className="flex-1 min-w-0 flex items-center">
              <span
                style={{ width: `${Math.min(100, t.px * 2.5)}%` }}
                className="h-2.5 rounded-full bg-[#F9B4ED] dark:bg-[#F7C6EE] block"
              />
            </div>
            <span className="hidden sm:block text-[11px] text-[#60605E] dark:text-[#9898A3] truncate max-w-[160px]">
              {t.usage}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LayoutTokenPreview({
  columns = 12,
  gutter = '12px',
  maxWidth = '1260px',
  margin = '16px – 24px',
}: {
  columns?: number;
  gutter?: string;
  maxWidth?: string;
  margin?: string;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] inline-flex items-center gap-1.5">
          <LayersIcon className="h-4 w-4" strokeWidth={1.8} />
          Layout Grid
        </span>
        <span className="font-mono text-[11px] text-[#60605E] dark:text-[#9898A3]">
          {columns} col · {gutter} gutter · {maxWidth}
        </span>
      </div>
      <div
        aria-hidden="true"
        className="grid gap-1 h-12 sq-in-card-sm bg-[#F4F4F2] dark:bg-[#0D0D11] p-1.5"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: columns }).map((_, i) => (
          <span key={i} className="rounded-[4px] bg-[#F9B4ED]/45 dark:bg-[#F7C6EE]/25 block h-full" />
        ))}
      </div>
      <div className="text-[11px] text-[#60605E] dark:text-[#9898A3]">
        Outer page padding: <strong className="font-semibold text-[#141416] dark:text-[#F5F5F7]">{margin}</strong>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * DesignPatternPreview, IconPreview, IllustrationPreview, MockupPreview
 * -------------------------------------------------------------------------- */
export type PatternKind = 'dots' | 'grid' | 'diagonal' | 'aura';

export function DesignPatternPreview({
  kind,
  label,
  onSelect,
  selected = false,
}: {
  kind: PatternKind;
  label: string;
  onSelect?: () => void;
  selected?: boolean;
}) {
  const styleMap: Record<PatternKind, React.CSSProperties> = {
    dots: {
      backgroundImage: 'radial-gradient(rgba(140,140,150,0.45) 1px, transparent 1px)',
      backgroundSize: '10px 10px',
    },
    grid: {
      backgroundImage:
        'linear-gradient(rgba(140,140,150,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(140,140,150,0.22) 1px, transparent 1px)',
      backgroundSize: '14px 14px',
    },
    diagonal: {
      backgroundImage:
        'repeating-linear-gradient(-45deg, rgba(247,198,238,0.45), rgba(247,198,238,0.45) 4px, transparent 4px, transparent 10px)',
    },
    aura: {
      backgroundImage:
        'radial-gradient(circle at 20% 25%, rgba(247,198,238,0.65), transparent 55%), radial-gradient(circle at 80% 75%, rgba(237,244,133,0.6), transparent 55%)',
    },
  };

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left sq-card surface-card bg-white dark:bg-[#141418] p-2.5 space-y-2 transition ${
        onSelect ? 'cursor-pointer' : 'cursor-default'
      } ${selected ? 'ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]' : ''}`}
    >
      <div
        style={styleMap[kind]}
        className="h-16 w-full sq-in-card-sm bg-[#F7F7F5] dark:bg-[#101014] border border-black/5 dark:border-white/5"
      />
      <div className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7] px-0.5 truncate">{label}</div>
    </button>
  );
}

export function IconPreview({
  label,
  styleLabel = 'Linear · 1.8px',
  icon,
}: {
  label: string;
  styleLabel?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="sq-card surface-card bg-white dark:bg-[#141418] p-3 flex flex-col items-center justify-center gap-1.5 text-center min-w-[92px]">
      <span className="inline-flex h-10 w-10 items-center justify-center sq-control bg-[#F4F4F2] dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7]">
        {icon}
      </span>
      <span className="text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate max-w-full">{label}</span>
      <span className="text-[10px] text-[#60605E] dark:text-[#9898A3]">{styleLabel}</span>
    </div>
  );
}

export function IllustrationPreview({
  title,
  palette = ['#F7C6EE', '#EDF485', '#B0E0F7'],
}: {
  title: string;
  palette?: [string, string, string];
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-2.5 space-y-2">
      <div className="aspect-[16/10] w-full sq-in-card-sm bg-[#FAF9F6] dark:bg-[#101014] flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 200 120" className="w-full h-full max-w-[180px]" aria-label={title}>
          <circle cx="58" cy="60" r="34" fill={palette[0]} opacity="0.88" />
          <rect x="82" y="28" width="66" height="66" rx="18" fill={palette[1]} opacity="0.9" />
          <rect x="116" y="48" width="48" height="48" rx="24" fill={palette[2]} opacity="0.82" />
        </svg>
      </div>
      <div className="flex items-center justify-between px-0.5 text-[11.5px]">
        <span className="font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{title}</span>
        <span className="text-[#60605E] dark:text-[#9898A3]">Vector</span>
      </div>
    </div>
  );
}

export function MockupPreview({
  title,
  aspect = 'phone',
  accent = '#F7C6EE',
  subtitle = 'Draft preview frame',
}: {
  title: string;
  aspect?: 'phone' | 'card';
  accent?: string;
  subtitle?: string;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3 space-y-2">
      <div className="aspect-[16/10] w-full sq-in-card-sm bg-[#F2F2EF] dark:bg-[#0E0E12] flex items-center justify-center p-3">
        {aspect === 'phone' ? (
          <div className="w-16 h-24 rounded-[12px] border-[3px] border-[#141416] dark:border-[#E8E8EE] bg-white dark:bg-[#18181F] p-1.5 flex flex-col justify-between">
            <span className="h-1 w-6 mx-auto rounded-full bg-black/20 dark:bg-white/25" />
            <span style={{ backgroundColor: accent }} className="flex-1 my-1.5 rounded-[6px] block" />
            <span className="h-1.5 w-full rounded-full bg-black/10 dark:bg-white/15" />
          </div>
        ) : (
          <div className="w-36 h-20 rounded-[12px] border border-black/10 dark:border-white/15 bg-white dark:bg-[#18181F] p-2.5 flex flex-col justify-between">
            <span style={{ backgroundColor: accent }} className="h-3 w-12 rounded-full block" />
            <div className="space-y-1">
              <span className="h-1.5 w-24 rounded-full bg-black/15 dark:bg-white/20 block" />
              <span className="h-1.5 w-16 rounded-full bg-black/10 dark:bg-white/12 block" />
            </div>
          </div>
        )}
      </div>
      <div className="px-0.5">
        <div className="text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{title}</div>
        <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] truncate">{subtitle}</div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * CreativeNotes (Interactive add / pin / remove notes)
 * -------------------------------------------------------------------------- */
export interface CreativeNoteItem {
  id: string;
  text: string;
  author?: string;
  timestamp: string;
  pinned?: boolean;
}

export function CreativeNotes({
  notes: initialNotes,
  onChange,
  placeholder = 'Add creative note...',
}: {
  notes: CreativeNoteItem[];
  onChange?: (notes: CreativeNoteItem[]) => void;
  placeholder?: string;
}) {
  const [notes, setNotes] = useState<CreativeNoteItem[]>(initialNotes);
  const [draft, setDraft] = useState('');

  const commit = (next: CreativeNoteItem[]) => {
    setNotes(next);
    onChange?.(next);
  };

  const handleAdd = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    commit([
      {
        id: `n-${Date.now()}`,
        text: trimmed,
        author: 'You',
        timestamp: 'Just now',
      },
      ...notes,
    ]);
    setDraft('');
  };

  const sorted = [...notes].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-3">
      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
        <NotesIcon className="h-4 w-4" strokeWidth={1.8} />
        <span>Creative Notes</span>
        <span className="ml-auto text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3]">
          {notes.length}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAdd();
          }}
          placeholder={placeholder}
          controlSize="sm"
          aria-label="New creative note"
        />
        <Button size="sm" variant="soft" onClick={handleAdd} disabled={!draft.trim()}>
          Add
        </Button>
      </div>

      {sorted.length === 0 ? (
        <p className="text-[12px] text-[#60605E] dark:text-[#9898A3] py-2">No notes yet.</p>
      ) : (
        <ul className="space-y-2">
          {sorted.map((n) => (
            <li
              key={n.id}
              className={`sq-in-card-sm px-3 py-2 flex items-start justify-between gap-2 ${
                n.pinned
                  ? 'bg-[#FDFDE6] dark:bg-[#262815]'
                  : 'bg-[#F7F7F5] dark:bg-[#1B1B22]'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[12px] text-[#141416] dark:text-[#F5F5F7] leading-snug break-words">
                  {n.text}
                </p>
                <div className="mt-0.5 text-[10.5px] text-[#60605E] dark:text-[#9898A3]">
                  {n.author ? `${n.author} · ` : ''}{n.timestamp}
                </div>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <IconButton
                  size="sm"
                  variant="ghost"
                  aria-label={n.pinned ? 'Unpin note' : 'Pin note'}
                  onClick={() =>
                    commit(notes.map((x) => (x.id === n.id ? { ...x, pinned: !x.pinned } : x)))
                  }
                >
                  <PinIcon
                    className={`h-3.5 w-3.5 ${n.pinned ? 'text-[#5B5F0A] dark:text-[#EDF485]' : ''}`}
                    strokeWidth={1.8}
                  />
                </IconButton>
                <IconButton
                  size="sm"
                  variant="ghost"
                  aria-label="Delete note"
                  onClick={() => commit(notes.filter((x) => x.id !== n.id))}
                >
                  <TrashBinMinimalisticIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * CreativeMetadata (Renders only provided fields — never invents data)
 * -------------------------------------------------------------------------- */
export interface MetadataEntry {
  label: string;
  value?: string | null;
  mono?: boolean;
}

export function CreativeMetadata({
  entries,
  columns = 2,
}: {
  entries: MetadataEntry[];
  columns?: 1 | 2 | 3;
}) {
  const present = entries.filter((e) => e.value !== undefined && e.value !== null && String(e.value).trim() !== '');
  if (present.length === 0) {
    return (
      <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
        No metadata recorded.
      </p>
    );
  }
  const colCls =
    columns === 1
      ? 'grid-cols-1'
      : columns === 3
        ? 'grid-cols-2 sm:grid-cols-3'
        : 'grid-cols-2';
  return (
    <dl className={`grid ${colCls} gap-x-4 gap-y-2.5 text-[12px]`}>
      {present.map((e) => (
        <div key={e.label} className="min-w-0">
          <dt className="text-[11px] text-[#60605E] dark:text-[#9898A3]">{e.label}</dt>
          <dd
            className={`font-semibold text-[#141416] dark:text-[#F5F5F7] truncate ${
              e.mono ? 'font-mono text-[11.5px]' : ''
            }`}
          >
            {e.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* --------------------------------------------------------------------------
 * SourceAttribution (Verified attribution — never invents source/license)
 * -------------------------------------------------------------------------- */
export interface SourceAttributionData {
  sourceUrl?: string;
  platform?: string;
  author?: string;
  license?: string;
  importDate?: string;
  attributionNote?: string;
  verified?: boolean;
}

export function SourceAttribution({ data }: { data: SourceAttributionData }) {
  const hasAny =
    data.sourceUrl || data.platform || data.author || data.license || data.importDate || data.attributionNote;

  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          <LinkIcon className="h-4 w-4" strokeWidth={1.8} />
          Source &amp; Attribution
        </span>
        <Badge tone={data.verified ? 'mint' : 'neutral'}>
          {data.verified ? 'Verified source' : 'Unverified / manual'}
        </Badge>
      </div>

      {!hasAny ? (
        <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
          No source or license information was supplied with this item.
        </p>
      ) : (
        <div className="space-y-1.5 text-[12px] text-[#60605E] dark:text-[#A4A4B0]">
          {data.platform && (
            <div className="flex items-center gap-2">
              <GlobalIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span>Platform: <strong className="font-semibold text-[#141416] dark:text-[#F5F5F7]">{data.platform}</strong></span>
            </div>
          )}
          {data.author && (
            <div className="flex items-center gap-2">
              <UserIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span>Creator: <strong className="font-semibold text-[#141416] dark:text-[#F5F5F7]">{data.author}</strong></span>
            </div>
          )}
          {data.license && (
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0 text-[#1E6A42] dark:text-[#BDE7C8]" strokeWidth={1.8} />
              <span>License: <strong className="font-semibold text-[#141416] dark:text-[#F5F5F7]">{data.license}</strong></span>
            </div>
          )}
          {data.importDate && (
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span>Imported: <span className="font-tabular text-[#141416] dark:text-[#F5F5F7]">{data.importDate}</span></span>
            </div>
          )}
          {data.attributionNote && (
            <p className="text-[11.5px] leading-relaxed pt-0.5">{data.attributionNote}</p>
          )}
          {data.sourceUrl && (
            <a
              href={data.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 pt-0.5 text-[12px] font-semibold text-[#141416] dark:text-[#F7C6EE] hover:underline"
            >
              <span>Open original reference</span>
              <ArrowRightUpIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * CreativeVersionHistory
 * -------------------------------------------------------------------------- */
export interface CreativeVersionEntry {
  id: string;
  version: string;
  date: string;
  author: string;
  summary: string;
  status: ApprovalStatus;
}

export function CreativeVersionHistory({
  entries,
  onRestore,
}: {
  entries: CreativeVersionEntry[];
  onRestore?: (entry: CreativeVersionEntry) => void;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-3">
      <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Version History</div>
      <ol className="space-y-3">
        {entries.map((ev, idx) => (
          <li key={ev.id} className="flex items-start gap-3">
            <div className="flex flex-col items-center pt-1.5 shrink-0">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  idx === 0 ? 'bg-[#E16DCE]' : 'bg-[#8E8E9B]/60'
                }`}
              />
              {idx < entries.length - 1 && (
                <span className="w-px h-8 bg-black/10 dark:bg-white/10 mt-1" />
              )}
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[12px] font-bold text-[#141416] dark:text-[#F5F5F7]">
                    {ev.version}
                  </span>
                  <ApprovalIndicator status={ev.status} />
                </div>
                <span className="text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3]">
                  {ev.date}
                </span>
              </div>
              <p className="text-[12px] text-[#60605E] dark:text-[#A4A4B0] leading-snug">{ev.summary}</p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[#78756E] dark:text-[#8E8E9B]">By {ev.author}</span>
                {onRestore && idx > 0 && (
                  <Button size="sm" variant="ghost" onClick={() => onRestore(ev)}>
                    Restore
                  </Button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * BeforeAfterComparison (Text/style or visual side-by-side comparison)
 * -------------------------------------------------------------------------- */
export function BeforeAfterComparison({
  beforeLabel = 'Current',
  afterLabel = 'Proposed',
  before,
  after,
  status = 'ai-suggested',
}: {
  beforeLabel?: string;
  afterLabel?: string;
  before: React.ReactNode;
  after: React.ReactNode;
  status?: ApprovalStatus;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          Before &amp; After
        </span>
        <ApprovalIndicator status={status} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="sq-in-card-sm bg-[#F4F4F2] dark:bg-[#111115] p-3 space-y-1.5">
          <div className="text-[11px] font-semibold text-[#60605E] dark:text-[#9898A3]">{beforeLabel}</div>
          <div className="text-[12.5px] text-[#141416] dark:text-[#F5F5F7]">{before}</div>
        </div>
        <div className="sq-in-card-sm bg-[#FDF0FA] dark:bg-[#231B24] p-3 space-y-1.5">
          <div className="text-[11px] font-semibold text-[#7A206E] dark:text-[#F7C6EE]">{afterLabel}</div>
          <div className="text-[12.5px] text-[#141416] dark:text-[#F5F5F7]">{after}</div>
        </div>
      </div>
    </div>
  );
}
