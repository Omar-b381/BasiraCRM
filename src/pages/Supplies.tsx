import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

// التوريدات والمخزون — نسخة خفيفة: مورد + فاتورة شراء تزود المخزون + رصيد المورد.
export default function Supplies() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [balances, setBalances] = useState<Record<number, number>>({});
  const [movements, setMovements] = useState<any[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [supplierName, setSupplierName] = useState('');
  const [supplierPhone, setSupplierPhone] = useState('');
  const [form, setForm] = useState({ supplierId: '', variantId: '', quantity: '1', unitCost: '', paid: '0', invoiceNumber: '' });
  const [payForm, setPayForm] = useState({ supplierId: '', amount: '' });
  const [payments, setPayments] = useState<any[]>([]);
  const [returnsList, setReturnsList] = useState<any[]>([]);
  const [custPay, setCustPay] = useState({ invoiceId: '', amount: '', method: 'cash' });
  const [retForm, setRetForm] = useState({ invoiceId: '', variantId: '', quantity: '1', refund: '', reason: '' });

  const load = async () => {
    const [s, v, p, sp, m, cp, rt] = await Promise.all([
      supabase.from('suppliers').select('*').eq('is_active', true).order('name'),
      supabase.from('product_variants').select('id, product_name, variant_name, stock_quantity, cost_price').order('product_name'),
      supabase.from('purchase_invoices').select('*, suppliers(name)').order('created_at', { ascending: false }).limit(30),
      supabase.from('supplier_payments').select('supplier_id, amount'),
      supabase.from('stock_movements').select('*').order('created_at', { ascending: false }).limit(20),
      supabase.from('payments').select('*').order('created_at', { ascending: false }).limit(15),
      supabase.from('returns').select('*').order('created_at', { ascending: false }).limit(15),
    ]);
    if (s.data) setSuppliers(s.data);
    if (v.data) setVariants(v.data);
    if (p.data) setPurchases(p.data);
    if (m.data) setMovements(m.data);
    if (cp.data) setPayments(cp.data);
    if (rt.data) setReturnsList(rt.data);
    const bal: Record<number, number> = {};
    (p.data || []).forEach((row: any) => { bal[row.supplier_id] = (bal[row.supplier_id] || 0) + Number(row.total || 0); });
    (sp.data || []).forEach((row: any) => { bal[row.supplier_id] = (bal[row.supplier_id] || 0) - Number(row.amount || 0); });
    setBalances(bal);
  };
  useEffect(() => { load(); }, []);

  const addSupplier = async () => {
    if (!supplierName.trim()) return;
    const { error } = await supabase.from('suppliers').insert({ name: supplierName.trim(), phone: supplierPhone.trim() || null });
    setMsg(error ? `خطأ: ${error.message}` : 'اتضاف المورد ✅');
    if (!error) { setSupplierName(''); setSupplierPhone(''); load(); }
  };

  const receivePurchase = async () => {
    const variant = variants.find((x) => String(x.id) === form.variantId);
    if (!form.supplierId || !variant || Number(form.quantity) <= 0) {
      setMsg('اختار المورد والمنتج وكمية صحيحة');
      return;
    }
    const { error } = await supabase.rpc('receive_purchase_invoice', {
      p_supplier_id: Number(form.supplierId),
      p_invoice_number: form.invoiceNumber || null,
      p_discount: 0,
      p_paid_amount: Number(form.paid || 0),
      p_items: [{
        product_variant_id: variant.id,
        item_name: `${variant.product_name} - ${variant.variant_name}`,
        quantity: Number(form.quantity),
        unit_cost: Number(form.unitCost || 0),
      }],
    });
    setMsg(error ? `خطأ: ${error.message}` : 'اتسجلت فاتورة الشراء والمخزون زاد ✅');
    if (!error) load();
  };

  const paySupplier = async () => {
    if (!payForm.supplierId || Number(payForm.amount) <= 0) return;
    const { error } = await supabase.from('supplier_payments').insert({
      supplier_id: Number(payForm.supplierId), amount: Number(payForm.amount),
    });
    setMsg(error ? `خطأ: ${error.message}` : 'اتسجلت دفعة المورد ✅');
    if (!error) { setPayForm({ supplierId: '', amount: '' }); load(); }
  };

  const recordCustomerPayment = async () => {
    if (!custPay.invoiceId || Number(custPay.amount) <= 0) { setMsg('اكتب رقم الفاتورة وقيمة الدفعة'); return; }
    const { error } = await supabase.from('payments').insert({
      invoice_id: Number(custPay.invoiceId), amount: Number(custPay.amount), method: custPay.method,
    });
    setMsg(error ? `خطأ: ${error.message}` : 'اتسجلت دفعة العميل ✅');
    if (!error) { setCustPay({ invoiceId: '', amount: '', method: 'cash' }); load(); }
  };
  const recordReturn = async () => {
    const variant = variants.find((x) => String(x.id) === retForm.variantId);
    if (!variant || Number(retForm.quantity) <= 0) { setMsg('اختار المنتج المرتجع وكميته'); return; }
    const { data, error } = await supabase.from('returns').insert({
      invoice_id: retForm.invoiceId ? Number(retForm.invoiceId) : null,
      reason: retForm.reason || null, refund_amount: Number(retForm.refund || 0), restock: true,
    }).select('id').single();
    if (error || !data) { setMsg(`خطأ: ${error?.message || 'تعذر تسجيل المرتجع'}`); return; }
    const { error: itemError } = await supabase.from('return_items').insert({
      return_id: data.id, product_variant_id: variant.id,
      item_name: `${variant.product_name} - ${variant.variant_name}`,
      quantity: Number(retForm.quantity), unit_price: Number(retForm.refund || 0),
    });
    setMsg(itemError ? `خطأ: ${itemError.message}` : 'اتسجل المرتجع والمخزون رجع ✅');
    if (!itemError) load();
  };
  const lowStock = variants.filter((v) => (v.stock_quantity ?? 0) <= 5);
  const inputCls = 'w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white';
  return (
    <div dir="rtl" className="p-6 space-y-6">
      <h1 className="text-2xl font-black">التوريدات والمخزون</h1>
      {msg && <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-sm font-semibold">{msg}</div>}

      <section className="bg-white rounded-2xl border p-4 space-y-3">
        <h2 className="font-bold">مورد جديد</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input aria-label="اسم المورد" className={inputCls} placeholder="اسم المورد" value={supplierName} onChange={(e) => setSupplierName(e.target.value)} />
          <input aria-label="موبايل المورد" className={inputCls} placeholder="الموبايل" value={supplierPhone} onChange={(e) => setSupplierPhone(e.target.value)} />
          <button onClick={addSupplier} className="rounded-xl px-4 py-2 font-bold text-white" style={{ background: 'var(--primary)' }}>إضافة مورد</button>
        </div>
        <ul className="text-sm space-y-1">
          {suppliers.map((s) => (
            <li key={s.id} className="flex justify-between border-b py-1">
              <span>{s.name} {s.phone ? `· ${s.phone}` : ''}</span>
              <span className="font-bold">المستحق له: {(balances[s.id] || 0).toLocaleString('ar-EG')} ج</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white rounded-2xl border p-4 space-y-3">
        <h2 className="font-bold">فاتورة شراء جديدة (استلام)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select aria-label="المورد" className={inputCls} value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })}>
            <option value="">اختر المورد</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select aria-label="المنتج" className={inputCls} value={form.variantId} onChange={(e) => setForm({ ...form, variantId: e.target.value })}>
            <option value="">اختر المنتج</option>
            {variants.map((v) => <option key={v.id} value={v.id}>{v.product_name} - {v.variant_name} (مخزون {v.stock_quantity ?? 0})</option>)}
          </select>
          <input aria-label="رقم فاتورة المورد" className={inputCls} placeholder="رقم فاتورة المورد (اختياري)" value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} />
          <input aria-label="الكمية" type="number" min="1" className={inputCls} placeholder="الكمية" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          <input aria-label="سعر تكلفة القطعة" type="number" min="0" className={inputCls} placeholder="سعر تكلفة القطعة" value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} />
          <input aria-label="المدفوع الآن" type="number" min="0" className={inputCls} placeholder="المدفوع الآن (الباقي آجل)" value={form.paid} onChange={(e) => setForm({ ...form, paid: e.target.value })} />
        </div>
        <button onClick={receivePurchase} className="rounded-xl px-4 py-2 font-bold text-white" style={{ background: 'var(--primary)' }}>استلام وتسجيل الفاتورة</button>
      </section>

      <section className="bg-white rounded-2xl border p-4 space-y-3">
        <h2 className="font-bold">دفعة لمورد</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select aria-label="المورد للدفع" className={inputCls} value={payForm.supplierId} onChange={(e) => setPayForm({ ...payForm, supplierId: e.target.value })}>
            <option value="">اختر المورد</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input aria-label="قيمة الدفعة" type="number" min="0" className={inputCls} placeholder="قيمة الدفعة" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
          <button onClick={paySupplier} className="rounded-xl px-4 py-2 font-bold text-white" style={{ background: 'var(--primary)' }}>تسجيل الدفعة</button>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border p-4">
          <h2 className="font-bold mb-2">آخر فواتير الشراء</h2>
          <ul className="text-sm space-y-1">
            {purchases.map((p) => (
              <li key={p.id} className="flex justify-between border-b py-1">
                <span>{p.suppliers?.name || 'مورد'} {p.invoice_number ? `· ${p.invoice_number}` : ''}</span>
                <span className="font-bold">{Number(p.total).toLocaleString('ar-EG')} ج</span>
              </li>
            ))}
            {purchases.length === 0 && <li className="text-slate-500">لسه مفيش فواتير شراء</li>}
          </ul>
        </div>
        <div className="bg-white rounded-2xl border p-4">
          <h2 className="font-bold mb-2">آخر حركات المخزون</h2>
          <ul className="text-sm space-y-1">
            {movements.map((m) => (
              <li key={m.id} className="flex justify-between border-b py-1">
                <span>{m.movement_type}</span>
                <span className="font-bold">{m.quantity > 0 ? '+' : ''}{m.quantity}</span>
              </li>
            ))}
            {movements.length === 0 && <li className="text-slate-500">لسه مفيش حركات مخزون</li>}
          </ul>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border p-4 space-y-3">
          <h2 className="font-bold">دفعة عميل على فاتورة</h2>
          <div className="grid grid-cols-3 gap-2">
            <input aria-label="رقم الفاتورة" className={inputCls} placeholder="رقم الفاتورة" value={custPay.invoiceId} onChange={(e) => setCustPay({ ...custPay, invoiceId: e.target.value })} />
            <input aria-label="قيمة دفعة العميل" type="number" min="0" className={inputCls} placeholder="القيمة" value={custPay.amount} onChange={(e) => setCustPay({ ...custPay, amount: e.target.value })} />
            <select aria-label="طريقة الدفع" className={inputCls} value={custPay.method} onChange={(e) => setCustPay({ ...custPay, method: e.target.value })}>
              <option value="cash">كاش</option><option value="instapay">إنستاباي</option>
              <option value="card">بطاقة</option><option value="bank">تحويل بنكي</option><option value="cod">عند الاستلام</option>
            </select>
          </div>
          <button onClick={recordCustomerPayment} className="rounded-xl px-4 py-2 font-bold text-white" style={{ background: 'var(--primary)' }}>تسجيل الدفعة</button>
          <ul className="text-sm space-y-1">
            {payments.map((pay) => <li key={pay.id} className="flex justify-between border-b py-1"><span>فاتورة {pay.invoice_id ?? '—'} · {pay.method}</span><span className="font-bold">{Number(pay.amount).toLocaleString('ar-EG')} ج</span></li>)}
            {payments.length === 0 && <li className="text-slate-500">لسه مفيش دفعات مسجلة</li>}
          </ul>
        </div>
        <div className="bg-white rounded-2xl border p-4 space-y-3">
          <h2 className="font-bold">مرتجع عميل</h2>
          <div className="grid grid-cols-2 gap-2">
            <input aria-label="رقم فاتورة المرتجع" className={inputCls} placeholder="رقم الفاتورة (اختياري)" value={retForm.invoiceId} onChange={(e) => setRetForm({ ...retForm, invoiceId: e.target.value })} />
            <select aria-label="المنتج المرتجع" className={inputCls} value={retForm.variantId} onChange={(e) => setRetForm({ ...retForm, variantId: e.target.value })}>
              <option value="">اختر المنتج</option>
              {variants.map((v) => <option key={v.id} value={v.id}>{v.product_name} - {v.variant_name}</option>)}
            </select>
            <input aria-label="كمية المرتجع" type="number" min="1" className={inputCls} placeholder="الكمية" value={retForm.quantity} onChange={(e) => setRetForm({ ...retForm, quantity: e.target.value })} />
            <input aria-label="قيمة الاسترداد" type="number" min="0" className={inputCls} placeholder="قيمة الاسترداد" value={retForm.refund} onChange={(e) => setRetForm({ ...retForm, refund: e.target.value })} />
          </div>
          <button onClick={recordReturn} className="rounded-xl px-4 py-2 font-bold text-white" style={{ background: 'var(--primary)' }}>تسجيل المرتجع وإرجاع المخزون</button>
          <ul className="text-sm space-y-1">
            {returnsList.map((r) => <li key={r.id} className="flex justify-between border-b py-1"><span>مرتجع {r.id} · {r.status}</span><span className="font-bold">{Number(r.refund_amount).toLocaleString('ar-EG')} ج</span></li>)}
            {returnsList.length === 0 && <li className="text-slate-500">لسه مفيش مرتجعات</li>}
          </ul>
        </div>
      </section>

      {lowStock.length > 0 && (
        <section className="bg-red-50 border border-red-300 rounded-2xl p-4">
          <h2 className="font-bold mb-2">⚠ مخزون منخفض (5 أو أقل) — وقت إعادة الطلب</h2>
          <ul className="text-sm space-y-1">
            {lowStock.map((v) => <li key={v.id} className="flex justify-between"><span>{v.product_name} - {v.variant_name}</span><span className="font-bold">{v.stock_quantity ?? 0}</span></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
