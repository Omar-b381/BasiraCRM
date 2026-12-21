import React from 'react';
import { clsx } from 'clsx';

interface SkeletonProps {
  className?: string;
  lines?: number;
}

export default function Skeleton({ className, lines }: SkeletonProps) {
  const block = (key: number) => (
    <div
      key={key}
      className={clsx(
        'animate-pulse rounded-lg bg-[color:var(--bg-sunken)]',
        className ?? 'h-4 w-full'
      )}
    />
  );

  if (!lines) {
    return <div aria-hidden="true" className={clsx('animate-pulse rounded-lg bg-[color:var(--bg-sunken)]', className ?? 'h-4 w-full')} />;
  }

  return (
    <div aria-hidden="true" className="flex flex-col gap-2">
      {Array.from({ length: lines }, (_, i) => block(i))}
    </div>
  );
}
