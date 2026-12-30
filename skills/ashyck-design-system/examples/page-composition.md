# Example 2: Bento Page Composition (`Layout`, `DocCard`, `Breadcrumb`)

Demonstrates assembling a studio module page using `WorkspaceContainer`, `Toolbar`, `Tabs`, `Breadcrumb`, `SplitView`, and `DocCard`.

```tsx
import React, { useState } from 'react';
import { Button } from '../../src/components/ds/Button';
import { Badge, List, ListItem } from '../../src/components/ds/DataDisplay';
import { DocCard } from '../../src/components/ds/DocCard';
import {
  Breadcrumb,
  SplitView,
  Tabs,
  Toolbar,
  WorkspaceContainer,
} from '../../src/components/ds/Layout';

export function PageCompositionExample() {
  const [sectionTab, setSectionTab] = useState<'overview' | 'tokens'>('overview');

  return (
    <div className="space-y-4">
      <Toolbar
        left={
          <Breadcrumb
            items={[
              { label: 'Studio', onClick: () => setSectionTab('overview') },
              { label: 'Design System' },
              { label: sectionTab === 'overview' ? 'Overview' : 'Tokens' },
            ]}
          />
        }
        center={
          <Tabs
            variant="segmented"
            size="sm"
            ariaLabel="Section view"
            value={sectionTab}
            onChange={setSectionTab}
            items={[
              { id: 'overview', label: 'Overview', count: 2 },
              { id: 'tokens', label: 'Tokens' },
            ]}
          />
        }
        right={
          <Button size="sm" variant="pastel">
            Publish Kit
          </Button>
        }
      />

      <SplitView
        ratio="2/3"
        left={
          <WorkspaceContainer tone="block" padding="md">
            <DocCard
              title="Surface & Concentric Stage"
              description="Nested stage container paired inside a workspace block."
              code={`<WorkspaceContainer tone="block">\n  <WorkspaceContainer tone="stage" padding="sm">Stage Content</WorkspaceContainer>\n</WorkspaceContainer>`}
              docs={{
                variants: 'block · stage · inspector',
                usage: 'Pair outer .sq-block with inner .sq-card or stage wells.',
                a11y: 'Maintains surface contrast ratios across Light and Dark themes.',
              }}
              onToast={() => {}}
            >
              <WorkspaceContainer tone="stage" padding="sm" className="w-full">
                <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
                  Sunken stage well with `--surface-stage-bg`.
                </p>
              </WorkspaceContainer>
            </DocCard>
          </WorkspaceContainer>
        }
        right={
          <WorkspaceContainer tone="inspector" padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                Active Constraints
              </h3>
              <Badge tone="mint">Verified</Badge>
            </div>
            <List>
              <ListItem title="Corner Geometry" subtitle="Concentric corner-shape: squircle" />
              <ListItem title="Dark Isolation" subtitle=":root:not(.dark) vs :root.dark" />
              <ListItem title="Touch Floor" subtitle="44px minimum target on coarse pointers" />
            </List>
          </WorkspaceContainer>
        }
      />
    </div>
  );
}
```
