import React, { useEffect, useRef, useState } from 'react';
import {
  AltArrowDownIcon,
  DangerTriangleIcon,
  InboxIcon,
  RefreshIcon,
} from '@solar-icons/react/linear';

/* --------------------------------------------------------------------------
 * Card
 * -------------------------------------------------------------------------- */
export interface CardProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  padding?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
  className?: string;
}

export function Card({
  title,
  description,
  action,
  padding = 'md',
  interactive = false,
  onClick,
  children,
  className = '',
}: CardProps) {
  const pad = padding === 'sm' ? 'p-3.5' : padding === 'lg' ? 'p-6' : 'p-5';
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`sq-block surface-block ${pad} flex flex-col gap-3 ${
        interactive || onClick
          ? 'cursor-pointer hover:bg-[#FAF9F7] dark:hover:bg-[#191920] active:scale-[0.992] transition-[background-color,transform] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C6EE]'
          : ''
      } ${className}`}
    >
      {(title || description || action) && (
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h4 className="font-display text-[14.5px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
                {title}
              </h4>
            )}
            {description && (
              <p className="mt-0.5 text-[12px] text-[#60605E] dark:text-[#9898A3] leading-snug">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * List & ListItem
 * -------------------------------------------------------------------------- */
export function List({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`sq-card surface-card bg-white dark:bg-[#141418] p-1.5 space-y-0.5 ${className}`}>
      {children}
    </div>
  );
}

export interface ListItemProps {
  title: string;
  subtitle?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}

export function ListItem({ title, subtitle, leading, trailing, active = false, onClick }: ListItemProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full flex items-center justify-between gap-3 sq-in-card-sm px-3 py-2 text-left transition-colors ${
        onClick ? 'cursor-pointer' : ''
      } ${
        active
          ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-semibold'
          : 'text-[#141416] dark:text-[#F5F5F7] hover:bg-[#F4F4F2] dark:hover:bg-[#1E1E25]'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {leading && <span className="shrink-0">{leading}</span>}
        <div className="min-w-0">
          <div className="text-[13px] leading-snug truncate">{title}</div>
          {subtitle && (
            <div className={`text-[11.5px] truncate ${active ? 'text-[#160C15]/70' : 'text-[#60605E] dark:text-[#9898A3]'}`}>
              {subtitle}
            </div>
          )}
        </div>
      </div>
      {trailing && <div className="shrink-0 text-[11.5px] font-tabular">{trailing}</div>}
    </Tag>
  );
}

/* --------------------------------------------------------------------------
 * Grid
 * -------------------------------------------------------------------------- */
export function Grid({
  cols = 3,
  gap = 'md',
  children,
  className = '',
}: {
  cols?: 2 | 3 | 4;
  gap?: 'sm' | 'md';
  children: React.ReactNode;
  className?: string;
}) {
  const colCls =
    cols === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : cols === 4
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
  return <div className={`grid ${colCls} ${gap === 'sm' ? 'gap-2.5' : 'gap-3.5'} ${className}`}>{children}</div>;
}

/* --------------------------------------------------------------------------
 * Table
 * -------------------------------------------------------------------------- */
export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

export interface TableProps<T extends { id: string }> {
  columns: TableColumn<T>[];
  rows: T[];
  onRowClick?: (row: T) => void;
  className?: string;
}

export function Table<T extends { id: string }>({ columns, rows, onRowClick, className = '' }: TableProps<T>) {
  return (
    <div className={`w-full overflow-x-auto sq-card surface-card bg-white dark:bg-[#141418] ${className}`}>
      <table className="w-full text-left border-collapse text-[12.5px]">
        <thead>
          <tr className="surface-divider-b">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-2.5 text-[11.5px] font-semibold text-[#60605E] dark:text-[#9898A3] whitespace-nowrap ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="surface-divide-y">
          {rows.map((row) => (
            <tr
              key={row.id}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`${
                onRowClick ? 'cursor-pointer hover:bg-[#F7F7F5] dark:hover:bg-[#1B1B22]' : ''
              } transition-colors`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-2.5 text-[#141416] dark:text-[#E8E8EE] whitespace-nowrap ${
                    col.align === 'right' ? 'text-right font-tabular' : 'text-left'
                  }`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Badge
 * -------------------------------------------------------------------------- */
export type BadgeTone = 'neutral' | 'yellow' | 'pink' | 'mint' | 'blue' | 'peach' | 'danger' | 'dark';

const BADGE_MAP: Record<BadgeTone, string> = {
  neutral: 'bg-[#ECECE8] dark:bg-[#22222A] text-[#4E4E4B] dark:text-[#C8C8D4]',
  yellow: 'bg-[#EAF468] dark:bg-[#EDF485] text-[#141410]',
  pink: 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]',
  mint: 'bg-[#BDE7C8] text-[#122618]',
  blue: 'bg-[#B0E0F7] text-[#102530]',
  peach: 'bg-[#FCD5B5] text-[#2B1A0D]',
  danger: 'bg-[#FCE8E6] dark:bg-[#3A1E20] text-[#9A2C26] dark:text-[#F8B4AE]',
  dark: 'bg-black/75 text-white',
};

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center sq-chip px-2 py-0.5 text-[11px] font-semibold leading-none whitespace-nowrap font-tabular ${BADGE_MAP[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/* --------------------------------------------------------------------------
 * Avatar
 * -------------------------------------------------------------------------- */
export interface AvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  shape?: 'round' | 'squircle';
  tint?: string;
}

export function Avatar({ name, src, size = 'md', shape = 'squircle', tint = '#F7C6EE' }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const dim = size === 'sm' ? 'h-7 w-7 text-[10.5px]' : size === 'lg' ? 'h-11 w-11 text-[14px]' : 'h-9 w-9 text-[12px]';
  const radius = shape === 'round' ? 'rounded-full' : 'sq-control';
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dim} ${radius} object-cover shrink-0 ring-1 ring-black/[0.08] dark:ring-white/10`}
      />
    );
  }

  return (
    <span
      aria-label={name}
      style={{ backgroundColor: tint }}
      className={`inline-flex items-center justify-center shrink-0 font-display font-bold text-[#141416] ${dim} ${radius}`}
    >
      {initials || '?'}
    </span>
  );
}

/* --------------------------------------------------------------------------
 * Tooltip
 * -------------------------------------------------------------------------- */
export function Tooltip({
  content,
  children,
}: {
  content: string;
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 whitespace-nowrap sq-chip bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#121216] px-2.5 py-1 text-[11px] font-medium shadow-md"
        >
          {content}
        </span>
      )}
    </span>
  );
}

/* --------------------------------------------------------------------------
 * Popover
 * -------------------------------------------------------------------------- */
export function Popover({
  trigger,
  children,
  align = 'left',
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'left' | 'right';
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative inline-flex">
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div
          className={`absolute top-full mt-2 z-40 min-w-[220px] sq-card surface-card bg-white dark:bg-[#18181F] p-3.5 shadow-[0_8px_24px_rgba(20,20,22,0.09)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.48)] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Accordion
 * -------------------------------------------------------------------------- */
export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export function Accordion({ items, defaultOpenId }: { items: AccordionItem[]; defaultOpenId?: string }) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] surface-divide-y overflow-hidden">
      {items.map((item) => {
        const expanded = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpenId(expanded ? null : item.id)}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] hover:bg-[#F7F7F5] dark:hover:bg-[#1B1B22] cursor-pointer transition-colors"
            >
              <span>{item.title}</span>
              <AltArrowDownIcon
                className={`h-4 w-4 text-[#60605E] dark:text-[#9898A3] shrink-0 transition-transform duration-150 ${
                  expanded ? 'rotate-180' : ''
                }`}
                strokeWidth={1.8}
              />
            </button>
            {expanded && (
              <div className="px-4 pb-3.5 text-[12.5px] leading-relaxed text-[#60605E] dark:text-[#A4A4B0]">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ProgressBar & ProgressRing
 * -------------------------------------------------------------------------- */
export function ProgressBar({
  value,
  label,
  tone = 'pink',
}: {
  value: number;
  label?: string;
  tone?: 'pink' | 'yellow' | 'mint' | 'dark';
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fill =
    tone === 'yellow'
      ? 'bg-[#E5EF56] dark:bg-[#EDF485]'
      : tone === 'mint'
        ? 'bg-[#8FD9A4] dark:bg-[#BDE7C8]'
        : tone === 'dark'
          ? 'bg-[#141416] dark:bg-[#F5F5F7]'
          : 'bg-[#F5A8E8] dark:bg-[#F7C6EE]';
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-[#141416] dark:text-[#E8E8EE]">{label}</span>
          <span className="font-tabular text-[#60605E] dark:text-[#9898A3]">{Math.round(clamped)}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full h-2 rounded-full bg-[#E6E6E1] dark:bg-[#23232C] overflow-hidden"
      >
        <div className={`h-full rounded-full transition-[width] duration-200 ${fill}`} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}

export function ProgressRing({
  value,
  size = 56,
  strokeWidth = 5,
  color = '#F7C6EE',
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-[#E6E6E1] dark:text-[#23232C]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-200"
        />
      </svg>
      <span className="absolute font-tabular text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Skeleton
 * -------------------------------------------------------------------------- */
export function Skeleton({ className = 'h-4 w-full' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse sq-chip bg-[#E5E5E0] dark:bg-[#22222B] ${className}`}
    />
  );
}

/* --------------------------------------------------------------------------
 * EmptyState & ErrorState
 * -------------------------------------------------------------------------- */
export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-6 flex flex-col items-center justify-center text-center gap-2.5">
      <span className="inline-flex h-10 w-10 items-center justify-center sq-control bg-[#F2F2EF] dark:bg-[#1F1F28] text-[#60605E] dark:text-[#9898A3]">
        {icon ?? <InboxIcon className="h-5 w-5" strokeWidth={1.7} />}
      </span>
      <div className="space-y-0.5 max-w-xs">
        <h4 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h4>
        <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  onRetry,
}: {
  title: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="w-full sq-card bg-[#FDF1F0] dark:bg-[#261618] border border-[#F2C9C6] dark:border-[#492528] p-5 flex flex-col items-center justify-center text-center gap-2.5"
    >
      <span className="inline-flex h-10 w-10 items-center justify-center sq-control bg-[#FCE2E0] dark:bg-[#3A1E20] text-[#9A2C26] dark:text-[#F8B4AE]">
        <DangerTriangleIcon className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <div className="space-y-0.5 max-w-xs">
        <h4 className="font-display text-[14px] font-semibold text-[#7A201B] dark:text-[#F9D0CC]">{title}</h4>
        <p className="text-[12px] text-[#913D38] dark:text-[#E5A7A2]">{description}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 btn-tactile-soft inline-flex items-center gap-1.5 sq-btn-sm bg-white dark:bg-[#331B1D] px-3 py-1.5 text-[12px] font-semibold text-[#7A201B] dark:text-[#F9D0CC] cursor-pointer"
        >
          <RefreshIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>Try again</span>
        </button>
      )}
    </div>
  );
}
