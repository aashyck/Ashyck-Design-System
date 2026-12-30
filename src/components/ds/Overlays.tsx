import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckIcon } from '@solar-icons/react/bold';
import {
  BellIcon,
  DangerTriangleIcon,
  InfoCircleIcon,
} from '@solar-icons/react/linear';
import { CloseIcon, MagnifierIcon } from '@solar-icons/react/outline';
import { Button, Kbd } from './Button';

let openOverlayCount = 0;

function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    openOverlayCount += 1;
    const prevOverflow = document.body.style.overflow;
    if (openOverlayCount === 1) document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      openOverlayCount = Math.max(0, openOverlayCount - 1);
      if (openOverlayCount === 0) document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);
}

function useFocusRestore(open: boolean, containerRef: React.RefObject<HTMLElement | null>) {
  const prevFocusedRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      wasOpenRef.current = true;
      prevFocusedRef.current =
        typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const timer = window.setTimeout(() => {
        const container = containerRef.current;
        if (!container) return;
        const target = container.querySelector<HTMLElement>(
          'input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (target) target.focus({ preventScroll: true });
        else container.focus({ preventScroll: true });
      }, 15);
      return () => window.clearTimeout(timer);
    }
    if (!open && wasOpenRef.current) {
      wasOpenRef.current = false;
      const prev = prevFocusedRef.current;
      prevFocusedRef.current = null;
      if (prev && typeof document !== 'undefined' && document.contains(prev)) {
        window.setTimeout(() => prev.focus({ preventScroll: true }), 10);
      }
    }
  }, [open, containerRef]);
}

/* --------------------------------------------------------------------------
 * Modal
 * -------------------------------------------------------------------------- */
