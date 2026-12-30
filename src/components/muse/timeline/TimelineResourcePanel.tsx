import React, { useMemo, useState } from 'react';
import { AddIcon } from '@solar-icons/react/bold';
import {
  ClapperboardPlayIcon,
  GalleryIcon,
  LayersMinimalisticIcon,
  MagicWand3Icon,
  MusicNotesIcon,
  Palette2Icon,
  StarsMinimalisticIcon,
  StickerSmileCircle2Icon,
  TextFieldIcon,
} from '@solar-icons/react/linear';
import { Badge } from '../../ds/DataDisplay';
import { Button } from '../../ds/Button';
import { SearchInput } from '../../ds/Inputs';
import {
  RESOURCE_CATEGORIES,
  RESOURCE_LIBRARY,
  type ResourceCategoryId,
  type ResourceLibraryItem,
} from '../../../data/timelineDemoData';

const CATEGORY_ICONS: Record<ResourceCategoryId, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  media: ClapperboardPlayIcon,
  audio: MusicNotesIcon,
  text: TextFieldIcon,
  stickers: StickerSmileCircle2Icon,
  effects: StarsMinimalisticIcon,
  transitions: MagicWand3Icon,
  filters: Palette2Icon,
  overlays: LayersMinimalisticIcon,
};

export function TimelineResourcePanel({
  onInsertResource,
  activeCategory: controlledCategory,
  onCategoryChange,
  compact = false,
}: {
  onInsertResource: (item: ResourceLibraryItem) => void;
  activeCategory?: ResourceCategoryId;
  onCategoryChange?: (cat: ResourceCategoryId) => void;
  compact?: boolean;
}) {
  const [internalCategory, setInternalCategory] = useState<ResourceCategoryId>('media');
  const activeCategory = controlledCategory ?? internalCategory;
  const setActiveCategory = (cat: ResourceCategoryId) => {
    setInternalCategory(cat);
    onCategoryChange?.(cat);
  };
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const term = query.trim().toLowerCase();
    return RESOURCE_LIBRARY.filter((item) => {
      if (item.category !== activeCategory) return false;
      if (!term) return true;
      return item.title.toLowerCase().includes(term) || item.subtitle.toLowerCase().includes(term);
    });
  }, [activeCategory, query]);

  return (
    <div className="flex flex-col h-full min-h-0 gap-2.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <GalleryIcon className="h-4 w-4 text-[#9E2E8F] dark:text-[#F7C6EE] shrink-0" strokeWidth={1.8} />
          <h3 className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
            Media &amp; Resources
          </h3>
        </div>
        <Badge tone="neutral">{items.length}</Badge>
      </div>

      {/* Category Switcher (horizontal scrollable tabs for clean compact & mobile behavior) */}
      <div
        role="tablist"
        aria-label="Resource categories"
        className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5"
      >
        {RESOURCE_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id];
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 sq-btn-sm min-h-[34px] px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                  : 'bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      <SearchInput
        value={query}
        onChange={setQuery}
        controlSize="sm"
        placeholder={`Search ${RESOURCE_CATEGORIES.find((c) => c.id === activeCategory)?.label ?? 'items'}...`}
        ariaLabel="Filter timeline resources"
      />

      {/* Resource List */}
      <div className={`flex-1 overflow-y-auto scroll-adaptive pr-1 space-y-2 ${compact ? 'max-h-[46dvh]' : 'min-h-[200px]'}`}>
        {items.length === 0 ? (
          <div className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-5 text-center text-[12px] text-[#60605E] dark:text-[#9898A3]">
            No matching resources in this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="group sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-2 flex items-center gap-2.5 hover:bg-[#F3F2EE] dark:hover:bg-[#1A1A22] transition-colors"
              >
                {/* Visual Preview Tile */}
                {item.thumbnail ? (
                  <div className="relative h-12 w-16 sq-in-card-sm overflow-hidden shrink-0 bg-black/10">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-1 right-1 sq-chip bg-black/75 text-white px-1 py-0.5 text-[9.5px] font-tabular leading-none">
                      {item.defaultDuration}s
                    </span>
                  </div>
                ) : item.waveform ? (
                  <div
                    style={{ backgroundColor: item.accentBg }}
                    className="h-12 w-16 sq-in-card-sm px-1.5 flex items-center justify-center gap-[2px] shrink-0"
                  >
                    {item.waveform.slice(0, 12).map((bar, idx) => (
                      <span
                        key={idx}
                        style={{ height: `${Math.round(bar * 28)}px`, backgroundColor: item.accentText }}
                        className="w-[2px] rounded-full opacity-75"
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    style={{ backgroundColor: item.accentBg, color: item.accentText }}
                    className="h-12 w-16 sq-in-card-sm flex flex-col items-center justify-center px-1 text-center shrink-0"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider leading-tight line-clamp-2">
                      {item.defaultFxProps?.badgeText ?? item.clipKind}
                    </span>
                  </div>
                )}

                {/* Title + Meta */}
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] truncate font-tabular">
                    {item.subtitle}
                  </div>
                </div>

                {/* Add to Playhead CTA */}
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => onInsertResource(item)}
                  aria-label={`Add ${item.title} to timeline`}
                  leftIcon={<AddIcon className="h-3 w-3" />}
                  className="shrink-0"
                >
                  Add
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
