import { useState } from 'react';
import { CheckIcon, HeartIcon as HeartBold } from '@solar-icons/react/bold';
import { HeartIcon as HeartOutline } from '@solar-icons/react/outline';
import { Badge } from './DataDisplay';

/* --------------------------------------------------------------------------
 * ColorSwatch & ColorPalettePreview
 * -------------------------------------------------------------------------- */
export function ColorSwatch({
  name,
  hex,
  selected = false,
  onClick,
}: {
  name: string;
  hex: string;
  selected?: boolean;
  onClick?: (hex: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(hex)}
      className={`group flex flex-col gap-1.5 text-left cursor-pointer sq-in-card-sm p-1.5 transition ${
        selected ? 'ring-2 ring-inset ring-[#141416] dark:ring-[#F7C6EE]' : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
      }`}
    >
      <span
        style={{ backgroundColor: hex }}
        className="relative h-14 w-full min-w-[72px] sq-swatch border border-black/10 dark:border-white/10 block"
      >
        {selected && (
          <span className="absolute top-1.5 right-1.5 inline-flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#141416] text-white">
            <CheckIcon className="h-2.5 w-2.5" />
          </span>
        )}
      </span>
      <span className="text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] leading-tight truncate">{name}</span>
      <span className="font-mono text-[10.5px] text-[#60605E] dark:text-[#9898A3]">{hex}</span>
    </button>
  );
}

export function ColorPalettePreview({
  title,
  swatches,
  onPick,
}: {
  title: string;
  swatches: { name: string; hex: string }[];
  onPick?: (hex: string) => void;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-3">
      <h4 className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h4>
      <div className="grid grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-6 gap-2">
        {swatches.map((s) => (
          <ColorSwatch key={s.hex} name={s.name} hex={s.hex} onClick={onPick} />
        ))}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * TypographySpecimen
 * -------------------------------------------------------------------------- */
export function TypographySpecimen({
  label,
  spec,
  sample,
  className = 'text-[24px] font-bold',
}: {
  label: string;
  spec: string;
  sample: string;
  className?: string;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-1">
      <div className="flex items-center justify-between gap-2 text-[11px] text-[#60605E] dark:text-[#9898A3]">
        <span className="font-semibold">{label}</span>
        <span className="font-mono">{spec}</span>
      </div>
      <div className={`font-display text-[#141416] dark:text-[#F5F5F7] tracking-[-0.02em] leading-tight ${className}`}>
        {sample}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * DesignStylePreview & BrandReferencePreview
 * -------------------------------------------------------------------------- */
export function DesignStylePreview({
  name,
  description,
  colors,
  selected = false,
  onSelect,
}: {
  name: string;
  description: string;
  colors: string[];
  selected?: boolean;
  onSelect?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-2.5 cursor-pointer transition ${
        selected ? 'ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]' : 'hover:bg-[#FAF9F7] dark:hover:bg-[#1B1B22]'
      }`}
    >
      <div className="flex items-center gap-1.5">
        {colors.map((hex) => (
          <span key={hex} style={{ backgroundColor: hex }} className="h-5 flex-1 sq-mini border border-black/5" />
        ))}
      </div>
      <div>
        <div className="font-display text-[13.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{name}</div>
        <p className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">{description}</p>
      </div>
    </button>
  );
}

export function BrandReferencePreview({
  brand,
  tagline,
  primaryHex = '#F7C6EE',
  secondaryHex = '#EDF485',
}: {
  brand: string;
  tagline: string;
  primaryHex?: string;
  secondaryHex?: string;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 flex items-center gap-3.5">
      <div className="relative h-12 w-12 shrink-0 flex items-center justify-center">
        <span style={{ backgroundColor: primaryHex }} className="h-7 w-7 sq-mini -rotate-6 block ring-1 ring-black/10" />
        <span style={{ backgroundColor: secondaryHex }} className="h-7 w-7 sq-mini rotate-6 -ml-3 block ring-1 ring-black/10" />
      </div>
      <div className="min-w-0">
        <div className="font-display text-[15px] font-bold tracking-[-0.02em] text-[#141416] dark:text-[#F5F5F7] truncate">{brand}</div>
        <p className="text-[12px] text-[#60605E] dark:text-[#9898A3] truncate">{tagline}</p>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ReferenceCard, ReferenceGrid, Moodboard, ReferenceBoard
 * -------------------------------------------------------------------------- */
export interface ReferenceItem {
  id: string;
  title: string;
  source: string;
  src: string;
  tag?: string;
  liked?: boolean;
}

export function ReferenceCard({
  item,
  onToggleLike,
  onSelect,
}: {
  item: ReferenceItem;
  onToggleLike?: (id: string) => void;
  onSelect?: (item: ReferenceItem) => void;
}) {
  return (
    <article className="group flex flex-col gap-2">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect?.(item)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect?.(item);
          }
        }}
        className="relative aspect-[4/3] w-full sq-media surface-media overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22] cursor-pointer"
      >
        <img
          src={item.src}
          alt={item.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
        />
        {onToggleLike && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleLike(item.id);
            }}
            aria-label={item.liked ? 'Remove reference' : 'Save reference'}
            className={`absolute top-2 right-2 inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center sq-round cursor-pointer ${
              item.liked
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'bg-white/92 dark:bg-[#141418]/88 text-[#141416] dark:text-[#F5F5F7]'
            }`}
          >
            {item.liked ? <HeartBold className="h-3.5 w-3.5" /> : <HeartOutline className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
      <div className="px-0.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{item.title}</div>
          <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] truncate">{item.source}</div>
        </div>
        {item.tag && <Badge tone="neutral">{item.tag}</Badge>}
      </div>
    </article>
  );
}

export function ReferenceGrid({
  items,
  onToggleLike,
  onSelect,
}: {
  items: ReferenceItem[];
  onToggleLike?: (id: string) => void;
  onSelect?: (item: ReferenceItem) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 w-full">
      {items.map((item) => (
        <ReferenceCard key={item.id} item={item} onToggleLike={onToggleLike} onSelect={onSelect} />
      ))}
    </div>
  );
}

export function Moodboard({
  title,
  images,
  palette,
}: {
  title: string;
  images: string[];
  palette: string[];
}) {
  return (
    <div className="w-full sq-block surface-block p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-display text-[14.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h4>
        <div className="flex items-center gap-1">
          {palette.map((hex) => (
            <span key={hex} style={{ backgroundColor: hex }} className="h-4 w-4 sq-mini border border-black/10" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {images.slice(0, 3).map((src, i) => (
          <div
            key={`${src}-${i}`}
            className={`${i === 0 ? 'col-span-2 row-span-2 aspect-[4/3]' : 'aspect-[4/3]'} sq-in-block-md overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22]`}
          >
            <img src={src} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReferenceBoard({
  title,
  items,
  onSelect,
}: {
  title: string;
  items: ReferenceItem[];
  onSelect?: (item: ReferenceItem) => void;
}) {
  const [likedIds, setLikedIds] = useState<string[]>(() => items.filter((i) => i.liked).map((i) => i.id));
  const toggle = (id: string) =>
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="w-full sq-block surface-stage p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-display text-[14.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h4>
        <span className="text-[11.5px] font-tabular text-[#60605E] dark:text-[#9898A3]">
          {items.length} references · {likedIds.length} saved
        </span>
      </div>
      <ReferenceGrid
        items={items.map((i) => ({ ...i, liked: likedIds.includes(i.id) }))}
        onToggleLike={toggle}
        onSelect={onSelect}
      />
    </div>
  );
}
