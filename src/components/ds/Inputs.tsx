import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AddIcon, CheckIcon } from '@solar-icons/react/bold';
import {
  AltArrowDownIcon,
  AltArrowLeftIcon,
  AltArrowRightIcon,
  CalendarDateIcon,
  MinusIcon,
} from '@solar-icons/react/linear';
import { CloseIcon, MagnifierIcon } from '@solar-icons/react/outline';
import { PASTEL_SWATCHES } from '../../data/studioData';

export type ControlSize = 'sm' | 'md' | 'lg';

const INPUT_SIZE: Record<ControlSize, string> = {
  sm: 'sq-btn-sm min-h-[40px] sm:min-h-0 px-2.5 py-1.5 text-[14px] sm:text-[12px]',
  md: 'sq-control min-h-[44px] sm:min-h-0 px-3 py-2 text-[16px] sm:text-[13px]',
  lg: 'sq-control min-h-[48px] sm:min-h-0 px-3.5 py-2.5 text-[16px] sm:text-[13.5px]',
};

/* --------------------------------------------------------------------------
 * Input
 * -------------------------------------------------------------------------- */
export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  controlSize?: ControlSize;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, helperText, error, controlSize = 'md', id, disabled, className = '', ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        disabled={disabled}
        aria-invalid={Boolean(error) || undefined}
        className={`w-full outline-none transition-all duration-150 placeholder:text-[#78756E] dark:placeholder:text-[#7E7E8B] ${INPUT_SIZE[controlSize]} ${
          disabled
            ? 'bg-[#E7E7E3] dark:bg-[#1B1B22] text-[#78756E] dark:text-[#6E6E7A] cursor-not-allowed'
            : error
              ? 'bg-white dark:bg-[#0D0D12] text-[#141416] dark:text-[#F5F5F7] ring-1 ring-inset ring-[#C9443C] dark:ring-[#F28B82] focus:ring-2 focus:ring-inset'
              : 'input-recessed focus:ring-2 focus:ring-inset focus:ring-[#E16DCE]/70 dark:focus:ring-[#F7C6EE]/80'
        }`}
        {...rest}
      />
      {error ? (
        <span className="text-[11.5px] text-[#B3352D] dark:text-[#F5A39C]">{error}</span>
      ) : (
        helperText && (
          <span className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">{helperText}</span>
        )
      )}
    </div>
  );
});

/* --------------------------------------------------------------------------
 * Textarea
 * -------------------------------------------------------------------------- */
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, helperText, error, id, disabled, rows = 3, className = '', ...rest },
  ref,
) {
  const autoId = useId();
  const areaId = id ?? autoId;
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label
          htmlFor={areaId}
          className="text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={areaId}
        rows={rows}
        disabled={disabled}
        aria-invalid={Boolean(error) || undefined}
        className={`w-full resize-y sq-composer px-3 py-2.5 text-[16px] sm:text-[13px] leading-[1.45] outline-none transition-all duration-150 placeholder:text-[#78756E] dark:placeholder:text-[#7E7E8B] ${
          disabled
            ? 'bg-[#E7E7E3] dark:bg-[#1B1B22] text-[#78756E] dark:text-[#6E6E7A] cursor-not-allowed'
            : error
              ? 'bg-white dark:bg-[#0D0D12] text-[#141416] dark:text-[#F5F5F7] ring-1 ring-inset ring-[#C9443C] dark:ring-[#F28B82]'
              : 'input-recessed focus:ring-2 focus:ring-inset focus:ring-[#E16DCE]/70 dark:focus:ring-[#F7C6EE]/80'
        }`}
        {...rest}
      />
      {error ? (
        <span className="text-[11.5px] text-[#B3352D] dark:text-[#F5A39C]">{error}</span>
      ) : (
        helperText && (
          <span className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">{helperText}</span>
        )
      )}
    </div>
  );
});

/* --------------------------------------------------------------------------
 * SearchInput
 * -------------------------------------------------------------------------- */