export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  footer,
  size = 'md',
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useEscape(open, onClose);
  useFocusRestore(open, panelRef);
  if (!open) return null;
  const maxW = size === 'sm' ? 'max-w-[380px]' : size === 'lg' ? 'max-w-[680px]' : 'max-w-[480px]';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-black/35 dark:bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`relative z-10 w-full ${maxW} max-h-[90dvh] overflow-y-auto scroll-adaptive sq-block max-sm:rounded-b-none surface-block bg-white dark:bg-[#121217] p-5 sm:p-6 safe-pb-nav sm:pb-6 space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.18)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.72)] outline-none`}
      >
        <div className="mx-auto sm:hidden h-1 w-10 rounded-full bg-[#DADAD4] dark:bg-[#2F2F39]" aria-hidden="true" />
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[#141416] dark:text-[#F5F5F7]">
              {title}
            </h3>
            {description && (
              <p className="mt-0.5 text-[12.5px] text-[#60605E] dark:text-[#9898A3]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center sq-control text-[#60605E] dark:text-[#9898A3] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] hover:text-[#141416] dark:hover:text-[#F5F5F7] shrink-0 cursor-pointer"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="text-[13px] text-[#141416] dark:text-[#E4E4EC]">{children}</div>

        {footer && <div className="pt-2 flex flex-wrap items-center justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Drawer (Side panel overlay)
 * -------------------------------------------------------------------------- */
export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  side?: 'right' | 'left';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  description,
  side = 'right',
  children,
  footer,
}: DrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useEscape(open, onClose);
  useFocusRestore(open, panelRef);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-black/30 dark:bg-black/55 backdrop-blur-[2px]" onClick={onClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`relative z-10 h-full w-full max-w-[380px] bg-white dark:bg-[#141418] p-5 flex flex-col gap-4 shadow-[0_0_40px_rgba(0,0,0,0.16)] dark:shadow-[0_0_50px_rgba(0,0,0,0.65)] outline-none ${
          side === 'right' ? 'ml-auto sq-block rounded-r-none' : 'mr-auto sq-block rounded-l-none'
        }`}
      >
        <div className="flex items-start justify-between gap-3 surface-divider-b pb-3.5">
          <div>
            <h3 className="font-display text-[16px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h3>
            {description && (
              <p className="mt-0.5 text-[12px] text-[#60605E] dark:text-[#9898A3]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center sq-control text-[#60605E] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer shrink-0"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto scroll-adaptive">{children}</div>
        {footer && <div className="pt-3 surface-divider-t flex items-center justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Sheet (Bottom overlay sheet)
 * -------------------------------------------------------------------------- */
export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function Sheet({ open, onClose, title, description, children }: SheetProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useEscape(open, onClose);
  useFocusRestore(open, panelRef);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-black/30 dark:bg-black/55 backdrop-blur-[2px]" onClick={onClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-[680px] max-h-[88dvh] overflow-y-auto scroll-adaptive sq-block rounded-b-none bg-white dark:bg-[#141418] p-5 sm:p-6 safe-pb-nav sm:pb-6 space-y-4 shadow-[0_-16px_48px_rgba(0,0,0,0.16)] dark:shadow-[0_-16px_48px_rgba(0,0,0,0.65)] outline-none"
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-[#DADAD4] dark:bg-[#2F2F39]" aria-hidden="true" />
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-[16px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h3>
            {description && (
              <p className="mt-0.5 text-[12px] text-[#60605E] dark:text-[#9898A3]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sheet"
            className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center sq-control text-[#60605E] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] shrink-0 cursor-pointer"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * DropdownMenu
 * -------------------------------------------------------------------------- */
export interface MenuAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  shortcut?: string[];
  danger?: boolean;
  dividerBefore?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export function DropdownMenu({
  trigger,
  items,
  align = 'left',
}: {
  trigger: React.ReactNode;
  items: MenuAction[];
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
      <div
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {trigger}
      </div>
      {open && (
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          className={`absolute top-full mt-1.5 z-40 min-w-[208px] max-w-[calc(100vw-24px)] sq-card surface-card bg-white/98 dark:bg-[#16161D]/98 backdrop-blur-md p-1.5 space-y-0.5 shadow-[0_12px_32px_rgba(20,20,22,0.12)] dark:shadow-[0_18px_44px_rgba(0,0,0,0.62)] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {items.map((item) => (
            <React.Fragment key={item.id}>
              {item.dividerBefore && (
                <div className="my-1 h-px bg-black/[0.07] dark:bg-white/[0.08]" role="separator" />
              )}
              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  if (item.disabled) return;
                  item.onSelect();
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 sq-in-card-sm px-2.5 py-2 min-h-[38px] sm:min-h-0 text-[12.5px] font-medium cursor-pointer transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                  item.danger
                    ? 'text-[#B3352D] dark:text-[#F8B4AE] hover:bg-[#FCE8E6] dark:hover:bg-[#3A1E20]'
                    : 'text-[#141416] dark:text-[#E4E4EC] hover:bg-[#F2F2EF] dark:hover:bg-[#23232C]'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  {item.icon && <span className="shrink-0 opacity-75">{item.icon}</span>}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.shortcut && <Kbd keys={item.shortcut} />}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ContextMenu (Right-click zone)
 * -------------------------------------------------------------------------- */
export function ContextMenu({
  items,
  children,
}: {
  items: MenuAction[];
  children: React.ReactNode;
}) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [pos]);

  return (
    <div
      onContextMenu={(e) => {
        e.preventDefault();
        setPos({ x: e.clientX, y: e.clientY });
      }}
      className="w-full"
    >
      {children}
      {pos && (
        <div
          role="menu"
          style={{ left: Math.min(pos.x, window.innerWidth - 220), top: Math.min(pos.y, window.innerHeight - 240) }}
          className="fixed z-50 min-w-[204px] sq-card surface-card bg-white dark:bg-[#18181F] p-1.5 space-y-0.5 shadow-[0_10px_30px_rgba(0,0,0,0.14)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.62)]"
        >
          {items.map((item) => (
            <React.Fragment key={item.id}>
              {item.dividerBefore && <div className="my-1 h-px bg-black/[0.07] dark:bg-white/[0.08]" />}
              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  if (item.disabled) return;
                  item.onSelect();
                  setPos(null);
                }}
                className={`w-full flex items-center justify-between gap-3 sq-in-card-sm px-2.5 py-2 text-[12.5px] font-medium cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  item.danger
                    ? 'text-[#B3352D] dark:text-[#F8B4AE] hover:bg-[#FCE8E6] dark:hover:bg-[#3A1E20]'
                    : 'text-[#141416] dark:text-[#E4E4EC] hover:bg-[#F2F2EF] dark:hover:bg-[#23232C]'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  {item.icon && <span className="shrink-0 opacity-75">{item.icon}</span>}
                  <span>{item.label}</span>
                </span>
                {item.shortcut && <Kbd keys={item.shortcut} />}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * CommandPalette (Keyboard-navigable, Context-aware, Recent & Preview)
 * -------------------------------------------------------------------------- */
export interface CommandItem {
  id: string;
  label: string;
  group: string;
  description?: string;
  keywords?: string[];
  shortcut?: string[];
  icon?: React.ReactNode;
  onSelect: () => void;
}

export function CommandPalette({
  open,
  onClose,
  commands,
  recentIds = [],
  contextLabel,
  onRecordRecent,
}: {
  open: boolean;
  onClose: () => void;
  commands: CommandItem[];
  recentIds?: string[];
  contextLabel?: string;
  onRecordRecent?: (id: string) => void;
}) {
  const [q, setQ] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  useEscape(open, onClose);
  useFocusRestore(open, panelRef);

  useEffect(() => {
    if (open) {
      setQ('');
      setActiveIndex(0);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) {
      if (recentIds.length === 0) return commands;
      const recentRank = new Map(recentIds.map((id, idx) => [id, idx]));
      return [...commands].sort((a, b) => {
        const ra = recentRank.get(a.id);
        const rb = recentRank.get(b.id);
        if (ra !== undefined && rb !== undefined) return ra - rb;
        if (ra !== undefined) return -1;
        if (rb !== undefined) return 1;
        return 0;
      });
    }
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(term) ||
        c.group.toLowerCase().includes(term) ||
        (c.description && c.description.toLowerCase().includes(term)) ||
        (c.keywords && c.keywords.some((k) => k.toLowerCase().includes(term))),
    );
  }, [commands, q, recentIds]);

  useEffect(() => {
    setActiveIndex(0);
  }, [q, open]);

  const activeCmd = filtered[Math.min(activeIndex, Math.max(0, filtered.length - 1))] ?? null;

  const execute = (cmd: CommandItem) => {
    onRecordRecent?.(cmd.id);
    cmd.onSelect();
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-3 sm:px-4" role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="fixed inset-0 bg-black/35 dark:bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-[580px] sq-block surface-block bg-white dark:bg-[#141418] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.18)] dark:shadow-[0_28px_70px_rgba(0,0,0,0.68)] outline-none"
      >
        <div className="flex items-center gap-2.5 px-4 py-3 surface-divider-b">
          <MagnifierIcon className="h-4 w-4 text-[#60605E] dark:text-[#9898A3] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => (filtered.length === 0 ? 0 : (i + 1) % filtered.length));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => (filtered.length === 0 ? 0 : (i - 1 + filtered.length) % filtered.length));
              } else if (e.key === 'Enter' && activeCmd) {
                e.preventDefault();
                execute(activeCmd);
              }
            }}
            placeholder={contextLabel ? `Command in ${contextLabel} or type to jump...` : 'Type a command or search...'}
            aria-label="Search commands"
            aria-activedescendant={activeCmd ? `cmd-opt-${activeCmd.id}` : undefined}
            className="w-full bg-transparent text-[14px] sm:text-[13.5px] text-[#141416] dark:text-[#F5F5F7] placeholder:text-[#78756E] outline-none"
          />
          {contextLabel && (
            <span className="hidden sm:inline-flex sq-chip bg-[#FDF0FA] dark:bg-[#231B24] text-[#9E2E8F] dark:text-[#F7C6EE] px-2 py-0.5 text-[10.5px] font-semibold shrink-0">
              {contextLabel}
            </span>
          )}
          <Kbd keys={['Esc']} />
        </div>

        <div className="max-h-[310px] overflow-y-auto scroll-adaptive p-2 space-y-0.5" role="listbox">
          {filtered.length === 0 ? (
            <div className="px-3 py-8 text-center text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              No commands match &ldquo;{q}&rdquo;
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const isRecent = !q.trim() && recentIds.includes(cmd.id);
              const isActive = idx === activeIndex;
              return (
                <button
                  key={cmd.id}
                  id={`cmd-opt-${cmd.id}`}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => execute(cmd)}
                  className={`w-full flex items-center justify-between gap-3 sq-in-block-md px-3 py-2 text-left text-[13px] cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#FDF0FA] dark:bg-[#231B24] text-[#141416] dark:text-[#F5F5F7] ring-1 ring-inset ring-[#F9B4ED]/80 dark:ring-[#F7C6EE]/40'
                      : 'text-[#141416] dark:text-[#E8E8EE] hover:bg-[#F2F2EF] dark:hover:bg-[#22222B]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {cmd.icon && <span className="text-[#60605E] dark:text-[#9898A3] shrink-0">{cmd.icon}</span>}
                    <span className="truncate font-medium">{cmd.label}</span>
                    <span className="text-[11px] text-[#60605E] dark:text-[#9898A3] shrink-0">
                      · {isRecent ? 'Recent' : cmd.group}
                    </span>
                  </span>
                  {cmd.shortcut && <Kbd keys={cmd.shortcut} />}
                </button>
              );
            })
          )}
        </div>

        {activeCmd && (
          <div className="px-4 py-2.5 surface-divider-t bg-[#FAF9F7] dark:bg-[#101014] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#60605E] dark:text-[#9898A3]">
            <span className="truncate">
              <strong className="font-semibold text-[#141416] dark:text-[#F5F5F7] mr-1.5">{activeCmd.group}:</strong>
              {activeCmd.description ?? activeCmd.label}
            </span>
            <span className="inline-flex items-center gap-1.5 shrink-0">
              <Kbd keys={['↑', '↓']} />
              <span>Navigate</span>
              <Kbd keys={['↵']} />
              <span>Run</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ConfirmationDialog & AlertDialog
 * -------------------------------------------------------------------------- */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={title}
      description={description}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={destructive ? 'danger' : 'pastel'}
            size="sm"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
        Reversible session changes can also be undone anytime from the Undo control or notification bar.
      </div>
    </Modal>
  );
}

export function AlertDialog({
  open,
  onClose,
  title,
  description,
  tone = 'warning',
  ackLabel = 'Got it',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  tone?: 'info' | 'warning';
  ackLabel?: string;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={title}
      footer={
        <Button variant="dark" size="sm" onClick={onClose}>
          {ackLabel}
        </Button>
      }
    >
      <div className="flex items-start gap-3">
        <span
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center sq-control ${
            tone === 'warning'
              ? 'bg-[#FCE8E6] dark:bg-[#3A1E20] text-[#9A2C26] dark:text-[#F8B4AE]'
              : 'bg-[#E6F4FA] dark:bg-[#192831] text-[#175B78] dark:text-[#B0E0F7]'
          }`}
        >
          {tone === 'warning' ? (
            <DangerTriangleIcon className="h-4.5 w-4.5" strokeWidth={1.8} />
          ) : (
            <InfoCircleIcon className="h-4.5 w-4.5" strokeWidth={1.8} />
          )}
        </span>
        <p className="text-[12.5px] leading-relaxed text-[#60605E] dark:text-[#A4A4B0]">{description}</p>
      </div>
    </Modal>
  );
}

/* --------------------------------------------------------------------------
 * Toast (With optional Undo & Dismiss actions)
 * -------------------------------------------------------------------------- */
export function Toast({
  message,
  tone = 'success',
  onUndo,
  onDismiss,
}: {
  message: string;
  tone?: 'success' | 'info' | 'warning' | 'error';
  onUndo?: () => void;
  onDismiss?: () => void;
}) {
  const iconBg =
    tone === 'error'
      ? 'bg-[#F8B4AE]'
      : tone === 'warning'
        ? 'bg-[#FCD5B5]'
        : tone === 'info'
          ? 'bg-[#B0E0F7]'
          : 'bg-[#BDE7C8]';
  return (
    <div
      role="status"
      className="inline-flex items-center gap-2.5 sq-btn bg-[#18181D] dark:bg-[#F5F5F7] text-[#F5F5F7] dark:text-[#121214] px-3.5 py-2 text-[12.5px] font-semibold shadow-lg max-w-full"
    >
      <span className={`inline-flex h-4.5 w-4.5 items-center justify-center sq-chip ${iconBg} text-[#121214] shrink-0`}>
        {tone === 'warning' || tone === 'error' ? (
          <DangerTriangleIcon className="h-3 w-3" strokeWidth={2} />
        ) : tone === 'info' ? (
          <InfoCircleIcon className="h-3 w-3" strokeWidth={2} />
        ) : (
          <CheckIcon className="h-3 w-3" />
        )}
      </span>
      <span className="truncate">{message}</span>
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="ml-1 sq-chip bg-[#F7C6EE] text-[#160C15] px-2 py-0.5 text-[11px] font-bold hover:bg-[#F2B0E5] cursor-pointer shrink-0"
        >
          Undo
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * NotificationCenter
 * -------------------------------------------------------------------------- */
export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread?: boolean;
  tone?: 'info' | 'warning' | 'error' | 'success';
  actionLabel?: string;
}

export function NotificationCenter({
  items,
  onMarkAllRead,
  onClearAll,
  onSelect,
}: {
  items: NotificationItem[];
  onMarkAllRead: () => void;
  onClearAll?: () => void;
  onSelect?: (item: NotificationItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const unreadCount = items.filter((i) => i.unread).length;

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
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className="btn-tactile-soft relative inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center sq-icon-btn surface-card bg-white dark:bg-[#1E1E25] text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
      >
        <BellIcon className="h-4 w-4" strokeWidth={1.8} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex min-w-[16px] h-[16px] items-center justify-center sq-chip bg-[#F9B4ED] dark:bg-[#F7C6EE] px-1 text-[9.5px] font-bold text-[#160C15] font-tabular">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:top-full sm:right-0 top-auto bottom-[calc(var(--mobile-nav-height)+var(--safe-bottom)+12px)] sm:bottom-auto mt-2 z-50 sm:w-[348px] sq-card surface-card bg-white/98 dark:bg-[#16161D]/98 backdrop-blur-md p-3 space-y-2 shadow-[0_16px_42px_rgba(20,20,22,0.14)] dark:shadow-[0_22px_54px_rgba(0,0,0,0.68)]">
          <div className="flex items-center justify-between px-1 pb-2 surface-divider-b">
            <span className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
              Notifications ({items.length})
            </span>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="text-[11.5px] font-medium text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7] cursor-pointer"
                >
                  Mark read
                </button>
              )}
              {onClearAll && items.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-[11.5px] font-medium text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <div className="space-y-1 max-h-[260px] overflow-y-auto scroll-adaptive">
            {items.length === 0 ? (
              <div className="px-2 py-6 text-center text-[12px] text-[#60605E] dark:text-[#9898A3]">
                All caught up — no workspace alerts right now.
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect?.(item);
                    setOpen(false);
                  }}
                  className={`w-full text-left sq-in-card-sm px-2.5 py-2 transition-colors cursor-pointer ${
                    item.tone === 'error'
                      ? 'bg-[#FDF1F0] dark:bg-[#2A181A]'
                      : item.tone === 'warning'
                        ? 'bg-[#FEF6EC] dark:bg-[#2C2117]'
                        : item.unread
                          ? 'bg-[#FDF0FA] dark:bg-[#231B24]'
                          : 'hover:bg-[#F4F4F2] dark:hover:bg-[#22222B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
                      {item.title}
                    </span>
                    <span className="font-tabular text-[10.5px] text-[#60605E] dark:text-[#9898A3] shrink-0">
                      {item.time}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-[#60605E] dark:text-[#A4A4B0] line-clamp-2">
                    {item.detail}
                  </p>
                  {item.actionLabel && (
                    <span className="mt-1 inline-block text-[11px] font-semibold text-[#9E2E8F] dark:text-[#F7C6EE]">
                      {item.actionLabel} →
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
