import { HeartIcon as HeartBold, PlayIcon } from '@solar-icons/react/bold';
import { HeartIcon as HeartOutline } from '@solar-icons/react/outline';
import { BrollClip } from '../data/studioData';

interface BrollClipCardProps {
  clip: BrollClip;
  onToggleFavorite: (id: string) => void;
  onSelect?: (clip: BrollClip) => void;
}

export function BrollClipCard({ clip, onToggleFavorite, onSelect }: BrollClipCardProps) {
  const isUnused = clip.usedCount === 0;

  return (
    <article className="group flex flex-col">
      <div
        onClick={() => onSelect?.(clip)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect?.(clip);
          }
        }}
        className="relative aspect-[4/3] w-full sq-media surface-card overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C6EE] active:scale-[0.985] transition-transform duration-150"
      >
        <img
          src={clip.image}
          alt={clip.title}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03] ${
            clip.imageClass ?? ''
          }`}
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          <span className="inline-flex h-10 w-10 items-center justify-center sq-round bg-white/95 text-[#121214] shadow-md">
            <PlayIcon className="h-4 w-4 translate-x-[1px]" />
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(clip.id);
          }}
          aria-label={clip.favorite ? `Remove ${clip.title} from favorites` : `Favorite ${clip.title}`}
          className={`absolute top-2.5 right-2.5 inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center sq-round cursor-pointer ${
            clip.favorite
              ? 'btn-tactile-pink bg-[#F7C6EE] text-[#121214]'
              : 'btn-tactile-soft bg-white/90 dark:bg-[#141418]/85 text-[#161618] dark:text-[#F5F5F7] hover:bg-white dark:hover:bg-[#141418]'
          }`}
        >
          {clip.favorite ? (
            <HeartBold className="h-4 w-4" />
          ) : (
            <HeartOutline className="h-4 w-4" />
          )}
        </button>

        <span className="pointer-events-none absolute bottom-2.5 left-2.5 sq-chip bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white font-tabular">
          {clip.duration}
        </span>
      </div>

      <div className="mt-2.5 px-0.5 flex flex-col gap-1">
        <h3 className="font-display text-[13.5px] font-semibold tracking-[-0.01em] text-[#161618] dark:text-[#F5F5F7] leading-snug truncate">
          {clip.title}
        </h3>
        <div className="flex items-center justify-between gap-2 min-h-[22px]">
          {isUnused ? (
            <span className="inline-flex items-center sq-chip bg-[#EDF485] px-2 py-0.5 text-[11px] font-semibold text-[#121214]">
              Never used
            </span>
          ) : (
            <span className="text-[12px] text-[#62605C] dark:text-[#9898A3]">
              Used in {clip.usedCount} {clip.usedCount === 1 ? 'video' : 'videos'}
            </span>
          )}
          <span className="text-[11px] text-[#8E8E9B] dark:text-[#787885] font-tabular shrink-0">
            {clip.resolution}
          </span>
        </div>
      </div>
    </article>
  );
}
