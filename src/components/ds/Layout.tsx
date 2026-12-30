import React, { useRef, useState } from 'react';
import { AltArrowRightIcon } from '@solar-icons/react/linear';

/* --------------------------------------------------------------------------
 * WorkspaceContainer
 * -------------------------------------------------------------------------- */
export interface WorkspaceContainerProps {
  children: React.ReactNode;
  padding?: 'sm' | 'md' | 'lg';
  tone?: 'block' | 'stage' | 'inspector';
  className?: string;
}

const PAD_MAP = {
  sm: 'p-3.5',
  md: 'p-5',
  lg: 'p-6 sm:p-8',
};

const TONE_MAP = {
  block: 'sq-block surface-block',
  stage: 'sq-block surface-stage',
  inspector: 'sq-inspector surface-inspector',
};

export function WorkspaceContainer({
  children,
  padding = 'md',
  tone = 'block',
  className = '',
}: WorkspaceContainerProps) {
  return <div className={`${TONE_MAP[tone]} ${PAD_MAP[padding]} ${className}`}>{children}</div>;
}

/* --------------------------------------------------------------------------
 * Toolbar
 * -------------------------------------------------------------------------- */
export interface ToolbarProps {
  left?: React.ReactNode;
  center?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}

export function Toolbar({ left, center, right, className = '' }: ToolbarProps) {
  return (
    <div
      role="toolbar"
      className={`min-h-[48px] sq-topbar surface-block px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5 ${className}`}
    >
      <div className="flex items-center gap-2 min-w-0">{left}</div>
      {center && <div className="flex items-center gap-2">{center}</div>}
      <div className="flex items-center gap-2 shrink-0">{right}</div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Tabs & TabItem (Matches existing concentric segmented switcher)
 * -------------------------------------------------------------------------- */
export interface TabItemOption<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface TabsProps<T extends string = string> {
  items: TabItemOption<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: 'segmented' | 'underline';
  size?: 'sm' | 'md';
  ariaLabel?: string;
  className?: string;
}

export interface TabItemProps {
  label: string;
  active: boolean;
  onClick: () => void;
  count?: number;
  disabled?: boolean;
  icon?: React.ReactNode;
  variant?: 'segmented' | 'underline';
  size?: 'sm' | 'md';
}

export function TabItem({
  label,
  active,
  onClick,
  count,
  disabled = false,
  icon,
  variant = 'segmented',
  size = 'md',
}: TabItemProps) {
  if (variant === 'underline') {
    return (
      <button
        type="button"
        role="tab"
        aria-selected={active}
        disabled={disabled}
        onClick={onClick}
        className={`relative inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer pb-2.5 pt-1 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C6EE] disabled:opacity-40 disabled:cursor-not-allowed ${
          active
            ? 'font-semibold text-[#141416] dark:text-[#F5F5F7]'
            : 'font-medium text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
        }`}
      >
        {icon && <span className="inline-flex shrink-0">{icon}</span>}
        <span>{label}</span>
        {typeof count === 'number' && (
          <span className="font-tabular text-[11px] text-[#60605E] dark:text-[#9898A3]">{count}</span>
        )}
        {active && (
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#141416] dark:bg-[#F7C6EE]"
          />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      disabled={disabled}
      onClick={onClick}
      className={`h-full inline-flex items-center justify-center gap-1.5 sq-tab whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416]/30 dark:focus-visible:ring-[#F7C6EE]/60 disabled:opacity-40 disabled:cursor-not-allowed ${
        size === 'sm' ? 'px-3.5 text-[12px]' : 'px-4.5 text-[13px]'
      } ${
        active
          ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold'
          : 'text-[#5A5A57] dark:text-[#D8D8E0] font-medium hover:bg-black/[0.045] dark:hover:bg-white/[0.08] hover:text-[#141416] dark:hover:text-white transition-colors duration-140'
      }`}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span>{label}</span>
      {typeof count === 'number' && (
        <span
          className={`inline-flex min-w-[17px] h-[17px] items-center justify-center sq-chip px-1 text-[10px] font-bold leading-none font-tabular ${
            active ? 'bg-[#141416]/15 text-[#141416]' : 'bg-[#F9B4ED] dark:bg-[#F7C6EE]/90 text-[#141416]'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  variant = 'segmented',
  size = 'md',
  ariaLabel = 'Tabs',
  className = '',
}: TabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={`flex items-center gap-5 surface-divider-b overflow-x-auto no-scrollbar max-w-full ${className}`}
      >
        {items.map((item) => (
          <TabItem
            key={item.id}
            label={item.label}
            count={item.count}
            icon={item.icon}
            disabled={item.disabled}
            active={value === item.id}
            variant="underline"
            size={size}
            onClick={() => onChange(item.id)}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex max-w-full overflow-x-auto no-scrollbar items-center gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-[3px] ${
        size === 'sm' ? 'h-[40px] sm:h-[36px]' : 'h-[44px] sm:h-[42px]'
      } ${className}`}
    >
      {items.map((item) => (
        <TabItem
          key={item.id}
          label={item.label}
          count={item.count}
          icon={item.icon}
          disabled={item.disabled}
          active={value === item.id}
          variant="segmented"
          size={size}
          onClick={() => onChange(item.id)}
        />
      ))}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * SplitView & ResizablePanel
 * -------------------------------------------------------------------------- */
export interface SplitViewProps {
  left: React.ReactNode;
  right: React.ReactNode;
  ratio?: '1/2' | '1/3' | '2/3';
  gap?: 'sm' | 'md';
  className?: string;
}

export function SplitView({ left, right, ratio = '1/2', gap = 'md', className = '' }: SplitViewProps) {
  const cols =
    ratio === '1/3'
      ? 'grid-cols-1 md:grid-cols-[1fr_2fr]'
      : ratio === '2/3'
        ? 'grid-cols-1 md:grid-cols-[2fr_1fr]'
        : 'grid-cols-1 md:grid-cols-2';
  return <div className={`grid ${cols} ${gap === 'sm' ? 'gap-2.5' : 'gap-3'} items-stretch ${className}`}>{left}{right}</div>;
}

export interface ResizablePanelProps {
  left: React.ReactNode;
  right: React.ReactNode;
  initialLeftPercent?: number;
  minPercent?: number;
  maxPercent?: number;
  className?: string;
}

export function ResizablePanel({
  left,
  right,
  initialLeftPercent = 42,
  minPercent = 24,
  maxPercent = 76,
  className = '',
}: ResizablePanelProps) {
  const [pct, setPct] = useState(initialLeftPercent);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const updateFromClientX = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPct(Math.max(minPercent, Math.min(maxPercent, raw)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => setDragging(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPct((p) => Math.max(minPercent, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPct((p) => Math.min(maxPercent, p + 4));
    }
  };

  return (
    <div
      ref={containerRef}
      className={`flex flex-col sm:flex-row w-full min-h-[140px] gap-1.5 sm:gap-0 items-stretch select-none ${className}`}
    >
      <div
        style={{ flexBasis: `${pct}%` }}
        className="min-w-0 sq-in-block-md surface-card bg-white dark:bg-[#141418] p-3.5 overflow-hidden"
      >
        {left}
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={minPercent}
        aria-valuemax={maxPercent}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={handleKeyDown}
        title="Drag or use arrow keys to resize"
        className="hidden sm:flex w-3 shrink-0 items-center justify-center cursor-col-resize group focus-visible:outline-none"
      >
        <span
          className={`h-8 w-[3px] rounded-full transition-colors ${
            dragging
              ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE]'
              : 'bg-[#D6D6D0] dark:bg-[#32323D] group-hover:bg-[#141416]/45 dark:group-hover:bg-[#F7C6EE]/65 group-focus-visible:bg-[#F7C6EE]'
          }`}
        />
      </div>

      <div className="flex-1 min-w-0 sq-in-block-md surface-card bg-white dark:bg-[#141418] p-3.5 overflow-hidden">
        {right}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ScrollArea
 * -------------------------------------------------------------------------- */
export interface ScrollAreaProps {
  children: React.ReactNode;
  maxHeight?: string;
  className?: string;
}

export function ScrollArea({ children, maxHeight = 'max-h-[180px]', className = '' }: ScrollAreaProps) {
  return <div className={`overflow-y-auto scroll-adaptive pr-1.5 ${maxHeight} ${className}`}>{children}</div>;
}

/* --------------------------------------------------------------------------
 * Breadcrumb
 * -------------------------------------------------------------------------- */
export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className = '' }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-[12.5px] ${className}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <AltArrowRightIcon
                className="h-3.5 w-3.5 text-[#9A9A95] dark:text-[#666672] shrink-0"
                strokeWidth={1.8}
              />
            )}
            {isLast || !item.onClick ? (
              <span
                aria-current={isLast ? 'page' : undefined}
                className={
                  isLast
                    ? 'font-semibold text-[#141416] dark:text-[#F5F5F7]'
                    : 'text-[#60605E] dark:text-[#9898A3]'
                }
              >
                {item.label}
              </span>
            ) : (
              <button
                type="button"
                onClick={item.onClick}
                className="text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C6EE] sq-mini px-1 -mx-1"
              >
                {item.label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

/* --------------------------------------------------------------------------
 * Divider
 * -------------------------------------------------------------------------- */
export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  label?: string;
  className?: string;
}

export function Divider({ orientation = 'horizontal', label, className = '' }: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        className={`inline-block w-px self-stretch min-h-[16px] bg-black/[0.08] dark:bg-white/[0.09] ${className}`}
      />
    );
  }
  if (label) {
    return (
      <div role="separator" className={`flex items-center gap-3 w-full ${className}`}>
        <span className="h-px flex-1 bg-black/[0.07] dark:bg-white/[0.08]" />
        <span className="text-[11px] font-medium text-[#60605E] dark:text-[#9898A3] shrink-0">{label}</span>
        <span className="h-px flex-1 bg-black/[0.07] dark:bg-white/[0.08]" />
      </div>
    );
  }
  return <hr className={`border-0 h-px w-full bg-black/[0.07] dark:bg-white/[0.08] ${className}`} />;
}

/* --------------------------------------------------------------------------
 * EmptyLayout
 * -------------------------------------------------------------------------- */
export interface EmptyLayoutProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyLayout({ icon, title, description, action, className = '' }: EmptyLayoutProps) {
  return (
    <div
      className={`sq-block surface-stage p-8 sm:p-10 flex flex-col items-center justify-center text-center gap-3 min-h-[200px] ${className}`}
    >
      {icon && (
        <div className="inline-flex h-11 w-11 items-center justify-center sq-control bg-white dark:bg-[#18181D] text-[#60605E] dark:text-[#9898A3]">
          {icon}
        </div>
      )}
      <div className="space-y-1 max-w-sm">
        <h3 className="font-display text-[15.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h3>
        <p className="text-[12.5px] leading-relaxed text-[#60605E] dark:text-[#9898A3]">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
