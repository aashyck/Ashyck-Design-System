import React, { useEffect, useMemo, useState } from 'react';
import {
  ClapperboardPlayIcon,
  Folder2Icon,
  KeyboardIcon,
  LayersIcon,
  PaletteIcon,
  PlayCircleIcon,
  ChecklistMinimalisticIcon,
} from '@solar-icons/react/linear';
import { MagnifierIcon } from '@solar-icons/react/outline';
import type { BrollClip } from '../../data/studioData';
import { PROJECTS_LIBRARY } from '../../data/studioData';
import type {
  DemoBrandProfile,
  DemoCreativeAsset,
  DemoInspirationBoard,
} from '../../data/museMockData';
import { KEYBOARD_SHORTCUT_GROUPS } from '../../data/museMockData';
import type { TaskItem } from '../ds/Tasks';
import { Badge } from '../ds/DataDisplay';
import { Kbd } from '../ds/Button';
import { Modal } from '../ds/Overlays';

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

export type GlobalSearchCategory = 'all' | 'media' | 'assets' | 'inspiration' | 'brands' | 'projects' | 'tasks';

export interface GlobalSearchResultItem {
  id: string;
  category: Exclude<GlobalSearchCategory, 'all'>;
  title: string;
  subtitle: string;
  badge: string;
}

