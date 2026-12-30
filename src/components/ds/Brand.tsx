import React, { useState } from 'react';
import {
  CheckCircleIcon,
  ClockCircleIcon,
  CloseCircleIcon,
  CopyIcon,
  DangerTriangleIcon,
  PaletteIcon,
  RulerIcon,
  ShieldCheckIcon,
  StarsMinimalisticIcon,
  TextBoldIcon,
} from '@solar-icons/react/linear';
import { Badge } from './DataDisplay';
import { Button, IconButton } from './Button';
import { TypographySpecimen } from './References';
import {
  ApprovalIndicator,
  ApprovalStatus,
  BeforeAfterComparison,
  ConfidenceIndicator,
  CreativeVersionEntry,
  CreativeVersionHistory,
} from './CreativeShared';

/* --------------------------------------------------------------------------
 * Color conversion helpers (HEX -> RGB & HSL)
 * -------------------------------------------------------------------------- */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return null;
  const n = Number.parseInt(clean, 16);
  if (Number.isNaN(n)) return null;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function hexToHslString(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return '—';
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return `${Math.round(h * 360)}° ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

/* --------------------------------------------------------------------------
 * 1. Brand Overview Components
 * -------------------------------------------------------------------------- */
export function BrandStatus({ status }: { status: ApprovalStatus }) {
  return <ApprovalIndicator status={status} />;
}

export function BrandVersion({ version }: { version: string }) {
  return <Badge tone="neutral" className="font-mono">{version}</Badge>;
}

export function BrandLastUpdated({ date }: { date: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-[11.5px] font-tabular text-[#60605E] dark:text-[#9898A3]">
      <ClockCircleIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
      <span>Updated {date}</span>
    </span>
  );
}

export function BrandIdentitySummary({
  name,
  tagline,
  voiceSummary,
}: {
  name: string;
  tagline: string;
  voiceSummary: string;
}) {
  return (
    <div className="space-y-1">
      <div className="font-display text-[17px] font-bold tracking-[-0.02em] text-[#141416] dark:text-[#F5F5F7]">
        {name}
      </div>
      <p className="text-[12.5px] font-medium text-[#3F3F3D] dark:text-[#D2D2DC]">{tagline}</p>
      <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">{voiceSummary}</p>
    </div>
  );
}

export function BrandProfile({
  name,
  tagline,
  audience,
  primaryHex = '#F7C6EE',
  secondaryHex = '#EDF485',
}: {
  name: string;
  tagline: string;
  audience: string;
  primaryHex?: string;
  secondaryHex?: string;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 flex items-center gap-3.5">
      <div className="relative h-12 w-12 shrink-0 flex items-center justify-center">
        <span style={{ backgroundColor: primaryHex }} className="h-7 w-7 sq-mini -rotate-6 block ring-1 ring-black/10" />
        <span style={{ backgroundColor: secondaryHex }} className="h-7 w-7 sq-mini rotate-6 -ml-3 block ring-1 ring-black/10" />
      </div>
      <div className="min-w-0 space-y-0.5">
        <div className="font-display text-[15px] font-bold text-[#141416] dark:text-[#F5F5F7] truncate">{name}</div>
        <div className="text-[12px] text-[#60605E] dark:text-[#9898A3] truncate">{tagline}</div>
        <div className="text-[11px] text-[#78756E] dark:text-[#8E8E9B] truncate">Audience: {audience}</div>
      </div>
    </div>
  );
}

export function BrandAssetSummary({
  stats,
}: {
  stats: { label: string; count: number }[];
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {stats.map((s) => (
        <div key={s.label} className="sq-in-block-md surface-card bg-[#F7F7F5] dark:bg-[#111115] px-3 py-2.5">
          <div className="text-[11px] text-[#60605E] dark:text-[#9898A3]">{s.label}</div>
          <div className="font-display text-[19px] font-bold font-tabular text-[#141416] dark:text-[#F5F5F7] leading-tight">
            {s.count}
          </div>
        </div>
      ))}
    </div>
  );
}

export function BrandActivity({
  events,
}: {
  events: { id: string; text: string; time: string; status?: ApprovalStatus }[];
}) {
  return (
    <ul className="space-y-2">
      {events.map((ev) => (
        <li key={ev.id} className="flex flex-wrap items-center justify-between gap-2 text-[12px] sq-in-card-sm bg-[#F7F7F5] dark:bg-[#1B1B22] px-3 py-2">
          <span className="text-[#141416] dark:text-[#F5F5F7] min-w-0">{ev.text}</span>
          <div className="flex items-center gap-2 shrink-0">
            {ev.status && <ApprovalIndicator status={ev.status} />}
            <span className="text-[11px] font-tabular text-[#60605E] dark:text-[#9898A3]">{ev.time}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function BrandOverviewCard({
  name,
  tagline,
  voiceSummary,
  version,
  updated,
  status,
  stats,
}: {
  name: string;
  tagline: string;
  voiceSummary: string;
  version: string;
  updated: string;
  status: ApprovalStatus;
  stats: { label: string; count: number }[];
}) {
  return (
    <div className="w-full sq-block surface-block p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <BrandIdentitySummary name={name} tagline={tagline} voiceSummary={voiceSummary} />
        <div className="flex flex-wrap items-center gap-2">
          <BrandStatus status={status} />
          <BrandVersion version={version} />
        </div>
      </div>
      <BrandAssetSummary stats={stats} />
      <BrandLastUpdated date={updated} />
    </div>
  );
}

/* --------------------------------------------------------------------------
 * 2. Logo Components
 * -------------------------------------------------------------------------- */
export type LogoVariantId = 'primary' | 'secondary' | 'symbol' | 'monochrome';

export function LogoMarkSvg({
  variant,
  surface = 'light',
  size = 40,
}: {
  variant: LogoVariantId;
  surface?: 'light' | 'dark';
  size?: number;
}) {
  const monoColor = surface === 'dark' ? '#F5F5F7' : '#141416';
  const fillA = variant === 'monochrome' ? monoColor : '#F7C6EE';
  const fillB = variant === 'monochrome' ? monoColor : '#EDF485';
  const opacityB = variant === 'monochrome' ? 0.55 : 0.96;

  return (
    <div className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 64 64" style={{ width: size, height: size }} aria-label="Muse Space mark">
        <rect x="10" y="14" width="28" height="28" rx="9" fill={fillA} transform="rotate(-7 24 28)" />
        <rect x="26" y="22" width="28" height="28" rx="9" fill={fillB} opacity={opacityB} transform="rotate(7 40 36)" />
      </svg>
      {variant !== 'symbol' && (
        <span
          className={`font-display font-bold tracking-[-0.03em] leading-none ${
            surface === 'dark' ? 'text-[#F5F5F7]' : 'text-[#141416]'
          } ${variant === 'secondary' ? 'text-[16px]' : 'text-[20px]'}`}
        >
          {variant === 'secondary' ? 'Muse' : 'Muse Space'}
        </span>
      )}
    </div>
  );
}

export function LogoVariantSelector({
  value,
  onChange,
}: {
  value: LogoVariantId;
  onChange: (next: LogoVariantId) => void;
}) {
  const options: { id: LogoVariantId; label: string }[] = [
    { id: 'primary', label: 'Primary' },
    { id: 'secondary', label: 'Secondary' },
    { id: 'symbol', label: 'Symbol' },
    { id: 'monochrome', label: 'Mono' },
  ];
  return (
    <div role="radiogroup" aria-label="Logo variant" className="inline-flex items-center gap-0.5 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-0.5 overflow-x-auto no-scrollbar max-w-full">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          role="radio"
          aria-checked={value === opt.id}
          onClick={() => onChange(opt.id)}
          className={`sq-tab min-h-[34px] sm:min-h-0 px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            value === opt.id
              ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
              : 'text-[#60605E] dark:text-[#A4A4B0]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function LogoPreview({
  variant = 'primary',
}: {
  variant?: LogoVariantId;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
      <div className="sq-card border border-black/10 bg-[#FAF9F6] p-6 flex flex-col items-center justify-center gap-2">
        <LogoMarkSvg variant={variant} surface="light" size={38} />
        <span className="text-[11px] font-medium text-[#60605E]">Light background</span>
      </div>
      <div className="sq-card border border-white/10 bg-[#0F0F13] p-6 flex flex-col items-center justify-center gap-2">
        <LogoMarkSvg variant={variant} surface="dark" size={38} />
        <span className="text-[11px] font-medium text-[#9898A3]">Dark background</span>
      </div>
    </div>
  );
}

