import React, { useId } from 'react';
import { clsx } from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export default function Input({
  label,
  error,
  helperText,
  className,
  type = 'text',
  id,
  ...props
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? `input-${autoId}`;
  const hintId = `${inputId}-hint`;
  const describedBy = error || helperText ? hintId : undefined;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-bold text-[color:var(--text-secondary)]">
          {label}
        </label>
      )}
      <input
        {...props}
        id={inputId}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={clsx(
          'w-full rounded-xl border bg-[color:var(--bg-card)] px-4 py-3 text-sm',
          'text-[color:var(--text-body)] placeholder:text-[color:var(--text-muted)]',
          'transition-[border-color,box-shadow] duration-150',
          'focus:outline-none focus:ring-2 focus:ring-[color:var(--primary-glow)]',
          error
            ? 'border-[color:var(--danger)] focus:border-[color:var(--danger)]'
            : 'border-[color:var(--border-strong)] focus:border-[color:var(--primary)]',
          className
        )}
      />
      {error ? (
        <p id={hintId} className="mt-1 text-xs font-bold text-[color:var(--danger)]">
          {error}
        </p>
      ) : helperText ? (
        <p id={hintId} className="mt-1 text-xs text-[color:var(--text-muted)]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
