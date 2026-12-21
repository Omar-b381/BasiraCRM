import React from 'react';
import { normalizeOrderStatus, ORDER_STATUS_LABELS, type OrderStatus } from '../../lib/orderStatus';

// المسار الرئيسي. «تم الاستلام في المخزن» خطوة حقيقية بين الطريق والتسليم،
// أما «طلب بيك أب» و«استبدال او استلام طرد» فمسارات جانبية لا خطوات في نفس
// الخط، لأن الأولى تُلغي الشحن والثانية تبدأ بعد التسليم.
const STEPS: OrderStatus[] = ['review', 'confirmed', 'shipped', 'in_transit', 'warehouse_received', 'delivered'];

const BRANCHES: OrderStatus[] = ['returned', 'cancelled', 'pickup', 'exchange'];

/**
 * شريط رحلة الطلب، RTL.
 *
 * الألوان من الرموز لا من قيم سطرية: التقدّم بلون النجاح، وما لم يصل بعد
 * بحدود هادئة. النص لا يُلوَّن بلون التقدّم لأن #10B981 على الأبيض نحو 2.3:1،
 * فتظل التسميات بلون نص مقروء ويحمل الوزن وحده دلالة الحالة الحالية.
 */
export default function StatusJourney({ status }: { status: string | null | undefined }) {
  const current = normalizeOrderStatus(status);

  if (current && BRANCHES.includes(current)) {
    // لون لكل مسار: المرتجع خطر، الملغى محايد، والبيك أب والاستبدال إجراء
    // قائم بذاته لا فشل — فيأخذان لون التمييز لا لون الخطأ.
    const tone =
      current === 'returned'
        ? { color: 'var(--danger)', glyph: '↩' }
        : current === 'cancelled'
        ? { color: 'var(--text-muted)', glyph: '✕' }
        : current === 'pickup'
        ? { color: 'var(--accent-dark)', glyph: '⬤' }
        : { color: 'var(--accent-dark)', glyph: '⇄' };
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: tone.color }}>
        <span aria-hidden>{tone.glyph}</span>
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