export function MuseGlobalSearchModal({
  open,
  onClose,
  clips,
  assets,
  boards,
  brands,
  tasks,
  recentQueries,
  onRecordQuery,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  clips: BrollClip[];
  assets: DemoCreativeAsset[];
  boards: DemoInspirationBoard[];
  brands: DemoBrandProfile[];
  tasks: TaskItem[];
  recentQueries: string[];
  onRecordQuery: (q: string) => void;
  onNavigate: (item: GlobalSearchResultItem) => void;
}) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<GlobalSearchCategory>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
    }
  }, [open]);

  const allItems = useMemo<GlobalSearchResultItem[]>(() => {
    const out: GlobalSearchResultItem[] = [];
    clips.forEach((c) =>
      out.push({
        id: c.id,
        category: 'media',
        title: c.title,
        subtitle: `${c.resolution} · ${c.duration} · ${c.tags.join(', ')}`,
        badge: 'Media',
      }),
    );
    assets.forEach((a) =>
      out.push({
        id: a.id,
        category: 'assets',
        title: a.name,
        subtitle: `${a.kind.toUpperCase()} · ${a.folder}${a.size ? ` · ${a.size}` : ''}`,
        badge: 'Asset',
      }),
    );
    boards.forEach((b) => {
      out.push({
        id: b.id,
        category: 'inspiration',
        title: b.title,
        subtitle: `Board · ${b.items.length} references`,
        badge: 'Board',
      });
      b.items.forEach((ref) => {
        out.push({
          id: `${b.id}::${ref.id}`,
          category: 'inspiration',
          title: ref.title,
          subtitle: `${b.title} · ${ref.tags.join(', ')}`,
          badge: 'Ref',
        });
      });
    });
    brands.forEach((br) =>
      out.push({
        id: br.id,
        category: 'brands',
        title: `${br.name} (${br.version})`,
        subtitle: br.tagline,
        badge: 'Brand',
      }),
    );
    PROJECTS_LIBRARY.forEach((p) =>
      out.push({
        id: p.id,
        category: 'projects',
        title: p.title,
        subtitle: `${p.aspect} · ${p.duration} · ${p.updated}`,
        badge: 'Project',
      }),
    );
    tasks.forEach((t) =>
      out.push({
        id: t.id,
        category: 'tasks',
        title: t.title,
        subtitle: `${t.tool} · ${t.state}`,
        badge: 'Task',
      }),
    );
    return out;
  }, [clips, assets, boards, brands, tasks]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (!term) return true;
      return (
        item.title.toLowerCase().includes(term) ||
        item.subtitle.toLowerCase().includes(term) ||
        item.badge.toLowerCase().includes(term)
      );
    });
  }, [allItems, query, cat]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, cat]);

  const handleSelect = (item: GlobalSearchResultItem) => {
    if (query.trim()) onRecordQuery(query.trim());
    onNavigate(item);
    onClose();
  };

  const renderIcon = (category: GlobalSearchResultItem['category']) => {
    if (category === 'media') return <PlayCircleIcon className="h-4 w-4" />;
    if (category === 'assets') return <Folder2Icon className="h-4 w-4" />;
    if (category === 'inspiration') return <LayersIcon className="h-4 w-4" />;
    if (category === 'brands') return <PaletteIcon className="h-4 w-4" />;
    if (category === 'tasks') return <ChecklistMinimalisticIcon className="h-4 w-4" />;
    return <ClapperboardPlayIcon className="h-4 w-4" />;
  };

  const categories: { id: GlobalSearchCategory; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'media', label: 'Media' },
    { id: 'assets', label: 'Assets' },
    { id: 'inspiration', label: 'Inspiration' },
    { id: 'brands', label: 'Brands' },
    { id: 'projects', label: 'Projects' },
    { id: 'tasks', label: 'Tasks' },
  ];

  const activeItem = filtered[Math.min(activeIndex, Math.max(0, filtered.length - 1))];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Search Across Muse Space"
      description="Jump directly to clips, Library assets, moodboards, brand kits, projects, or queued tasks."
      size="lg"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2 sq-control surface-track bg-[#F4F4F2] dark:bg-[#0D0D12] px-3 py-2">
          <MagnifierIcon className="h-4 w-4 text-[#60605E] dark:text-[#9898A3] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => (filtered.length === 0 ? 0 : (i + 1) % filtered.length));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => (filtered.length === 0 ? 0 : (i - 1 + filtered.length) % filtered.length));
              } else if (e.key === 'Enter' && activeItem) {
                e.preventDefault();
                handleSelect(activeItem);
              }
            }}
            placeholder="Search clips, fonts, boards, brand rules, tasks..."
            aria-label="Global workspace search"
            className="w-full bg-transparent text-[13.5px] text-[#141416] dark:text-[#F5F5F7] placeholder:text-[#78756E] outline-none"
          />
          <Kbd keys={['/']} />
        </div>

        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={cat === c.id}
              onClick={() => setCat(c.id)}
              className={`sq-btn-sm min-h-[32px] sm:min-h-0 px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                cat === c.id
                  ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                  : 'btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {!query.trim() && recentQueries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-[#60605E] dark:text-[#9898A3] font-medium">Recent:</span>
            {recentQueries.map((rq) => (
              <button
                key={rq}
                type="button"
                onClick={() => setQuery(rq)}
                className="sq-chip bg-[#F2F2EF] dark:bg-[#1C1C23] px-2 py-0.5 text-[#141416] dark:text-[#F5F5F7] hover:bg-[#E7E7E2] dark:hover:bg-[#262630] cursor-pointer"
              >
                {rq}
              </button>
            ))}
          </div>
        )}

        <div className="max-h-[320px] overflow-y-auto scroll-adaptive space-y-1 pr-0.5">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              No matching workspace items for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.slice(0, 24).map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={`${item.category}-${item.id}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(item)}
                  className={`w-full flex items-center justify-between gap-3 sq-in-card-sm px-3 py-2 text-left cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#FDF0FA] dark:bg-[#231B24] ring-1 ring-inset ring-[#F9B4ED]/80 dark:ring-[#F7C6EE]/40'
                      : 'hover:bg-[#F4F4F2] dark:hover:bg-[#1E1E25]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[#60605E] dark:text-[#9898A3] shrink-0">
                      {renderIcon(item.category)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <Badge tone="neutral">{item.badge}</Badge>
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
}

export function MuseShortcutsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (open) setFilter('');
  }, [open]);

  const filteredGroups = useMemo(() => {
    const term = filter.trim().toLowerCase();
    if (!term) return KEYBOARD_SHORTCUT_GROUPS;
    return KEYBOARD_SHORTCUT_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter(
        (i) =>
          i.label.toLowerCase().includes(term) ||
          g.category.toLowerCase().includes(term) ||
          (i.scope && i.scope.toLowerCase().includes(term)),
      ),
    })).filter((g) => g.items.length > 0);
  }, [filter]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Keyboard Shortcuts"
      description="All workspace shortcuts automatically pause when typing in an input or editor."
      size="lg"
    >
      <div className="space-y-3.5">
        <div className="flex items-center gap-2 sq-control surface-track bg-[#F4F4F2] dark:bg-[#0D0D12] px-3 py-2">
          <KeyboardIcon className="h-4 w-4 text-[#60605E] dark:text-[#9898A3] shrink-0" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter shortcuts (e.g. play, undo, media)..."
            aria-label="Filter keyboard shortcuts"
            className="w-full bg-transparent text-[13px] text-[#141416] dark:text-[#F5F5F7] placeholder:text-[#78756E] outline-none"
          />
          <Kbd keys={['?']} />
        </div>

        <div className="space-y-3 max-h-[360px] overflow-y-auto scroll-adaptive pr-0.5">
          {filteredGroups.length === 0 ? (
            <div className="py-8 text-center text-[12.5px] text-[#60605E] dark:text-[#9898A3]">
              No shortcuts match &ldquo;{filter}&rdquo;.
            </div>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.category} className="sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-3 space-y-2">
                <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[#60605E] dark:text-[#9898A3]">
                  {group.category}
                </div>
                <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
                  {group.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 py-2 first:pt-0.5 last:pb-0.5">
                      <div className="min-w-0">
                        <span className="text-[12.5px] font-medium text-[#141416] dark:text-[#F5F5F7]">
                          {item.label}
                        </span>
                        {item.scope && (
                          <span className="ml-2 text-[10.5px] text-[#60605E] dark:text-[#9898A3]">
                            ({item.scope})
                          </span>
                        )}
                      </div>
                      <Kbd keys={item.keys} />
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}
