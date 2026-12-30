import React, { useMemo, useState } from 'react';
import { CheckIcon, HeartIcon as HeartBold } from '@solar-icons/react/bold';
import {
  AddCircleIcon,
  AltArrowLeftIcon,
  AltArrowRightIcon,
  CopyIcon,
  EyeIcon,
  LayersIcon,
  ListIcon,
  MinimizeIcon,
  MaximizeIcon,
  MenuDotsIcon,
  MoveToFolderIcon,
  NotesIcon,
  PaletteIcon,
  PinIcon,
  SortVerticalIcon,
  StarsMinimalisticIcon,
  TextBoldIcon,
  TransferHorizontalIcon,
  TrashBinMinimalisticIcon,
  Widget4Icon,
} from '@solar-icons/react/linear';
import { HeartIcon as HeartOutline } from '@solar-icons/react/outline';
import { Badge, EmptyState } from './DataDisplay';
import { Button, IconButton } from './Button';
import { SearchInput } from './Inputs';
import { Tabs } from './Layout';
import { DropdownMenu, Sheet } from './Overlays';
import { ColorSwatch } from './References';
import {
  ConfidenceIndicator,
  CreativeNoteItem,
  CreativeNotes,
  SourceAttribution,
  SourceAttributionData,
} from './CreativeShared';

/* --------------------------------------------------------------------------
 * Typed Creative Reference Model
 * Separates verified metadata from optional AI-generated analysis.
 * -------------------------------------------------------------------------- */
export interface ReferenceAnnotationItem {
  id: string;
  xPct: number;
  yPct: number;
  note: string;
}

export interface CreativeAnalysisData {
  extractedColors?: { name: string; hex: string }[];
  detectedFonts?: { family: string; role: string }[];
  styleTags?: string[];
  compositionNote?: string;
  patternLabel?: string;
  confidence?: number;
  insight?: string;
}

export interface CreativeReference {
  id: string;
  title: string;
  src: string;
  category: string;
  tags: string[];
  groupId?: string;
  liked?: boolean;
  cardSize?: 'sm' | 'md' | 'lg';
  source: SourceAttributionData;
  notes?: CreativeNoteItem[];
  annotations?: ReferenceAnnotationItem[];
  analysis?: CreativeAnalysisData;
}

/* --------------------------------------------------------------------------
 * ReferenceTag, ReferenceFilter, ReferenceSearch, ReferenceToolbar
 * -------------------------------------------------------------------------- */
export function ReferenceTag({
  label,
  active = false,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  if (!onClick) {
    return <Badge tone="neutral">{label}</Badge>;
  }
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`sq-btn-sm min-h-[34px] sm:min-h-0 px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
        active
          ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
          : 'btn-tactile-soft bg-white dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
      }`}
    >
      {label}
    </button>
  );
}

export function ReferenceFilter({
  tags,
  activeTag,
  onChange,
}: {
  tags: string[];
  activeTag: string;
  onChange: (tag: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Filter references"
      className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5"
    >
      <ReferenceTag label="All" active={activeTag === 'all'} onClick={() => onChange('all')} />
      {tags.map((t) => (
        <ReferenceTag key={t} label={t} active={activeTag === t} onClick={() => onChange(t)} />
      ))}
    </div>
  );
}

export function ReferenceSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return <SearchInput value={value} onChange={onChange} placeholder="Search references..." controlSize="sm" />;
}

export type ReferenceLayoutMode = 'canvas' | 'grid' | 'list';
export type ReferenceSortMode = 'newest' | 'title' | 'saved';

