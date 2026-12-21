import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Sparkles, RefreshCw, Send, Loader2, Users, ShoppingBag, AlertCircle, CheckCircle, Megaphone } from 'lucide-react';
import { useRFM } from '../hooks/useRFM';
import { RFM_SEGMENTS_CONFIG } from '../types/rfm.types';
import type { RFMSegment } from '../types/contact.types';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';

export default function RFMAnalysis() {
  const {
    analyzedContacts,
    segmentAffinities,
    isAnalyzing,
    error: rfmError,
    runAnalysis
  } = useRFM();

  const [selectedSegment, setSelectedSegment] = useState<RFMSegment>('champions');
  const navigate = useNavigate();

  useEffect(() => {
    runAnalysis();
  }, []);

  // حساب أعداد العملاء في كل شريحة
  const getSegmentCounts = () => {
    const counts: Record<string, number> = {};
    analyzedContacts.forEach(c => {
      const seg = c.rfmScore?.segment || 'lost';
      counts[seg] = (counts[seg] || 0) + 1;
    });
    return counts;
  };

  const segmentCounts = getSegmentCounts();

  // الحصول على العملاء التابعين للشريحة المحددة
  const getCustomersInSegment = () => {
    return analyzedContacts.filter(c => (c.rfmScore?.segment || 'lost') === selectedSegment);
  };

  const segmentCustomers = getCustomersInSegment();

  // الحصول على المنتجات الأكثر شراءً للشريحة المحددة (Product Affinities)
  const getProductAffinities = () => {
    if (!segmentAffinities) return [];
    return segmentAffinities.get(selectedSegment) || [];
  };

  const affinities = getProductAffinities();

  // Selected segment affinities and details are handled below

  return (
    <div className="erp-page" dir="rtl">
      
      {/* الهيدر */}
      <div className="erp-crumb">بصيرة / التسويق / تحليل العملاء</div>
      <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="erp-title">تحليل شرائح العملاء RFM</h1>
          <p className="erp-sub">حداثة الشراء وتكراره وحجم الإنفاق — مين يستاهل حملة ومين على وشك يضيع</p>
        </div>
        <button className="erp-btn" onClick={() => runAnalysis()} disabled={isAnalyzing}>
          <RefreshCw className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} /> تحديث التحليل
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="erp-card erp-kpi"><div className="label">عملاء تم تحليلهم</div><div className="value">{analyzedContacts.length.toLocaleString('en-US')}</div><div className="hint">من سجل الفواتير</div></div>
        <div className="erp-card erp-kpi"><div className="label">الأبطال</div><div className="value">{(segmentCounts['champions'] || 0).toLocaleString('en-US')}</div><div className="hint">أعلى قيمة وتكرار</div></div>
        <div className="erp-card erp-kpi"><div className="label">معرضون للفقد</div><div className="value">{((segmentCounts['at_risk'] || 0) + (segmentCounts['cant_lose'] || 0)).toLocaleString('en-US')}</div><div className="hint">كانوا نشطين وبيبعدوا</div></div>
        <div className="erp-card erp-kpi"><div className="label">مفقودون</div><div className="value">{(segmentCounts['lost'] || 0).toLocaleString('en-US')}</div><div className="hint">لم يشتروا منذ فترة طويلة</div></div>
      </div>

      {isAnalyzing ? (
        <div className="py-20 text-center space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
          <p className="text-[color:var(--text-secondary)] text-xs font-semibold">جارٍ معالجة مبيعات الفواتير وحساب الشرائح وتفضيل المنتجات...</p>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* شبكة تصنيفات RFM */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Object.entries(RFM_SEGMENTS_CONFIG).map(([key, info]) => {
              const count = segmentCounts[key] || 0;
              const isSelected = selectedSegment === key;

              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedSegment(key as RFMSegment)}
                  className={`erp-card flex h-full w-full flex-col p-5 text-start transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[color:var(--primary)] ${
                    isSelected
                      ? 'border-[color:var(--primary)] bg-[color:var(--primary-light)]'
                      : 'border-[color:var(--border-subtle)] bg-[color:var(--bg-card)] hover:border-[color:var(--border-strong)]'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-bold text-[color:var(--text-heading)]"
                      style={{ backgroundColor: info.bgColor }}
                    >
                      {info.nameAr}
                    </span>
                    <span className="text-base font-extrabold text-[color:var(--text-heading)]">{count} عميل</span>
                  </div>
                  <p className="min-h-[2.5rem] text-xs font-semibold leading-relaxed text-[color:var(--text-secondary)]">
                    {info.description}
                  </p>
                  <div className="mt-auto pt-3">
                    <div className="h-1.5 overflow-hidden rounded-full bg-[color:var(--bg-sunken)]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${analyzedContacts.length ? Math.round((count / analyzedContacts.length) * 100) : 0}%`, backgroundColor: info.color }}
                      />
                    </div>
                    <div className="mt-1 text-xs font-bold text-[color:var(--text-muted)]">
                      {count === 0
                        ? 'لا عملاء في هذه الشريحة بعد'
                        : `${Math.round((count / analyzedContacts.length) * 100)}% من العملاء`}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* لوحة تفاصيل الشريحة المحددة والمنتجات والحملات */}
          {selectedSegment && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* تفاصيل التوصية وتكرار المنتجات والعملاء */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* التوصية التسويقية */}
                <div className="glass rounded-3xl p-6 space-y-3">
                  <h3 className="text-sm font-bold text-[color:var(--text-heading)]">التوجيه التسويقي المقترح لشريحة {RFM_SEGMENTS_CONFIG[selectedSegment]?.nameAr}</h3>
                  <div className="p-4 bg-[#E8EDF7]/20 border border-indigo-500/10 rounded-2xl flex gap-3 text-xs text-indigo-400">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <p className="leading-relaxed font-semibold">
                      {RFM_SEGMENTS_CONFIG[selectedSegment]?.recommendedAction}
                    </p>
                  </div>
                </div>

                {/* تحليل تفضيل المنتجات (Product Affinities) */}
                <div className="glass rounded-3xl p-6 space-y-4">
                  <div className="border-b border-[color:var(--border-subtle)]/60 pb-3 flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-indigo-400" />
                    <h3 className="text-sm font-bold text-[color:var(--text-heading)]">المنتجات الأكثر طلباً وتفضيلاً لهذه الشريحة</h3>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-end border-collapse">
                      <thead>
                        <tr className="border-b border-[color:var(--border-subtle)]/60 text-xs text-[color:var(--text-secondary)] font-semibold">
                          <th className="pb-3 pe-2">المنتج</th>
                          <th className="pb-3 text-center">الكمية المشتراة</th>
                          <th className="pb-3 text-center ps-2">عدد مرات الشراء</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800/40 text-xs text-[color:var(--text-secondary)]">
                        {affinities.slice(0, 5).map((aff: any, idx: number) => (
                          <tr key={idx} className="hover:bg-[color:var(--bg-card)]/10 transition-all">
                            <td className="py-4 pe-2 font-bold text-[color:var(--text-heading)]">{aff.productName}</td>
                            <td className="py-4 text-center font-semibold text-[color:var(--text-heading)]">{aff.quantity} قطعة</td>
                            <td className="py-4 text-center text-[color:var(--text-secondary)] ps-2">{aff.purchaseCount} مرة</td>
                          </tr>
                        ))}
                        {affinities.length === 0 && (
                          <tr>
                            <td colSpan={3} className="py-6 text-center text-[color:var(--text-muted)]">لا تتوفر مبيعات منتجات كافية لهذه الشريحة بعد</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* قائمة عملاء الشريحة */}
                <div className="glass rounded-3xl p-6 space-y-4">
                  <div className="border-b border-[color:var(--border-subtle)]/60 pb-3 flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-400" />
                    <h3 className="text-sm font-bold text-[color:var(--text-heading)]">عملاء الشريحة المحددة ({segmentCustomers.length})</h3>
                  </div>

                  <div className="overflow-x-auto max-h-80">
                    <table className="w-full text-end border-collapse">
                      <thead>
                        <tr className="border-b border-[color:var(--border-subtle)]/60 text-xs text-[color:var(--text-secondary)] font-semibold">
                          <th className="pb-3 pe-2">الاسم</th>
                          <th className="pb-3">رقم الهاتف</th>
                          <th className="pb-3 ps-2">إجمالي الشراء</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800/40 text-xs text-[color:var(--text-secondary)]">
                        {segmentCustomers.map((cust) => (
                          <tr key={cust.id} className="hover:bg-[color:var(--bg-card)]/10 transition-all">
                            <td className="py-3.5 pe-2 font-bold text-[color:var(--text-heading)]">{cust.name}</td>
                            <td className="py-3.5 text-[color:var(--text-secondary)] font-semibold">{cust.phone}</td>
                            <td className="py-3.5 text-indigo-400 font-bold ps-2">{(cust.totalSpend || 0).toLocaleString()} ج.م</td>
                          </tr>
                        ))}
                        {segmentCustomers.length === 0 && (
                          <tr>
                            <td colSpan={3} className="py-6 text-center text-[color:var(--text-muted)]">لا يوجد عملاء حالياً في هذه الشريحة</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

              {/* إطلاق حملة تسويقية جماعية للشريحة */}
              <div className="space-y-6">
                <section className="glass rounded-3xl p-6 space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 start-0 w-32 h-32 bg-orange-500/5 rounded-full blur-2xl pointer-events-none"></div>
                  
                  <div className="border-b border-[color:var(--border-subtle)]/60 pb-3">
                    <h3 className="text-xs font-bold text-[color:var(--text-heading)] flex items-center gap-2">
                      <Megaphone className="w-4 h-4 text-orange-500" />
                      إطلاق حملة تسويقية ذكية
                    </h3>
                    <p className="text-xs text-[color:var(--text-muted)] mt-1 font-semibold">استهدف كافة العملاء المنتمين لهذه الشريحة عبر قنوات واتساب</p>
                  </div>

                  <div className="bg-white/5 rounded-2xl p-4 border border-white/5 space-y-3">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[color:var(--text-secondary)]">عدد العملاء المستهدفين:</span>
                      <span className="text-[color:var(--text-heading)]">{segmentCustomers.length} عميل</span>
                    </div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[color:var(--text-secondary)]">القالب المقترح للرسالة:</span>
                      <span className="text-orange-400 truncate max-w-[60%]">{RFM_SEGMENTS_CONFIG[selectedSegment]?.whatsappTemplate || 'بدون قالب'}</span>
                    </div>
                  </div>

                  <Button
                    onClick={() => {
                      navigate('/campaigns', {
                        state: {
                          segment: selectedSegment,
                          template: RFM_SEGMENTS_CONFIG[selectedSegment]?.whatsappTemplate || ''
                        }
                      });
                    }}
                    disabled={segmentCustomers.length === 0}
                    className="w-full py-3 rounded-2xl text-[color:var(--text-heading)] font-bold"
                    style={{ background: 'var(--primary)', boxShadow: '0 4px 16px rgba(14,122,95,0.20)' }}
                    icon={<Send className="w-4 h-4 rotate-180" />}
                  >
                    تجهيز وإطلاق الحملة التسويقية
                  </Button>
                </section>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