export function LogoClearSpacePreview() {
  return (
    <div className="sq-card surface-card bg-white dark:bg-[#141418] p-4 flex flex-col items-center gap-2.5">
      <div className="relative p-6 border border-dashed border-[#E16DCE]/70 sq-in-card-sm bg-[#FDF0FA]/40 dark:bg-[#231B24]/40">
        <span className="absolute top-1 left-2 font-mono text-[10px] text-[#9E2E8F] dark:text-[#F7C6EE]">1×</span>
        <LogoMarkSvg variant="symbol" size={36} />
      </div>
      <span className="text-[11.5px] text-[#60605E] dark:text-[#9898A3] text-center">
        Maintain clear space equal to the mark&rsquo;s corner radius on all sides.
      </span>
    </div>
  );
}

export function LogoMinimumSizePreview() {
  return (
    <div className="sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-3">
      <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
        <RulerIcon className="h-4 w-4" strokeWidth={1.8} />
        <span>Minimum Size</span>
      </div>
      <div className="flex flex-wrap items-end gap-5">
        <div className="flex flex-col items-center gap-1">
          <LogoMarkSvg variant="symbol" size={24} />
          <span className="font-mono text-[10.5px] text-[#60605E] dark:text-[#9898A3]">24px min (digital)</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <LogoMarkSvg variant="symbol" size={18} />
          <span className="font-mono text-[10.5px] text-[#9A2C26] dark:text-[#F8B4AE]">18px (too small)</span>
        </div>
      </div>
    </div>
  );
}

