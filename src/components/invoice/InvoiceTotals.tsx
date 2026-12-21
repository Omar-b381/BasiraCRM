import React, { useState, useEffect } from 'react';
import { useInvoiceStore } from '../../store/useInvoiceStore';
import { formatCurrency } from '../../lib/invoiceCalculations';

const STATUS_OPTIONS = [
  'قيد الانتظار',
  'مؤكدة',
  'تم الشحن',
  'تم التسليم',
  'ملغاة',
  'مرتجعة',
];

interface ShippingRate {
  id: number;
  region_name: string;
  rate: number;
}

export default function InvoiceTotals() {
  const { draft, setDiscount, setShipping, setNotes, setStatus } = useInvoiceStore();
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState<string>('');

  useEffect(() => {
    const loadRates = async () => {
      try {
        const res = await window.electronAPI.invoice.getShippingRates();
        if (res.success) {
          setShippingRates(res.data || []);
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadRates();
  }, []);

  const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedRegionId(val);
    if (val === '') {
      return;
    }
    const rateObj = shippingRates.find((r) => String(r.id) === val);
    if (rateObj) {
      setShipping(rateObj.rate);
    }
  };

  // Sync selectedRegionId if shipping_cost is changed manually
  useEffect(() => {
    if (shippingRates.length === 0) return;
    const matched = shippingRates.find((r) => r.rate === draft.shipping_cost);
    if (matched) {
      setSelectedRegionId(String(matched.id));
    } else {
      setSelectedRegionId('');
    }
  }, [draft.shipping_cost, shippingRates]);

  return (
    <div className="bg-[color:var(--bg-card)] border border-[color:var(--border-subtle)] rounded-2xl p-6 shadow-xl space-y-5">
      <h3 className="text-[color:var(--text-heading)] font-semibold">الإجماليات والحالة</h3>

      {/* Shipping Region Dropdown */}
      <div>
        <label htmlFor="invoicetotals-69" className="block text-sm text-[color:var(--text-secondary)] mb-1.5">تسعيرة شحن المنطقة</label>
        <select id="invoicetotals-69"
          value={selectedRegionId}
          onChange={handleRegionChange}
          className="w-full bg-[color:var(--bg-app)] text-[color:var(--text-heading)] rounded-lg px-4 py-2.5 text-sm outline-none border border-[color:var(--border-subtle)] focus:border-indigo-500 cursor-pointer"
        >
          <option value="">-- شحن يدوي / مخصص --</option>
          {shippingRates.map((r) => (
            <option key={r.id} value={r.id} className="bg-[color:var(--bg-card)] text-[color:var(--text-heading)]">
              {r.region_name} ({r.rate} ج.م)
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="invoicetotals-86" className="block text-sm text-[color:var(--text-secondary)] mb-1.5">الخصم (ج.م)</label>
          <input id="invoicetotals-86"
            type="number"
            min={0}
            value={draft.discount_amount === 0 ? '' : draft.discount_amount}
            onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
            placeholder="0.00"
            className="w-full bg-[color:var(--bg-app)] text-[color:var(--text-heading)] rounded-lg px-4 py-2.5 text-sm outline-none border border-[color:var(--border-subtle)] focus:border-indigo-500 font-mono"
          />
        </div>
        <div>
          <label htmlFor="invoicetotals-97" className="block text-sm text-[color:var(--text-secondary)] mb-1.5">تكلفة الشحن (ج.م)</label>
          <input id="invoicetotals-97"
            type="number"
            min={0}
            value={draft.shipping_cost === 0 ? '' : draft.shipping_cost}
            onChange={(e) => setShipping(parseFloat(e.target.value) || 0)}
            placeholder="0.00"
            className="w-full bg-[color:var(--bg-app)] text-[color:var(--text-heading)] rounded-lg px-4 py-2.5 text-sm outline-none border border-[color:var(--border-subtle)] focus:border-indigo-500 font-mono"
          />
        </div>
      </div>

      <div>
        <label htmlFor="invoicetotals-110" className="block text-sm text-[color:var(--text-secondary)] mb-1.5">حالة الفاتورة</label>
        <select id="invoicetotals-110"
          value={draft.status}
          onChange={(e) => setStatus(e.target.value as typeof draft.status)}
          className="w-full bg-[color:var(--bg-app)] text-[color:var(--text-heading)] rounded-lg px-4 py-2.5 text-sm outline-none border border-[color:var(--border-subtle)] focus:border-indigo-500 cursor-pointer"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s} className="bg-[color:var(--bg-card)] text-[color:var(--text-heading)]">
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="invoicetotals-125" className="block text-sm text-[color:var(--text-secondary)] mb-1.5">ملاحظات الفاتورة</label>
        <textarea id="invoicetotals-125"
          value={draft.notes || ''}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="شروط التسليم، مواعيد الاستلام، أو تفاصيل شحن إضافية..."
          className="w-full bg-[color:var(--bg-app)] text-[color:var(--text-heading)] rounded-lg px-4 py-2.5 text-sm outline-none border border-[color:var(--border-subtle)] focus:border-indigo-500 resize-none"
        />
      </div>

      <div className="border-t border-[color:var(--border-subtle)] pt-4 space-y-3">
        <div className="flex justify-between text-[color:var(--text-secondary)] text-sm">
          <span>إجمالي المنتجات</span>
          <span className="font-mono">{formatCurrency(draft.sub_total)}</span>
        </div>
        {draft.discount_amount > 0 && (
          <div className="flex justify-between text-amber-400 text-sm">
            <span>الخصم المطبق</span>
            <span className="font-mono">- {formatCurrency(draft.discount_amount)}</span>
          </div>
        )}
        {draft.shipping_cost > 0 && (
          <div className="flex justify-between text-[color:var(--text-secondary)] text-sm">
            <span>تكلفة الشحن</span>
            <span className="font-mono">+ {formatCurrency(draft.shipping_cost)}</span>
          </div>
        )}
        <div className="flex justify-between text-[color:var(--text-heading)] text-lg font-bold pt-2 border-t border-[color:var(--border-subtle)]">
          <span>الإجمالي النهائي</span>
          <span className="text-xl text-indigo-400 font-mono">{formatCurrency(draft.final_total)}</span>
        </div>
      </div>
    </div>
  );
}
