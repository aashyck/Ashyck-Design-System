import React from 'react';
import {
  CheckCircleIcon,
  ClockCircleIcon,
  CloseCircleIcon,
  DangerTriangleIcon,
  Folder2Icon,
  InfoCircleIcon,
  LockKeyholeIcon,
  RefreshIcon,
  ShieldCheckIcon,
} from '@solar-icons/react/linear';
import { Button } from '../ds/Button';
import { Badge, BadgeTone, Skeleton } from '../ds/DataDisplay';

export type MuseStateKind =
  | 'loading'
  | 'empty'
  | 'error'
  | 'offline'
  | 'disconnected'
  | 'permission-required'
  | 'unsupported-format'
  | 'no-results'
  | 'processing'
  | 'waiting-for-approval'
  | 'partial-availability';

const STATE_META: Record<
  MuseStateKind,
  { badge: string; tone: BadgeTone; icon: React.ReactNode; defaultTitle: string; defaultDesc: string }
> = {
  loading: {
    badge: 'Loading',
    tone: 'neutral',
    icon: <ClockCircleIcon className="h-5 w-5" strokeWidth={1.8} />,
    defaultTitle: 'Loading workspace...',
    defaultDesc: 'Preparing items from your current session.',
  },
  empty: {
    badge: 'Empty',
    tone: 'neutral',
    icon: <Folder2Icon className="h-5 w-5" strokeWidth={1.8} />,
    defaultTitle: 'Nothing here yet',
    defaultDesc: 'Add or select items to get started.',
  },
  error: {
    badge: 'Error',
    tone: 'danger',
    icon: <CloseCircleIcon className="h-5 w-5" strokeWidth={1.8} />,
    defaultTitle: 'Something went wrong',
    defaultDesc: 'The action could not be completed. Review the details and try again.',
  },
  offline: {
    badge: 'Offline',
    tone: 'peach',
    icon: <DangerTriangleIcon className="h-5 w-5" strokeWidth={1.8} />,
    defaultTitle: 'No network connection',
    defaultDesc: 'Reconnect to check external links or sync workspace resources.',
  },
  disconnected: {
    badge: 'Disconnected',
    tone: 'peach',
    icon: <DangerTriangleIcon className="h-5 w-5" strokeWidth={1.8} />,
    defaultTitle: 'Execution service not connected',
    defaultDesc: 'This capability requires a connected backend runtime. No changes were simulated.',
  },
  'permission-required': {
    badge: 'Permission',
    tone: 'yellow',
    icon: <LockKeyholeIcon className="h-5 w-5" strokeWidth={1.8} />,
    defaultTitle: 'Permission required',
    defaultDesc: 'Grant access or sign in to continue with this resource.',
  },
  'unsupported-format': {
    badge: 'Unsupported',
    tone: 'neutral',
    icon: <InfoCircleIcon className="h-5 w-5" strokeWidth={1.8} />,
    defaultTitle: 'Preview format not supported',
    defaultDesc: 'This file cannot be rendered directly in the browser. You can still inspect its metadata.',
  },
  'no-results': {
    badge: 'No results',
    tone: 'neutral',
    icon: <InfoCircleIcon className="h-5 w-5" strokeWidth={1.8} />,
    defaultTitle: 'No matching items',
    defaultDesc: 'Try clearing filters or searching with a different keyword.',
  },
  processing: {
    badge: 'Processing',
    tone: 'pink',
    icon: <RefreshIcon className="h-5 w-5 animate-spin" strokeWidth={1.8} />,
    defaultTitle: 'Processing request',
    defaultDesc: 'Check the Tasks drawer to monitor status without leaving this workspace.',
  },
  'waiting-for-approval': {
    badge: 'Needs review',
    tone: 'yellow',
    icon: <ShieldCheckIcon className="h-5 w-5" strokeWidth={1.8} />,
    defaultTitle: 'Waiting for approval',
    defaultDesc: 'Review the proposed change before applying it to your project or brand.',
  },
  'partial-availability': {
    badge: 'Partial',
    tone: 'blue',
    icon: <CheckCircleIcon className="h-5 w-5" strokeWidth={1.8} />,
    defaultTitle: 'Limited availability',
    defaultDesc: 'Some metadata or previews are available locally while backend features remain offline.',
  },
};

export function MuseStateNotice({
  kind,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  compact = false,
}: {
  kind: MuseStateKind;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  compact?: boolean;
}) {
  const meta = STATE_META[kind];

  if (kind === 'loading') {
    return (
      <div className={`w-full sq-card surface-card bg-white dark:bg-[#111116] ${compact ? 'p-4' : 'p-6'} space-y-3`}>
        <div className="flex items-center gap-2">
          <Badge tone={meta.tone}>{meta.badge}</Badge>
          <span className="text-[12.5px] font-medium text-[#60605E] dark:text-[#9898A3]">
            {title ?? meta.defaultTitle}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      </div>
    );
  }

  return (
    <div
      role={kind === 'error' || kind === 'disconnected' ? 'alert' : 'status'}
      className={`w-full sq-card surface-card bg-white dark:bg-[#111116] ${
        compact ? 'p-3.5' : 'p-5 sm:p-6'
      } flex flex-col sm:flex-row sm:items-center justify-between gap-3.5`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center sq-control bg-[#F4F4F2] dark:bg-[#1C1C23] text-[#141416] dark:text-[#F5F5F7]">
          {meta.icon}
        </span>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
              {title ?? meta.defaultTitle}
            </h4>
            <Badge tone={meta.tone}>{meta.badge}</Badge>
          </div>
          <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3] leading-relaxed">
            {description ?? meta.defaultDesc}
          </p>
        </div>
      </div>
      {(actionLabel || secondaryLabel) && (
        <div className="flex flex-wrap items-center gap-2 shrink-0 sm:ml-4">
          {secondaryLabel && onSecondary && (
            <Button size="sm" variant="ghost" onClick={onSecondary}>
              {secondaryLabel}
            </Button>
          )}
          {actionLabel && onAction && (
            <Button size="sm" variant="soft" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
