import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  description?: string;
}

// Radix owns the focus trap, Escape, aria-modal and focus restore.
// The public props are unchanged so every existing call site keeps working.
export default function Modal({ isOpen, onClose, title, children, size = 'md', description }: ModalProps) {
  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[color:var(--bg-sidebar)]/80 backdrop-blur-sm" />
        <Dialog.Content
          className={`fixed left-1/2 top-1/2 z-50 flex max-h-[85vh] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-card)] shadow-[var(--shadow-lg)] ${
            size === 'sm' ? 'max-w-md' :
            size === 'md' ? 'max-w-xl' :
            size === 'lg' ? 'max-w-3xl' :
            'max-w-5xl'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[color:var(--border-subtle)] px-6 py-5">
            <Dialog.Title className="text-lg font-black text-[color:var(--text-heading)]">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="إغلاق"
                className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-sunken)] p-2 text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-heading)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[color:var(--primary)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>
          <Dialog.Description className={description ? 'px-6 pt-4 text-sm text-[color:var(--text-secondary)]' : 'sr-only'}>
            {description ?? title}
          </Dialog.Description>
          <div className="flex-1 overflow-y-auto p-6">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
