import React from 'react';
import { normalizeOrderStatus, ORDER_STATUS_LABELS, type OrderStatus } from '../../lib/orderStatus';

const STEPS: OrderStatus[] = ['review', 'confirmed', 'shipped', 'in_transit', 'delivered'];

/**
 * شريط رحلة الطلب، RTL.
 *
 * الألوان من الرموز لا من قيم سطرية: التقدّم بلون النجاح، وما لم يصل بعد
 * بحدود هادئة. النص لا يُلوَّن بلون التقدّم لأن #10B981 على الأبيض نحو 2.3:1،
 * فتظل التسميات بلون نص مقروء ويحمل الوزن وحده دلالة الحالة الحالية.
 */
export default function StatusJourney({ status }: { status: string | null | undefined }) {
  const current = normalizeOrderStatus(status);

  if (current === 'returned' || current === 'cancelled') {
    return (
      <span
        className="inline-flex items-center gap-1.5 text-xs font-bold"
        style={{ color: current === 'returned' ? 'var(--danger)' : 'var(--text-muted)' }}
      >
        <span aria-hidden>{current === 'returned' ? '↩' : '✕'}</span>
        {ORDER_STATUS_LABELS[current]}
      </span>
    );
  }

  const idx = current ? STEPS.indexOf(current) : -1;

  return (
    <div
      className="flex items-center gap-1"
      role="img"
      aria-label={`حالة الطلب: ${current ? ORDER_STATUS_LABELS[current] : 'غير معروفة'}`}
    >
      {STEPS.map((step, i) => {
        const reached = i <= idx;
        const isCurrent = i === idx;
        return (
          <React.Fragment key={step}>
            {i > 0 && (
              <span
                className="h-0.5 flex-1 rounded"
                style={{ background: reached ? 'var(--success)' : 'var(--border-subtle)' }}
                aria-hidden="true"
              />
            )}
            <span
              className="flex items-center gap-1 whitespace-nowrap text-xs"
              style={{
                color: isCurrent
                  ? 'var(--text-heading)'
                  : reached
                  ? 'var(--text-body)'
                  : 'var(--text-muted)',
                fontWeight: isCurrent ? 700 : 400,
              }}
            >
              <span
                aria-hidden="true"
                style={{ color: reached ? 'var(--success)' : 'var(--text-muted)' }}
              >
                {i < idx ? '●' : isCurrent ? '◉' : '○'}
              </span>
              {ORDER_STATUS_LABELS[step]}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
}
