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
  | 'cancelled'  // ملغاة / ملغي
  // الحالات الثلاث التالية اعتُمدت رسميًا بقرار عمر في 21 ديسمبر 2026.
  // كانت موجودة في البيانات بلا تعريف، فكانت تُعامل كمجهل وتُستبعد من العدادات.
  | 'pickup'             // طلب بيك أب — العميل يستلم بنفسه بدل الشحن
  | 'warehouse_received' // تم الاستلام في المخزن — خطوة قبل التسليم
  | 'exchange';          // استبدال او استلام طرد — إجراء بعد التسليم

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
  // اعتُمدت بقرار عمر في 21 ديسمبر 2026، ولكل واحدة صيغها القديمة كما تُخزَّن.
  'طلب بيك أب': 'pickup',
  'بيك أب': 'pickup',
  'تم الاستلام في المخزن': 'warehouse_received',
  'استلام في المخزن': 'warehouse_received',
  'استبدال او استلام طرد': 'exchange',
  'استبدال أو استلام طرد': 'exchange',
  // أي قيمة أخرى تُترجم إلى null ولا تُحتسب مبيعات.
};

export function normalizeOrderStatus(raw: string | null | undefined): OrderStatus | null {
  if (!raw) return null;
  return LEGACY_MAP[raw.trim()] ?? null;
}

/**
 * الترتيب هنا هو ترتيب العدادات والفلاتر على الشاشة، وهو ترتيب الرحلة:
 * البيك أب يأتي بعد التأكيد لأنه يلغي الشحن، والاستلام في المخزن قبل التسليم،
 * والاستبدال بعد التسليم لأنه يبدأ منه.
 */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  review: 'قيد المراجعة',
  confirmed: 'مؤكد',
  pickup: 'طلب بيك أب',
  shipped: 'تم الشحن',
  in_transit: 'في الطريق',
  warehouse_received: 'تم الاستلام في المخزن',
  delivered: 'تم التسليم',
  exchange: 'استبدال او استلام طرد',
  returned: 'مرتجع',
  cancelled: 'ملغاة',
};

/**
 * الحالات التي لا تُحتسب مبيعات.
 *
 * الملغى والمرتجع بحكم الخطة. الحالات الثلاث المعتمدة حديثًا تُستبعد مؤقتًا
 * لأنها كانت مُستبعدة قبل الاعتماد (لم تكن تُترجم إلى حالة)، فتغييرها الآن
 * يحرّك أرقام المبيعات وRFM بلا قرار من عمر. هذا سطر واحد يُحذف عندما يحكم.
 */
const NOT_SALES: ReadonlySet<OrderStatus> = new Set<OrderStatus>([
  'cancelled',
  'returned',
  'pickup',
  'warehouse_received',
  'exchange',
]);

/** Statuses that count as real sales in RFM and sales totals. */
export function countsAsSale(raw: string | null | undefined): boolean {
  const s = normalizeOrderStatus(raw);
  return s !== null && !NOT_SALES.has(s);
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
