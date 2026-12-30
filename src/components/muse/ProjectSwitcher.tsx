import { useEffect, useRef, useState } from 'react';
import { AddIcon, CheckIcon } from '@solar-icons/react/bold';
import {
  AltArrowDownIcon,
  CopyIcon,
  Folder2Icon,
  Pen2Icon,
  TrashBinMinimalisticIcon,
} from '@solar-icons/react/linear';
import type { MuseProject } from '../../utils/workspaceStorage';
import { Button, IconButton } from '../ds/Button';
import { Input } from '../ds/Inputs';
import { ConfirmDialog, Modal } from '../ds/Overlays';

export function ProjectSwitcher({
  projects,
  activeProjectId,
  onSelectProject,
  onCreateProject,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  compact = false,
}: {
  projects: MuseProject[];
  activeProjectId: string;
  onSelectProject: (id: string) => void;
  onCreateProject: (name: string) => void;
  onRenameProject: (id: string, name: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<MuseProject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MuseProject | null>(null);
  const [draftName, setDraftName] = useState('');
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const submitCreate = () => {
    const clean = draftName.trim();
    if (!clean) return;
    onCreateProject(clean);
    setDraftName('');
    setCreateOpen(false);
    setOpen(false);
  };

  const submitRename = () => {
    const clean = draftName.trim();
    if (!renameTarget || !clean) return;
    onRenameProject(renameTarget.id, clean);
    setRenameTarget(null);
    setDraftName('');
  };

  return (
    <div ref={wrapRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        title="Switch, create, or rename project"
        className={`group inline-flex items-center gap-1.5 min-w-0 max-w-[200px] sm:max-w-[270px] sq-btn-sm px-2 py-1 text-left transition-colors cursor-pointer hover:bg-black/[0.05] dark:hover:bg-white/[0.07] ${
          compact ? 'text-[11px]' : 'text-[11.5px]'
        }`}
      >
        <span className="truncate font-medium text-[#525250] dark:text-[#A4A4B0] group-hover:text-[#141416] dark:group-hover:text-[#F5F5F7]">
          {activeProject?.name ?? 'Untitled Project'}
        </span>
        <AltArrowDownIcon
          className={`h-3 w-3 shrink-0 text-[#60605E] dark:text-[#8E8E9B] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Projects"
          className="absolute left-0 top-[calc(100%+6px)] z-50 w-[min(320px,calc(100vw-24px))] sq-card surface-inspector bg-white dark:bg-[#16161D] p-2 space-y-1.5 shadow-[0_16px_44px_rgba(0,0,0,0.22)] dark:shadow-[0_20px_52px_rgba(0,0,0,0.62)]"
        >
          <div className="flex items-center justify-between px-2 pt-0.5 pb-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#60605E] dark:text-[#8E8E9B]">
              Projects ({projects.length})
            </span>
            <button
              type="button"
              onClick={() => {
                setDraftName('');
                setCreateOpen(true);
                setOpen(false);
              }}
              className="inline-flex items-center gap-1 sq-btn-sm bg-[#EAF468] hover:bg-[#E0EB52] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] text-[#141410] px-2 py-1 text-[11px] font-bold btn-tactile-pastel cursor-pointer"
            >
              <AddIcon className="h-3 w-3" />
              <span>New</span>
            </button>
          </div>

          <div className="max-h-[260px] overflow-y-auto scroll-adaptive space-y-1">
            {projects.map((proj) => {
              const active = proj.id === activeProject?.id;
              return (
                <div
                  key={proj.id}
                  className={`flex items-center gap-1 sq-in-card-sm p-1 transition-colors ${
                    active
                      ? 'bg-[#FDF0FA] dark:bg-[#231B24] ring-1 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]/60'
                      : 'hover:bg-[#F4F4F1] dark:hover:bg-[#1E1E26]'
                  }`}
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onSelectProject(proj.id);
                      setOpen(false);
                    }}
                    className="flex-1 min-w-0 flex items-center gap-2 px-1.5 py-1 text-left cursor-pointer"
                  >
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center sq-chip ${
                        active
                          ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                          : 'bg-[#ECECE7] dark:bg-[#22222B] text-[#60605E] dark:text-[#A4A4B0]'
                      }`}
                    >
                      {active ? <CheckIcon className="h-3 w-3" /> : <Folder2Icon className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
                        {proj.name}
                      </div>
                      <div className="text-[10.5px] text-[#60605E] dark:text-[#8E8E9B] truncate font-tabular">
                        {proj.timelineDoc.clips.length} clips · {proj.updatedAt}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0 pr-0.5">
                    <IconButton
                      size="sm"
                      variant="ghost"
                      aria-label={`Rename ${proj.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setRenameTarget(proj);
                        setDraftName(proj.name);
                        setOpen(false);
                      }}
                    >
                      <Pen2Icon className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton
                      size="sm"
                      variant="ghost"
                      aria-label={`Duplicate ${proj.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDuplicateProject(proj.id);
                        setOpen(false);
                      }}
                    >
                      <CopyIcon className="h-3.5 w-3.5" />
                    </IconButton>
                    {projects.length > 1 && (
                      <IconButton
                        size="sm"
                        variant="ghost"
                        aria-label={`Delete ${proj.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(proj);
                          setOpen(false);
                        }}
                      >
                        <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />
                      </IconButton>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Project Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        size="sm"
        title="Create New Project"
        description="Projects save automatically to this browser along with their timeline and attached clips."
        footer={
          <>
            <Button size="sm" variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="pastel" disabled={!draftName.trim()} onClick={submitCreate}>
              Create Project
            </Button>
          </>
        }
      >
        <Input
          label="Project name"
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && draftName.trim()) submitCreate();
          }}
          placeholder="e.g. Summer Vlog — Episode 02"
          autoFocus
        />
      </Modal>

      {/* Rename Project Modal */}
      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        size="sm"
        title="Rename Project"
        description="Updates the project name across Editor and Timeline immediately."
        footer={
          <>
            <Button size="sm" variant="ghost" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button size="sm" variant="pink" disabled={!draftName.trim()} onClick={submitRename}>
              Save Name
            </Button>
          </>
        }
      >
        <Input
          label="New project name"
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && draftName.trim()) submitRename();
          }}
          autoFocus
        />
      </Modal>

      {/* Delete Project Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          onDeleteProject(deleteTarget.id);
          setDeleteTarget(null);
        }}
        title="Delete project?"
        description={deleteTarget ? `Remove "${deleteTarget.name}" and its timeline from this browser?` : ''}
        confirmLabel="Delete"
        destructive
      />
    </div>
  );
}
