import React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { clsx } from 'clsx';

export interface TabItem {
  value: string;
  label: string;
  badge?: React.ReactNode;
}

interface TabsProps {
  value: string;
  onValueChange: (value: string) => void;
  items: TabItem[];
  label: string;
  className?: string;
}

// Keyboard: arrows move between tabs, Home/End jump to the ends — Radix handles it.
export default function Tabs({ value, onValueChange, items, label, className }: TabsProps) {
  return (
    <TabsPrimitive.Root value={value} onValueChange={onValueChange} className={className}>
      <TabsPrimitive.List
        aria-label={label}
        className="flex flex-wrap gap-1 border-b-2 border-[color:var(--border-subtle)]"
      >
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.value}
            value={item.value}
            className={clsx(
              'mb-[-2px] inline-flex items-center gap-2 border-b-[3px] border-transparent px-4 py-2.5',
              'text-sm font-bold text-[color:var(--text-secondary)] transition-colors',
              'hover:text-[color:var(--text-heading)]',
              'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[color:var(--primary)]',
              'data-[state=active]:border-[color:var(--primary)] data-[state=active]:text-[color:var(--primary-dark)]'
            )}
          >
            {item.label}
            {item.badge}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}

export function TabsPanel({ value, children }: { value: string; children: React.ReactNode }) {
  return <TabsPrimitive.Content value={value} className="pt-4 focus-visible:outline-none">{children}</TabsPrimitive.Content>;
}
