import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftIcon, CloseIcon } from '@solar-icons/react/outline';
import { FolderOpenIcon } from '@solar-icons/react/bold';
import { BrollClip, BrollCollection } from '../data/studioData';
import { FolderCollectionCard } from './FolderCollectionCard';
import { BrollClipCard } from './BrollClipCard';

interface CollectionsViewProps {
  collections: BrollCollection[];
  clips: BrollClip[];
  createTrigger?: number;
  onCreateCollection: (title: string, group: 'yours' | 'tags') => void;
  onToggleFavorite: (clipId: string) => void;
  onSelectClip: (clip: BrollClip) => void;
  onToast: (msg: string) => void;
}

export function CollectionsView({
  collections,
  clips,
  createTrigger = 0,
  onCreateCollection,
  onToggleFavorite,
  onSelectClip,
  onToast,
}: CollectionsViewProps) {
  const [openCollectionId, setOpenCollectionId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newGroup, setNewGroup] = useState<'yours' | 'tags'>('yours');

  // Allow the top bar primary CTA ("+ New collection") to toggle the inline creator
  useEffect(() => {
    if (createTrigger > 0) {
      setOpenCollectionId(null);
      setIsCreating((v) => !v);
    }
  }, [createTrigger]);

  const yourCollections = useMemo(
    () => collections.filter((c) => c.group === 'yours'),
    [collections],
  );
  const tagCollections = useMemo(
    () => collections.filter((c) => c.group === 'tags'),
    [collections],
  );

  const openCollection = useMemo(
    () => collections.find((c) => c.id === openCollectionId) ?? null,
    [collections, openCollectionId],
  );

  const openCollectionClips = useMemo(() => {
    if (!openCollection) return [];
    if (openCollection.tagId) {
      return clips.filter((clip) => clip.tags.includes(openCollection.tagId!));
    }
    return clips.filter((clip) => openCollection.clipIds.includes(clip.id));
  }, [openCollection, clips]);

  const getClipsForCollection = (col: BrollCollection) => {
    if (col.tagId) {
      return clips.filter((clip) => clip.tags.includes(col.tagId!));
    }
    return clips.filter((clip) => col.clipIds.includes(clip.id));
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    onCreateCollection(trimmed, newGroup);
    setNewTitle('');
    setIsCreating(false);
    onToast(`Created "${trimmed}" collection`);
  };

  if (openCollection) {
    return (
      <div className="flex-1 overflow-y-auto scroll-adaptive pr-0.5 pb-6">
        <div className="max-w-[1280px] mx-auto space-y-3">
          <section className="sq-block surface-block p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => setOpenCollectionId(null)}
                aria-label="Back to collections"
                className="btn-tactile-soft inline-flex h-9 w-9 items-center justify-center sq-in-block-lg bg-[#F2F2EF] dark:bg-[#1E1E25] hover:bg-[#E6E6E2] dark:hover:bg-[#282832] text-[#161618] dark:text-[#F5F5F7] shrink-0 cursor-pointer"
              >
                <ArrowLeftIcon className="h-[18px] w-[18px]" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span
                    className="inline-block h-3.5 w-3.5 sq-mini shrink-0"
                    style={{ backgroundColor: openCollection.group === 'yours' ? '#EDF485' : '#F7C6EE' }}
                  />
                  <h1 className="font-display text-[20px] font-bold tracking-[-0.02em] text-[#161618] dark:text-[#F5F5F7] truncate">
                    {openCollection.title}
                  </h1>
                  <span className="text-[12.5px] font-medium text-[#62605C] dark:text-[#9898A3] font-tabular">
                    {openCollectionClips.length}{' '}
                    {openCollectionClips.length === 1 ? 'clip' : 'clips'}
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] text-[#62605C] dark:text-[#9898A3]">
                  {openCollection.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToast(`Added ${openCollectionClips.length} clips to editor tray`)}
              className="btn-tactile-pastel sq-in-block-lg bg-[#E9F36F] hover:bg-[#DFEB56] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] px-4 py-2 text-[12px] font-bold text-[#121214] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Use in editor</span>
            </button>
          </section>

          <section className="sq-block surface-block p-5 sm:p-6">
            {openCollectionClips.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {openCollectionClips.map((clip) => (
                  <BrollClipCard
                    key={clip.id}
                    clip={clip}
                    onToggleFavorite={onToggleFavorite}
                    onSelect={onSelectClip}
                  />
                ))}
              </div>
            ) : (
              <div className="py-16 text-center space-y-2">
                <div className="inline-flex h-12 w-12 items-center justify-center sq-control bg-[#F9B4ED]/40 dark:bg-[#F7C6EE]/20 text-[#141416] dark:text-[#F7C6EE] mx-auto mb-1">
                  <FolderOpenIcon className="h-6 w-6" />
                </div>
                <div className="font-display text-[16px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
                  This folder is ready for clips
                </div>
                <p className="text-[13px] text-[#62605C] dark:text-[#9898A3]">
                  Open the B-roll library and add favorite shots to fill this collection.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive pr-0.5 pb-6">
      <div className="max-w-[1280px] mx-auto space-y-3">
        {isCreating && (
          <form
            onSubmit={handleCreateSubmit}
            className="sq-block surface-block ring-2 ring-inset ring-[#F7C6EE]/75 p-4 sm:p-5 flex flex-wrap items-center gap-3"
          >
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Collection name (e.g., Spring launch reel)"
              autoFocus
              className="flex-1 min-w-[220px] sq-in-block-lg bg-[#F2F2EF] dark:bg-[#1E1E25] focus:ring-1 focus:ring-[#121214]/25 dark:focus:ring-[#F7C6EE]/60 px-3.5 py-2 text-[13px] text-[#161618] dark:text-[#F5F5F7] placeholder:text-[#62605C] dark:placeholder:text-[#9898A3] outline-none"
            />
            <div className="inline-flex items-center gap-1 sq-track surface-track bg-[#EBEBE8] dark:bg-[#09090C] p-1">
              <button
                type="button"
                onClick={() => setNewGroup('yours')}
                className={`sq-tab px-3 py-1.5 text-[12px] font-semibold cursor-pointer ${
                  newGroup === 'yours'
                    ? 'btn-tactile-pastel bg-[#EDF485] text-[#121214]'
                    : 'text-[#62605C] dark:text-[#C8C8D4] transition-colors'
                }`}
              >
                <span>Yours (Yellow)</span>
              </button>
              <button
                type="button"
                onClick={() => setNewGroup('tags')}
                className={`sq-tab px-3 py-1.5 text-[12px] font-semibold cursor-pointer ${
                  newGroup === 'tags'
                    ? 'btn-tactile-pink bg-[#F7C6EE] text-[#121214]'
                    : 'text-[#62605C] dark:text-[#C8C8D4] transition-colors'
                }`}
              >
                <span>From tags (Pink)</span>
              </button>
            </div>
            <button
              type="submit"
              disabled={!newTitle.trim()}
              className="btn-tactile-dark sq-btn bg-[#121214] dark:bg-[#F5F5F7] text-white dark:text-[#121214] px-4 py-2 text-[12px] font-semibold hover:opacity-92 disabled:opacity-40 cursor-pointer"
            >
              <span>Create folder</span>
            </button>
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              aria-label="Cancel new collection"
              className="inline-flex h-8.5 w-8.5 items-center justify-center sq-control text-[#62605C] dark:text-[#9898A3] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </form>
        )}

        <section className="sq-block surface-block px-5 sm:px-6 pt-5 pb-6 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7]">
              Yours
            </h2>
            <span className="text-[12px] text-[#62605C] dark:text-[#9898A3] font-tabular">
              {yourCollections.length} folders
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {yourCollections.map((col) => (
              <FolderCollectionCard
                key={col.id}
                collection={col}
                clips={getClipsForCollection(col)}
                onClick={() => setOpenCollectionId(col.id)}
              />
            ))}
          </div>
        </section>

        <section className="sq-block surface-block px-5 sm:px-6 pt-5 pb-6 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[#161618] dark:text-[#F5F5F7]">
              Made from your tags
            </h2>
            <span className="text-[12px] text-[#62605C] dark:text-[#9898A3] font-tabular">
              {tagCollections.length} folders
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {tagCollections.map((col) => (
              <FolderCollectionCard
                key={col.id}
                collection={col}
                clips={getClipsForCollection(col)}
                onClick={() => setOpenCollectionId(col.id)}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