export function ReferenceToolbar({
  search,
  onSearch,
  layout,
  onLayout,
  sort,
  onSort,
  selectedCount,
  onGroupSelected,
  onMoveSelected,
  onCompareSelected,
  onClearSelection,
  onAdd,
}: {
  search: string;
  onSearch: (v: string) => void;
  layout: ReferenceLayoutMode;
  onLayout: (v: ReferenceLayoutMode) => void;
  sort: ReferenceSortMode;
  onSort: (v: ReferenceSortMode) => void;
  selectedCount: number;
  onGroupSelected?: () => void;
  onMoveSelected?: () => void;
  onCompareSelected?: () => void;
  onClearSelection?: () => void;
  onAdd?: () => void;
}) {
  return (
    <div className="w-full sq-topbar surface-topbar bg-[#F4F4F2] dark:bg-[#111115] p-2.5 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex-1 min-w-[180px] max-w-[300px]">
        <ReferenceSearch value={search} onChange={onSearch} />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {selectedCount > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="pink">{selectedCount} selected</Badge>
            {onCompareSelected && selectedCount >= 2 && (
              <Button size="sm" variant="pastel" leftIcon={<TransferHorizontalIcon className="h-3.5 w-3.5" />} onClick={onCompareSelected}>
                Compare
              </Button>
            )}
            {onGroupSelected && (
              <Button size="sm" variant="soft" leftIcon={<LayersIcon className="h-3.5 w-3.5" />} onClick={onGroupSelected}>
                Group
              </Button>
            )}
            {onMoveSelected && (
              <Button size="sm" variant="soft" leftIcon={<MoveToFolderIcon className="h-3.5 w-3.5" />} onClick={onMoveSelected}>
                Move
              </Button>
            )}
            {onClearSelection && (
              <Button size="sm" variant="ghost" onClick={onClearSelection}>
                Clear
              </Button>
            )}
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() =>
                onSort(sort === 'newest' ? 'title' : sort === 'title' ? 'saved' : 'newest')
              }
              className="inline-flex items-center gap-1 sq-btn-sm min-h-[36px] sm:min-h-0 px-2.5 py-1.5 text-[11.5px] font-semibold btn-tactile-soft bg-white dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
            >
              <SortVerticalIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span className="capitalize">{sort}</span>
            </button>

            <div className="inline-flex items-center sq-track surface-track bg-[#E6E6E2] dark:bg-[#0B0B0E] p-0.5 gap-0.5">
              {(
                [
                  { id: 'canvas', label: 'Board', icon: <Widget4Icon className="h-3.5 w-3.5" /> },
                  { id: 'grid', label: 'Grid', icon: <LayersIcon className="h-3.5 w-3.5" /> },
                  { id: 'list', label: 'List', icon: <ListIcon className="h-3.5 w-3.5" /> },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-label={`${m.label} view`}
                  aria-pressed={layout === m.id}
                  onClick={() => onLayout(m.id)}
                  className={`inline-flex items-center gap-1 sq-tab min-h-[32px] sm:min-h-0 px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                    layout === m.id
                      ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                      : 'text-[#60605E] dark:text-[#9898A3]'
                  }`}
                >
                  {m.icon}
                  <span className="hidden sm:inline">{m.label}</span>
                </button>
              ))}
            </div>

            {onAdd && (
              <Button size="sm" variant="pastel" leftIcon={<AddCircleIcon className="h-3.5 w-3.5" />} onClick={onAdd}>
                Add
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ReferenceList (Compact mobile-friendly list)
 * -------------------------------------------------------------------------- */
export function ReferenceList({
  items,
  selectedIds = [],
  onToggleSelect,
  onOpen,
  onToggleLike,
}: {
  items: CreativeReference[];
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onOpen?: (item: CreativeReference) => void;
  onToggleLike?: (id: string) => void;
}) {
  if (items.length === 0) {
    return <EmptyState title="No references found" description="Adjust your search or add a new visual reference." />;
  }
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-1.5 space-y-0.5">
      {items.map((item) => {
        const selected = selectedIds.includes(item.id);
        return (
          <div
            key={item.id}
            className={`flex items-center gap-3 sq-in-card-sm px-2.5 py-2 min-h-[56px] transition-colors ${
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
                aria-label={`Select ${item.title}`}
                onClick={() => onToggleSelect(item.id)}
                className={`inline-flex h-6 w-6 sm:h-5 sm:w-5 shrink-0 items-center justify-center sq-chip cursor-pointer ${
                  selected
                    ? 'bg-[#141416] dark:bg-[#F7C6EE] text-white dark:text-[#160C15]'
                    : 'bg-[#F2F2EF] dark:bg-[#23232B] border border-black/15 dark:border-white/20'
                }`}
              >
                {selected && <CheckIcon className="h-3 w-3" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpen?.(item)}
              className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
            >
              <img
                src={item.src}
                alt={item.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-11 w-14 sq-swatch object-cover bg-[#EBEBE8] dark:bg-[#1B1B22] shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{item.title}</div>
                <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] truncate">
                  {item.source.platform ?? 'Manual upload'} · {item.tags.slice(0, 2).join(', ')}
                </div>
              </div>
            </button>
            {onToggleLike && (
              <IconButton
                size="sm"
                variant="ghost"
                aria-label={item.liked ? 'Unsave reference' : 'Save reference'}
                onClick={() => onToggleLike(item.id)}
              >
                {item.liked ? <HeartBold className="h-4 w-4 text-[#E16DCE]" /> : <HeartOutline className="h-4 w-4" />}
              </IconButton>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ReferencePreview & ReferenceAnnotation
 * -------------------------------------------------------------------------- */
export function ReferenceAnnotation({
  annotations,
  onAdd,
  onRemove,
}: {
  annotations: ReferenceAnnotationItem[];
  onAdd?: (note: string) => void;
  onRemove?: (id: string) => void;
}) {
  const [draft, setDraft] = useState('');
  return (
    <div className="space-y-2.5">
      {onAdd && (
        <div className="flex items-center gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && draft.trim()) {
                onAdd(draft.trim());
                setDraft('');
              }
            }}
            placeholder="Pin an annotation note..."
            className="flex-1 min-w-0 sq-control surface-track bg-[#F4F4F2] dark:bg-[#0E0E12] px-3 py-1.5 text-[12.5px] text-[#141416] dark:text-[#F5F5F7] outline-none"
          />
          <Button
            size="sm"
            variant="soft"
            disabled={!draft.trim()}
            onClick={() => {
              onAdd(draft.trim());
              setDraft('');
            }}
          >
            Pin
          </Button>
        </div>
      )}
      {annotations.length === 0 ? (
        <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">No annotations pinned yet.</p>
      ) : (
        <ul className="space-y-1.5">
          {annotations.map((a, idx) => (
            <li key={a.id} className="flex items-start justify-between gap-2 sq-in-card-sm bg-[#F7F7F5] dark:bg-[#1B1B22] px-3 py-2 text-[12px]">
              <div className="flex items-start gap-2 min-w-0">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] text-[10.5px] font-bold font-tabular">
                  {idx + 1}
                </span>
                <span className="text-[#141416] dark:text-[#F5F5F7] break-words">{a.note}</span>
              </div>
              {onRemove && (
                <IconButton size="sm" variant="ghost" aria-label="Remove annotation" onClick={() => onRemove(a.id)}>
                  <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />
                </IconButton>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ReferencePreview({
  item,
  showAnnotations = true,
}: {
  item: CreativeReference;
  showAnnotations?: boolean;
}) {
  return (
    <div className="relative aspect-[16/10] w-full sq-media surface-media overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22]">
      <img
        src={item.src}
        alt={item.title}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
      {showAnnotations &&
        item.annotations?.map((a, idx) => (
          <span
            key={a.id}
            style={{ left: `${a.xPct}%`, top: `${a.yPct}%` }}
            title={a.note}
            className="absolute -translate-x-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F9B4ED] text-[#160C15] text-[11px] font-bold font-tabular ring-2 ring-white shadow-sm"
          >
            {idx + 1}
          </span>
        ))}
    </div>
  );
}

export function ReferenceNote({ text, timestamp }: { text: string; timestamp?: string }) {
  return (
    <div className="flex items-start gap-2 sq-in-card-sm bg-[#FDFDE6] dark:bg-[#262815] px-3 py-2 text-[12px] text-[#3F4209] dark:text-[#EDF485]">
      <NotesIcon className="h-3.5 w-3.5 mt-0.5 shrink-0" strokeWidth={1.8} />
      <div className="min-w-0">
        <p className="leading-snug">{text}</p>
        {timestamp && <span className="text-[10.5px] opacity-75">{timestamp}</span>}
      </div>
    </div>
  );
}

export function ReferenceSourceInformation({ source }: { source: SourceAttributionData }) {
  return <SourceAttribution data={source} />;
}

/* --------------------------------------------------------------------------
 * ReferenceGroup & ReferenceCollection
 * -------------------------------------------------------------------------- */
export function ReferenceGroup({
  title,
  count,
  onUngroup,
  children,
}: {
  title: string;
  count: number;
  onUngroup?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full sq-block surface-block p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <PinIcon className="h-3.5 w-3.5 text-[#60605E] dark:text-[#9898A3] shrink-0" strokeWidth={1.8} />
          <h5 className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{title}</h5>
          <Badge tone="neutral">{count}</Badge>
        </div>
        {onUngroup && (
          <Button size="sm" variant="ghost" onClick={onUngroup}>
            Ungroup
          </Button>
        )}
      </div>
      {children}
    </div>
  );
}

export function ReferenceCollection({
  name,
  count,
  covers,
  onOpen,
}: {
  name: string;
  count: number;
  covers: string[];
  onOpen?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full text-left sq-card surface-card bg-white dark:bg-[#141418] p-2.5 space-y-2 hover:bg-[#FAF9F7] dark:hover:bg-[#1B1B22] transition cursor-pointer"
    >
      <div className="grid grid-cols-3 gap-1 h-20 sq-in-card-sm overflow-hidden">
        {covers.slice(0, 3).map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover bg-[#EBEBE8] dark:bg-[#1B1B22]"
          />
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{name}</span>
        <span className="text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3] shrink-0">{count} refs</span>
      </div>
    </button>
  );
}

/* --------------------------------------------------------------------------
 * Creative Analysis Components (Explicit AI Suggested vs Verified labels)
 * -------------------------------------------------------------------------- */
export function ExtractedColorPalette({
  colors,
  onPick,
  isAiGenerated = true,
}: {
  colors?: { name: string; hex: string }[];
  onPick?: (hex: string) => void;
  isAiGenerated?: boolean;
}) {
  if (!colors || colors.length === 0) {
    return (
      <div className="sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3.5 text-[12px] text-[#60605E] dark:text-[#9898A3]">
        Color extraction has not been run for this reference yet.
      </div>
    );
  }
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          <PaletteIcon className="h-4 w-4" strokeWidth={1.8} />
          Extracted Palette
        </span>
        <Badge tone={isAiGenerated ? 'pink' : 'mint'}>
          {isAiGenerated ? 'AI Analyzed' : 'Verified'}
        </Badge>
      </div>
      <div className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-2">
        {colors.map((c) => (
          <ColorSwatch key={c.hex} name={c.name} hex={c.hex} onClick={onPick} />
        ))}
      </div>
    </div>
  );
}

export function ColorExtractionPreview({
  src,
  colors,
  onPick,
}: {
  src: string;
  colors?: { name: string; hex: string }[];
  onPick?: (hex: string) => void;
}) {
  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-[180px_1fr] gap-3 items-start">
      <div className="aspect-[4/3] w-full sq-media overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22]">
        <img src={src} alt="Color extraction source" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      </div>
      <ExtractedColorPalette colors={colors} onPick={onPick} isAiGenerated />
    </div>
  );
}

export function TypographyDetectionPreview({
  fonts,
}: {
  fonts?: { family: string; role: string }[];
}) {
  if (!fonts || fonts.length === 0) {
    return (
      <div className="sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3.5 text-[12px] text-[#60605E] dark:text-[#9898A3]">
        Typography detection is not available for this reference.
      </div>
    );
  }
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          <TextBoldIcon className="h-4 w-4" strokeWidth={1.8} />
          Detected Typography
        </span>
        <Badge tone="pink">AI Suggested</Badge>
      </div>
      <ul className="space-y-1.5">
        {fonts.map((f) => (
          <li key={f.family} className="flex items-center justify-between gap-2 text-[12px] sq-in-card-sm bg-[#F7F7F5] dark:bg-[#1B1B22] px-3 py-2">
            <span className="font-semibold text-[#141416] dark:text-[#F5F5F7]">{f.family}</span>
            <span className="text-[11px] text-[#60605E] dark:text-[#9898A3]">{f.role}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function VisualStyleTags({ tags }: { tags?: string[] }) {
  if (!tags || tags.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {tags.map((t) => (
        <Badge key={t} tone="neutral">{t}</Badge>
      ))}
    </div>
  );
}

export function CompositionAnalysis({
  note,
  patternLabel,
}: {
  note?: string;
  patternLabel?: string;
}) {
  if (!note) {
    return (
      <div className="sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] p-3.5 text-[12px] text-[#60605E] dark:text-[#9898A3]">
        Composition has not been analyzed yet.
      </div>
    );
  }
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Composition Analysis</span>
        {patternLabel && <Badge tone="blue">{patternLabel}</Badge>}
      </div>
      <p className="text-[12px] text-[#60605E] dark:text-[#A4A4B0] leading-relaxed">{note}</p>
    </div>
  );
}

export function AIInsightCard({
  insight,
  confidence,
  onDismiss,
}: {
  insight: string;
  confidence?: number;
  onDismiss?: () => void;
}) {
  return (
    <div className="w-full sq-card bg-[#FDF0FA] dark:bg-[#231B24] border border-[#F5D2EE] dark:border-[#422D45] p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#7A206E] dark:text-[#F7C6EE]">
          <StarsMinimalisticIcon className="h-4 w-4" strokeWidth={1.8} />
          AI Insight (Unverified)
        </span>
        <ConfidenceIndicator percent={confidence} />
      </div>
      <p className="text-[12.5px] text-[#141416] dark:text-[#F5F5F7] leading-relaxed">{insight}</p>
      {onDismiss && (
        <div className="pt-0.5">
          <Button size="sm" variant="ghost" onClick={onDismiss}>
            Dismiss
          </Button>
        </div>
      )}
    </div>
  );
}

export function ReferenceAnalysisResult({
  analysis,
  onPickColor,
}: {
  analysis?: CreativeAnalysisData;
  onPickColor?: (hex: string) => void;
}) {
  if (!analysis) {
    return (
      <div className="sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] p-4 text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
        No analysis has been run on this reference. Connect a creative analysis service to extract palette, typography, and composition insights.
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {analysis.insight && <AIInsightCard insight={analysis.insight} confidence={analysis.confidence} />}
      <ExtractedColorPalette colors={analysis.extractedColors} onPick={onPickColor} isAiGenerated />
      <TypographyDetectionPreview fonts={analysis.detectedFonts} />
      <CompositionAnalysis note={analysis.compositionNote} patternLabel={analysis.patternLabel} />
      {analysis.styleTags && analysis.styleTags.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11.5px] font-semibold text-[#60605E] dark:text-[#9898A3]">Style Tags</div>
          <VisualStyleTags tags={analysis.styleTags} />
        </div>
      )}
    </div>
  );
}

export function ReferenceComparison({
  left,
  right,
}: {
  left: CreativeReference;
  right: CreativeReference;
}) {
  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
      {[left, right].map((ref) => (
        <div key={ref.id} className="sq-card surface-card bg-white dark:bg-[#141418] p-3 space-y-2">
          <div className="aspect-[4/3] w-full sq-in-card-sm overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22]">
            <img src={ref.src} alt={ref.title} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          </div>
          <div className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{ref.title}</div>
          <VisualStyleTags tags={ref.tags.slice(0, 3)} />
          <div className="text-[11px] text-[#60605E] dark:text-[#9898A3]">
            Source: {ref.source.platform ?? 'Manual'} · {ref.source.verified ? 'Verified' : 'Unverified'}
          </div>
        </div>
      ))}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ReferenceDetailsPanel
 * -------------------------------------------------------------------------- */
export function ReferenceDetailsPanel({
  item,
  onAddAnnotation,
  onRemoveAnnotation,
  onPickColor,
}: {
  item: CreativeReference;
  onAddAnnotation?: (note: string) => void;
  onRemoveAnnotation?: (id: string) => void;
  onPickColor?: (hex: string) => void;
}) {
  const [tab, setTab] = useState<'details' | 'notes' | 'analysis'>('details');
  return (
    <div className="space-y-4">
      <ReferencePreview item={item} />
      <div>
        <h3 className="font-display text-[17px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{item.title}</h3>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {item.tags.map((t) => (
            <Badge key={t} tone="neutral">{t}</Badge>
          ))}
        </div>
      </div>

      <Tabs
        variant="segmented"
        size="sm"
        ariaLabel="Reference detail sections"
        value={tab}
        onChange={setTab}
        items={[
          { id: 'details', label: 'Details' },
          { id: 'notes', label: 'Notes', count: (item.notes?.length ?? 0) + (item.annotations?.length ?? 0) },
          { id: 'analysis', label: 'AI Analysis' },
        ]}
      />

      {tab === 'details' && <ReferenceSourceInformation source={item.source} />}
      {tab === 'notes' && (
        <div className="space-y-3">
          <CreativeNotes notes={item.notes ?? []} />
          <div className="sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2.5">
            <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">Pinned Annotations</div>
            <ReferenceAnnotation
              annotations={item.annotations ?? []}
              onAdd={onAddAnnotation}
              onRemove={onRemoveAnnotation}
            />
          </div>
        </div>
      )}
      {tab === 'analysis' && (
        <ReferenceAnalysisResult analysis={item.analysis} onPickColor={onPickColor} />
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * MoodboardCanvas & InspirationBoard
 * Drag-and-drop reorder + touch-friendly controls + zoom + card sizing
 * -------------------------------------------------------------------------- */
export function MoodboardCanvas({
  items,
  selectedIds,
  onToggleSelect,
  onReorder,
  onToggleSize,
  onOpen,
  onCompareWith,
  onRemove,
  onCopy,
}: {
  items: CreativeReference[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onReorder: (fromIdx: number, toIdx: number) => void;
  onToggleSize: (id: string) => void;
  onOpen: (item: CreativeReference) => void;
  onCompareWith?: (item: CreativeReference) => void;
  onRemove: (id: string) => void;
  onCopy: (item: CreativeReference) => void;
}) {
  const [zoom, setZoom] = useState(100);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  return (
    <div className="w-full sq-block surface-stage p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
          Drag cards on desktop or use arrows on touch devices to arrange.
        </span>
        <div className="inline-flex items-center gap-1.5">
          <IconButton
            size="sm"
            variant="ghost"
            aria-label="Zoom out moodboard"
            disabled={zoom <= 75}
            onClick={() => setZoom((z) => Math.max(75, z - 15))}
          >
            <MinimizeIcon className="h-3.5 w-3.5" />
          </IconButton>
          <span className="font-tabular text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] w-10 text-center">
            {zoom}%
          </span>
          <IconButton
            size="sm"
            variant="ghost"
            aria-label="Zoom in moodboard"
            disabled={zoom >= 130}
            onClick={() => setZoom((z) => Math.min(130, z + 15))}
          >
            <MaximizeIcon className="h-3.5 w-3.5" />
          </IconButton>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-start transition-[transform] origin-top-left"
          style={zoom !== 100 ? { width: `${zoom}%` } : undefined}
        >
          {items.map((item, idx) => {
            const selected = selectedIds.includes(item.id);
            const spanCls =
              item.cardSize === 'lg' ? 'sm:col-span-2' : 'col-span-1';
            return (
              <article
                key={item.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIdx !== null && dragIdx !== idx) {
                    onReorder(dragIdx, idx);
                  }
                  setDragIdx(null);
                }}
                className={`${spanCls} sq-card surface-card bg-white dark:bg-[#141418] p-2 space-y-2 transition ${
                  selected ? 'ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]' : ''
                } ${dragIdx === idx ? 'opacity-60' : ''}`}
              >
                <div className="relative aspect-[4/3] w-full sq-in-card-sm overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22]">
                  <button
                    type="button"
                    onClick={() => onOpen(item)}
                    className="block w-full h-full cursor-pointer"
                    aria-label={`Inspect ${item.title}`}
                  >
                    <img
                      src={item.src}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    aria-label={`Select ${item.title}`}
                    onClick={() => onToggleSelect(item.id)}
                    className={`absolute top-2 left-2 inline-flex h-7 w-7 sm:h-6 sm:w-6 items-center justify-center sq-chip cursor-pointer ${
                      selected
                        ? 'bg-[#141416] dark:bg-[#F7C6EE] text-white dark:text-[#160C15]'
                        : 'bg-white/90 dark:bg-[#141418]/85 border border-black/15 dark:border-white/20'
                    }`}
                  >
                    {selected && <CheckIcon className="h-3 w-3" />}
                  </button>
                </div>

                <div className="px-0.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
                      {item.title}
                    </div>
                    <div className="text-[10.5px] text-[#60605E] dark:text-[#9898A3] truncate">
                      {item.source.platform ?? 'Manual'}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <IconButton size="sm" variant="ghost" aria-label="Move left" disabled={idx === 0} onClick={() => onReorder(idx, idx - 1)}>
                      <AltArrowLeftIcon className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton size="sm" variant="ghost" aria-label="Move right" disabled={idx === items.length - 1} onClick={() => onReorder(idx, idx + 1)}>
                      <AltArrowRightIcon className="h-3.5 w-3.5" />
                    </IconButton>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1 pt-0.5 border-t border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => onToggleSize(item.id)}
                    className="text-[11px] font-semibold text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-[#F5F5F7] px-1.5 py-1 cursor-pointer"
                  >
                    {item.cardSize === 'lg' ? 'Compact' : 'Wide'}
                  </button>
                  <div className="flex items-center gap-0.5">
                    <IconButton size="sm" variant="ghost" aria-label="Copy reference" onClick={() => onCopy(item)}>
                      <CopyIcon className="h-3.5 w-3.5" />
                    </IconButton>
                    <DropdownMenu
                      align="right"
                      items={[
                        { id: 'inspect', label: 'Inspect details', icon: <EyeIcon className="h-3.5 w-3.5" />, onSelect: () => onOpen(item) },
                        ...(onCompareWith
                          ? [{ id: 'compare', label: 'Compare side-by-side', icon: <TransferHorizontalIcon className="h-3.5 w-3.5" />, onSelect: () => onCompareWith(item) }]
                          : []),
                        { id: 'size', label: item.cardSize === 'lg' ? 'Make Compact' : 'Make Wide', onSelect: () => onToggleSize(item.id) },
                        { id: 'copy', label: 'Duplicate card', icon: <CopyIcon className="h-3.5 w-3.5" />, onSelect: () => onCopy(item) },
                        { id: 'remove', label: 'Remove card', icon: <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />, danger: true, dividerBefore: true, onSelect: () => onRemove(item.id) },
                      ]}
                      trigger={
                        <button
                          type="button"
                          aria-label={`Actions for ${item.title}`}
                          className="inline-flex h-7 w-7 items-center justify-center sq-control text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer"
                        >
                          <MenuDotsIcon className="h-4 w-4" strokeWidth={1.8} />
                        </button>
                      }
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function InspirationBoard({
  title,
  initialItems,
  items: controlledItems,
  onItemsChange,
  groupIds: controlledGroupIds,
  onGroupIdsChange,
  onAddCustom,
  onCompareSelected,
  onCompareWith,
  onToast,
}: {
  title: string;
  initialItems: CreativeReference[];
  items?: CreativeReference[];
  onItemsChange?: React.Dispatch<React.SetStateAction<CreativeReference[]>>;
  groupIds?: string[];
  onGroupIdsChange?: (ids: string[]) => void;
  onAddCustom?: () => void;
  onCompareSelected?: (selected: CreativeReference[]) => void;
  onCompareWith?: (item: CreativeReference) => void;
  onToast?: (msg: string) => void;
}) {
  const [localItems, setLocalItems] = useState<CreativeReference[]>(initialItems);
  const [localGroupIds, setLocalGroupIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('all');
  const [layout, setLayout] = useState<ReferenceLayoutMode>('canvas');
  const [sort, setSort] = useState<ReferenceSortMode>('newest');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeItem, setActiveItem] = useState<CreativeReference | null>(null);

  const items = controlledItems ?? localItems;
  const setItems = onItemsChange ?? setLocalItems;
  const groupIds = controlledGroupIds ?? localGroupIds;
  const setGroupIds = onGroupIdsChange ?? setLocalGroupIds;

  const tags = useMemo(
    () => Array.from(new Set(items.flatMap((i) => i.tags))).slice(0, 6),
    [items],
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((item) => {
      const okTag = activeTag === 'all' || item.tags.includes(activeTag);
      const okQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return okTag && okQuery;
    });
    if (sort === 'title') return [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'saved') return [...list].sort((a, b) => Number(Boolean(b.liked)) - Number(Boolean(a.liked)));
    return list;
  }, [items, search, activeTag, sort]);

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleLike = (id: string) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, liked: !i.liked } : i)));

  const reorder = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= visible.length) return;
    const fromId = visible[fromIdx].id;
    const toId = visible[toIdx].id;
    setItems((prev) => {
      const copy = [...prev];
      const a = copy.findIndex((i) => i.id === fromId);
      const b = copy.findIndex((i) => i.id === toId);
      if (a < 0 || b < 0) return prev;
      const [moved] = copy.splice(a, 1);
      copy.splice(b, 0, moved);
      return copy;
    });
  };

  const currentDetail = activeItem ? items.find((i) => i.id === activeItem.id) ?? activeItem : null;

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h4 className="font-display text-[15px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h4>
          <Badge tone="neutral">{items.length} refs</Badge>
          {groupIds.length > 0 && <Badge tone="pink">1 group ({groupIds.length})</Badge>}
        </div>
      </div>

      <ReferenceToolbar
        search={search}
        onSearch={setSearch}
        layout={layout}
        onLayout={setLayout}
        sort={sort}
        onSort={setSort}
        selectedCount={selectedIds.length}
        onCompareSelected={
          onCompareSelected
            ? () => {
                const picked = items.filter((i) => selectedIds.includes(i.id));
                if (picked.length >= 2) onCompareSelected(picked);
              }
            : undefined
        }
        onGroupSelected={() => {
          setGroupIds(selectedIds);
          onToast?.(`Grouped ${selectedIds.length} references`);
          setSelectedIds([]);
        }}
        onMoveSelected={() => {
          onToast?.(`Moved ${selectedIds.length} references to "Editorial Mood"`);
          setSelectedIds([]);
        }}
        onClearSelection={() => setSelectedIds([])}
        onAdd={() => {
          if (onAddCustom) {
            onAddCustom();
            return;
          }
          const seed = items[0] ?? initialItems[0];
          if (!seed) return;
          setItems((prev) => [
            ...prev,
            {
              ...seed,
              id: `ref-${Date.now()}`,
              title: `${seed.title} (Copy)`,
              source: { verified: false, attributionNote: 'Added manually in board showcase.' },
            },
          ]);
          onToast?.('Added new reference card');
        }}
      />

      <ReferenceFilter tags={tags} activeTag={activeTag} onChange={setActiveTag} />

      {groupIds.length > 0 && (
        <ReferenceGroup
          title="Grouped References"
          count={groupIds.length}
          onUngroup={() => {
            setGroupIds([]);
            onToast?.('Ungrouped references');
          }}
        >
          <div className="flex flex-wrap gap-1.5 text-[11.5px] text-[#60605E] dark:text-[#A4A4B0]">
            {items
              .filter((i) => groupIds.includes(i.id))
              .map((i) => (
                <Badge key={i.id} tone="pink">{i.title}</Badge>
              ))}
          </div>
        </ReferenceGroup>
      )}

      {visible.length === 0 ? (
        <EmptyState title="No matching references" description="Try another tag or search keyword." />
      ) : layout === 'list' ? (
        <ReferenceList
          items={visible}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onOpen={setActiveItem}
          onToggleLike={toggleLike}
        />
      ) : layout === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {visible.map((item) => {
            const selected = selectedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`sq-card surface-card bg-white dark:bg-[#141418] p-2.5 space-y-2 ${
                  selected ? 'ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]' : ''
                }`}
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setActiveItem(item)}
                    className="block aspect-[4/3] w-full sq-in-card-sm overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22] cursor-pointer"
                  >
                    <img src={item.src} alt={item.title} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                  </button>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    aria-label={`Select ${item.title}`}
                    onClick={() => toggleSelect(item.id)}
                    className={`absolute top-2 left-2 inline-flex h-7 w-7 sm:h-6 sm:w-6 items-center justify-center sq-chip cursor-pointer ${
                      selected
                        ? 'bg-[#141416] dark:bg-[#F7C6EE] text-white dark:text-[#160C15]'
                        : 'bg-white/90 dark:bg-[#141418]/85 border border-black/15 dark:border-white/20'
                    }`}
                  >
                    {selected && <CheckIcon className="h-3 w-3" />}
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{item.title}</div>
                    <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] truncate">{item.source.platform ?? 'Manual'}</div>
                  </div>
                  <IconButton size="sm" variant="ghost" aria-label="Save reference" onClick={() => toggleLike(item.id)}>
                    {item.liked ? <HeartBold className="h-4 w-4 text-[#E16DCE]" /> : <HeartOutline className="h-4 w-4" />}
                  </IconButton>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <MoodboardCanvas
          items={visible}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onReorder={reorder}
          onToggleSize={(id) =>
            setItems((prev) =>
              prev.map((i) => (i.id === id ? { ...i, cardSize: i.cardSize === 'lg' ? 'md' : 'lg' } : i)),
            )
          }
          onOpen={setActiveItem}
          onCompareWith={onCompareWith}
          onRemove={(id) => {
            setItems((prev) => prev.filter((i) => i.id !== id));
            setSelectedIds((prev) => prev.filter((x) => x !== id));
            onToast?.('Removed reference from board');
          }}
          onCopy={(item) => {
            setItems((prev) => [
              ...prev,
              { ...item, id: `ref-copy-${Date.now().toString(36).slice(-4)}`, title: `${item.title} (Copy)` },
            ]);
            onToast?.(`Duplicated "${item.title}"`);
          }}
        />
      )}

      <Sheet
        open={Boolean(currentDetail)}
        onClose={() => setActiveItem(null)}
        title="Reference Inspector"
        description={currentDetail?.category ?? 'Creative reference details'}
      >
        {currentDetail && (
          <ReferenceDetailsPanel
            item={currentDetail}
            onAddAnnotation={(note) => {
              const ann: ReferenceAnnotationItem = {
                id: `a-${Date.now()}`,
                xPct: 35 + ((currentDetail.annotations?.length ?? 0) * 18) % 50,
                yPct: 40 + ((currentDetail.annotations?.length ?? 0) * 12) % 35,
                note,
              };
              setItems((prev) =>
                prev.map((i) =>
                  i.id === currentDetail.id
                    ? { ...i, annotations: [...(i.annotations ?? []), ann] }
                    : i,
                ),
              );
              onToast?.('Pinned annotation');
            }}
            onRemoveAnnotation={(id) =>
              setItems((prev) =>
                prev.map((i) =>
                  i.id === currentDetail.id
                    ? { ...i, annotations: (i.annotations ?? []).filter((a) => a.id !== id) }
                    : i,
                ),
              )
            }
            onPickColor={(hex) => onToast?.(`Copied ${hex}`)}
          />
        )}
      </Sheet>
    </div>
  );
}
