import React, { useRef, useState } from 'react';
import { CheckIcon } from '@solar-icons/react/bold';
import {
  AltArrowDownIcon,
  AltArrowRightIcon,
  CodeFileIcon,
  CopyCheckIcon,
  CopyIcon,
  FileIcon,
  FileTextIcon,
  Folder2Icon,
  FolderOpenIcon,
  GalleryMinimalisticIcon,
  MusicNoteIcon,
  ShieldCheckIcon,
  TrashBinMinimalisticIcon,
  UploadMinimalisticIcon,
  VideoFrameIcon,
} from '@solar-icons/react/linear';
import { Badge } from './DataDisplay';
import { Button } from './Button';
import { ContextMenu, MenuAction, Modal } from './Overlays';
import { SearchInput } from './Inputs';

export type AssetKind = 'image' | 'video' | 'audio' | 'svg' | 'font' | 'doc';

export interface AssetItem {
  id: string;
  name: string;
  kind: AssetKind;
  size: string;
  updated: string;
  dimensions?: string;
  src?: string;
  duplicateCount?: number;
  license?: string;
  folderId?: string;
}

/* --------------------------------------------------------------------------
 * FileTypeIcon
 * -------------------------------------------------------------------------- */
export function FileTypeIcon({ kind, className = 'h-4 w-4' }: { kind: AssetKind; className?: string }) {
  const map: Record<AssetKind, { icon: React.ReactNode; color: string }> = {
    image: { icon: <GalleryMinimalisticIcon className={className} strokeWidth={1.8} />, color: 'bg-[#FDF0FA] dark:bg-[#2A1D2B] text-[#9E2E8F] dark:text-[#F7C6EE]' },
    video: { icon: <VideoFrameIcon className={className} strokeWidth={1.8} />, color: 'bg-[#EEF6FB] dark:bg-[#192832] text-[#175B78] dark:text-[#B0E0F7]' },
    audio: { icon: <MusicNoteIcon className={className} strokeWidth={1.8} />, color: 'bg-[#ECF8EF] dark:bg-[#1A2A1F] text-[#1E6A42] dark:text-[#BDE7C8]' },
    svg: { icon: <CodeFileIcon className={className} strokeWidth={1.8} />, color: 'bg-[#FEF6EC] dark:bg-[#2C2117] text-[#8F4D12] dark:text-[#FCD5B5]' },
    font: { icon: <FileTextIcon className={className} strokeWidth={1.8} />, color: 'bg-[#F4F0FD] dark:bg-[#241E30] text-[#55368E] dark:text-[#DCC9F7]' },
    doc: { icon: <FileIcon className={className} strokeWidth={1.8} />, color: 'bg-[#EFEFED] dark:bg-[#22222A] text-[#555552] dark:text-[#C8C8D4]' },
  };
  const cfg = map[kind];
  return (
    <span className={`inline-flex h-8 w-8 items-center justify-center sq-in-composer shrink-0 ${cfg.color}`}>
      {cfg.icon}
    </span>
  );
}

/* --------------------------------------------------------------------------
 * DuplicateAssetIndicator
 * -------------------------------------------------------------------------- */
export function DuplicateAssetIndicator({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <Badge tone="pink" className="gap-1">
      <CopyCheckIcon className="h-3 w-3" strokeWidth={1.8} />
      <span>{count} dup</span>
    </Badge>
  );
}

/* --------------------------------------------------------------------------
 * AssetCard (Composes Preview, FileTypeIcon, Selection Indicator, Metadata, ContextMenu)
 * -------------------------------------------------------------------------- */
