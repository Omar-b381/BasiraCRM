import React from 'react';
import Button from './Button';

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export default function ErrorState({
  title = 'تعذّر تحميل البيانات',
  description,
  onRetry,
  retryLabel = 'إعادة المحاولة',
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[color:var(--danger)] bg-[color:var(--bg-card)] px-6 py-12 text-center"
    >
      <p className="text-base font-black text-[color:var(--text-heading)]">{title}</p>
      {description && (
        <p className="max-w-lg text-sm text-[color:var(--text-secondary)]">{description}</p>
      )}
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
