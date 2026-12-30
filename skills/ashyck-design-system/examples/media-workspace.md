# Example 4: Media Workspace (`MediaCard`, `VideoPlayer`, `DownloadQueueItem`, `MediaUploadZone`)

Shows local drag-and-drop media ingestion (`MediaUploadZone`), animated download progress queue (`DownloadQueueItem`), `MediaCard` with source domain attribution + cloud badge, `VideoPlayer`, and `ABMediaComparison`.

```tsx
import React, { useState } from 'react';
import {
  ABMediaComparison,
  MediaCard,
  MediaItemData,
  VideoPlayer,
} from '../../src/components/ds/Media';
import { DownloadQueueItem } from '../../src/components/ds/Sources';
import { MediaUploadZone } from '../../src/components/muse/MediaUploadZone';

const SAMPLE_ITEMS: MediaItemData[] = [
  {
    id: 'm-1',
    title: 'Morning Matcha Pour',
    duration: '0:14',
    resolution: '1080×1920',
    fileSize: '24.6 MB',
    aspect: '9:16',
    sourceName: 'Studio Camera Roll',
    sourceDomain: 'studio.local',
    sourceColor: '#BDE7C8',
    cloudSaved: true,
    favorite: true,
    src: '/src/assets/images/broll_food_matcha_1798575516732.jpg',
  },
];

export function MediaWorkspaceExample() {
  const [items, setItems] = useState<MediaItemData[]>(SAMPLE_ITEMS);
  const [selectedId, setSelectedId] = useState<string>(SAMPLE_ITEMS[0].id);

  const selected = items.find((i) => i.id === selectedId) ?? items[0];

  const handleFilesSelected = (files: File[]) => {
    const added: MediaItemData[] = files.map((file, idx) => ({
      id: `local-${Date.now()}-${idx}`,
      title: file.name,
      duration: 'Local',
      resolution: file.type || 'Media',
      fileSize: `${Math.max(0.1, file.size / (1024 * 1024)).toFixed(1)} MB`,
      sourceName: 'Local Upload',
      cloudSaved: false,
      src: URL.createObjectURL(file),
    }));
    setItems((prev) => [...added, ...prev]);
    if (added[0]) setSelectedId(added[0].id);
  };

  return (
    <div className="space-y-4">
      <MediaUploadZone
        onFilesSelected={handleFilesSelected}
        label="Drop local video, audio, or image clips"
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-4">
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {items.map((item) => (
              <MediaCard
                key={item.id}
                item={item}
                selected={item.id === selected?.id}
                onSelect={(it) => setSelectedId(it.id)}
                onToggleFavorite={(id) =>
                  setItems((prev) =>
                    prev.map((m) => (m.id === id ? { ...m, favorite: !m.favorite } : m)),
                  )
                }
                onToggleCloud={(id) =>
                  setItems((prev) =>
                    prev.map((m) => (m.id === id ? { ...m, cloudSaved: !m.cloudSaved } : m)),
                  )
                }
              />
            ))}
          </div>

          <DownloadQueueItem
            title="editorial-broll-pack.mp4"
            size="48.2 MB · 1080p"
            progress={64}
            state="downloading"
            sourceHost="media.musespace.example"
            thumbnail="/src/assets/images/broll_laptop_desk_1798575515478.jpg"
          />
        </div>

        <div className="space-y-3">
          {selected && (
            <>
              <VideoPlayer
                src={selected.src ?? '/src/assets/images/broll_food_matcha_1798575516732.jpg'}
                title={selected.title}
                duration={14}
              />
              <ABMediaComparison
                originalSrc={selected.src ?? '/src/assets/images/broll_food_matcha_1798575516732.jpg'}
                originalLabel="Raw Camera"
                editedLabel="Studio Pastel Grade"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
```
