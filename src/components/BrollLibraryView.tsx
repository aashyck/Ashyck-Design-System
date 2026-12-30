import { useMemo, useState } from 'react';
import { CheckCircleIcon, CheckIcon, MagnifierIcon, UploadMinimalisticIcon } from '@solar-icons/react/bold';
import { TrashBinMinimalisticIcon } from '@solar-icons/react/linear';
import { CloseIcon, MagnifierIcon as MagnifierOutline } from '@solar-icons/react/outline';
import {
  BROLL_TAGS,
  BrollClip,
  BrollTagId,
  CREATOR_ACCOUNTS,
  DuplicateGroup,
} from '../data/studioData';
import { BrollClipCard } from './BrollClipCard';

interface BrollLibraryViewProps {
  clips: BrollClip[];
  activeAccountId: string | null;
  onClearAccountFilter: () => void;
  onToggleFavorite: (id: string) => void;
  onImportSample: () => void;
  onSelectClip: (clip: BrollClip) => void;
}

export function BrollLibraryView({
  clips,
  activeAccountId,
  onClearAccountFilter,
  onToggleFavorite,
  onImportSample,
  onSelectClip,
}: BrollLibraryViewProps) {
  const [query, setQuery] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<BrollTagId>('all');

  const activeAccount = useMemo(
    () => CREATOR_ACCOUNTS.find((a) => a.id === activeAccountId) ?? null,
    [activeAccountId],
  );

  const accountScopedClips = useMemo(
    () => (activeAccountId ? clips.filter((c) => c.accountId === activeAccountId) : clips),
    [clips, activeAccountId],
  );

  const filteredClips = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accountScopedClips.filter((clip) => {
      const matchesTag = selectedTag === 'all' || clip.tags.includes(selectedTag);
      if (!matchesTag) return false;
      if (!q) return true;
      const haystack = `${clip.title} ${clip.description} ${clip.tags.join(' ')} ${
        clip.usedCount === 0 ? 'never used fresh unused' : ''
      } ${clip.favorite ? 'favorite heart starred' : ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [accountScopedClips, selectedTag, query]);

  const getTagCount = (tagId: BrollTagId) => {
    if (tagId === 'all') return accountScopedClips.length;
    return accountScopedClips.filter((c) => c.tags.includes(tagId)).length;
  };

  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive pr-0.5 pb-2">
      <div className="max-w-[1260px] mx-auto space-y-3 pb-4">
        <section className="sq-block surface-block p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 min-w-0 flex items-center sq-in-block-lg surface-track bg-[#F2F2EF] dark:bg-[#0C0C10] focus-within:ring-1 focus-within:ring-[#121214]/25 dark:focus-within:ring-[#F7C6EE]/55 px-3.5 py-2.5">
              <MagnifierOutline className="h-4 w-4 text-[#62605C] dark:text-[#9898A3] shrink-0 mr-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Describe the shot you need"
                aria-label="Describe the shot you need"
                className="w-full bg-transparent text-[13.5px] text-[#161618] dark:text-[#F5F5F7] placeholder:text-[#62605C] dark:placeholder:text-[#9898A3] outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="ml-2 inline-flex h-5 w-5 items-center justify-center sq-round text-[#62605C] hover:text-[#121214] dark:hover:text-[#F5F5F7] cursor-pointer"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onImportSample}
              className="btn-tactile-pastel inline-flex items-center justify-center gap-2 sq-in-block-lg bg-[#E9F36F] hover:bg-[#DFEB56] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] px-4 py-2.5 text-[12.5px] font-bold text-[#121214] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UploadMinimalisticIcon className="h-4 w-4" />
              <span>Import footage</span>
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scroll-adaptive">
            {BROLL_TAGS.map((tag) => {
              const active = selectedTag === tag.id;
              const count = getTagCount(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => setSelectedTag(tag.id)}
                  className={`inline-flex items-center gap-2 sq-in-block-lg pl-1.5 pr-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'btn-tactile-dark bg-[#121214] text-white dark:bg-[#F5F5F7] dark:text-[#121214]'
                      : 'btn-tactile-soft surface-card bg-[#F2F2EF] text-[#121214] hover:bg-[#E6E6E2] dark:bg-[#1C1C23] dark:text-[#E4E4EC] dark:hover:bg-[#25252F]'
                  }`}
                >
                  <span className="h-5.5 w-5.5 sq-round overflow-hidden shrink-0">
                    <img
                      src={tag.avatar}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <span className="font-semibold">{tag.label}</span>
                  <span
                    className={`font-tabular text-[11.5px] ${
                      active ? 'text-white/75 dark:text-[#121214]/70' : 'text-[#62605C] dark:text-[#9898A3]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="sq-block surface-block p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7]">
                {selectedTag === 'all'
                  ? 'B-roll library'
                  : BROLL_TAGS.find((t) => t.id === selectedTag)?.label}
              </h1>
              <span className="text-[12.5px] text-[#62605C] dark:text-[#9898A3] font-tabular">
                {filteredClips.length} {filteredClips.length === 1 ? 'clip' : 'clips'}
              </span>
            </div>

            {activeAccount && (
              <button
                type="button"
                onClick={onClearAccountFilter}
                className="inline-flex items-center gap-1.5 sq-btn-sm bg-[#F2F2EF] dark:bg-[#1E1E25] hover:bg-[#E6E6E2] dark:hover:bg-[#282832] px-3 py-1 text-[11.5px] font-medium text-[#161618] dark:text-[#F5F5F7] cursor-pointer"
              >
                <span
                  className="h-2.5 w-2.5 sq-mini shrink-0"
                  style={{ backgroundColor: activeAccount.dotColor }}
                />
                <span>{activeAccount.handle}</span>
                <CloseIcon className="h-3 w-3 opacity-60" />
              </button>
            )}
          </div>

          {filteredClips.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-6">
              {filteredClips.map((clip) => (
                <BrollClipCard
                  key={clip.id}
                  clip={clip}
                  onToggleFavorite={onToggleFavorite}
                  onSelect={onSelectClip}
                />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center space-y-2.5">
              <div className="inline-flex h-12 w-12 items-center justify-center sq-control bg-[#F4F4F2] dark:bg-[#1E1E25] text-[#141416] dark:text-[#F5F5F7] mx-auto mb-1">
                <MagnifierIcon className="h-6 w-6" />
              </div>
              <div className="font-display text-[16px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                No matching shots found
              </div>
              <p className="text-[13px] text-[#62605C] dark:text-[#9898A3]">
                Try a broader description like “sunlit desk”, “matcha”, or “packing”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedTag('all');
                  onClearAccountFilter();
                }}
                className="btn-tactile-pink mt-1 sq-btn-sm bg-[#F7C6EE] hover:bg-[#F2B0E5] px-4 py-1.5 text-[12px] font-semibold text-[#121214] cursor-pointer"
              >
                <span>Reset filters</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

interface DuplicatesViewProps {
  duplicates: DuplicateGroup[];
  onResolveDuplicate: (id: string) => void;
  onResolveAll: () => void;
}

export function DuplicatesView({
  duplicates,
  onResolveDuplicate,
  onResolveAll,
}: DuplicatesViewProps) {
  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive pr-0.5 pb-2">
      <div className="max-w-[1160px] mx-auto space-y-3 pb-4">
        <section className="sq-block surface-block p-5 sm:p-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-[24px] font-bold tracking-[-0.025em] text-[#161618] dark:text-[#F5F5F7]">
                Duplicates
              </h1>
              {duplicates.length > 0 && (
                <span className="inline-flex items-center justify-center sq-chip bg-[#F7C6EE] px-2 py-0.5 text-[11.5px] font-bold text-[#121214] font-tabular">
                  {duplicates.length}
                </span>
              )}
            </div>
            <p className="mt-1 text-[13px] text-[#62605C] dark:text-[#9898A3]">
              Near-identical takes detected across camera imports so you can free up space cleanly.
            </p>
          </div>
          {duplicates.length > 0 && (
            <button
              type="button"
              onClick={onResolveAll}
              className="btn-tactile-pastel sq-btn bg-[#E9F36F] hover:bg-[#DFEB56] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] px-4 py-2 text-[12px] font-bold text-[#121214] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Keep best for all</span>
            </button>
          )}
        </section>

        {duplicates.length > 0 ? (
          <div className="space-y-3">
            {duplicates.map((group) => (
              <section key={group.id} className="sq-block surface-block p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-[16px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                      {group.label}
                    </h2>
                    <div className="text-[12px] text-[#62605C] dark:text-[#9898A3]">
                      {group.reason}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onResolveDuplicate(group.id)}
                    className="btn-tactile-dark inline-flex items-center gap-1.5 sq-btn-sm bg-[#121214] dark:bg-[#F5F5F7] text-white dark:text-[#121214] hover:opacity-92 px-3.5 py-2 text-[12px] font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <TrashBinMinimalisticIcon className="h-3.5 w-3.5" strokeWidth={1.9} />
                    <span>Keep best &amp; remove copy</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="sq-in-block-lg surface-card bg-[#F0F6EC] dark:bg-[#191D19] p-3 flex items-center gap-3.5">
                    <div className="relative h-20 w-28 sq-in-card-sm overflow-hidden shrink-0">
                      <img
                        src={group.best.image}
                        alt={group.best.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-1 left-1 sq-mini bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white font-tabular">
                        {group.best.duration}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex items-center gap-1 sq-chip bg-[#BDE7C8] px-2 py-0.5 text-[10.5px] font-bold text-[#121214] mb-1">
                        <CheckIcon className="h-3 w-3" />
                        Keep best
                      </span>
                      <div className="text-[13px] font-semibold text-[#161618] dark:text-[#F5F5F7] truncate">
                        {group.best.title}
                      </div>
                      <div className="text-[11.5px] text-[#62605C] dark:text-[#9898A3] font-tabular">
                        {group.best.meta}
                      </div>
                    </div>
                  </div>

                  <div className="sq-in-block-lg surface-card bg-[#F9F0F6] dark:bg-[#1C191E] p-3 flex items-center gap-3.5 opacity-90">
                    <div className="relative h-20 w-28 sq-in-card-sm overflow-hidden shrink-0">
                      <img
                        src={group.copy.image}
                        alt={group.copy.title}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover ${group.copy.imageClass ?? ''}`}
                      />
                      <span className="absolute bottom-1 left-1 sq-mini bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white font-tabular">
                        {group.copy.duration}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex items-center sq-chip bg-[#F7C6EE] px-2 py-0.5 text-[10.5px] font-bold text-[#121214] mb-1">
                        Duplicate copy
                      </span>
                      <div className="text-[13px] font-medium text-[#161618] dark:text-[#F5F5F7] truncate">
                        {group.copy.title}
                      </div>
                      <div className="text-[11.5px] text-[#62605C] dark:text-[#9898A3] font-tabular">
                        {group.copy.meta}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section className="sq-block surface-block py-16 text-center space-y-2">
            <div className="inline-flex h-12 w-12 items-center justify-center sq-control bg-[#BDE7C8] text-[#121214] mx-auto mb-1">
              <CheckCircleIcon className="h-6 w-6" />
            </div>
            <div className="font-display text-[17px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
              Library is all cleaned up
            </div>
            <p className="text-[13px] text-[#62605C] dark:text-[#9898A3]">
              Zero duplicate B-roll clips left to review.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