export function AssetCard({
  asset,
  selected = false,
  onSelect,
  onAction,
}: {
  asset: AssetItem;
  selected?: boolean;
  onSelect?: (asset: AssetItem) => void;
  onAction?: (action: string, asset: AssetItem) => void;
}) {
  const menu: MenuAction[] = [
    { id: 'copy', label: 'Copy filename', icon: <CopyIcon className="h-3.5 w-3.5" />, onSelect: () => onAction?.('copy', asset) },
    { id: 'del', label: 'Delete asset', icon: <TrashBinMinimalisticIcon className="h-3.5 w-3.5" />, danger: true, dividerBefore: true, onSelect: () => onAction?.('delete', asset) },
  ];

  return (
    <ContextMenu items={menu}>
      <button
        type="button"
        onClick={() => onSelect?.(asset)}
        className={`group w-full text-left sq-card surface-card bg-white dark:bg-[#141418] p-2.5 flex flex-col gap-2.5 cursor-pointer transition ${
          selected
            ? 'ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]'
            : 'hover:bg-[#FAF9F7] dark:hover:bg-[#1B1B22]'
        }`}
      >
        <div className="relative aspect-[4/3] w-full sq-in-card-sm overflow-hidden bg-[#F2F2EF] dark:bg-[#1D1D25] flex items-center justify-center">
          {asset.src ? (
            <img
              src={asset.src}
              alt={asset.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
            />
          ) : (
            <FileTypeIcon kind={asset.kind} className="h-5 w-5" />
          )}

          <span
            className={`absolute top-2 left-2 inline-flex h-6 w-6 sm:h-5 sm:w-5 items-center justify-center sq-chip transition-colors ${
              selected
                ? 'bg-[#141416] dark:bg-[#F7C6EE] text-white dark:text-[#160C15]'
                : 'bg-white/85 dark:bg-[#141418]/80 border border-black/15 dark:border-white/20 opacity-85 sm:opacity-0 sm:group-hover:opacity-100'
            }`}
          >
            {selected && <CheckIcon className="h-3 w-3" />}
          </span>

          {asset.duplicateCount && asset.duplicateCount > 0 && (
            <span className="absolute top-2 right-2">
              <DuplicateAssetIndicator count={asset.duplicateCount} />
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 min-w-0 px-0.5">
          <FileTypeIcon kind={asset.kind} className="h-3.5 w-3.5" />
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{asset.name}</div>
            <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] font-tabular truncate">
              {asset.kind.toUpperCase()} · {asset.size}
            </div>
          </div>
        </div>
      </button>
    </ContextMenu>
  );
}

/* --------------------------------------------------------------------------
 * AssetGrid & AssetList
 * -------------------------------------------------------------------------- */
export function AssetGrid({
  assets,
  selectedIds = [],
  onSelect,
  onAction,
}: {
  assets: AssetItem[];
  selectedIds?: string[];
  onSelect?: (asset: AssetItem) => void;
  onAction?: (action: string, asset: AssetItem) => void;
}) {
  return (
    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 w-full">
      {assets.map((asset) => (
        <AssetCard
          key={asset.id}
          asset={asset}
          selected={selectedIds.includes(asset.id)}
          onSelect={onSelect}
          onAction={onAction}
        />
      ))}
    </div>
  );
}

export function AssetList({
  assets,
  selectedIds = [],
  onSelect,
}: {
  assets: AssetItem[];
  selectedIds?: string[];
  onSelect?: (asset: AssetItem) => void;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-1.5 space-y-0.5">
      {assets.map((asset) => {
        const active = selectedIds.includes(asset.id);
        return (
          <button
            key={asset.id}
            type="button"
            onClick={() => onSelect?.(asset)}
            className={`w-full flex items-center justify-between gap-3 sq-in-card-sm px-2.5 py-2 text-left cursor-pointer transition-colors ${
              active
                ? 'bg-[#FDF0FA] dark:bg-[#231B24] ring-1 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]/60'
                : 'hover:bg-[#F4F4F2] dark:hover:bg-[#1E1E25]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <FileTypeIcon kind={asset.kind} className="h-4 w-4" />
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{asset.name}</div>
                <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] font-tabular">
                  {asset.dimensions ?? asset.kind.toUpperCase()} · {asset.updated}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {asset.duplicateCount && asset.duplicateCount > 0 && <DuplicateAssetIndicator count={asset.duplicateCount} />}
              <span className="text-[11.5px] font-tabular text-[#60605E] dark:text-[#9898A3]">{asset.size}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * FileProperties, LicenseInformation, AssetInspector, AssetDetailsPanel
 * -------------------------------------------------------------------------- */
export function FileProperties({ asset }: { asset: AssetItem }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">File Type</dt>
        <dd className="font-semibold uppercase text-[#141416] dark:text-[#F5F5F7]">{asset.kind}</dd>
      </div>
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">Size</dt>
        <dd className="font-semibold font-tabular text-[#141416] dark:text-[#F5F5F7]">{asset.size}</dd>
      </div>
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">Dimensions</dt>
        <dd className="font-semibold font-tabular text-[#141416] dark:text-[#F5F5F7]">{asset.dimensions ?? '—'}</dd>
      </div>
      <div>
        <dt className="text-[#60605E] dark:text-[#9898A3]">Updated</dt>
        <dd className="font-semibold text-[#141416] dark:text-[#F5F5F7]">{asset.updated}</dd>
      </div>
    </dl>
  );
}

export function LicenseInformation({ license = 'Commercial · Owned by studio' }: { license?: string }) {
  return (
    <div className="flex items-center gap-2 sq-in-card-sm bg-[#ECF8EF] dark:bg-[#19281E] px-3 py-2 text-[12px] text-[#1E6A42] dark:text-[#BDE7C8]">
      <ShieldCheckIcon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
      <span className="font-medium truncate">{license}</span>
    </div>
  );
}

export function AssetDetailsPanel({ asset }: { asset: AssetItem }) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-3.5">
      <div className="flex items-center gap-3">
        <FileTypeIcon kind={asset.kind} />
        <div className="min-w-0">
          <h4 className="font-display text-[14px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{asset.name}</h4>
          <span className="text-[11px] text-[#60605E] dark:text-[#9898A3]">{asset.kind.toUpperCase()} asset</span>
        </div>
      </div>
      <FileProperties asset={asset} />
      <LicenseInformation license={asset.license} />
    </div>
  );
}

export function AssetInspector({
  asset,
  onUse,
}: {
  asset: AssetItem;
  onUse?: (asset: AssetItem) => void;
}) {
  return (
    <aside className="w-full sq-inspector surface-inspector p-4 space-y-3.5">
      <div className="aspect-[16/10] w-full sq-media overflow-hidden bg-[#F2F2EF] dark:bg-[#1B1B22] flex items-center justify-center">
        {asset.src ? (
          <img src={asset.src} alt={asset.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
        ) : (
          <FileTypeIcon kind={asset.kind} className="h-6 w-6" />
        )}
      </div>
      <AssetDetailsPanel asset={asset} />
      {onUse && (
        <Button variant="pastel" size="sm" className="w-full" onClick={() => onUse(asset)}>
          Insert asset
        </Button>
      )}
    </aside>
  );
}

/* --------------------------------------------------------------------------
 * FolderTree & FileBrowser
 * -------------------------------------------------------------------------- */
export interface FolderNode {
  id: string;
  label: string;
  count: number;
  children?: FolderNode[];
}

export function FolderTree({
  nodes,
  selectedId,
  onSelect,
}: {
  nodes: FolderNode[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState<string[]>(() => nodes.map((n) => n.id));
  const toggle = (id: string) =>
    setExpanded((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const renderNode = (node: FolderNode, depth = 0) => {
    const isOpen = expanded.includes(node.id);
    const active = selectedId === node.id;
    const hasChildren = Boolean(node.children?.length);
    return (
      <div key={node.id}>
        <div
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
          className={`flex items-center gap-1.5 sq-in-card-sm min-h-[40px] sm:min-h-0 pr-2.5 py-1.5 text-[12.5px] transition-colors ${
            active
              ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-semibold'
              : 'text-[#141416] dark:text-[#E4E4EC] hover:bg-[#F2F2EF] dark:hover:bg-[#1F1F28]'
          }`}
        >
          {hasChildren ? (
            <button
              type="button"
              aria-label={isOpen ? `Collapse ${node.label}` : `Expand ${node.label}`}
              onClick={() => toggle(node.id)}
              className="p-0.5 cursor-pointer opacity-70"
            >
              {isOpen ? (
                <AltArrowDownIcon className="h-3 w-3" strokeWidth={2} />
              ) : (
                <AltArrowRightIcon className="h-3 w-3" strokeWidth={2} />
              )}
            </button>
          ) : (
            <span className="w-4 shrink-0" />
          )}
          <button
            type="button"
            onClick={() => onSelect(node.id)}
            className="flex-1 flex items-center gap-2 text-left min-w-0 cursor-pointer"
          >
            {isOpen && hasChildren ? (
              <FolderOpenIcon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
            ) : (
              <Folder2Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
            )}
            <span className="truncate">{node.label}</span>
            <span className={`ml-auto font-tabular text-[11px] ${active ? 'opacity-70' : 'text-[#60605E] dark:text-[#9898A3]'}`}>
              {node.count}
            </span>
          </button>
        </div>
        {hasChildren && isOpen && node.children!.map((child) => renderNode(child, depth + 1))}
      </div>
    );
  };

  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-2 space-y-0.5">
      {nodes.map((node) => renderNode(node))}
    </div>
  );
}

export function FileBrowser({
  folders,
  assets,
  onSelectAsset,
}: {
  folders: FolderNode[];
  assets: AssetItem[];
  onSelectAsset: (asset: AssetItem) => void;
}) {
  const [folderId, setFolderId] = useState(folders[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([assets[0]?.id ?? '']);

  const filtered = assets.filter((a) => {
    const inQuery = !search.trim() || a.name.toLowerCase().includes(search.toLowerCase());
    const inFolder = !folderId || folderId === 'all' || a.folderId === folderId;
    return inQuery && inFolder;
  });

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-[210px_1fr] gap-3 items-start">
      <FolderTree nodes={folders} selectedId={folderId} onSelect={setFolderId} />
      <div className="space-y-2.5 min-w-0">
        <SearchInput value={search} onChange={setSearch} placeholder="Filter files..." controlSize="sm" />
        <AssetList
          assets={filtered.length ? filtered : assets.slice(0, 2)}
          selectedIds={selectedIds}
          onSelect={(a) => {
            setSelectedIds([a.id]);
            onSelectAsset(a);
          }}
        />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * FileDropzone & ImportDialog
 * -------------------------------------------------------------------------- */
export function FileDropzone({
  onFiles,
}: {
  onFiles: (names: string[]) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleList = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFiles(Array.from(files).map((f) => f.name));
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleList(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`w-full sq-card border border-dashed p-6 flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-colors ${
        dragging
          ? 'border-[#F9B4ED] bg-[#FDF0FA] dark:bg-[#241B25]'
          : 'border-[#CFCFC8] dark:border-[#34343F] bg-white dark:bg-[#141418] hover:border-[#141416]/40 dark:hover:border-[#F7C6EE]/60'
      }`}
    >
      <span className="inline-flex h-10 w-10 items-center justify-center sq-control bg-[#F2F2EF] dark:bg-[#1F1F28] text-[#141416] dark:text-[#F5F5F7]">
        <UploadMinimalisticIcon className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <div className="text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
        Drop clips, images, SVG, or fonts
      </div>
      <div className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">
        Or click to browse from your device
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => handleList(e.target.files)}
      />
    </div>
  );
}

export function ImportDialog({
  open,
  onClose,
  onImport,
}: {
  open: boolean;
  onClose: () => void;
  onImport: (names: string[]) => void;
}) {
  const [staged, setStaged] = useState<string[]>([]);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import Assets"
      description="Add new footage, audio, SVGs, or typography files to your library."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Button
            variant="pastel"
            size="sm"
            disabled={staged.length === 0}
            onClick={() => {
              onImport(staged);
              setStaged([]);
              onClose();
            }}
          >
            Import {staged.length > 0 ? `(${staged.length})` : ''}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <FileDropzone onFiles={(names) => setStaged((prev) => [...prev, ...names])} />
        {staged.length > 0 && (
          <div className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
            Ready: {staged.join(', ')}
          </div>
        )}
      </div>
    </Modal>
  );
}

/* --------------------------------------------------------------------------
 * FontPreview, ColorPalette, SvgPreview, ImagePreview
 * -------------------------------------------------------------------------- */
export function FontPreview({
  family = 'Outfit',
  sample = 'Studio Pastel crafted for clarity',
}: {
  family?: string;
  sample?: string;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-4 space-y-1.5">
      <div className="flex items-center justify-between text-[11px] text-[#60605E] dark:text-[#9898A3]">
        <span className="font-semibold text-[#141416] dark:text-[#F5F5F7]">{family}</span>
        <span>400 · 500 · 600 · 700</span>
      </div>
      <div className="font-display text-[22px] font-bold tracking-[-0.025em] text-[#141416] dark:text-[#F5F5F7] leading-tight">
        {sample}
      </div>
      <div className="text-[12px] text-[#60605E] dark:text-[#9898A3]">
        ABCDEFGHIJKLMNOPQRSTUVWXYZ · abcdefghijklmnopqrstuvwxyz · 0123456789
      </div>
    </div>
  );
}

export function ColorPalette({
  name,
  colors,
  onPick,
}: {
  name: string;
  colors: string[];
  onPick?: (hex: string) => void;
}) {
  return (
    <div className="w-full sq-card surface-card bg-white dark:bg-[#141418] p-3.5 space-y-2">
      <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{name}</div>
      <div className="flex h-10 w-full sq-in-card-sm overflow-hidden">
        {colors.map((hex) => (
          <button
            key={hex}
            type="button"
            title={hex}
            aria-label={`Copy color ${hex}`}
            onClick={() => onPick?.(hex)}
            style={{ backgroundColor: hex }}
            className="flex-1 h-full cursor-pointer hover:brightness-95 transition-[filter]"
          />
        ))}
      </div>
    </div>
  );
}

export function SvgPreview({ label = 'Brand Mark SVG' }: { label?: string }) {
  return (
    <div className="sq-card surface-card bg-white dark:bg-[#141418] p-4 flex flex-col items-center justify-center gap-2 min-w-[160px]">
      <div className="h-16 w-16 flex items-center justify-center sq-control bg-[#F4F4F2] dark:bg-[#0E0E12]">
        <svg viewBox="0 0 64 64" className="h-10 w-10" aria-label={label}>
          <rect x="12" y="16" width="26" height="26" rx="8" fill="#F7C6EE" transform="rotate(-8 25 29)" />
          <rect x="26" y="22" width="26" height="26" rx="8" fill="#EDF485" transform="rotate(8 39 35)" />
        </svg>
      </div>
      <span className="text-[11.5px] font-medium text-[#60605E] dark:text-[#9898A3]">{label}</span>
    </div>
  );
}

export function ImagePreview({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative aspect-[4/3] w-full max-w-[240px] sq-media surface-media overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22]">
      <img src={src} alt={alt} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      <span className="absolute bottom-2 right-2 sq-chip bg-black/70 px-2 py-0.5 text-[10.5px] font-semibold text-white">
        {alt}
      </span>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * AssetPicker (Filterable multi-select picker)
 * -------------------------------------------------------------------------- */
export function AssetPicker({
  assets,
  selectedIds,
  onToggle,
}: {
  assets: AssetItem[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | AssetKind>('all');
  const filtered = filter === 'all' ? assets : assets.filter((a) => a.kind === filter);
  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5">
        {(['all', 'image', 'video', 'audio', 'svg', 'font'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`sq-btn-sm min-h-[36px] sm:min-h-0 px-3 py-1.5 text-[11.5px] font-semibold capitalize whitespace-nowrap shrink-0 cursor-pointer ${
              filter === k
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'btn-tactile-soft bg-white dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0]'
            }`}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-4 gap-2.5">
        {filtered.map((a) => (
          <AssetCard
            key={a.id}
            asset={a}
            selected={selectedIds.includes(a.id)}
            onSelect={() => onToggle(a.id)}
          />
        ))}
      </div>
    </div>
  );
}
