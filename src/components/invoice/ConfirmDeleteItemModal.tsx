import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDeleteItemModal({
  itemName,
  onConfirm,
  onCancel,
}: {
  itemName: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-[color:var(--bg-app)]/80 backdrop-blur-sm flex items-center justify-center z-50 p-6" dir="rtl">
      <div className="bg-[color:var(--bg-card)] border border-[color:var(--border-subtle)] rounded-2xl w-full max-w-sm p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[#F7E3E1]/30 flex items-center justify-center shrink-0 border border-red-800">
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <h3 className="text-[color:var(--text-heading)] font-semibold text-sm">تأكيد حذف البند</h3>
        </div>
        <p className="text-[color:var(--text-secondary)] text-xs mb-6 leading-relaxed">
          هل أنت متأكد من حذف البند "<span className="text-[color:var(--text-heading)] font-medium">{itemName}</span>"؟
          سيتم تطبيق الحذف فعلياً عند الضغط على "حفظ التعديلات".
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 bg-[color:var(--bg-sunken)] hover:bg-[color:var(--bg-sunken)] text-[color:var(--text-secondary)] py-2.5 rounded-xl text-xs font-semibold transition-all"
          >
            إلغاء
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-650 hover:bg-red-650/90 text-[color:var(--text-heading)] py-2.5 rounded-xl text-xs font-semibold transition-all"
          >
            تأكيد الحذف
          </button>
        </div>
      </div>
    </div>
  );
}
