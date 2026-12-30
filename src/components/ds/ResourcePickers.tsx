import React, { useMemo, useState } from 'react';
import { CheckIcon } from '@solar-icons/react/bold';
import { Badge, EmptyState, ErrorState, Skeleton } from './DataDisplay';
import { Button } from './Button';
import { SearchInput } from './Inputs';
import { LogoMarkSvg, LogoVariantId } from './Brand';

/* --------------------------------------------------------------------------
 * Generic ResourcePickerShell (reused by all 7 cross-workspace pickers)
 * Supports Search, Filter, Preview, Single/Multi-select, Summary,
 * Confirm/Cancel, Empty, Loading, and Error states.
 * -------------------------------------------------------------------------- */
export interface PickerOption {
  id: string;
  label: string;
  subtitle?: string;
  category?: string;
  preview?: React.ReactNode;
}

export function ResourcePickerShell({
  title,
  items,
  selectedIds,
  onChange,
  multi = false,
  searchPlaceholder = 'Search resources...',
  categories,
  loading = false,
  error,
  onRetry,
  onConfirm,
  onCancel,
  confirmLabel = 'Confirm selection',
}: {
  title: string;
  items: PickerOption[];
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
  multi?: boolean;
  searchPlaceholder?: string;
  categories?: string[];
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  onConfirm?: (ids: string[]) => void;
  onCancel?: () => void;
  confirmLabel?: string;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const okCat = category === 'all' || item.category === category;
      const okQuery =
        !q ||
        item.label.toLowerCase().includes(q) ||
        (item.subtitle ?? '').toLowerCase().includes(q);
      return okCat && okQuery;
    });
  }, [items, query, category]);

  const toggle = (id: string) => {
    if (multi) {
      onChange(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
    } else {
      onChange(selectedIds.includes(id) ? [] : [id]);
    }
  };

  return (
    <div className="w-full sq-block surface-block p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-display text-[14.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">{title}</h4>
        <Badge tone={selectedIds.length > 0 ? 'pink' : 'neutral'}>
          {selectedIds.length} selected
        </Badge>
      </div>

      <SearchInput value={query} onChange={setQuery} placeholder={searchPlaceholder} controlSize="sm" />

      {categories && categories.length > 0 && (
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5">
          {['all', ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={`sq-btn-sm min-h-[34px] sm:min-h-0 px-2.5 py-1 text-[11.5px] font-semibold capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                  : 'btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1C1C23] text-[#60605E] dark:text-[#A4A4B0]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load resources"
          description={error}
          onRetry={onRetry}
        />
      ) : filtered.length === 0 ? (
        <EmptyState title="No matching items" description="Try a different keyword or filter." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filtered.map((item) => {
            const active = selectedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(item.id)}
                className={`relative w-full text-left sq-card surface-card bg-[#FAF9F7] dark:bg-[#111115] p-3 flex items-center gap-3 cursor-pointer transition min-h-[60px] ${
                  active ? 'ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE] bg-[#FDF0FA]/70 dark:bg-[#231B24]' : 'hover:bg-[#F2F2EF] dark:hover:bg-[#1B1B22]'
                }`}
              >
                {item.preview && <div className="shrink-0">{item.preview}</div>}
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">{item.label}</div>
                  {item.subtitle && (
                    <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] truncate">{item.subtitle}</div>
                  )}
                </div>
                <span
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center sq-chip ${
                    active
                      ? 'bg-[#141416] dark:bg-[#F7C6EE] text-white dark:text-[#160C15]'
                      : 'border border-black/15 dark:border-white/20 bg-white dark:bg-[#18181F]'
                  }`}
                >
                  {active && <CheckIcon className="h-3 w-3" />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {multi && selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 surface-divider-t">
          <span className="text-[11px] font-semibold text-[#60605E] dark:text-[#9898A3] mr-1">
            Picked:
          </span>
          {selectedIds.map((id) => {
            const match = items.find((i) => i.id === id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => toggle(id)}
                className="inline-flex items-center gap-1 sq-chip bg-[#FDF0FA] dark:bg-[#2A1D2B] text-[#7A206E] dark:text-[#F7C6EE] px-2 py-0.5 text-[11px] font-medium cursor-pointer hover:opacity-80"
              >
                <span className="truncate max-w-[140px]">{match?.label ?? id}</span>
                <span aria-hidden="true">×</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onChange([])}
            className="ml-auto text-[11px] font-semibold text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7] cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      {(onConfirm || onCancel) && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 surface-divider-t">
          <span className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">
            {selectedIds.length === 0
              ? 'Select an item to continue'
              : `${selectedIds.length} ${selectedIds.length === 1 ? 'item' : 'items'} ready`}
          </span>
          <div className="flex items-center gap-2">
            {onCancel && <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>}
            {onConfirm && (
              <Button size="sm" variant="pastel" disabled={selectedIds.length === 0} onClick={() => onConfirm(selectedIds)}>
                {confirmLabel}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Specialized Lightweight Wrappers (Zero duplication)
 * -------------------------------------------------------------------------- */
export function CreativeAssetPicker(
  props: Omit<React.ComponentProps<typeof ResourcePickerShell>, 'title' | 'searchPlaceholder'>,
) {
  return <ResourcePickerShell {...props} title="Select Asset" searchPlaceholder="Search assets..." />;
}

export function ReferencePicker(
  props: Omit<React.ComponentProps<typeof ResourcePickerShell>, 'title' | 'searchPlaceholder'>,
) {
  return <ResourcePickerShell {...props} title="Select Reference" searchPlaceholder="Search references..." />;
}

export function BrandKitPicker(
  props: Omit<React.ComponentProps<typeof ResourcePickerShell>, 'title' | 'searchPlaceholder'>,
) {
  return <ResourcePickerShell {...props} title="Select Brand Kit" searchPlaceholder="Search brand kits..." />;
}

export function LogoPicker({
  value,
  onChange,
  onConfirm,
}: {
  value: LogoVariantId;
  onChange: (next: LogoVariantId) => void;
  onConfirm?: () => void;
}) {
  const variants: { id: LogoVariantId; label: string; subtitle: string }[] = [
    { id: 'primary', label: 'Primary Logo', subtitle: 'Full horizontal lockup' },
    { id: 'secondary', label: 'Secondary Logo', subtitle: 'Compact wordmark' },
    { id: 'symbol', label: 'Symbol / Icon', subtitle: 'Avatar & favicon mark' },
    { id: 'monochrome', label: 'Monochrome', subtitle: 'Single-ink print variant' },
  ];
  return (
    <ResourcePickerShell
      title="Select Logo Variant"
      searchPlaceholder="Filter logo variants..."
      selectedIds={[value]}
      onChange={(ids) => {
        if (ids[0]) onChange(ids[0] as LogoVariantId);
      }}
      onConfirm={onConfirm}
      items={variants.map((v) => ({
        id: v.id,
        label: v.label,
        subtitle: v.subtitle,
        preview: (
          <div className="h-10 w-10 sq-in-composer bg-[#F2F2EF] dark:bg-[#1C1C23] flex items-center justify-center">
            <LogoMarkSvg variant="symbol" size={24} />
          </div>
        ),
      }))}
    />
  );
}

export function ColorTokenPicker({
  tokens,
  selectedIds,
  onChange,
  onConfirm,
}: {
  tokens: { id: string; name: string; hex: string; role: string }[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  onConfirm?: (ids: string[]) => void;
}) {
  return (
    <ResourcePickerShell
      title="Select Color Token"
      searchPlaceholder="Search tokens or hex..."
      multi
      categories={Array.from(new Set(tokens.map((t) => t.role)))}
      selectedIds={selectedIds}
      onChange={onChange}
      onConfirm={onConfirm}
      items={tokens.map((t) => ({
        id: t.id,
        label: t.name,
        subtitle: t.hex,
        category: t.role,
        preview: (
          <span
            style={{ backgroundColor: t.hex }}
            className="block h-9 w-9 sq-swatch border border-black/10 dark:border-white/10"
          />
        ),
      }))}
    />
  );
}

export function FontPicker({
  fonts,
  selectedIds,
  onChange,
  onConfirm,
}: {
  fonts: { id: string; family: string; role: string }[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  onConfirm?: (ids: string[]) => void;
}) {
  return (
    <ResourcePickerShell
      title="Select Font"
      searchPlaceholder="Search font families..."
      selectedIds={selectedIds}
      onChange={onChange}
      onConfirm={onConfirm}
      items={fonts.map((f) => ({
        id: f.id,
        label: f.family,
        subtitle: f.role,
        preview: (
          <div className="h-9 w-9 sq-in-composer bg-[#F4F0FD] dark:bg-[#241E30] flex items-center justify-center font-display font-bold text-[15px] text-[#55368E] dark:text-[#DCC9F7]">
            Aa
          </div>
        ),
      }))}
    />
  );
}

export function TemplatePicker(
  props: Omit<React.ComponentProps<typeof ResourcePickerShell>, 'title' | 'searchPlaceholder'>,
) {
  return <ResourcePickerShell {...props} title="Select Template" searchPlaceholder="Search templates..." />;
}