export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  controlSize?: ControlSize;
  disabled?: boolean;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  controlSize = 'md',
  disabled = false,
  className = '',
}: SearchInputProps) {
  return (
    <div
      className={`flex w-full items-center gap-2 transition-shadow duration-150 ${INPUT_SIZE[controlSize]} ${
        disabled
          ? 'bg-[#E7E7E3] dark:bg-[#1B1B22] opacity-70 cursor-not-allowed'
          : 'input-recessed focus-within:ring-2 focus-within:ring-inset focus-within:ring-[#E16DCE]/70 dark:focus-within:ring-[#F7C6EE]/80'
      } ${className}`}
    >
      <MagnifierIcon className="h-4 w-4 text-[#60605E] dark:text-[#9898A3] shrink-0" />
      <input
        type="text"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full bg-transparent text-[#141416] dark:text-[#F5F5F7] placeholder:text-[#78756E] dark:placeholder:text-[#8E8E9B] outline-none disabled:cursor-not-allowed"
      />
      {value && !disabled && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="inline-flex h-7 w-7 sm:h-5 sm:w-5 items-center justify-center rounded-full text-[#60605E] hover:bg-black/10 dark:hover:bg-white/10 shrink-0 cursor-pointer"
        >
          <CloseIcon className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
        </button>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Select (Custom accessible dropdown)
 * -------------------------------------------------------------------------- */
export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

export interface SelectProps<T extends string = string> {
  options: SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  placeholder?: string;
  label?: string;
  variant?: 'default' | 'recessed';
  disabled?: boolean;
  className?: string;
}

export function Select<T extends string = string>({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  label,
  variant = 'default',
  disabled = false,
  className = '',
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const isRecessed = variant === 'recessed';

  return (
    <div ref={rootRef} className={`relative flex flex-col ${isRecessed ? 'gap-2' : 'gap-1.5'} w-full ${className}`}>
      {label && (
        <span
          className={`block leading-none ${
            isRecessed
              ? 'text-[12px] font-semibold tracking-[-0.005em] text-[#141416] dark:text-[#E8E8EE] pl-0.5'
              : 'text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]'
          }`}
        >
          {label}
        </span>
      )}
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`w-full flex items-center justify-between gap-2.5 sq-control text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E16DCE]/70 dark:focus-visible:ring-[#F7C6EE]/80 disabled:opacity-45 disabled:cursor-not-allowed ${
          isRecessed
            ? 'min-h-[42px] px-3.5 py-2.5 text-[14px] sm:text-[13px] font-medium'
            : 'min-h-[44px] sm:min-h-0 px-3 py-2 text-[15px] sm:text-[13px]'
        } ${
          disabled
            ? 'bg-[#E7E7E3] dark:bg-[#1B1B22] text-[#78756E]'
            : `input-recessed ${open ? 'ring-2 ring-inset ring-[#E16DCE]/70 dark:ring-[#F7C6EE]/80' : ''}`
        }`}
      >
        <span className={`truncate ${selected ? '' : 'text-[#78756E] dark:text-[#8E8E9B]'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <AltArrowDownIcon
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
            isRecessed ? 'text-[#3A3A38] dark:text-[#C8C8D4]' : 'text-[#60605E] dark:text-[#9898A3]'
          } ${open ? 'rotate-180' : ''}`}
          strokeWidth={isRecessed ? 2.1 : 1.8}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute top-full left-0 right-0 mt-1.5 z-40 sq-card surface-card bg-white/98 dark:bg-[#16161D]/98 backdrop-blur-md p-1.5 space-y-0.5 max-h-[220px] overflow-y-auto scroll-adaptive shadow-[0_12px_32px_rgba(20,20,22,0.12)] dark:shadow-[0_18px_44px_rgba(0,0,0,0.62)]"
        >
          {options.map((opt) => {
            const isSel = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSel}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 sq-in-card-sm px-2.5 py-2 text-left text-[12.5px] cursor-pointer transition-colors ${
                    isSel
                      ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-semibold'
                      : 'text-[#141416] dark:text-[#E4E4EC] hover:bg-[#F2F2EF] dark:hover:bg-[#23232C]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate">{opt.label}</div>
                    {opt.description && (
                      <div className={`text-[11px] truncate ${isSel ? 'text-[#160C15]/70' : 'text-[#60605E] dark:text-[#9898A3]'}`}>
                        {opt.description}
                      </div>
                    )}
                  </div>
                  {isSel && <CheckIcon className="h-3.5 w-3.5 shrink-0 text-[#160C15]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Combobox (Searchable select)
 * -------------------------------------------------------------------------- */
export interface ComboboxProps<T extends string = string> {
  options: SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

export function Combobox<T extends string = string>({
  options,
  value,
  onChange,
  placeholder = 'Search or choose...',
  label,
  className = '',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selected = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.description && o.description.toLowerCase().includes(q)),
    );
  }, [options, search]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <span className="text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]">{label}</span>
      )}
      <div
        className={`flex items-center gap-2 sq-control surface-card bg-white dark:bg-[#141418] px-3 py-2 text-[13px] ${
          open ? 'ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]' : ''
        }`}
      >
        <MagnifierIcon className="h-3.5 w-3.5 text-[#60605E] dark:text-[#9898A3] shrink-0" />
        <input
          type="text"
          value={open ? search : selected?.label ?? ''}
          onFocus={() => {
            setOpen(true);
            setSearch('');
          }}
          onChange={(e) => {
            setOpen(true);
            setSearch(e.target.value);
          }}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          className="w-full bg-transparent text-[#141416] dark:text-[#F5F5F7] placeholder:text-[#78756E] dark:placeholder:text-[#8E8E9B] outline-none"
        />
        <button
          type="button"
          aria-label="Toggle options"
          onClick={() => setOpen((v) => !v)}
          className="text-[#60605E] dark:text-[#9898A3] cursor-pointer"
        >
          <AltArrowDownIcon className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={1.8} />
        </button>
      </div>

      {open && (
        <ul
          role="listbox"
          className="absolute top-full left-0 right-0 mt-1.5 z-40 sq-card surface-card bg-white dark:bg-[#18181F] p-1.5 space-y-0.5 max-h-[200px] overflow-y-auto scroll-adaptive shadow-[0_8px_24px_rgba(20,20,22,0.08)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-2.5 text-[12px] text-[#60605E] dark:text-[#9898A3]">
              No matching options
            </li>
          ) : (
            filtered.map((opt) => {
              const isSel = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSel}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setSearch('');
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 sq-in-card-sm px-2.5 py-2 text-left text-[12.5px] cursor-pointer ${
                      isSel
                        ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-semibold'
                        : 'text-[#141416] dark:text-[#E4E4EC] hover:bg-[#F2F2EF] dark:hover:bg-[#23232C]'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSel && <CheckIcon className="h-3.5 w-3.5 shrink-0 text-[#160C15]" />}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Checkbox
 * -------------------------------------------------------------------------- */
export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}

export function Checkbox({ checked, onChange, label, description, disabled = false }: CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex items-start gap-2.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C6EE] sq-mini"
    >
      <span
        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center sq-chip transition-colors ${
          checked
            ? 'bg-[#141416] dark:bg-[#F5F5F7] text-white dark:text-[#121214]'
            : 'bg-white dark:bg-[#1B1B22] border border-[#D4D2CC] dark:border-[#3A3A46]'
        }`}
      >
        {checked && <CheckIcon className="h-3.5 w-3.5" />}
      </span>
      <span className="flex flex-col leading-snug">
        <span className="text-[13px] font-medium text-[#141416] dark:text-[#F5F5F7]">{label}</span>
        {description && (
          <span className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">{description}</span>
        )}
      </span>
    </button>
  );
}

/* --------------------------------------------------------------------------
 * RadioGroup & Radio
 * -------------------------------------------------------------------------- */
export interface RadioOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps<T extends string = string> {
  options: RadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  orientation?: 'vertical' | 'horizontal';
}

export function Radio<T extends string = string>({
  option,
  selected,
  onSelect,
}: {
  option: RadioOption<T>;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={option.disabled}
      onClick={onSelect}
      className="inline-flex items-start gap-2.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C6EE] sq-mini"
    >
      <span
        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
          selected
            ? 'border-[#141416] dark:border-[#F7C6EE] bg-[#141416] dark:bg-[#F7C6EE]'
            : 'border-[#CFCEC8] dark:border-[#3A3A46] bg-white dark:bg-[#1B1B22]'
        }`}
      >
        {selected && <span className="h-2 w-2 rounded-full bg-white dark:bg-[#121216]" />}
      </span>
      <span className="flex flex-col leading-snug">
        <span className="text-[13px] font-medium text-[#141416] dark:text-[#F5F5F7]">{option.label}</span>
        {option.description && (
          <span className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">{option.description}</span>
        )}
      </span>
    </button>
  );
}

export function RadioGroup<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel = 'Options',
  orientation = 'vertical',
}: RadioGroupProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`flex ${orientation === 'horizontal' ? 'flex-wrap items-center gap-4' : 'flex-col gap-2.5'}`}
    >
      {options.map((opt) => (
        <Radio key={opt.value} option={opt} selected={value === opt.value} onSelect={() => onChange(opt.value)} />
      ))}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Switch
 * -------------------------------------------------------------------------- */
export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export function Switch({ checked, onChange, label, size = 'md', disabled = false }: SwitchProps) {
  const track = size === 'sm' ? 'h-5 w-9 p-0.5' : 'h-6 w-11 p-0.5';
  const thumb = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const shift = size === 'sm' ? 'translate-x-4' : 'translate-x-5';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C6EE] sq-round"
    >
      <span
        className={`relative inline-flex shrink-0 items-center rounded-full transition-colors duration-150 ${track} ${
          checked
            ? 'bg-[#141416] dark:bg-[#F7C6EE]'
            : 'bg-[#DCDCD6] dark:bg-[#2A2A34]'
        }`}
      >
        <span
          className={`${thumb} rounded-full bg-white dark:bg-[#121216] transition-transform duration-150 shadow-sm ${
            checked ? shift : 'translate-x-0'
          }`}
        />
      </span>
      {label && (
        <span className="text-[13px] font-medium text-[#141416] dark:text-[#F5F5F7]">{label}</span>
      )}
    </button>
  );
}

/* --------------------------------------------------------------------------
 * Slider
 * -------------------------------------------------------------------------- */
export interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  unit?: string;
  disabled?: boolean;
  className?: string;
}

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  unit = '',
  disabled = false,
  className = '',
}: SliderProps) {
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
  return (
    <div className={`w-full space-y-2 ${className}`}>
      {label && (
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-[#141416] dark:text-[#E8E8EE]">{label}</span>
          <span className="font-tabular text-[#60605E] dark:text-[#9898A3]">
            {value}
            {unit}
          </span>
        </div>
      )}
      <div className="relative h-5 flex items-center">
        <div className="w-full h-1.5 rounded-full bg-[#E3E3DE] dark:bg-[#262630] overflow-hidden">
          <div
            className="h-full bg-[#141416] dark:bg-[#F7C6EE] rounded-full"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-white dark:bg-[#F5F5F7] border border-[#141416]/25 dark:border-[#121216]/30 shadow-sm"
          style={{ left: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-label={label ?? 'Slider'}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * RangeSlider (Dual thumb)
 * -------------------------------------------------------------------------- */
export interface RangeSliderProps {
  value: [number, number];
  onChange: (value: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  unit?: string;
  className?: string;
}

export function RangeSlider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  unit = '',
  className = '',
}: RangeSliderProps) {
  const [low, high] = value;
  const span = Math.max(1, max - min);
  const leftPct = ((low - min) / span) * 100;
  const rightPct = ((high - min) / span) * 100;

  return (
    <div className={`w-full space-y-2 ${className}`}>
      {label && (
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-[#141416] dark:text-[#E8E8EE]">{label}</span>
          <span className="font-tabular text-[#60605E] dark:text-[#9898A3]">
            {low}
            {unit} – {high}
            {unit}
          </span>
        </div>
      )}
      <div className="relative h-5 flex items-center">
        <div className="w-full h-1.5 rounded-full bg-[#E3E3DE] dark:bg-[#262630]" />
        <div
          className="absolute h-1.5 rounded-full bg-[#F9B4ED] dark:bg-[#F7C6EE]"
          style={{ left: `${leftPct}%`, width: `${Math.max(0, rightPct - leftPct)}%` }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-white dark:bg-[#F5F5F7] border border-[#141416]/30 shadow-sm z-10"
          style={{ left: `${leftPct}%` }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-white dark:bg-[#F5F5F7] border border-[#141416]/30 shadow-sm z-10"
          style={{ left: `${rightPct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={low}
          aria-label={`${label ?? 'Range'} minimum`}
          onChange={(e) => {
            const next = Math.min(Number(e.target.value), high - step);
            onChange([Math.max(min, next), high]);
          }}
          className="pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          aria-label={`${label ?? 'Range'} maximum`}
          onChange={(e) => {
            const next = Math.max(Number(e.target.value), low + step);
            onChange([low, Math.min(max, next)]);
          }}
          className="pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
        />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * NumberInput
 * -------------------------------------------------------------------------- */
export interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  suffix?: string;
  disabled?: boolean;
}

export function NumberInput({
  value,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  label,
  suffix,
  disabled = false,
}: NumberInputProps) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  return (
    <div className="inline-flex flex-col gap-1.5">
      {label && (
        <span className="text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]">{label}</span>
      )}
      <div className="inline-flex items-center sq-control surface-card bg-white dark:bg-[#141418] p-1 gap-1">
        <button
          type="button"
          disabled={disabled || value <= min}
          onClick={() => onChange(clamp(value - step))}
          aria-label="Decrease value"
          className="inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center sq-in-composer text-[#141416] dark:text-[#F5F5F7] hover:bg-[#F2F2EF] dark:hover:bg-[#22222B] disabled:opacity-35 cursor-pointer"
        >
          <MinusIcon className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
        <div className="min-w-[54px] flex items-center justify-center gap-0.5 font-tabular text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            onChange={(e) => {
              const parsed = Number(e.target.value);
              if (!Number.isNaN(parsed)) onChange(clamp(parsed));
            }}
            aria-label={label ?? 'Number input'}
            className="w-10 text-center bg-transparent outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {suffix && <span className="text-[11px] font-normal text-[#60605E] dark:text-[#9898A3]">{suffix}</span>}
        </div>
        <button
          type="button"
          disabled={disabled || value >= max}
          onClick={() => onChange(clamp(value + step))}
          aria-label="Increase value"
          className="inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center sq-in-composer text-[#141416] dark:text-[#F5F5F7] hover:bg-[#F2F2EF] dark:hover:bg-[#22222B] disabled:opacity-35 cursor-pointer"
        >
          <AddIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * ColorPicker (Extends Studio Pastel swatches with custom native picker)
 * -------------------------------------------------------------------------- */
export interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  presets?: readonly { readonly name: string; readonly hex: string }[];
  label?: string;
}

export function ColorPicker({
  value,
  onChange,
  presets = PASTEL_SWATCHES,
  label,
}: ColorPickerProps) {
  return (
    <div className="flex flex-col gap-2 w-full">
      {label && (
        <span className="text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]">{label}</span>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {presets.map((s) => {
          const active = value.toLowerCase() === s.hex.toLowerCase();
          return (
            <button
              key={s.hex}
              type="button"
              onClick={() => onChange(s.hex)}
              title={s.name}
              aria-label={`Select ${s.name}`}
              style={{ backgroundColor: s.hex }}
              className={`h-7 w-7 sq-swatch border border-black/10 dark:border-white/15 cursor-pointer transition-transform active:scale-90 ${
                active ? 'ring-2 ring-inset ring-[#141416] dark:ring-[#F5F5F7]' : ''
              }`}
            />
          );
        })}

        <label className="inline-flex items-center gap-2 sq-control surface-card bg-white dark:bg-[#141418] px-2.5 py-1.5 cursor-pointer">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            aria-label="Custom color picker"
            className="h-4.5 w-4.5 rounded border-0 bg-transparent p-0 cursor-pointer"
          />
          <span className="font-mono text-[11.5px] text-[#141416] dark:text-[#F5F5F7]">{value.toUpperCase()}</span>
        </label>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * DatePicker (Lightweight inline calendar popover)
 * -------------------------------------------------------------------------- */
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export interface DatePickerProps {
  value: Date;
  onChange: (date: Date) => void;
  label?: string;
}

export function DatePicker({ value, onChange, label }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(value.getFullYear());
  const [viewMonth, setViewMonth] = useState(value.getMonth());
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = Array.from({ length: firstDay + daysInMonth }, (_, i) =>
    i < firstDay ? null : i - firstDay + 1,
  );

  const formatted = `${MONTHS[value.getMonth()]} ${value.getDate()}, ${value.getFullYear()}`;

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div ref={rootRef} className="relative inline-flex flex-col gap-1.5 w-full max-w-[240px]">
      {label && (
        <span className="text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]">{label}</span>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 sq-control surface-card bg-white dark:bg-[#141418] px-3 py-2 text-[13px] text-[#141416] dark:text-[#F5F5F7] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9B4ED]"
      >
        <span className="font-tabular">{formatted}</span>
        <CalendarDateIcon className="h-4 w-4 text-[#60605E] dark:text-[#9898A3] shrink-0" strokeWidth={1.7} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1.5 z-40 w-[264px] sq-card surface-card bg-white dark:bg-[#18181F] p-3.5 space-y-3 shadow-[0_8px_24px_rgba(20,20,22,0.08)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center sq-in-composer hover:bg-[#F2F2EF] dark:hover:bg-[#23232C] text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
            >
              <AltArrowLeftIcon className="h-3.5 w-3.5" strokeWidth={1.9} />
            </button>
            <span className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center sq-in-composer hover:bg-[#F2F2EF] dark:hover:bg-[#23232C] text-[#141416] dark:text-[#F5F5F7] cursor-pointer"
            >
              <AltArrowRightIcon className="h-3.5 w-3.5" strokeWidth={1.9} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10.5px] font-medium text-[#60605E] dark:text-[#9898A3]">
            {WEEKDAYS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (!day) return <span key={`empty-${idx}`} />;
              const isSelected =
                value.getFullYear() === viewYear &&
                value.getMonth() === viewMonth &&
                value.getDate() === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    onChange(new Date(viewYear, viewMonth, day));
                    setOpen(false);
                  }}
                  className={`h-8 w-8 sq-mini text-[12px] font-tabular cursor-pointer transition-colors ${
                    isSelected
                      ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] font-bold'
                      : 'text-[#141416] dark:text-[#E4E4EC] hover:bg-[#F2F2EF] dark:hover:bg-[#23232C]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
