// Single source of truth for order statuses (Phase 0, UI rebuild plan).
// Legacy Arabic values found in code/data are normalized here; every
// screen and metric must go through this module, never compare raw strings.

export type OrderStatus =
  | 'review'     // قيد المراجعة / جديد
  | 'confirmed'  // مؤكد
  | 'shipped'    // تم الشحن
  | 'in_transit' // قيد التوصيل / في الطريق
  | 'delivered'  // تم التسليم / تسليم ناجح
  | 'returned'   // مرتجع
  | 'cancelled'; // ملغاة / ملغي

const LEGACY_MAP: Record<string, OrderStatus> = {
  'جديد': 'review',
  'قيد المراجعة': 'review',
  'قيد التنفيذ': 'review',
  'قيد الانتظار': 'review',
  'مؤكد': 'confirmed',
  'مؤكدة': 'confirmed',
  'تم التأكيد': 'confirmed',
  'تم الشحن': 'shipped',
  'قيد التوصيل': 'in_transit',
  'في الطريق': 'in_transit',
  'تم التسليم': 'delivered',
  'تسليم ناجح': 'delivered',
  'تسليم جزئي': 'delivered',
  'مرتجع': 'returned',
  'مرتجعة': 'returned',
  'تم الإرجاع': 'returned',
  'تم الارتجاع للراسل': 'returned',
  'تم الارتجاع للمخزن': 'returned',
  'ملغاة': 'cancelled',
  'ملغي': 'cancelled',
  'ملغية': 'cancelled',
  // Unmapped on purpose, pending Omar's canonical-status decision:
  // 'طلب بيك أب', 'تم الاستلام في المخزن', 'استبدال او استلام طرد'
  // Unknown values normalize to null and never count as sales.
};

export function normalizeOrderStatus(raw: string | null | undefined): OrderStatus | null {
  if (!raw) return null;
  return LEGACY_MAP[raw.trim()] ?? null;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  review: 'قيد المراجعة',
  confirmed: 'مؤكد',
  shipped: 'تم الشحن',
  in_transit: 'في الطريق',
  delivered: 'تم التسليم',
  returned: 'مرتجع',
  cancelled: 'ملغاة',
};

/** Statuses that count as real sales in RFM and sales totals. */
export function countsAsSale(raw: string | null | undefined): boolean {
  const s = normalizeOrderStatus(raw);
  return s !== null && s !== 'cancelled' && s !== 'returned';
}

export function isCancelled(raw: string | null | undefined): boolean {
  return normalizeOrderStatus(raw) === 'cancelled';
}

/**
 * كل القيم القديمة التي تُترجم إلى حالة معيارية واحدة.
 *
 * الشاشة تعرض الحالة المعيارية، لكن قاعدة البيانات ما زالت تحمل الصيغ القديمة
 * («مؤكدة» و«مؤكد» لنفس الحالة). أي فلتر يرسل التسمية المعيارية وحدها يرجع
 * فارغًا على بيانات قديمة، فيجب أن يُرسل كل الصيغ.
 */
export function legacyValuesFor(status: OrderStatus): string[] {
  return Object.entries(LEGACY_MAP)
    .filter(([, normalized]) => normalized === status)
    .map(([legacy]) => legacy);
}
