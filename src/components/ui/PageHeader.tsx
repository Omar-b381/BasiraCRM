import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumb?: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}

export default function PageHeader({ title, subtitle, breadcrumb, meta, actions }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-[color:var(--border-subtle)] pb-5 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {breadcrumb && (
          <p className="mb-1 text-xs font-bold text-[color:var(--text-muted)]">{breadcrumb}</p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-black leading-tight text-[color:var(--text-heading)]">{title}</h1>
          {meta}
        </div>
        {subtitle && (
          <p className="mt-1 text-sm text-[color:var(--text-secondary)]">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
