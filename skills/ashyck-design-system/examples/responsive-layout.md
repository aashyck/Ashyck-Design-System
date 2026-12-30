# Example 3: Responsive Layout & Mobile Bottom Sheet

Shows horizontal swipeable chips (`no-scrollbar`), desktop `Drawer`, mobile bottom `Sheet`, and embedding the `ResponsiveGuide` matrix component (direct import—not in `ds/index.ts`).

```tsx
import React, { useState } from 'react';
import { Button } from '../../src/components/ds/Button';
import { Card } from '../../src/components/ds/DataDisplay';
import { Drawer, Sheet } from '../../src/components/ds/Overlays';
import { ResponsiveGuide } from '../../src/components/ds/ResponsiveGuide';

const FILTERS = ['All', 'Video', 'Audio', 'Graphics', 'Captions', 'Templates'] as const;

export function ResponsiveLayoutExample() {
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>('All');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="space-y-4 safe-pb-nav">
      <div className="sq-block surface-block p-3.5 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-[15px] sm:text-[17px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
            Responsive Controls
          </h2>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="soft" onClick={() => setSheetOpen(true)}>
              Mobile Filters Sheet
            </Button>
            <Button size="sm" variant="pink" onClick={() => setDrawerOpen(true)}>
              Inspector Drawer
            </Button>
          </div>
        </div>

        {/* Swipe horizontally on 320px–600px mobile; wraps cleanly on sm+ */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5">
          {FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveFilter(filter)}
                className={`sq-btn-sm min-h-[38px] sm:min-h-[30px] px-3 text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                    : 'btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0]'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Card title="Selected Filter" description={`Currently viewing: ${activeFilter}`} interactive />
          <Card title="Touch Policy" description="Zero hover-only primary controls on mobile." interactive />
          <Card title="Toast Safe Margin" description="Bottom clearance keeps 64px mobile nav unblocked." interactive />
        </div>
      </div>

      <ResponsiveGuide />

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Side Inspector Drawer"
        description="Slide-over panel for desktop details."
        side="right"
      >
        <p className="text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
          Escape key and backdrop click close this drawer automatically.
        </p>
      </Drawer>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Quick Mobile Filters"
        description="Touch-first bottom sheet with safe-area padding."
      >
        <div className="grid grid-cols-2 gap-2">
          {FILTERS.map((filter) => (
            <Button
              key={filter}
              size="sm"
              variant={activeFilter === filter ? 'pink' : 'soft'}
              onClick={() => {
                setActiveFilter(filter);
                setSheetOpen(false);
              }}
            >
              {filter}
            </Button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
```
