import React from 'react';
import { clsx } from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

export default function Button({
  children,
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-extrabold rounded-[10px] transition-all duration-150 active:translate-y-px disabled:opacity-45 disabled:cursor-not-allowed',
        {
          'text-white shadow-md hover:brightness-110': variant === 'primary',
          'bg-white border hover:bg-[#FBF7EE]': variant === 'secondary',
          'bg-transparent border hover:bg-[#FBF7EE]': variant === 'outline',
          'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/20': variant === 'danger',
        },
        {
          'px-3 py-1.5 text-xs': size === 'sm',
          'px-5 py-2.5 text-sm': size === 'md',
          'px-7 py-3 text-base': size === 'lg',
        },
        className
      )}
      style={variant === 'primary' ? { background: 'var(--primary)', color: '#fff', boxShadow: 'var(--shadow-primary)' }
        : variant === 'danger' ? { background: 'var(--danger)', color: '#fff' }
        : { color: 'var(--text-heading)', borderColor: 'var(--border-strong)' }}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ms-1 me-3 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : icon}
      {children}
    </button>
  );
}
