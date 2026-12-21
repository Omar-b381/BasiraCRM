import React from 'react';
import { Lock, RefreshCw } from 'lucide-react';
import { useInvoiceEditStore } from '../../store/useInvoiceEditStore';

export default function EditCustomerInfoPanel() {
  const { state, updateCustomerField, toggleSyncProfile } = useInvoiceEditStore();
  if (!state) return null;

  return (
    <div className="bg-[color:var(--bg-card)] border border-[color:var(--border-subtle)] rounded-2xl p-6 shadow-xl">
      <h3 className="text-[color:var(--text-heading)] font-semibold mb-4 text-sm">بيانات العميل</h3>

      <div className="mb-4">
        <label className="flex items-center gap-1.5 text-xs text-[color:var(--text-secondary)] mb-1.5">
          <Lock className="w-3.5 h-3.5 text-[color:var(--text-muted)]" />
          اسم العميل (غير قابل للتعديل من هنا)
        </label>
        <input
          aria-label="اسم العميل"
          value={state.customer_name}
          disabled
          className="w-full bg-[color:var(--bg-app)] text-[color:var(--text-muted)] rounded-xl px-4 py-2.5 text-sm border border-[color:var(--border-subtle)] cursor-not-allowed"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label htmlFor="editcustomerinfopanel-29" className="block text-xs text-[color:var(--text-secondary)] mb-1.5">رقم الهاتف الأساسي</label>
          <input id="editcustomerinfopanel-29"
            value={state.customer_phone}
            onChange={(e) => updateCustomerField('customer_phone', e.target.value)}
            dir="ltr"
            className="w-full bg-[color:var(--bg-app)] text-[color:var(--text-heading)] rounded-xl px-4 py-2.5 text-sm outline-none border border-[color:var(--border-subtle)] focus:border-indigo-500 font-mono"
          />
        </div>
        <div>
          <label htmlFor="editcustomerinfopanel-38" className="block text-xs text-[color:var(--text-secondary)] mb-1.5">رقم هاتف إضافي</label>
          <input id="editcustomerinfopanel-38"
            value={state.customer_phone_2}
            onChange={(e) => updateCustomerField('customer_phone_2', e.target.value)}
            placeholder="إضافة رقم ثانٍ..."
            dir="ltr"
            className="w-full bg-[color:var(--bg-app)] text-[color:var(--text-heading)] rounded-xl px-4 py-2.5 text-sm outline-none border border-[color:var(--border-subtle)] focus:border-indigo-500 font-mono"
          />
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="editcustomerinfopanel-50" className="block text-xs text-[color:var(--text-secondary)] mb-1.5">العنوان</label>
        <textarea id="editcustomerinfopanel-50"
          value={state.customer_address}
          onChange={(e) => updateCustomerField('customer_address', e.target.value)}
          rows={2}
          className="w-full bg-[color:var(--bg-app)] text-[color:var(--text-heading)] rounded-xl px-4 py-2.5 text-sm outline-none border border-[color:var(--border-subtle)] focus:border-indigo-500 resize-none"
        />
      </div>

      {state.customer_id && (
        <label htmlFor="editcustomerinfopanel-60" className="flex items-start gap-2.5 bg-blue-950/25 border border-blue-800/40 rounded-xl p-3 cursor-pointer select-none">
          <input id="editcustomerinfopanel-60"
            type="checkbox"
            checked={state.syncCustomerProfile}
            onChange={(e) => toggleSyncProfile(e.target.checked)}
            className="mt-0.5 accent-indigo-600"
          />
          <span className="text-blue-300 text-xs flex items-center gap-1.5 leading-relaxed">
            <RefreshCw className="w-3.5 h-3.5 shrink-0 text-blue-400" />
            تحديث ملف العميل الأصلي أيضاً (سيؤثر على فواتيره القادمة)
          </span>
        </label>
      )}
    </div>
  );
}
