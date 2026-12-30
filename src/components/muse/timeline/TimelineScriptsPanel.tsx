import React, { useMemo, useState } from 'react';
import { AddIcon, CheckIcon } from '@solar-icons/react/bold';
import { Pen2Icon, TextFieldIcon, TrashBinMinimalistic2Icon } from '@solar-icons/react/linear';
import { CloseIcon } from '@solar-icons/react/outline';
import { Badge } from '../../ds/DataDisplay';
import { SCRIPT_LINES } from '../../../data/studioData';
import { formatTimecode, roundTime, type ProjectFps } from '../../../data/timelineDemoData';

export interface TimelineScriptCue {
  id: string;
  time: number;
  text: string;
}

const INITIAL_CUES: TimelineScriptCue[] = SCRIPT_LINES.map((line) => ({
  id: line.id,
  time: line.time,
  text: line.text,
}));

function formatCueTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function TimelineScriptsPanel({
  playhead,
  fps,
  timecodeMode,
  onSeek,
  onToast,
}: {
  playhead: number;
  fps: ProjectFps;
  timecodeMode: 'seconds' | 'frames';
  onSeek: (time: number) => void;
  onAddCueToTimeline?: (text: string, time: number) => void;
  onToast: (msg: string) => void;
}) {
  const [cues, setCues] = useState<TimelineScriptCue[]>(INITIAL_CUES);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const activeCueId = useMemo(() => {
    let active: TimelineScriptCue | null = null;
    for (const cue of cues) {
      if (cue.time <= playhead + 0.05) {
        if (!active || cue.time >= active.time) active = cue;
      }
    }
    return active?.id ?? cues[0]?.id ?? null;
  }, [cues, playhead]);

  const handleAddCueAtPlayhead = () => {
    const newId = `cue-${Date.now()}`;
    const newTime = roundTime(playhead);
    const nextCue: TimelineScriptCue = {
      id: newId,
      time: newTime,
      text: 'New script line...',
    };
    setCues((prev) => [...prev, nextCue].sort((a, b) => a.time - b.time));
    setEditingId(newId);
    setDraft(nextCue.text);
    onToast(`Added script cue at ${formatTimecode(newTime, fps, timecodeMode)}`);
  };

  const handleCommitEdit = (id: string) => {
    const trimmed = draft.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    setCues((prev) => prev.map((c) => (c.id === id ? { ...c, text: trimmed } : c)));
    setEditingId(null);
    onToast('Updated script cue');
  };

  const handleDeleteCue = (id: string) => {
    setCues((prev) => prev.filter((c) => c.id !== id));
    setEditingId(null);
    onToast('Removed script cue');
  };

  return (
    <div className="flex flex-col h-full min-h-0 gap-2">
      {/* Header */}
      <div className="flex items-center justify-between gap-1.5 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <TextFieldIcon className="h-4 w-4 text-[#9E2E8F] dark:text-[#F7C6EE] shrink-0" strokeWidth={1.8} />
          <h3 className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
            Scripts
          </h3>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Badge tone="neutral">{cues.length}</Badge>
          <button
            type="button"
            onClick={handleAddCueAtPlayhead}
            title="Add script cue at playhead"
            aria-label="Add script cue at playhead"
            className="inline-flex h-6 w-6 items-center justify-center sq-btn-sm bg-[#141416] text-white hover:bg-[#EDF485] hover:text-[#141410] dark:bg-[#23232C] dark:text-[#F5F5F7] dark:hover:bg-[#EDF485] dark:hover:text-[#141410] cursor-pointer transition-colors active:scale-90"
          >
            <AddIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable Script Cues — timestamp + edit icon + text */}
      <div className="flex-1 min-h-0 overflow-y-auto scroll-adaptive px-1 py-1 space-y-2">
        {cues.length === 0 ? (
          <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-4 text-center space-y-2">
            <p className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
              No script cues yet.
            </p>
            <button
              type="button"
              onClick={handleAddCueAtPlayhead}
              className="inline-flex items-center gap-1 sq-btn-sm bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] px-2.5 py-1 text-[11.5px] font-semibold cursor-pointer active:scale-95 transition"
            >
              <AddIcon className="h-3.5 w-3.5" />
              Add cue at playhead
            </button>
          </div>
        ) : (
        cues.map((cue) => {
          const isActive = cue.id === activeCueId;
          const isEditing = editingId === cue.id;
          return (
            <div
              key={cue.id}
              onClick={() => {
                if (!isEditing) onSeek(cue.time);
              }}
              onDoubleClick={() => {
                setEditingId(cue.id);
                setDraft(cue.text);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (!isEditing && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSeek(cue.time);
                }
              }}
              title="Click to jump · Double-click or press Edit to modify"
              className={`card-lift-subtle sq-card p-2 flex flex-col gap-1 cursor-pointer ${
                isActive
                  ? 'bg-[#FDF0FA] dark:bg-[#231B24] ring-1 ring-inset ring-[#E16DCE]/55 dark:ring-[#F7C6EE]/55'
                  : 'bg-[#FAF9F7] dark:bg-[#111115] ring-1 ring-inset ring-transparent hover:bg-[#F3F2EE] dark:hover:bg-[#1A1A22]'
              }`}
            >
              {/* Timestamp + Edit Icon */}
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className={`inline-flex items-center sq-chip px-1.5 py-0.5 font-mono text-[9.5px] font-semibold font-tabular leading-none ${
                    isActive
                      ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                      : 'bg-black/[0.06] dark:bg-white/[0.08] text-[#60605E] dark:text-[#A4A4B0]'
                  }`}
                >
                  {formatCueTime(cue.time)}
                </span>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingId(cue.id);
                      setDraft(cue.text);
                    }}
                    title="Edit cue text"
                    aria-label={`Edit script cue at ${formatCueTime(cue.time)}`}
                    className={`inline-flex h-5 w-5 items-center justify-center sq-mini transition-colors cursor-pointer active:scale-90 ${
                      isActive
                        ? 'text-[#9E2E8F] dark:text-[#F7C6EE] hover:bg-[#F9B4ED]/35 dark:hover:bg-[#F7C6EE]/20'
                        : 'text-[#868682] dark:text-[#8E8E99] hover:text-[#141416] dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    <Pen2Icon className="h-3 w-3" strokeWidth={1.8} />
                  </button>
                )}
              </div>

              {/* Cue Text / Inline Editor */}
              {isEditing ? (
                <div className="space-y-1.5" onClick={(e) => e.stopPropagation()}>
                  <textarea
                    value={draft}
                    autoFocus
                    rows={2}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleCommitEdit(cue.id);
                      } else if (e.key === 'Escape') {
                        setEditingId(null);
                      }
                    }}
                    className="w-full sq-btn-sm bg-white dark:bg-[#191921] px-2 py-1 text-[11.5px] leading-snug text-[#141416] dark:text-[#F5F5F7] outline-none ring-1 ring-inset ring-[#E16DCE]/55 dark:ring-[#F7C6EE]/60 resize-none"
                  />
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => handleDeleteCue(cue.id)}
                      aria-label="Delete script cue"
                      title="Delete cue"
                      className="inline-flex h-5 w-5 items-center justify-center sq-mini bg-[#FCE8E6] dark:bg-[#3A1E20] text-[#B33029] dark:text-[#F8B4AE] hover:opacity-90 cursor-pointer active:scale-90 transition"
                    >
                      <TrashBinMinimalistic2Icon className="h-3 w-3" />
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel editing cue"
                        className="inline-flex h-5 w-5 items-center justify-center sq-mini bg-black/[0.06] dark:bg-white/[0.08] text-[#60605E] dark:text-[#A4A4B0] cursor-pointer active:scale-90 transition"
                      >
                        <CloseIcon className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCommitEdit(cue.id)}
                        aria-label="Save cue text"
                        className="inline-flex h-5 w-5 items-center justify-center sq-mini bg-[#EDF485] text-[#141410] cursor-pointer active:scale-90 transition"
                      >
                        <CheckIcon className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-[11.5px] leading-snug text-[#141416] dark:text-[#E8E8EE] line-clamp-3">
                  {cue.text}
                </p>
              )}
            </div>
          );
        })
        )}
      </div>
    </div>
  );
}
