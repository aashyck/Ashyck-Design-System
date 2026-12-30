# Example 5: Creative Library, Brand Kit & Photo Editing Studio

Combines `BrandOverviewCard`, `CreativeAssetGrid` (with 17-format fallback support), `MoodboardCanvas`, and `PhotoEditingWorkbench`.

```tsx
import React, { useState } from 'react';
import { BrandOverviewCard } from '../../src/components/ds/Brand';
import { CreativeAssetGrid, CreativeAssetItem } from '../../src/components/ds/CreativeAssets';
import { CreativeReference, MoodboardCanvas } from '../../src/components/ds/Inspiration';
import { PhotoEditingWorkbench } from '../../src/components/ds/PhotoEditor';

const DEMO_ASSETS: CreativeAssetItem[] = [
  {
    id: 'ca-1',
    name: 'hero-poster-frame.jpg',
    kind: 'image',
    size: '2.4 MB',
    dimensions: '1920×1080',
    license: 'Studio Commercial',
    src: '/src/assets/images/broll_laptop_desk_1798575515478.jpg',
    favorite: true,
  },
  {
    id: 'ca-2',
    name: 'brand-packaging.ai',
    kind: 'ai',
    size: '18.6 MB',
    license: 'Internal Master',
  },
];

const INITIAL_REFS: CreativeReference[] = [
  {
    id: 'ref-1',
    title: 'Minimal Daylight Desk',
    src: '/src/assets/images/broll_laptop_desk_1798575515478.jpg',
    category: 'Framing',
    tags: ['daylight', 'editorial'],
    cardSize: 'md',
    source: { author: 'Studio Shoot', sourceUrl: 'https://studio.musespace.example', verified: true },
  },
];

export function CreativeWorkspaceExample() {
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>(['ca-1']);
  const [refs, setRefs] = useState<CreativeReference[]>(INITIAL_REFS);
  const [selectedRefIds, setSelectedRefIds] = useState<string[]>([]);

  return (
    <div className="space-y-5">
      <BrandOverviewCard
        name="Muse Studio Editorial"
        tagline="Obsidian dark & alabaster light with soft pastel functional accents."
        voiceSummary="Calm, human, creator-focused copy."
        version="v2.4"
        updated="Updated today"
        status="approved"
        stats={[
          { label: 'Logos', count: 5 },
          { label: 'Swatches', count: 6 },
          { label: 'Fonts', count: 2 },
        ]}
      />

      <CreativeAssetGrid
        assets={DEMO_ASSETS}
        selectedIds={selectedAssetIds}
        onToggleSelect={(id) =>
          setSelectedAssetIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
          )
        }
      />

      <MoodboardCanvas
        items={refs}
        selectedIds={selectedRefIds}
        onToggleSelect={(id) =>
          setSelectedRefIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
          )
        }
        onReorder={(from, to) => {
          setRefs((prev) => {
            const copy = [...prev];
            const [moved] = copy.splice(from, 1);
            if (moved) copy.splice(to, 0, moved);
            return copy;
          });
        }}
        onToggleSize={(id) =>
          setRefs((prev) =>
            prev.map((r) =>
              r.id === id ? { ...r, cardSize: r.cardSize === 'lg' ? 'md' : 'lg' } : r,
            ),
          )
        }
        onOpen={() => {}}
        onRemove={(id) => setRefs((prev) => prev.filter((r) => r.id !== id))}
        onCopy={() => {}}
      />

      <PhotoEditingWorkbench
        imageSrc="/src/assets/images/broll_food_matcha_1798575516732.jpg"
        referenceOptions={[
          {
            label: 'Desk Daylight',
            src: '/src/assets/images/broll_laptop_desk_1798575515478.jpg',
          },
        ]}
      />
    </div>
  );
}
```
