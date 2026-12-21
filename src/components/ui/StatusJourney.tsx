import React from 'react';
import { normalizeOrderStatus, ORDER_STATUS_LABELS, type OrderStatus } from '../../lib/orderStatus';

const STEPS: OrderStatus[] = ['review', 'confirmed', 'shipped', 'in_transit', 'delivered'];

/** Signature element of the «البوليصة» direction: order journey strip, RTL. */
export default function StatusJourney({ status }: { status: string | null | undefined }) {
  const current = normalizeOrderStatus(status);
  if (current === 'returned' || current === 'cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: current === 'returned' ? '#B02A25' : '#52606D' }}>
        <span aria-hidden>{current === 'returned' ? '↩' : '✕'}</span>
        {ORDER_STATUS_LABELS[current]}
      </span>
    );
  }
  const idx = current ? STEPS.indexOf(current) : -1;
  return (
    <div className="flex items-center gap-1" role="img" aria-label={`حالة الطلب: ${current ? ORDER_STATUS_LABELS[current] : 'غير معروفة'}`}>
      {STEPS.map((step, i) => (
        <React.Fragment key={step}>
          {i > 0 && <span className="h-0.5 flex-1 rounded" style={{ background: i <= idx ? '#0E7050' : '#D8DEE3' }} />}
          <span className="flex items-center gap-1 text-xs whitespace-nowrap" style={{ color: i <= idx ? '#0E7050' : '#52606D', fontWeight: i === idx ? 700 : 400 }}>
            <span aria-hidden>{i < idx ? '●' : i === idx ? '◉' : '○'}</span>
            {ORDER_STATUS_LABELS[step]}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}
