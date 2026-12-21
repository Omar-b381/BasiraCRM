import React from 'react';
import { clsx } from 'clsx';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

const base =
  'inline-flex items-center justify-center gap-2 font-extrabold rounded-[10px] ' +
  'transition-[background-color,color,box-shadow] duration-150 active:translate-y-px ' +
  'disabled:opacity-45 disabled:cursor-not-allowed ' +
  'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 ' +
  'focus-visible:outline-[color:var(--primary)]';

const variants: Record<ButtonVariant, string> = {
  // data-surface="solid" is what tells the legacy override layer that text on
  // this element stays white; without it .text-white is forced to the ink token.
  primary:
    'bg-[color:var(--primary)] text-white shadow-[var(--shadow-primary)] ' +
    'hover:bg-[color:var(--primary-dark)]',
  danger:
    'bg-[color:var(--danger)] text-white hover:brightness-95',
  secondary:
    'bg-[color:var(--bg-card)] text-[color:var(--text-heading)] ' +
    'border border-[color:var(--border-strong)] hover:bg-[color:var(--bg-sunken)]',
  outline:
    'bg-transparent text-[color:var(--text-heading)] ' +
    'border border-[color:var(--border-strong)] hover:bg-[color:var(--bg-sunken)]',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3 text-base',
};

export default function Button({
  children,
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  disabled,
  type,
  ...props
}: ButtonProps) {
  const solid = variant === 'primary' || variant === 'danger';
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      data-surface={solid ? 'solid' : undefined}
      className={clsx(base, variants[variant], sizes[size], className)}
    >
      {isLoading ? (
        <svg
          className="h-4 w-4 animate-spin"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        icon
      )}
      {children}
    </button>
  );
}
