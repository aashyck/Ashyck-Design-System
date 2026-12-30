# Example 6: Multi-Track Timeline Workspace (`MuseTimelineEditor` & Pure Helpers)

Shows hosting `MuseTimelineEditor` with persisted `TimelineDocumentState`, `ProjectSwitcher`, and pure document transforms (`splitClipAtTime`, `closeTrackGaps`, `downloadSrtCaptions`). Note: import `MuseTimelineEditor` and `timelineDemoData` directly—they are outside `src/components/ds/index.ts`.

```tsx
import React, { useState } from 'react';
import { Button } from '../../src/components/ds/Button';
import { ProjectSwitcher } from '../../src/components/muse/ProjectSwitcher';
import { MuseTimelineEditor } from '../../src/components/muse/timeline/MuseTimelineEditor';
import {
  INITIAL_TIMELINE_PROJECT,
  TimelineDocumentState,
  closeTrackGaps,
  splitClipAtTime,
} from '../../src/data/timelineDemoData';
import { downloadSrtCaptions } from '../../src/utils/timelineExport';
import type { MuseProject } from '../../src/utils/workspaceStorage';

export function TimelineWorkspaceExample() {
  const [projects, setProjects] = useState<MuseProject[]>([
    {
      id: 'proj-demo',
      name: 'Travel Film Cut',
      description: 'Sample daylight timeline project',
      updatedAt: new Date().toISOString(),
      attachedMediaIds: [],
      attachedAssetNames: [],
      editorRefs: [],
      editorColors: ['c1', 'c2'],
      logoVariant: 'primary',
      timelineDoc: INITIAL_TIMELINE_PROJECT,
    },
  ]);
  const [activeId, setActiveId] = useState('proj-demo');
  const [statusMessage, setStatusMessage] = useState('');
  const activeProject = projects.find((p) => p.id === activeId) ?? projects[0];

  const updateDoc = (next: TimelineDocumentState) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...p, timelineDoc: next, updatedAt: new Date().toISOString() }
          : p,
      ),
    );
  };

  const handleSplitFirstClip = () => {
    const firstClip = activeProject.timelineDoc.clips[0];
    if (!firstClip) return;
    const mid = firstClip.start + firstClip.duration / 2;
    const { nextState, error } = splitClipAtTime(activeProject.timelineDoc, firstClip.id, mid);
    if (error) {
      setStatusMessage(error);
      return;
    }
    const compacted = closeTrackGaps(nextState.clips, firstClip.trackId);
    updateDoc({ ...nextState, clips: compacted });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ProjectSwitcher
          projects={projects}
          activeProjectId={activeProject.id}
          onSelectProject={setActiveId}
          onCreateProject={(name) => {
            const created: MuseProject = {
              id: `proj-${Date.now()}`,
              name,
              description: '',
              updatedAt: new Date().toISOString(),
              attachedMediaIds: [],
              attachedAssetNames: [],
              editorRefs: [],
              editorColors: ['c1', 'c2'],
              logoVariant: 'primary',
              timelineDoc: INITIAL_TIMELINE_PROJECT,
            };
            setProjects((prev) => [created, ...prev]);
            setActiveId(created.id);
          }}
          onRenameProject={(id, name) =>
            setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)))
          }
          onDuplicateProject={(id) => {
            const src = projects.find((p) => p.id === id);
            if (!src) return;
            const copy: MuseProject = {
              ...src,
              id: `proj-${Date.now()}`,
              name: `${src.name} Copy`,
              updatedAt: new Date().toISOString(),
            };
            setProjects((prev) => [copy, ...prev]);
          }}
          onDeleteProject={(id) =>
            setProjects((prev) => (prev.length > 1 ? prev.filter((p) => p.id !== id) : prev))
          }
        />

        <div className="flex items-center gap-2">
          {statusMessage && (
            <span className="text-[11px] text-[#60605E] dark:text-[#9898A3]">{statusMessage}</span>
          )}
          <Button size="sm" variant="soft" onClick={handleSplitFirstClip}>
            Split &amp; Close Gaps
          </Button>
          <Button
            size="sm"
            variant="pastel"
            onClick={() => {
              const filename = downloadSrtCaptions(activeProject.timelineDoc);
              setStatusMessage(`Exported ${filename}`);
            }}
          >
            Export .SRT
          </Button>
        </div>
      </div>

      <MuseTimelineEditor
        projectId={activeProject.id}
        initialDoc={activeProject.timelineDoc}
        onDocChange={updateDoc}
        onToast={setStatusMessage}
      />
    </div>
  );
}
```
