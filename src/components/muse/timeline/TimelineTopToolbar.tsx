import { useState } from 'react';
import {
  AddIcon,
  CopyIcon,
  CursorIcon,
  ExportIcon,
  MagnetIcon,
  MagicWand3Icon,
  MaximizeIcon,
  MinimizeIcon,
  PanelLeftOpenIcon,
  PanelRightOpenIcon,
  RestartIcon,
  ScissorsIcon,
  SettingsMinimalisticIcon,
  TrashBinMinimalistic2Icon,
  UndoLeftIcon,
  UndoRightIcon,
} from '@solar-icons/react/linear';
import { Button, IconButton } from '../../ds/Button';
import { DropdownMenu, type MenuAction } from '../../ds/Overlays';
import type {
  PreviewQuality,
  ProjectFps,
  ProjectResolution,
  TimelineProjectSettings,
} from '../../../data/timelineDemoData';

export type TimelineDemoPresetId = 'populated' | 'empty' | 'locked-track' | 'multi-select';

export function TimelineTopToolbar({
  settings,
  canUndo,
  canRedo,
  undoCount,
  redoCount,
  leftPanelOpen,
  rightPanelOpen,
  onUpdateSettings,
  onUndo,
  onRedo,
  onToggleLeftPanel,
  onToggleRightPanel,
  onOpenSettingsModal,
  onOpenExportModal,
  onApplyDemoPreset,
}: {
  settings: TimelineProjectSettings;
  saveStatus: 'saved' | 'unsaved';
  lastSavedLabel: string;
  canUndo: boolean;
  canRedo: boolean;
  undoCount: number;
  redoCount: number;
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  onRenameProject: (name: string) => void;
  onUpdateSettings: (patch: Partial<TimelineProjectSettings>) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSaveSnapshot: () => void;
  onToggleLeftPanel: () => void;
  onToggleRightPanel: () => void;
  onOpenSettingsModal: () => void;
  onOpenExportModal: () => void;
  onApplyDemoPreset: (preset: TimelineDemoPresetId) => void;
}) {
  const demoPresetItems: MenuAction[] = [
    {
      id: 'preset-populated',
      label: 'Travel Film (Populated)',
      onSelect: () => onApplyDemoPreset('populated'),
    },
    {
      id: 'preset-empty',
      label: 'Empty Timeline',
      onSelect: () => onApplyDemoPreset('empty'),
    },
    {
      id: 'preset-locked',
      label: 'Demo: Locked Main Track',
      onSelect: () => onApplyDemoPreset('locked-track'),
    },
    {
      id: 'preset-multi',
      label: 'Demo: Multi-Clip Selection',
      onSelect: () => onApplyDemoPreset('multi-select'),
    },
  ];

  return (
    <div
      role="toolbar"
      aria-label="Timeline project toolbar"
      className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] px-2.5 py-1.5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar"
    >
      {/* Left: Panel Toggle + Undo / Redo */}
      <div className="flex items-center gap-1.5 shrink-0">
        <IconButton
          size="sm"
          variant={leftPanelOpen ? 'pink' : 'soft'}
          aria-label={leftPanelOpen ? 'Collapse Media panel' : 'Open Media panel'}
          title="Toggle Media / Resources Panel"
          onClick={onToggleLeftPanel}
        >
          <PanelLeftOpenIcon className="h-4 w-4" strokeWidth={1.8} />
        </IconButton>

        <span className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.08] mx-0.5" aria-hidden="true" />

        <div className="inline-flex items-center gap-1">
          <IconButton
            size="sm"
            variant="soft"
            disabled={!canUndo}
            aria-label={`Undo (${undoCount})`}
            title={`Undo (Cmd/Ctrl+Z) · ${undoCount} steps`}
            onClick={onUndo}
          >
            <UndoLeftIcon className="h-4 w-4" strokeWidth={1.8} />
          </IconButton>
          <IconButton
            size="sm"
            variant="soft"
            disabled={!canRedo}
            aria-label={`Redo (${redoCount})`}
            title={`Redo (Cmd/Ctrl+Shift+Z) · ${redoCount} steps`}
            onClick={onRedo}
          >
            <UndoRightIcon className="h-4 w-4" strokeWidth={1.8} />
          </IconButton>
        </div>
      </div>

      {/* Right: Demo Preset, Settings, Properties & Export */}
      <div className="flex items-center gap-1.5 shrink-0">
        <DropdownMenu
          align="right"
          items={demoPresetItems}
          trigger={
            <Button
              size="sm"
              variant="soft"
              leftIcon={<RestartIcon className="h-3.5 w-3.5" />}
            >
              <span>Demo States</span>
            </Button>
          }
        />

        <IconButton
          size="sm"
          variant="soft"
          aria-label="Timeline Settings"
          title="Timeline Settings"
          onClick={onOpenSettingsModal}
        >
          <SettingsMinimalisticIcon className="h-4 w-4" strokeWidth={1.8} />
        </IconButton>

        <IconButton
          size="sm"
          variant={rightPanelOpen ? 'pink' : 'soft'}
          aria-label={rightPanelOpen ? 'Collapse Properties panel' : 'Open Properties panel'}
          title="Toggle Clip Properties Inspector"
          onClick={onToggleRightPanel}
        >
          <PanelRightOpenIcon className="h-4 w-4" strokeWidth={1.8} />
        </IconButton>

        <Button
          size="sm"
          variant="pastel"
          leftIcon={<ExportIcon className="h-3.5 w-3.5" strokeWidth={1.9} />}
          onClick={onOpenExportModal}
        >
          Export
        </Button>
      </div>
    </div>
  );
}
