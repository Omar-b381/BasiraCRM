import React from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export default function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-card)] px-6 py-14 text-center">
      {icon && <div aria-hidden="true" className="text-[color:var(--text-muted)]">{icon}</div>}
      <p className="text-base font-black text-[color:var(--text-heading)]">{title}</p>
      {description && (
        <p className="max-w-md text-sm text-[color:var(--text-secondary)]">{description}</p>
      )}
      {action}
    </div>
  );
}
