import React from 'react';
import { RefreshIcon } from '@solar-icons/react/linear';

export type ButtonVariant = 'pastel' | 'pink' | 'dark' | 'soft' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  pastel:
    'btn-tactile-pastel bg-[#EAF468] hover:bg-[#E0EB52] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] text-[#141410] font-bold',
  pink:
    'btn-tactile-pink bg-[#F9B4ED] hover:bg-[#F3A2E5] dark:bg-[#F7C6EE] dark:hover:bg-[#F1B4E5] text-[#160C15] font-bold',
  dark:
    'btn-tactile-dark bg-[#141416] hover:bg-[#232328] dark:bg-[#F5F5F7] dark:hover:bg-[#E7E7EC] text-white dark:text-[#121216] font-semibold',
  soft:
    'btn-tactile-soft surface-card bg-white dark:bg-[#1E1E25] hover:bg-[#EBEBE8] dark:hover:bg-[#262630] text-[#161618] dark:text-[#F2F2F6] font-medium',
  ghost:
    'bg-transparent text-[#60605E] dark:text-[#9C9CA8] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] hover:text-[#141416] dark:hover:text-[#F5F5F7] font-medium active:scale-[0.985] transition-[background-color,color,transform] duration-140',
  danger:
    'btn-tactile-soft bg-[#FCE8E6] hover:bg-[#F8D7D4] dark:bg-[#3A1E20] dark:hover:bg-[#492528] text-[#9A2C26] dark:text-[#F8B4AE] font-semibold',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'sq-btn-sm min-h-[36px] sm:min-h-0 px-3 py-1.5 text-[12px] gap-1.5',
  md: 'sq-btn min-h-[44px] sm:min-h-0 px-4 py-2 text-[12.5px] gap-1.5',
  lg: 'sq-btn min-h-[48px] sm:min-h-0 px-5 py-2.5 text-[13.5px] gap-2',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'soft',
    size = 'md',
    loading = false,
    disabled,
    leftIcon,
    rightIcon,
    className = '',
    type = 'button',
    children,
    ...rest
  },
  ref,
) {
  const isDisabled = disabled || loading;
  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416]/30 dark:focus-visible:ring-[#F7C6EE]/60 disabled:opacity-45 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading ? (
        <RefreshIcon className="h-3.5 w-3.5 animate-spin shrink-0" strokeWidth={2} />
      ) : (
        leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
    </button>
  );
});

export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  'aria-label': string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  active?: boolean;
  children: React.ReactNode;
}

const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 w-9 sm:h-8 sm:w-8 sq-in-composer',
  md: 'h-11 w-11 sm:h-9 sm:w-9 sq-icon-btn',
  lg: 'h-12 w-12 sm:h-10.5 sm:w-10.5 sq-control',
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    variant = 'soft',
    size = 'md',
    loading = false,
    active = false,
    disabled,
    className = '',
    type = 'button',
    children,
    ...rest
  },
  ref,
) {
  const effectiveVariant = active && variant === 'soft' ? 'pink' : variant;
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-pressed={active || undefined}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141416]/30 dark:focus-visible:ring-[#F7C6EE]/60 disabled:opacity-45 disabled:cursor-not-allowed ${VARIANT_CLASSES[effectiveVariant]} ${ICON_SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading ? <RefreshIcon className="h-4 w-4 animate-spin" strokeWidth={2} /> : children}
    </button>
  );
});

export interface ButtonGroupProps {
  children: React.ReactNode;
  ariaLabel?: string;
  className?: string;
}

export function ButtonGroup({ children, ariaLabel = 'Button group', className = '' }: ButtonGroupProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#09090C] p-[3px] ${className}`}
    >
      {children}
    </div>
  );
}

export interface KbdProps {
  keys: string[];
  className?: string;
}

export function Kbd({ keys, className = '' }: KbdProps) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      {keys.map((key, idx) => (
        <kbd
          key={`${key}-${idx}`}
          className="inline-flex min-w-[22px] h-[22px] items-center justify-center sq-mini bg-[#EFEFED] dark:bg-[#1E1E25] border border-[#DCDBD6] dark:border-[#2F2F39] px-1.5 font-mono text-[10.5px] font-medium text-[#141416] dark:text-[#E4E4EC] leading-none"
        >
          {key}
        </kbd>
      ))}
    </span>
  );
}
