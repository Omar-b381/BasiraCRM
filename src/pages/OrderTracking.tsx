import React, { useState, useEffect, useCallback } from 'react';
import {
  ClipboardCheck, Search, Filter, RefreshCw, Upload, CheckCircle2, Loader2,
  Calendar, Check, X, AlertTriangle, AlertCircle, Package, ChevronLeft, ChevronRight
} from 'lucide-react';
import Button from '../components/ui/Button';
import Drawer from '../components/ui/Drawer';
import StatusJourney from '../components/ui/StatusJourney';
import DataTable, { type DataTableColumn } from '../components/data/DataTable';
import { useSavedViews } from '../lib/useSavedViews';
import { ORDER_STATUS_LABELS, normalizeOrderStatus, legacyValuesFor, type OrderStatus } from '../lib/orderStatus';

// تعريف الحالات الوحيد في المشروع. لا قائمة محلية ثانية هنا.
const CANONICAL_STATUSES = Object.entries(ORDER_STATUS_LABELS) as Array<[OrderStatus, string]>;

const STATUS_CHIP: Record<OrderStatus, string> = {
  review: 'bg-amber-500/10 text-amber-700 border-amber-600/30',
  confirmed: 'bg-indigo-500/10 text-indigo-700 border-indigo-600/30',
  shipped: 'bg-blue-500/10 text-blue-700 border-blue-600/30',
  in_transit: 'bg-blue-500/10 text-blue-700 border-blue-600/30',
  delivered: 'bg-emerald-500/10 text-emerald-700 border-emerald-600/30',
  returned: 'bg-pink-500/10 text-pink-700 border-pink-600/30',
  cancelled: 'bg-red-500/10 text-red-700 border-red-600/30',
  // الحالات الثلاث المعتمدة حديثًا: لون من الأزواج الموجودة، لا لون جديد.
  pickup: 'bg-purple-500/10 text-purple-700 border-purple-600/30',
  warehouse_received: 'bg-blue-500/10 text-blue-700 border-blue-600/30',
  exchange: 'bg-orange-500/10 text-orange-700 border-orange-600/30',
};

const UNMAPPED_CHIP = 'bg-[color:var(--bg-sunken)] text-[color:var(--text-muted)] border-[color:var(--border-subtle)]';


/**
 * الفلتر يُرسل إلى قاعدة البيانات، وهي ما زالت تحمل الصيغ القديمة.
 * التسمية المعيارية وحدها ترجع فارغًا، فتُترجم إلى كل صيغها القديمة.
 */
function statusFilterValues(raw: string): string[] {
  const entry = CANONICAL_STATUSES.find(([, label]) => label === raw);
  return entry ? legacyValuesFor(entry[0]) : [raw];
}

/**
 * قيمة القائمة المنسدلة للحالة.
 *
 * الصف قد يحمل صيغة قديمة («مؤكدة»، أو «استبدال أو استلام طرد» بهمزة)، بينما
 * خيارات القائمة بالتسمية المعيارية. بلا هذا التطبيع تظهر القائمة بلا اختيار
 * وكأن الفاتورة بلا حالة.
 */
function selectValueFor(raw: string | null | undefined): string {
  const normalized = normalizeOrderStatus(raw);
  if (normalized) return ORDER_STATUS_LABELS[normalized];
  return raw ?? ORDER_STATUS_LABELS.review;
}

function statusChipClass(raw: string | null | undefined) {
  const normalized = normalizeOrderStatus(raw);
  return normalized ? STATUS_CHIP[normalized] : UNMAPPED_CHIP;
}

interface ExcelMatchRow {
  orderId: number;
  trackingCode: string;
  excelStatus: string;
  crmStatus: string | null;
  customerName: string;
  proposedStatus: string;
  selected: boolean;
}

