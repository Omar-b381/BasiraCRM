import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  description?: string;
  width?: 'sm' | 'md' | 'lg';
}

// Radix Dialog underneath, so the focus trap, Escape, aria-modal and focus
// restore come for free. Opens from the inline-start edge, which is the right
// edge in this RTL app.
export default function Drawer({ isOpen, onClose, title, children, description, width = 'md' }: DrawerProps) {
  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[color:var(--bg-sidebar)]/60 backdrop-blur-sm" />
        <Dialog.Content
          className={`fixed inset-y-0 start-0 z-50 flex h-full w-full flex-col border-e border-[color:var(--border-subtle)] bg-[color:var(--bg-card)] shadow-[var(--shadow-lg)] ${
            width === 'sm' ? 'max-w-sm' : width === 'md' ? 'max-w-md' : 'max-w-2xl'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[color:var(--border-subtle)] px-5 py-4">
            <Dialog.Title className="text-base font-black text-[color:var(--text-heading)]">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="إغلاق"
                className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-sunken)] p-2 text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-heading)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[color:var(--primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>
          <Dialog.Description className={description ? 'px-5 pt-3 text-sm text-[color:var(--text-secondary)]' : 'sr-only'}>
            {description ?? title}
          </Dialog.Description>
          <div className="flex-1 overflow-y-auto p-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
