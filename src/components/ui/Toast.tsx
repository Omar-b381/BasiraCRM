import React, { useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';
import { clsx } from 'clsx';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface ToastProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

// Text-on-tint pairs measured: 5.09 / 5.32 / 9.61.
const tones: Record<ToastMessage['type'], string> = {
  success: 'border-[#B7DCCB] bg-[#DDEFE7] text-[#0E7050]',
  error: 'border-[#E4BCB8] bg-[#F7E3E1] text-[#B02A25]',
  info: 'border-[#C3CFE8] bg-[#E8EDF7] text-[#1B357F]',
};

const icons = {
  success: CheckCircle,
  error: XCircle,
  info: AlertCircle,
} as const;

export default function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => onClose(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  const Icon = icons[toast.type];

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
      className={clsx(
        'flex min-w-[280px] max-w-sm items-center gap-3 rounded-2xl border px-4 py-3.5 shadow-[var(--shadow-md)]',
        tones[toast.type]
      )}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <p className="flex-1 text-xs font-bold leading-relaxed">{toast.message}</p>
      <button
        type="button"
        onClick={() => onClose(toast.id)}
        aria-label="إغلاق التنبيه"
        className="rounded-lg p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[color:var(--primary)]"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
export type { ToastMessage as ToastType };
