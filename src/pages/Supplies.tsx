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
  const [tab, setTab] = useState<'suppliers' | 'purchases' | 'payments' | 'stock'>('suppliers');
  const totalDue = Object.values(balances).reduce((a, b) => a + Math.max(0, b), 0);
  const totalPurchases = purchases.reduce((a, r) => a + Number(r.total || 0), 0);
  const stockUnits = variants.reduce((a, v) => a + Number(v.stock_quantity || 0), 0);
  const fmt = (n: number) => n.toLocaleString('ar-EG');
  const tabs = [
    { id: 'suppliers', label: 'الموردون' },
    { id: 'purchases', label: 'فواتير الشراء' },
    { id: 'payments', label: 'المدفوعات والمرتجعات' },
    { id: 'stock', label: 'المخزون والحركات' },
  ] as const;

  return (
    <div dir="rtl" className="erp-page">
      <div className="erp-crumb">بصيرة / العمليات / التوريدات</div>
      <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="erp-title">التوريدات والمخزون</h1>
          <p className="erp-sub">الموردون وفواتير الشراء والأرصدة المستحقة وحركة المخزون في مكان واحد</p>
        </div>
        <button className="erp-btn" onClick={() => setTab('purchases')}>+ فاتورة شراء جديدة</button>
      </div>

      {msg && <div className="erp-card" style={{ padding: '12px 16px', marginBottom: 16, borderColor: 'var(--accent)', background: 'var(--accent-light)', fontWeight: 700, fontSize: 14 }}>{msg}</div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="erp-card erp-kpi"><div className="label">الموردون النشطون</div><div className="value">{fmt(suppliers.length)}</div><div className="hint">مورد مسجل في النظام</div></div>
        <div className="erp-card erp-kpi"><div className="label">المستحق للموردين</div><div className="value">{fmt(totalDue)} ج</div><div className="hint">إجمالي الآجل غير المسدد</div></div>
        <div className="erp-card erp-kpi"><div className="label">مشتريات مسجلة</div><div className="value">{fmt(totalPurchases)} ج</div><div className="hint">{fmt(purchases.length)} فاتورة شراء</div></div>
        <div className="erp-card erp-kpi"><div className="label">وحدات بالمخزون</div><div className="value">{fmt(stockUnits)}</div><div className="hint">{lowStock.length > 0 ? `${fmt(lowStock.length)} منتج يحتاج إعادة طلب` : 'لا يوجد مخزون منخفض'}</div></div>
      </div>

      <div className="erp-tabs mb-5" role="tablist">
        {tabs.map((x) => (
          <button key={x.id} role="tab" aria-selected={tab === x.id} className={`erp-tab ${tab === x.id ? 'active' : ''}`} onClick={() => setTab(x.id)}>{x.label}</button>
        ))}
      </div>

      {tab === 'suppliers' && (
        <div className="space-y-5">
          <div className="erp-card" style={{ padding: 20 }}>
            <h2 className="font-black mb-3">مورد جديد</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input aria-label="اسم المورد" className="erp-input" placeholder="اسم المورد" value={supplierName} onChange={(e) => setSupplierName(e.target.value)} />
              <input aria-label="موبايل المورد" className="erp-input" placeholder="الموبايل" value={supplierPhone} onChange={(e) => setSupplierPhone(e.target.value)} />
              <button onClick={addSupplier} className="erp-btn" style={{ justifyContent: 'center' }}>إضافة مورد</button>
            </div>
          </div>
          <div className="erp-card" style={{ overflow: 'hidden' }}>
            {suppliers.length === 0 ? <div className="erp-empty">لسه مفيش موردين — ضيف أول مورد من النموذج اللي فوق</div> : (
              <table className="erp-table">
                <thead><tr><th>المورد</th><th>الموبايل</th><th>المستحق له</th><th>الحالة</th></tr></thead>
                <tbody>
                  {suppliers.map((s) => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 800 }}>{s.name}</td>
                      <td dir="ltr" style={{ textAlign: 'start' }}>{s.phone || '—'}</td>
                      <td style={{ fontWeight: 900 }}>{fmt(balances[s.id] || 0)} ج</td>
                      <td>{(balances[s.id] || 0) > 0
                        ? <span className="erp-badge" style={{ background: 'var(--accent-light)', color: 'var(--accent-dark)' }}>له مستحقات</span>
                        : <span className="erp-badge" style={{ background: 'var(--primary-light)', color: 'var(--primary-dark)' }}>مسدد</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div className="erp-card" style={{ padding: 20 }}>
            <h2 className="font-black mb-3">دفعة لمورد</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select aria-label="المورد للدفع" className="erp-input" value={payForm.supplierId} onChange={(e) => setPayForm({ ...payForm, supplierId: e.target.value })}>
                <option value="">اختر المورد</option>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input aria-label="قيمة الدفعة" type="number" min="0" className="erp-input" placeholder="قيمة الدفعة" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
              <button onClick={paySupplier} className="erp-btn" style={{ justifyContent: 'center' }}>تسجيل الدفعة</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'purchases' && (
        <div className="space-y-5">
          <div className="erp-card" style={{ padding: 20 }}>
            <h2 className="font-black mb-1">استلام فاتورة شراء</h2>
            <p className="erp-sub" style={{ marginBottom: 14 }}>الاستلام يزود المخزون ويحدث سعر التكلفة ويسجل المستحق للمورد في خطوة واحدة</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select aria-label="المورد" className="erp-input" value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })}>
                <option value="">اختر المورد</option>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select aria-label="المنتج" className="erp-input" value={form.variantId} onChange={(e) => setForm({ ...form, variantId: e.target.value })}>
                <option value="">اختر المنتج</option>
                {variants.map((v) => <option key={v.id} value={v.id}>{v.product_name} - {v.variant_name} (مخزون {v.stock_quantity ?? 0})</option>)}
              </select>
              <input aria-label="رقم فاتورة المورد" className="erp-input" placeholder="رقم فاتورة المورد (اختياري)" value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} />
              <input aria-label="الكمية" type="number" min="1" className="erp-input" placeholder="الكمية" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              <input aria-label="سعر تكلفة القطعة" type="number" min="0" className="erp-input" placeholder="سعر تكلفة القطعة" value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} />
              <input aria-label="المدفوع الآن" type="number" min="0" className="erp-input" placeholder="المدفوع الآن (الباقي آجل)" value={form.paid} onChange={(e) => setForm({ ...form, paid: e.target.value })} />
            </div>
            <button onClick={receivePurchase} className="erp-btn" style={{ marginTop: 16 }}>استلام وتسجيل الفاتورة</button>
          </div>
          <div className="erp-card" style={{ overflow: 'hidden' }}>
            {purchases.length === 0 ? <div className="erp-empty">لسه مفيش فواتير شراء مسجلة</div> : (
              <table className="erp-table">
                <thead><tr><th>المورد</th><th>رقم الفاتورة</th><th>الحالة</th><th>الإجمالي</th></tr></thead>
                <tbody>
                  {purchases.map((r) => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 800 }}>{r.suppliers?.name || 'مورد'}</td>
                      <td>{r.invoice_number || '—'}</td>
                      <td><span className="erp-badge" style={{ background: 'var(--primary-light)', color: 'var(--primary-dark)' }}>{r.status === 'received' ? 'مستلمة' : r.status}</span></td>
                      <td style={{ fontWeight: 900 }}>{fmt(Number(r.total))} ج</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <div className="erp-card" style={{ padding: 20 }}>
            <h2 className="font-black mb-3">دفعة عميل على فاتورة</h2>
            <div className="grid grid-cols-3 gap-2 mb-3">
              <input aria-label="رقم الفاتورة" className="erp-input" placeholder="رقم الفاتورة" value={custPay.invoiceId} onChange={(e) => setCustPay({ ...custPay, invoiceId: e.target.value })} />
              <input aria-label="قيمة دفعة العميل" type="number" min="0" className="erp-input" placeholder="القيمة" value={custPay.amount} onChange={(e) => setCustPay({ ...custPay, amount: e.target.value })} />
              <select aria-label="طريقة الدفع" className="erp-input" value={custPay.method} onChange={(e) => setCustPay({ ...custPay, method: e.target.value })}>
                <option value="cash">كاش</option><option value="instapay">إنستاباي</option>
                <option value="card">بطاقة</option><option value="bank">تحويل بنكي</option><option value="cod">عند الاستلام</option>
              </select>
            </div>
            <button onClick={recordCustomerPayment} className="erp-btn">تسجيل الدفعة</button>
            {payments.length === 0 ? <div className="erp-empty">لسه مفيش دفعات مسجلة</div> : (
              <table className="erp-table" style={{ marginTop: 16 }}>
                <thead><tr><th>الفاتورة</th><th>الطريقة</th><th>القيمة</th></tr></thead>
                <tbody>{payments.map((pay) => <tr key={pay.id}><td>{pay.invoice_id ?? '—'}</td><td>{pay.method}</td><td style={{ fontWeight: 900 }}>{fmt(Number(pay.amount))} ج</td></tr>)}</tbody>
              </table>
            )}
          </div>
          <div className="erp-card" style={{ padding: 20 }}>
            <h2 className="font-black mb-3">مرتجع عميل</h2>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <input aria-label="رقم فاتورة المرتجع" className="erp-input" placeholder="رقم الفاتورة (اختياري)" value={retForm.invoiceId} onChange={(e) => setRetForm({ ...retForm, invoiceId: e.target.value })} />
              <select aria-label="المنتج المرتجع" className="erp-input" value={retForm.variantId} onChange={(e) => setRetForm({ ...retForm, variantId: e.target.value })}>
                <option value="">اختر المنتج</option>
                {variants.map((v) => <option key={v.id} value={v.id}>{v.product_name} - {v.variant_name}</option>)}
              </select>
              <input aria-label="كمية المرتجع" type="number" min="1" className="erp-input" placeholder="الكمية" value={retForm.quantity} onChange={(e) => setRetForm({ ...retForm, quantity: e.target.value })} />
              <input aria-label="قيمة الاسترداد" type="number" min="0" className="erp-input" placeholder="قيمة الاسترداد" value={retForm.refund} onChange={(e) => setRetForm({ ...retForm, refund: e.target.value })} />
            </div>
            <button onClick={recordReturn} className="erp-btn">تسجيل المرتجع وإرجاع المخزون</button>
            {returnsList.length === 0 ? <div className="erp-empty">لسه مفيش مرتجعات</div> : (
              <table className="erp-table" style={{ marginTop: 16 }}>
                <thead><tr><th>المرتجع</th><th>الحالة</th><th>الاسترداد</th></tr></thead>
                <tbody>{returnsList.map((r) => <tr key={r.id}><td>{r.id}</td><td>{r.status}</td><td style={{ fontWeight: 900 }}>{fmt(Number(r.refund_amount))} ج</td></tr>)}</tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {tab === 'stock' && (
        <div className="space-y-5">
          {lowStock.length > 0 && (
            <div className="erp-card" style={{ padding: 20, borderColor: 'var(--danger)', background: 'var(--danger-light)' }}>
              <h2 className="font-black mb-2">مخزون منخفض — وقت إعادة الطلب</h2>
              <table className="erp-table">
                <thead><tr><th>المنتج</th><th>المتبقي</th></tr></thead>
                <tbody>{lowStock.map((v) => <tr key={v.id}><td style={{ fontWeight: 800 }}>{v.product_name} - {v.variant_name}</td><td style={{ fontWeight: 900 }}>{v.stock_quantity ?? 0}</td></tr>)}</tbody>
              </table>
            </div>
          )}
          <div className="erp-card" style={{ overflow: 'hidden' }}>
            <h2 className="font-black" style={{ padding: '18px 20px 6px' }}>أرصدة المخزون</h2>
            {variants.length === 0 ? <div className="erp-empty">لسه مفيش منتجات مسجلة</div> : (
              <table className="erp-table">
                <thead><tr><th>المنتج</th><th>المتغير</th><th>الكمية</th><th>سعر التكلفة</th></tr></thead>
                <tbody>{variants.map((v) => <tr key={v.id}><td style={{ fontWeight: 800 }}>{v.product_name}</td><td>{v.variant_name}</td><td style={{ fontWeight: 900 }}>{fmt(Number(v.stock_quantity || 0))}</td><td>{fmt(Number(v.cost_price || 0))} ج</td></tr>)}</tbody>
              </table>
            )}
          </div>
          <div className="erp-card" style={{ overflow: 'hidden' }}>
            <h2 className="font-black" style={{ padding: '18px 20px 6px' }}>آخر حركات المخزون</h2>
            {movements.length === 0 ? <div className="erp-empty">لسه مفيش حركات مخزون</div> : (
              <table className="erp-table">
                <thead><tr><th>نوع الحركة</th><th>الكمية</th><th>المرجع</th></tr></thead>
                <tbody>{movements.map((m) => <tr key={m.id}><td>{{ purchase_in: 'دخول شراء', sale_out: 'خروج بيع', return_in: 'رجوع مرتجع', supplier_return_out: 'مرتجع مورد', adjustment: 'تسوية' }[m.movement_type as string] || m.movement_type}</td><td style={{ fontWeight: 900 }}>{m.quantity > 0 ? '+' : ''}{m.quantity}</td><td>{m.reference_type || '—'} {m.reference_id ?? ''}</td></tr>)}</tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
