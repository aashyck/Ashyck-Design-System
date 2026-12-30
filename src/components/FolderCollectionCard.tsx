import { BrollClip, BrollCollection } from '../data/studioData';

interface FolderCollectionCardProps {
  collection: BrollCollection;
  clips: BrollClip[];
  onClick?: () => void;
  compact?: boolean;
}

export function FolderCollectionCard({
  collection,
  clips,
  onClick,
  compact = false,
}: FolderCollectionCardProps) {
  const isYours = collection.group === 'yours';
  const frontBg = isYours ? '#E8F268' : '#F7B8EC';
  const tabHighlight = isYours ? 'rgba(255,255,255,0.52)' : 'rgba(255,255,255,0.42)';
  const countText = `${clips.length} ${clips.length === 1 ? 'clip' : 'clips'}`;

  const previewClips = clips.slice(0, 3);
  const centerClip = previewClips[1] ?? previewClips[0];
  const rightClip = previewClips[2] ?? previewClips[0];

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative w-full text-left bg-transparent border-0 p-0 transition-transform duration-150 ease-out active:scale-[0.985] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C6EE] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFFFF] dark:focus-visible:ring-offset-[#141418] sq-block"
    >
      <div
        className={`relative w-full ${
          compact ? 'h-[154px]' : 'h-[172px]'
        } flex flex-col justify-end overflow-visible`}
      >
        {/* Subtle dark backing pocket so thumbnails feel genuinely tucked inside the folder */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-1 bottom-0 ${
            compact ? 'h-[82px]' : 'h-[94px]'
          } sq-block bg-black/[0.06] dark:bg-black/40`}
        />

        {/* Fanned thumbnail previews peeking behind the front flap */}
        <div
          className={`absolute inset-x-2 ${
            compact ? 'top-2 h-[88px]' : 'top-2 h-[102px]'
          } flex items-end justify-center pointer-events-none`}
        >
          {/* Back-left card */}
          <div
            className={`absolute ${
              compact ? 'w-[44%] h-[74px] left-1' : 'w-[45%] h-[86px] left-1'
            } sq-media overflow-hidden bg-[#EBEBE8] dark:bg-[#23232B] ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_2px_6px_rgba(0,0,0,0.06)] dark:shadow-[0_10px_20px_rgba(0,0,0,0.48)] -rotate-[8deg] origin-bottom transition-transform duration-200 ease-out group-hover:-translate-y-2 group-hover:-translate-x-1 group-hover:-rotate-[11deg]`}
          >
            {previewClips[0] && (
              <img
                src={previewClips[0].image}
                alt=""
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${previewClips[0].imageClass ?? ''}`}
              />
            )}
          </div>

          {/* Back-right card */}
          <div
            className={`absolute ${
              compact ? 'w-[44%] h-[74px] right-1' : 'w-[45%] h-[86px] right-1'
            } sq-media overflow-hidden bg-[#EBEBE8] dark:bg-[#23232B] ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_2px_6px_rgba(0,0,0,0.06)] dark:shadow-[0_10px_20px_rgba(0,0,0,0.48)] rotate-[7.5deg] origin-bottom transition-transform duration-200 ease-out group-hover:-translate-y-2 group-hover:translate-x-1 group-hover:rotate-[10.5deg]`}
          >
            {rightClip && (
              <img
                src={rightClip.image}
                alt=""
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${rightClip.imageClass ?? ''}`}
              />
            )}
          </div>

          {/* Center front card */}
          <div
            className={`relative z-10 ${
              compact ? 'w-[50%] h-[82px]' : 'w-[51%] h-[96px]'
            } sq-media overflow-hidden bg-[#EBEBE8] dark:bg-[#23232B] ring-1 ring-black/[0.09] dark:ring-white/[0.16] shadow-[0_3px_8px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_24px_rgba(0,0,0,0.58)] -translate-y-1 -rotate-[1deg] origin-bottom transition-transform duration-200 ease-out group-hover:-translate-y-3.5 group-hover:rotate-0`}
          >
            {centerClip && (
              <img
                src={centerClip.image}
                alt=""
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${centerClip.imageClass ?? ''}`}
              />
            )}
          </div>
        </div>

        {/* Smooth squircle tabbed folder front flap */}
        <div
          className={`relative z-20 w-full ${
            compact ? 'h-[82px]' : 'h-[94px]'
          } transition-transform duration-200 ease-out group-hover:-translate-y-0.5`}
        >
          <svg
            viewBox="0 0 320 118"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full drop-shadow-none dark:drop-shadow-[0_10px_22px_rgba(0,0,0,0.42)]"
            aria-hidden="true"
          >
            <path
              d="M 32 0 L 94 0 C 118 0, 130 18, 156 18 L 288 18 C 308 18, 320 29, 320 48 L 320 86 C 320 107, 308 118, 286 118 L 34 118 C 12 118, 0 107, 0 86 L 0 32 C 0 11, 12 0, 32 0 Z"
              fill={frontBg}
            />
            <path
              d="M 32 1.25 L 94 1.25 C 117.5 1.25, 129.5 19.25, 156 19.25 L 288 19.25 C 307 19.25, 318.75 29.5, 318.75 48"
              fill="none"
              stroke={tabHighlight}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          <div
            className={`relative z-10 h-full flex flex-col justify-end ${
              compact ? 'px-4 pb-3 pt-6' : 'px-4.5 pb-3.5 pt-7'
            }`}
          >
            <div
              className={`font-display font-bold tracking-[-0.02em] text-[#121214] leading-[1.15] truncate ${
                compact ? 'text-[14.5px]' : 'text-[15.5px]'
              }`}
            >
              {collection.title}
            </div>
            <div className="mt-0.5 text-[12px] font-medium text-[#121214]/65 font-tabular">
              {countText}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