export default function OrderTracking() {
  // ── الفلاتر ──
  const [dateFrom, setDateFrom] = useState(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('الكل');

  // ── البيانات ──
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [updatingIds, setUpdatingIds] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // ── Pagination ──
  const [page, setPage] = useState(1);

  // ── مطابقة Excel ──
  const [matchData, setMatchData] = useState<ExcelMatchRow[]>([]);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [isMatching, setIsMatching] = useState(false);

  // ── الطلب المفتوح في الدرج ──
  const [activeOrder, setActiveOrder] = useState<any | null>(null);

  // ─────────────────────────────────────────────────────────
  //  جلب البيانات
  // ─────────────────────────────────────────────────────────
  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const filters = {
        dateFrom,
        dateTo,
        customerQuery: searchQuery.trim() !== '' ? searchQuery : undefined,
        status: selectedStatus !== 'الكل' ? statusFilterValues(selectedStatus) : undefined,
      };

      const res = await window.electronAPI.shipping.getInvoicesForExport(filters);
      if (res.success) {
        setOrders(res.data);
      } else {
        setError(res.error || 'حدث خطأ أثناء تحميل الطلبات');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الاتصال بالنظام');
    } finally {
      setIsLoading(false);
    }
  }, [dateFrom, dateTo, searchQuery, selectedStatus]);

  useEffect(() => {
    fetchOrders();
  }, [dateFrom, dateTo, selectedStatus]);

  // ── تحديث الطلبات ──
  const handleRefresh = useCallback(async () => {
    await fetchOrders();
  }, [fetchOrders]);

  // ─────────────────────────────────────────────────────────
  //  تحديث حالة طلب منفرد يدوياً
  // ─────────────────────────────────────────────────────────
  const handleUpdateSingleStatus = async (invoiceId: number, newStatus: string) => {
    setUpdatingIds(prev => ({ ...prev, [invoiceId]: true }));
    try {
      const res = await window.electronAPI.shipping.updateStatuses([
        { invoiceId, status: newStatus }
      ]);

      if (res.success) {
        setOrders(prev =>
          prev.map(ord => (ord.invoice_id === invoiceId ? { ...ord, status: newStatus } : ord))
        );
        showSuccess('تم تحديث حالة الطلب بنجاح');
      } else {
        setError(res.error || 'فشل تحديث الحالة');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء الحفظ');
    } finally {
      setUpdatingIds(prev => ({ ...prev, [invoiceId]: false }));
    }
  };

  // ─────────────────────────────────────────────────────────
  //  رفع ومطابقة ملف Excel
  // ─────────────────────────────────────────────────────────
  const handleUploadExcel = async () => {
    setError(null);
    setIsMatching(true);
    try {
      const res = await window.electronAPI.shipping.parseExcelForTracking();
      if (res.success && res.data) {
        const mapped: ExcelMatchRow[] = res.data.map((row: any) => ({
          ...row,
          // نحدد تلقائيًا ما تغيّرت حالته فعلًا فقط. الصف الموجود بحالة مطابقة
          // ليس تغييرًا، وتحديده يملأ المراجعة بضجيج بلا معنى.
          selected:
            row.crmStatus !== null &&
            normalizeOrderStatus(row.crmStatus) !== normalizeOrderStatus(row.proposedStatus),
        }));
        setMatchData(mapped);
        setShowMatchModal(true);
      } else if (res.error) {
        setError(res.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل قراءة الملف');
    } finally {
      setIsMatching(false);
    }
  };

  // ─────────────────────────────────────────────────────────
  //  حفظ مطابقة الـ Excel
  // ─────────────────────────────────────────────────────────
  const handleSaveMatch = async () => {
    const selectedUpdates = matchData
      .filter(row => row.selected)
      .map(row => ({
        invoiceId: row.orderId,
        status: row.proposedStatus,
      }));

    if (selectedUpdates.length === 0) {
      setError('الرجاء تحديد طلب واحد على الأقل للتحديث');
      return;
    }

    setIsMatching(true);
    try {
      const res = await window.electronAPI.shipping.updateStatuses(selectedUpdates);
      if (res.success) {
        setShowMatchModal(false);
        showSuccess(`تم تحديث حالات ${selectedUpdates.length} طلب بنجاح!`);
        fetchOrders();
      } else {
        setError(res.error || 'فشل حفظ التحديثات');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء الحفظ');
    } finally {
      setIsMatching(false);
    }
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4500);
  };

  // ── العرض المحفوظ: الفرز والكثافة ومقاس الصفحة ──
  const { view, setView } = useSavedViews('order-tracking', {
    sortKey: 'invoice_date',
    sortDirection: 'desc',
    pageSize: 25,
    density: 'comfortable',
  });

  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<string>(ORDER_STATUS_LABELS.confirmed);
  const [isBulkBusy, setIsBulkBusy] = useState(false);
  // آخر تحديث جماعي، للتراجع الكامل عنه
  const [lastBulk, setLastBulk] = useState<Array<{ invoiceId: number; status: string }> | null>(null);

  // ── الفرز في الذاكرة فوق النتائج المجلوبة ──
  const sortedOrders = React.useMemo(() => {
    const rows = [...orders];
    if (!view.sortKey) return rows;
    const direction = view.sortDirection === 'asc' ? 1 : -1;
    rows.sort((a, b) => {
      const left = a[view.sortKey as string];
      const right = b[view.sortKey as string];
      if (left == null) return 1;
      if (right == null) return -1;
      if (typeof left === 'number' && typeof right === 'number') return (left - right) * direction;
      return String(left).localeCompare(String(right), 'ar') * direction;
    });
    return rows;
  }, [orders, view.sortKey, view.sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedOrders.length / view.pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedOrders = sortedOrders.slice(
    (currentPage - 1) * view.pageSize,
    currentPage * view.pageSize,
  );

  // ── عدادات الحالات، وهي نفسها فلاتر ──
  const statusCounts = React.useMemo(() => {
    const counts: Record<string, number> = { all: sortedOrders.length };
    for (const [key] of CANONICAL_STATUSES) counts[key] = 0;
    for (const order of sortedOrders) {
      const normalized = normalizeOrderStatus(order.status);
      if (normalized) counts[normalized] += 1;
    }
    return counts;
  }, [sortedOrders]);

  // ── تحديث جماعي مع إمكانية تراجع كاملة ──
  const handleBulkStatusChange = async () => {
    const ids = selectedKeys.map(Number).filter((id) => Number.isFinite(id));
    if (ids.length === 0) return;
    const previous = orders
      .filter((order) => ids.includes(order.invoice_id))
      .map((order) => ({ invoiceId: order.invoice_id as number, status: order.status as string }));
    setIsBulkBusy(true);
    try {
      const res = await window.electronAPI.shipping.updateStatuses(
        ids.map((invoiceId) => ({ invoiceId, status: bulkStatus })),
      );
      if (res.success) {
        setLastBulk(previous);
        setSelectedKeys([]);
        showSuccess(`تم تحديث ${ids.length} طلب إلى «${bulkStatus}». يمكنك التراجع من نفس الشريط.`);
        fetchOrders();
      } else {
        setError(res.error || 'فشل التحديث الجماعي');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء التحديث الجماعي');
    } finally {
      setIsBulkBusy(false);
    }
  };

  const handleUndoBulk = async () => {
    if (!lastBulk || lastBulk.length === 0) return;
    setIsBulkBusy(true);
    try {
      const res = await window.electronAPI.shipping.updateStatuses(lastBulk);
      if (res.success) {
        showSuccess(`تم التراجع عن تحديث ${lastBulk.length} طلب وإعادتها لحالاتها السابقة.`);
        setLastBulk(null);
        fetchOrders();
      } else {
        setError(res.error || 'فشل التراجع');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء التراجع');
    } finally {
      setIsBulkBusy(false);
    }
  };

  // ── أعمدة الجدول ──
  const orderColumns: DataTableColumn<any>[] = React.useMemo(
    () => [
      {
        key: 'invoice_id',
        header: 'رقم الطلب',
        sortable: true,
        sticky: true,
        width: '7rem',
        render: (order) => <span className="font-bold text-[color:var(--text-heading)]">#{order.invoice_id}</span>,
      },
      {
        key: 'customer_name',
        header: 'اسم العميل',
        sortable: true,
        render: (order) => <span className="font-semibold">{order.customer_name || '—'}</span>,
      },
      {
        key: 'customer_phone',
        header: 'رقم الهاتف',
        sortable: false,
        render: (order) => (
          <span dir="ltr" className="font-medium text-[color:var(--text-secondary)]">
            {order.customer_phone || '—'}
          </span>
        ),
      },
      {
        key: 'customer_address',
        header: 'العنوان',
        sortable: false,
        render: (order) => (
          <span className="block max-w-[18rem] truncate" title={order.customer_address || ''}>
            {order.customer_address || '—'}
          </span>
        ),
      },
      {
        key: 'invoice_date',
        header: 'التاريخ',
        sortable: true,
        render: (order) =>
          order.invoice_date
            ? new Date(order.invoice_date).toLocaleDateString('ar-EG', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })
            : '—',
      },
      {
        key: 'final_total',
        header: 'المبلغ الكلي',
        sortable: true,
        align: 'end',
        render: (order) => (
          <span className="font-bold text-[color:var(--primary)]">
            {Number(order.final_total || 0).toLocaleString('en-US')} ج.م
          </span>
        ),
      },
      {
        key: 'status',
        header: 'الحالة',
        align: 'center',
        render: (order) =>
          updatingIds[order.invoice_id] ? (
            <Loader2 className="mx-auto h-4 w-4 animate-spin text-[color:var(--primary)]" aria-label="جارٍ الحفظ" />
          ) : (
            <select
              aria-label={`حالة الفاتورة ${order.invoice_id}`}
              value={selectValueFor(order.status)}
              onChange={(event) => handleUpdateSingleStatus(order.invoice_id, event.target.value)}
              onClick={(event) => event.stopPropagation()}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-bold transition-colors ${statusChipClass(order.status)}`}
            >
              {CANONICAL_STATUSES.map(([, label]) => (
                <option key={label} value={label} className="bg-[color:var(--bg-card)] text-[color:var(--text-heading)]">
                  {label}
                </option>
              ))}
              {order.status && !normalizeOrderStatus(order.status) && (
                <option value={order.status} className="bg-[color:var(--bg-card)] text-[color:var(--text-heading)]">
                  {order.status} (غير معرّف)
                </option>
              )}
            </select>
          ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [updatingIds],
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 pb-16" dir="rtl">
      
      {/* 1. الهيدر الرئيسي */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[color:var(--text-heading)] flex items-center gap-2">
            <ClipboardCheck className="w-7 h-7 text-indigo-400" />
            شاشة متابعة حالة الطلبات
          </h1>
          <p className="text-[color:var(--text-secondary)] text-xs mt-1">
            تابع وتتبع حالات الشحن للأوردرات، وقم بمطابقة وتحديث الحالات دفعياً عن طريق رفع ملف شركة الشحن.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={handleUploadExcel}
            isLoading={isMatching}
            variant="outline"
            icon={<Upload className="w-4 h-4" />}
          >
            مطابقة ملف شركة الشحن (Excel)
          </Button>
          <Button
            onClick={handleRefresh}
            isLoading={isLoading}
            icon={<RefreshCw className="w-4 h-4" />}
          >
            تحديث القائمة
          </Button>
        </div>
      </div>

      {/* 2. رسائل النجاح والخطأ */}
      {successMsg && (
        <div className="bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 p-4 rounded-2xl flex items-center gap-3 animate-pulse">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="text-xs font-bold">{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-950/40 border border-red-500/20 text-red-400 p-4 rounded-2xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="text-xs font-semibold">{error}</span>
        </div>
      )}

      {/* 3. عدادات الحالات — كل عداد فلتر بذاته */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="تصفية سريعة حسب الحالة">
        <button
          type="button"
          onClick={() => { setSelectedStatus('الكل'); setPage(1); }}
          aria-pressed={selectedStatus === 'الكل'}
          className={`flex items-baseline gap-2 rounded-2xl border px-4 py-2 transition-colors ${
            selectedStatus === 'الكل'
              ? 'border-[color:var(--primary)] bg-[color:var(--primary-light)]'
              : 'border-[color:var(--border-subtle)] bg-[color:var(--bg-card)] hover:border-[color:var(--border-strong)]'
          }`}
        >
          <span className="text-xs font-bold text-[color:var(--text-muted)]">إجمالي الطلبات</span>
          <span className="text-lg font-black text-[color:var(--text-heading)]">{statusCounts.all}</span>
        </button>

        {CANONICAL_STATUSES.map(([key, label]) => {
          const active = selectedStatus === label;
          return (
            <button
              key={key}
              type="button"
              onClick={() => { setSelectedStatus(active ? 'الكل' : label); setPage(1); }}
              aria-pressed={active}
              className={`flex items-baseline gap-2 rounded-2xl border px-4 py-2 transition-colors ${
                active
                  ? 'border-[color:var(--primary)] bg-[color:var(--primary-light)]'
                  : 'border-[color:var(--border-subtle)] bg-[color:var(--bg-card)] hover:border-[color:var(--border-strong)]'
              }`}
            >
              <span className={`text-xs font-bold ${statusChipClass(label)} rounded-full border px-2 py-0.5`}>{label}</span>
              <span className="text-lg font-black text-[color:var(--text-heading)]">{statusCounts[key] ?? 0}</span>
            </button>
          );
        })}
      </div>

      {/* 4. شريط البحث والفلترة */}
      <div className="glass rounded-3xl p-5 border border-[color:var(--border-subtle)]/40 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="ordertracking-322" className="text-xs text-[color:var(--text-secondary)] font-bold block mb-1.5">بحث بالعميل أو الهاتف أو الطلب</label>
            <div className="relative">
              <input id="ordertracking-322"
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="ابحث بالاسم، الهاتف، رقم الفاتورة..."
                className="w-full bg-[color:var(--bg-app)]/40 border border-[color:var(--border-subtle)] rounded-2xl pe-10 ps-4 py-2 text-xs text-[color:var(--text-heading)] placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
                onKeyDown={e => e.key === 'Enter' && fetchOrders()}
              />
              <Search className="w-4 h-4 text-[color:var(--text-muted)] absolute start-3.5 top-3" />
            </div>
          </div>
          <div>
            <label htmlFor="ordertracking-335" className="text-xs text-[color:var(--text-secondary)] font-bold block mb-1.5">الحالة في النظام</label>
            <select id="ordertracking-335"
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="w-full bg-[color:var(--bg-app)]/40 border border-[color:var(--border-subtle)] rounded-2xl px-4 py-2.5 text-xs text-[color:var(--text-heading)] focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="الكل">كل الحالات</option>
              {CANONICAL_STATUSES.map(([, label]) => (
                <option key={label} value={label}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ordertracking-349" className="text-xs text-[color:var(--text-secondary)] font-bold block mb-1.5">تاريخ البداية</label>
            <div className="relative">
              <input id="ordertracking-349"
                type="date"
                value={dateFrom}
                onChange={e => setDateFrom(e.target.value)}
                className="w-full bg-[color:var(--bg-app)]/40 border border-[color:var(--border-subtle)] rounded-2xl pe-4 ps-10 py-2 text-xs text-[color:var(--text-heading)] focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <Calendar className="w-4 h-4 text-[color:var(--text-muted)] absolute end-3.5 top-3" />
            </div>
          </div>
          <div>
            <label htmlFor="ordertracking-361" className="text-xs text-[color:var(--text-secondary)] font-bold block mb-1.5">تاريخ النهاية</label>
            <div className="relative">
              <input id="ordertracking-361"
                type="date"
                value={dateTo}
                onChange={e => setDateTo(e.target.value)}
                className="w-full bg-[color:var(--bg-app)]/40 border border-[color:var(--border-subtle)] rounded-2xl pe-4 ps-10 py-2 text-xs text-[color:var(--text-heading)] focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <Calendar className="w-4 h-4 text-[color:var(--text-muted)] absolute end-3.5 top-3" />
            </div>
          </div>
        </div>
        
        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={fetchOrders}
            icon={<Filter className="w-3.5 h-3.5" />}
          >
            تطبيق الفلترة
          </Button>
        </div>
      </div>

      {/* 5. جدول الطلبات */}
      {lastBulk && lastBulk.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[color:var(--accent)]/40 bg-[color:var(--accent-light)] px-4 py-3">
          <span className="text-xs font-bold text-[color:var(--text-heading)]">
            آخر تحديث جماعي شمل {lastBulk.length} طلب.
          </span>
          <Button size="sm" variant="secondary" onClick={handleUndoBulk} isLoading={isBulkBusy}>
            تراجع عن التحديث الجماعي
          </Button>
        </div>
      )}

      {selectedKeys.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[color:var(--primary)]/40 bg-[color:var(--primary-light)] px-4 py-3">
          <span className="text-xs font-bold text-[color:var(--text-heading)]">
            تم تحديد {selectedKeys.length} طلب
          </span>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-xs font-bold text-[color:var(--text-heading)]">
              الحالة الجديدة
              <select
                value={bulkStatus}
                onChange={(event) => setBulkStatus(event.target.value)}
                className="rounded-lg border border-[color:var(--border-strong)] bg-[color:var(--bg-card)] px-2 py-1 text-xs font-bold text-[color:var(--text-heading)]"
              >
                {CANONICAL_STATUSES.map(([, label]) => (
                  <option key={label} value={label}>{label}</option>
                ))}
              </select>
            </label>
            <Button size="sm" onClick={handleBulkStatusChange} isLoading={isBulkBusy}>
              تطبيق على المحدد
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setSelectedKeys([])}>
              إلغاء التحديد
            </Button>
          </div>
        </div>
      )}

      <DataTable
        caption="طلبات الشحن ومتابعتها"
        columns={orderColumns}
        rows={pagedOrders}
        rowKey={(order) => String(order.invoice_id)}
        totalCount={sortedOrders.length}
        page={currentPage}
        pageSize={view.pageSize}
        onPageChange={setPage}
        onPageSizeChange={(size) => setView({ ...view, pageSize: size })}
        sort={view.sortKey ? { key: view.sortKey, direction: view.sortDirection } : null}
        onSortChange={(next) =>
          setView({
            ...view,
            sortKey: next?.key ?? null,
            sortDirection: next?.direction ?? 'desc',
          })
        }
        density={view.density}
        onDensityChange={(density) => setView({ ...view, density })}
        selectable
        selectedKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
        isLoading={isLoading}
        onRowClick={(order) => setActiveOrder(order)}
        emptyState={
          <div className="flex flex-col items-center gap-2 px-4 py-12 text-center text-sm text-[color:var(--text-muted)]">
            <Package className="h-8 w-8" aria-hidden="true" />
            <span>لا توجد طلبات مطابقة للفلاتر المحددة</span>
          </div>
        }
      />

      {/* 5ب. درج تفاصيل الطلب ورحلته */}
      <Drawer
        isOpen={activeOrder !== null}
        onClose={() => setActiveOrder(null)}
        title={activeOrder ? `الطلب #${activeOrder.invoice_id}` : 'تفاصيل الطلب'}
        description="ملخص الطلب وحالته في الرحلة"
      >
        {activeOrder && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-app)] p-4">
              <StatusJourney status={activeOrder.status} />
            </div>

            <dl className="space-y-3 text-sm">
              {[
                { label: 'اسم العميل', value: activeOrder.customer_name },
                { label: 'رقم الهاتف', value: activeOrder.customer_phone, ltr: true },
                { label: 'العنوان', value: activeOrder.customer_address },
                {
                  label: 'تاريخ الفاتورة',
                  value: activeOrder.invoice_date
                    ? new Date(activeOrder.invoice_date).toLocaleDateString('ar-EG', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : '—',
                },
                {
                  label: 'المبلغ الكلي',
                  value: `${Number(activeOrder.final_total || 0).toLocaleString('en-US')} ج.م`,
                },
                { label: 'الحالة كما هي في البيانات', value: activeOrder.status || '—' },
              ].map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-4">
                  <dt className="text-xs font-bold text-[color:var(--text-muted)]">{row.label}</dt>
                  <dd
                    className="max-w-[60%] text-end text-xs font-semibold text-[color:var(--text-heading)]"
                    dir={row.ltr ? 'ltr' : undefined}
                  >
                    {row.value || '—'}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="text-[11px] leading-relaxed text-[color:var(--text-muted)]">
              الرحلة تعرض الحالة الحالية على مسار الحالات المعيارية. سجل التغييرات الزمني يحتاج جدول
              أحداث في قاعدة البيانات، وهو غير موجود بعد.
            </p>
          </div>
        )}
      </Drawer>

      {/* 6. نافذة مطابقة ملف شركة الشحن (Match Excel Modal) */}
      {showMatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[color:var(--bg-app)]/80 backdrop-blur-sm">
          <div className="glass rounded-3xl border border-[color:var(--border-subtle)]/80 w-full max-w-5xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            {/* هيدر المودال */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[color:var(--border-subtle)]/60 bg-[color:var(--bg-app)]/40">
              <div>
                <h3 className="text-base font-bold text-[color:var(--text-heading)] flex items-center gap-2">
                  <Upload className="w-5 h-5 text-indigo-400" />
                  مطابقة وتحديث الحالات من ملف شركة الشحن
                </h3>
                <p className="text-xs text-[color:var(--text-secondary)] mt-0.5">
                  تم تحليل ملف الـ Excel بنجاح. راجع الاقتراحات والمطابقة مع السحابة وحدد الطلبات لتحديثها.
                </p>
              </div>
              <button
                onClick={() => setShowMatchModal(false)}
                className="p-1.5 text-[color:var(--text-secondary)] hover:text-[color:var(--text-heading)] hover:bg-[color:var(--bg-sunken)]/60 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* إحصائيات المطابقة */}
            <div className="px-6 py-3.5 bg-[color:var(--bg-card)]/30 border-b border-[color:var(--border-subtle)]/40 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="text-xs">
                <span className="text-[color:var(--text-muted)] font-semibold block">إجمالي أسطر الملف</span>
                <span className="text-sm font-bold text-[color:var(--text-heading)] mt-0.5 block">{matchData.length}</span>
              </div>
              <div className="text-xs">
                <span className="text-emerald-500 font-semibold block">موجود في النظام</span>
                <span className="text-sm font-bold text-emerald-400 mt-0.5 block">
                  {matchData.filter(r => r.crmStatus !== null).length}
                </span>
              </div>
              <div className="text-xs">
                <span className="text-red-500 font-semibold block">غير موجود بالنظام</span>
                <span className="text-sm font-bold text-red-400 mt-0.5 block">
                  {matchData.filter(r => r.crmStatus === null).length}
                </span>
              </div>
              <div className="text-xs">
                <span className="text-[color:var(--text-muted)] font-semibold block">حالة مختلفة فعلًا</span>
                <span className="text-sm font-bold text-[color:var(--text-heading)] mt-0.5 block">
                  {matchData.filter(r => r.crmStatus !== null && normalizeOrderStatus(r.crmStatus) !== normalizeOrderStatus(r.proposedStatus)).length}
                </span>
              </div>
              <div className="text-xs">
                <span className="text-[color:var(--text-muted)] font-semibold block">المحدد للتحديث</span>
                <span className="text-sm font-bold text-indigo-400 mt-0.5 block">
                  {matchData.filter(r => r.selected).length}
                </span>
              </div>
            </div>

            {/* جدول المراجعة */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="border border-[color:var(--border-subtle)]/60 rounded-2xl overflow-hidden">
                <table className="w-full text-end border-collapse">
                  <thead>
                    <tr className="border-b border-[color:var(--border-subtle)]/60 bg-[color:var(--bg-app)]/30 text-xs text-[color:var(--text-secondary)] font-bold">
                      <th className="py-3 px-4 text-center w-12">
                        <input
                          aria-label="تحديد كل الصفوف"
                          type="checkbox"
                          checked={matchData.length > 0 && matchData.every(r => r.selected)}
                          onChange={e => {
                            const val = e.target.checked;
                            setMatchData(prev => prev.map(r => ({ ...r, selected: val })));
                          }}
                          className="rounded border-[color:var(--border-subtle)] bg-[color:var(--bg-app)] text-indigo-600 focus:ring-0 cursor-pointer"
                        />
                      </th>
                      <th className="py-3 px-4">رقم الطلب (ID)</th>
                      <th className="py-3 px-4">اسم العميل</th>
                      <th className="py-3 px-4">رقم البوليصة</th>
                      <th className="py-3 px-4">الحالة في Excel</th>
                      <th className="py-3 px-4">الحالة الحالية في النظام</th>
                      <th className="py-3 px-6 text-center">الفرق: الحالية ← المقترحة من الملف</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/30 text-[11px] text-[color:var(--text-secondary)] bg-[color:var(--bg-card)]/10">
                    {matchData.map((row, index) => {
                      const exists = row.crmStatus !== null;
                      return (
                        <tr key={index} className={`hover:bg-[color:var(--bg-card)]/20 transition-colors ${!exists ? 'opacity-50 bg-red-950/5' : ''}`}>
                          <td className="py-3 px-4 text-center">
                            <input
                              aria-label="تحديد هذا الصف"
                              type="checkbox"
                              checked={row.selected}
                              disabled={!exists || normalizeOrderStatus(row.crmStatus) === normalizeOrderStatus(row.proposedStatus)}
                              onChange={e => {
                                const val = e.target.checked;
                                setMatchData(prev =>
                                  prev.map((r, idx) => (idx === index ? { ...r, selected: val } : r))
                                );
                              }}
                              className="rounded border-[color:var(--border-subtle)] bg-[color:var(--bg-app)] text-indigo-600 focus:ring-0 cursor-pointer disabled:opacity-40"
                            />
                          </td>
                          <td className="py-3 px-4 font-bold text-[color:var(--text-heading)]">#{row.orderId}</td>
                          <td className="py-3 px-4 font-semibold">{row.customerName}</td>
                          <td className="py-3 px-4 font-medium text-[color:var(--text-secondary)]">{row.trackingCode || '—'}</td>
                          <td className="py-3 px-4 text-[color:var(--text-secondary)]">{row.excelStatus}</td>
                          <td className="py-3 px-4">
                            {exists ? (
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${statusChipClass(row.crmStatus)}`}>
                                {row.crmStatus}
                              </span>
                            ) : (
                              <span className="text-red-400 font-bold flex items-center gap-1">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                غير موجود
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-6 text-center">
                            {!exists ? (
                              <span className="text-[color:var(--text-muted)]">—</span>
                            ) : normalizeOrderStatus(row.crmStatus) === normalizeOrderStatus(row.proposedStatus) ? (
                              <span className="text-[10px] font-semibold text-[color:var(--text-muted)]">لا تغيير</span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5">
                                <span className="text-[10px] font-semibold text-[color:var(--text-muted)] line-through">
                                  {row.crmStatus}
                                </span>
                                <span aria-hidden="true" className="text-[color:var(--text-muted)]">←</span>
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${statusChipClass(row.proposedStatus)}`}>
                                  {row.proposedStatus}
                                </span>
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* فوتر المودال */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-[color:var(--border-subtle)]/60 bg-[color:var(--bg-app)]/40">
              <span className="text-xs text-[color:var(--text-secondary)]">
                سيتم تحديث عدد <strong className="text-indigo-400">{matchData.filter(r => r.selected).length}</strong> طلب في السحابة.
              </span>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowMatchModal(false)}
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleSaveMatch}
                  isLoading={isMatching}
                >
                  تأكيد وحفظ المطابقة
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