export function IncorrectLogoUsageExamples() {
  const examples = [
    { label: 'Do not stretch', cls: 'scale-x-125 scale-y-75' },
    { label: 'Do not rotate', cls: 'rotate-[22deg]' },
    { label: 'Do not lower contrast', cls: 'opacity-25' },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
      {examples.map((ex) => (
        <div key={ex.label} className="sq-card bg-[#FDF1F0] dark:bg-[#2A181A] border border-[#F5CEC9] dark:border-[#492528] p-3.5 flex flex-col items-center gap-2 text-center">
          <div className={`transition ${ex.cls}`}>
            <LogoMarkSvg variant="symbol" size={30} />
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A2C26] dark:text-[#F8B4AE]">
            <CloseCircleIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
            {ex.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function LogoUsageRules({ rules }: { rules: string[] }) {
  return (
    <ul className="sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2 text-[12px] text-[#3F3F3D] dark:text-[#C8C8D4]">
      {rules.map((r) => (
        <li key={r} className="flex items-start gap-2">
          <CheckCircleIcon className="h-4 w-4 text-[#1E6A42] dark:text-[#BDE7C8] shrink-0 mt-0.5" strokeWidth={1.8} />
          <span>{r}</span>
        </li>
      ))}
    </ul>
  );
}

/* --------------------------------------------------------------------------
 * 3. Brand Color System Components
 * -------------------------------------------------------------------------- */
export type BrandColorRole = 'primary' | 'secondary' | 'accent' | 'neutral' | 'semantic';

export interface BrandColorSpec {
  id: string;
  token: string;
  name: string;
  hex: string;
  role: BrandColorRole;
  usage: string;
}

export function BrandColorToken({
  spec,
  onCopy,
}: {
  spec: BrandColorSpec;
  onCopy?: (hex: string) => void;
}) {
  const rgb = hexToRgb(spec.hex);
  const rgbText = rgb ? `${rgb.r}, ${rgb.g}, ${rgb.b}` : '—';
  const hslText = hexToHslString(spec.hex);

  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3 space-y-2">
      <div className="flex items-center gap-3">
        <span
          style={{ backgroundColor: spec.hex }}
          className="h-12 w-12 shrink-0 sq-swatch border border-black/10 dark:border-white/10"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{spec.name}</span>
            <Badge tone="neutral">{spec.role}</Badge>
          </div>
          <div className="font-mono text-[11px] text-[#60605E] dark:text-[#9898A3] truncate">{spec.token}</div>
        </div>
        <IconButton
          size="sm"
          variant="ghost"
          aria-label={`Copy ${spec.hex}`}
          onClick={() => {
            try {
              navigator.clipboard?.writeText(spec.hex);
            } catch {
              // ignore iframe restrictions
            }
            onCopy?.(spec.hex);
          }}
        >
          <CopyIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
        </IconButton>
      </div>
      <div className="grid grid-cols-3 gap-1.5 text-[10.5px] font-mono text-[#60605E] dark:text-[#9898A3] sq-in-card-sm bg-[#F7F7F5] dark:bg-[#111115] px-2.5 py-1.5">
        <span className="truncate">{spec.hex}</span>
        <span className="truncate">rgb({rgbText})</span>
        <span className="truncate">hsl({hslText})</span>
      </div>
      <p className="text-[11.5px] text-[#60605E] dark:text-[#A4A4B0] leading-snug">{spec.usage}</p>
    </div>
  );
}

export function BrandColorPalette({
  colors,
  onCopy,
}: {
  colors: BrandColorSpec[];
  onCopy?: (hex: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 w-full">
      {colors.map((c) => (
        <BrandColorToken key={c.id} spec={c} onCopy={onCopy} />
      ))}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * 4. Brand Typography System
 * -------------------------------------------------------------------------- */
export function FontWeightSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (w: number) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Font weight" className="inline-flex items-center gap-0.5 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-0.5">
      {[400, 500, 600, 700].map((w) => (
        <button
          key={w}
          type="button"
          role="radio"
          aria-checked={value === w}
          onClick={() => onChange(w)}
          className={`sq-tab min-h-[32px] sm:min-h-0 px-2.5 py-1 text-[11.5px] font-tabular font-semibold cursor-pointer ${
            value === w
              ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
              : 'text-[#60605E] dark:text-[#A4A4B0]'
          }`}
        >
          {w}
        </button>
      ))}
    </div>
  );
}

export function FontFamilyCard({
  family,
  role,
  sample,
}: {
  family: string;
  role: string;
  sample: string;
}) {
  const [weight, setWeight] = useState(600);
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
            <TextBoldIcon className="h-4 w-4" strokeWidth={1.8} />
            {family}
          </div>
          <div className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">{role}</div>
        </div>
        <FontWeightSelector value={weight} onChange={setWeight} />
      </div>
      <div
        style={{ fontWeight: weight }}
        className="font-display text-[22px] sm:text-[26px] tracking-[-0.02em] text-[#141416] dark:text-[#F5F5F7] leading-tight"
      >
        {sample}
      </div>
    </div>
  );
}

export function TypographyScale() {
  return (
    <div className="space-y-2.5 w-full">
      <TypographySpecimen label="Display" spec="28px · 700 · -0.025em" sample="Crafted for calm creativity" className="text-[28px] font-bold" />
      <TypographySpecimen label="Heading" spec="18px · 600 · -0.015em" sample="Workspace & Library Systems" className="text-[18px] font-semibold" />
      <TypographySpecimen label="Body" spec="13.5px · 400 · 1.55" sample="Soft, readable studio copy designed for long editing sessions without fatigue." className="text-[13.5px] font-normal font-sans" />
    </div>
  );
}

export function LineHeightAndTrackingPreview() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
      <div className="sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-[#60605E] dark:text-[#9898A3]">
          <span className="font-semibold">Line height</span>
          <span className="font-mono">1.55 body / 1.15 display</span>
        </div>
        <p className="text-[12.5px] leading-[1.55] text-[#141416] dark:text-[#E8E8EE]">
          Generous vertical rhythm keeps paragraphs airy across phones and wide studio monitors.
        </p>
      </div>
      <div className="sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-[#60605E] dark:text-[#9898A3]">
          <span className="font-semibold">Letter spacing</span>
          <span className="font-mono">-0.025em display / 0 body</span>
        </div>
        <p className="font-display text-[17px] font-bold tracking-[-0.025em] text-[#141416] dark:text-[#F5F5F7]">
          Tight, balanced display tracking
        </p>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * 5. Brand Guidelines & Do / Don't
 * -------------------------------------------------------------------------- */
export function GuidelineCard({
  title,
  body,
  tag,
}: {
  title: string;
  body: string;
  tag?: string;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <h5 className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h5>
        {tag && <Badge tone="neutral">{tag}</Badge>}
      </div>
      <p className="text-[12px] text-[#60605E] dark:text-[#A4A4B0] leading-relaxed">{body}</p>
    </div>
  );
}

export function BrandDoDont({
  doText,
  dontText,
}: {
  doText: string;
  dontText: string;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
      <div className="sq-card bg-[#ECF8EF] dark:bg-[#16251C] border border-[#CDEBD5] dark:border-[#244230] p-3.5 space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#1E6A42] dark:text-[#BDE7C8]">
          <CheckCircleIcon className="h-4 w-4" strokeWidth={1.8} />
          Do
        </div>
        <p className="text-[12.5px] text-[#134227] dark:text-[#D1F2DA] leading-snug">{doText}</p>
      </div>
      <div className="sq-card bg-[#FDF1F0] dark:bg-[#2A181A] border border-[#F5CEC9] dark:border-[#492528] p-3.5 space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#9A2C26] dark:text-[#F8B4AE]">
          <CloseCircleIcon className="h-4 w-4" strokeWidth={1.8} />
          Don&rsquo;t
        </div>
        <p className="text-[12.5px] text-[#6E1C18] dark:text-[#FBD2CE] leading-snug">{dontText}</p>
      </div>
    </div>
  );
}

export function BrandRuleCard({
  title,
  explanation,
  status = 'approved',
}: {
  title: string;
  explanation: string;
  status?: ApprovalStatus;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          <ShieldCheckIcon className="h-4 w-4" strokeWidth={1.8} />
          {title}
        </span>
        <ApprovalIndicator status={status} />
      </div>
      <p className="text-[12px] text-[#60605E] dark:text-[#A4A4B0] leading-relaxed">{explanation}</p>
    </div>
  );
}

export function BrandGuidelineSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2.5 w-full">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
        <PaletteIcon className="h-4 w-4 text-[#60605E] dark:text-[#9898A3]" strokeWidth={1.8} />
        <span>{title}</span>
      </div>
      {children}
    </section>
  );
}

/* --------------------------------------------------------------------------
 * 6. Brand Consistency & AI Review (Strict review / approval workflow)
 * -------------------------------------------------------------------------- */
export function BrandComplianceIndicator({
  score,
  label = 'Brand alignment',
}: {
  score: number;
  label?: string;
}) {
  const tone = score >= 85 ? 'mint' : score >= 65 ? 'yellow' : 'danger';
  return (
    <Badge tone={tone} className="gap-1 font-tabular">
      <ShieldCheckIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
      <span>{label}: {Math.round(score)}%</span>
    </Badge>
  );
}

export function BrandIssueCard({
  title,
  detail,
  suggestion,
  severity = 'warning',
  confidence,
  status = 'ai-suggested',
  onApprove,
  onReject,
}: {
  title: string;
  detail: string;
  suggestion: string;
  severity?: 'warning' | 'violation';
  confidence?: number;
  status?: ApprovalStatus;
  onApprove?: () => void;
  onReject?: () => void;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {severity === 'violation' ? (
            <CloseCircleIcon className="h-4 w-4 text-[#C9443C] shrink-0" strokeWidth={1.8} />
          ) : (
            <DangerTriangleIcon className="h-4 w-4 text-[#E39A58] shrink-0" strokeWidth={1.8} />
          )}
          <span className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</span>
        </div>
        <ApprovalIndicator status={status} />
      </div>
      <p className="text-[12px] text-[#60605E] dark:text-[#A4A4B0] leading-snug">{detail}</p>
      <div className="sq-in-card-sm bg-[#FDF0FA] dark:bg-[#231B24] px-3 py-2 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A206E] dark:text-[#F7C6EE]">
            <StarsMinimalisticIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
            AI Improvement Suggestion
          </span>
          <ConfidenceIndicator percent={confidence} />
        </div>
        <p className="text-[12px] text-[#141416] dark:text-[#F5F5F7]">{suggestion}</p>
      </div>
      {status === 'ai-suggested' || status === 'pending-review' ? (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {onApprove && (
            <Button size="sm" variant="pastel" onClick={onApprove}>
              Approve change
            </Button>
          )}
          {onReject && (
            <Button size="sm" variant="ghost" onClick={onReject}>
              Reject
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}

export function BrandConsistencyResult({
  score,
  checkedCount,
  issues,
  onApproveIssue,
  onRejectIssue,
}: {
  score: number;
  checkedCount: number;
  issues: {
    id: string;
    title: string;
    detail: string;
    suggestion: string;
    confidence?: number;
    status: ApprovalStatus;
  }[];
  onApproveIssue: (id: string) => void;
  onRejectIssue: (id: string) => void;
}) {
  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 sq-card surface-card bg-[#F7F7F5] dark:bg-[#111115] px-4 py-3">
        <span className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
          Checked <strong className="font-semibold text-[#141416] dark:text-[#F5F5F7] font-tabular">{checkedCount}</strong> active brand rules
        </span>
        <BrandComplianceIndicator score={score} />
      </div>
      {issues.map((issue) => (
        <BrandIssueCard
          key={issue.id}
          title={issue.title}
          detail={issue.detail}
          suggestion={issue.suggestion}
          confidence={issue.confidence}
          status={issue.status}
          onApprove={() => onApproveIssue(issue.id)}
          onReject={() => onRejectIssue(issue.id)}
        />
      ))}
    </div>
  );
}

export function ApprovalRequest({
  title,
  summary,
  status,
  onApprove,
  onReject,
}: {
  title: string;
  summary: string;
  status: ApprovalStatus;
  onApprove?: () => void;
  onReject?: () => void;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</span>
        <ApprovalIndicator status={status} />
      </div>
      <p className="text-[12px] text-[#60605E] dark:text-[#A4A4B0] leading-snug">{summary}</p>
      {status === 'pending-review' && (
        <div className="flex flex-wrap gap-2">
          {onApprove && <Button size="sm" variant="pastel" onClick={onApprove}>Approve</Button>}
          {onReject && <Button size="sm" variant="ghost" onClick={onReject}>Decline</Button>}
        </div>
      )}
    </div>
  );
}

export function BrandBeforeAfterPreview({
  before,
  after,
  status = 'ai-suggested',
}: {
  before: React.ReactNode;
  after: React.ReactNode;
  status?: ApprovalStatus;
}) {
  return <BeforeAfterComparison before={before} after={after} status={status} />;
}

export function BrandVersionHistory({
  entries,
  onRestore,
}: {
  entries: CreativeVersionEntry[];
  onRestore?: (entry: CreativeVersionEntry) => void;
}) {
  return <CreativeVersionHistory entries={entries} onRestore={onRestore} />;
}
