import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Calendar, MessageSquare, Send, Users, ChevronRight, HelpCircle } from 'lucide-react';
import { RFM_SEGMENTS_CONFIG } from '../../types/rfm.types';
import type { RFMSegment } from '../../types/contact.types';
import CampaignPreview from './CampaignPreview';
import Button from '../ui/Button';
import Input from '../ui/Input';

interface CampaignBuilderProps {
  analyzedContacts: any[];
  providers: any[];
  initialSegment?: RFMSegment;
  initialTemplate?: string;
  onStartCampaign: (payload: {
    name: string;
    segment: string;
    template: string;
    providerId: number | null;
    scheduledAt: string | null;
    contacts: any[];
  }) => void;
  isLoading: boolean;
}

export default function CampaignBuilder({
  analyzedContacts,
  providers,
  initialSegment = 'champions',
  initialTemplate = '',
  onStartCampaign,
  isLoading
}: CampaignBuilderProps) {
  const [name, setName] = useState('');
  const [selectedSegment, setSelectedSegment] = useState<RFMSegment>(initialSegment);
  const [template, setTemplate] = useState(initialTemplate);
  const [selectedProviderId, setSelectedProviderId] = useState<number | null>(null);
  const [sendMode, setSendMode] = useState<'now' | 'schedule'>('now');
  const [scheduledAt, setScheduledAt] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync initial values
  useEffect(() => {
    if (initialSegment) {
      setSelectedSegment(initialSegment);
    }
  }, [initialSegment]);

  useEffect(() => {
    if (initialTemplate) {
      setTemplate(initialTemplate);
    } else {
      const defaultTemplate = RFM_SEGMENTS_CONFIG[selectedSegment]?.whatsappTemplate || '';
      setTemplate(defaultTemplate);
    }
  }, [selectedSegment, initialTemplate]);

  // Set default provider if available
  useEffect(() => {
    if (providers && providers.length > 0) {
      // Find default provider or take first
      const defaultProv = providers.find(p => p.is_default) || providers[0];
      setSelectedProviderId(defaultProv.id);
    }
  }, [providers]);

  // Set default campaign name
  useEffect(() => {
    const segmentName = RFM_SEGMENTS_CONFIG[selectedSegment]?.nameAr || selectedSegment;
    setName(`حملة استهداف: ${segmentName} - ${new Date().toLocaleDateString('ar-EG')}`);
  }, [selectedSegment]);

  // Filter contacts by selected segment
  const targetedContacts = analyzedContacts.filter(
    (c) => (c.rfmScore?.segment || 'lost') === selectedSegment
  );

  // Insert template variables
  const insertVariable = (variable: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const text = textarea.value;

    const newText = text.substring(0, startPos) + variable + text.substring(endPos);
    setTemplate(newText);

    // Reset cursor position after React update
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = startPos + variable.length;
      textarea.selectionEnd = startPos + variable.length;
    }, 10);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (!template.trim()) return;
    if (targetedContacts.length === 0) return;

    onStartCampaign({
      name,
      segment: selectedSegment,
      template,
      providerId: selectedProviderId,
      scheduledAt: sendMode === 'schedule' ? new Date(scheduledAt).toISOString() : null,
      contacts: targetedContacts
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" dir="rtl">
      {/* Form Section */}
      <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
        {/* Basic Campaign Info */}
        <section className="glass rounded-3xl p-6 space-y-5">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold text-[color:var(--text-heading)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-500" />
              إعدادات الحملة الأساسية
            </h3>
            <p className="text-xs text-[color:var(--text-secondary)] mt-0.5">أدخل تفاصيل حملتك التسويقية والجمهور المستهدف</p>
          </div>

          <div className="space-y-4">
            <Input
              label="اسم الحملة التسويقية"
              placeholder="مثال: عروض نهاية العام لشريحة الأبطال"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="campaignbuilder-140" className="block text-xs font-semibold text-[color:var(--text-secondary)] mb-1.5">شريحة العملاء المستهدفة</label>
                <select id="campaignbuilder-140"
                  value={selectedSegment}
                  onChange={(e) => setSelectedSegment(e.target.value as RFMSegment)}
                  className="w-full bg-[color:var(--bg-card)]/50 border border-[color:var(--border-subtle)] text-xs text-[color:var(--text-heading)] focus:outline-none focus:ring-1 focus:ring-orange-500 p-3.5 rounded-2xl font-bold"
                >
                  {Object.entries(RFM_SEGMENTS_CONFIG).map(([key, value]) => (
                    <option key={key} value={key} style={{ color: 'var(--bg-sidebar)' }}>
                      {value.nameAr} ({value.description})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="campaignbuilder-155" className="block text-xs font-semibold text-[color:var(--text-secondary)] mb-1.5">قناة الإرسال (واتساب)</label>
                <select id="campaignbuilder-155"
                  value={selectedProviderId || ''}
                  onChange={(e) => setSelectedProviderId(Number(e.target.value) || null)}
                  className="w-full bg-[color:var(--bg-card)]/50 border border-[color:var(--border-subtle)] text-xs text-[color:var(--text-heading)] focus:outline-none focus:ring-1 focus:ring-orange-500 p-3.5 rounded-2xl font-bold"
                >
                  {providers.map((p) => (
                    <option key={p.id} value={p.id} style={{ color: 'var(--bg-sidebar)' }}>
                      {p.name} ({p.type === 'meta' ? 'Meta Cloud API' : 'Twilio API'}) {p.is_default ? '⭐' : ''}
                    </option>
                  ))}
                  {providers.length === 0 && (
                    <option value="" style={{ color: 'var(--bg-sidebar)' }}>لا يوجد قنوات ربط نشطة</option>
                  )}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Message Formatting */}
        <section className="glass rounded-3xl p-6 space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold text-[color:var(--text-heading)] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-orange-500" />
              محتوى الرسالة والتخصيص
            </h3>
            <p className="text-xs text-[color:var(--text-secondary)] mt-0.5">قم بصياغة نص الرسالة واستعمال المتغيرات الديناميكية</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-[color:var(--text-secondary)] font-bold ms-1">إدراج متغير:</span>
              <button
                type="button"
                onClick={() => insertVariable('{name}')}
                className="bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 text-xs px-3 py-1.5 rounded-full border border-orange-500/20 font-bold transition-all"
              >
                اسم العميل {"{name}"}
              </button>
            </div>

            <div>
              <textarea
                aria-label="نص الرسالة التسويقية"
                ref={textareaRef}
                rows={6}
                placeholder="اكتب رسالتك التسويقية هنا..."
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full bg-[color:var(--bg-card)]/50 border border-[color:var(--border-subtle)] text-xs text-[color:var(--text-heading)] focus:outline-none focus:ring-1 focus:ring-orange-500 p-4 rounded-2xl leading-relaxed resize-none font-medium"
                required
              />
              <span className="text-[9px] text-[color:var(--text-muted)] block mt-1 leading-relaxed">
                * سيتم تلقائياً تصفية رقم العميل وصيغته لإرسالها بالشكل الصحيح برمجياً.
              </span>
            </div>
          </div>
        </section>

        {/* Scheduling Options */}
        <section className="glass rounded-3xl p-6 space-y-5">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold text-[color:var(--text-heading)] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-orange-500" />
              وقت الإطلاق والجدولة
            </h3>
            <p className="text-xs text-[color:var(--text-secondary)] mt-0.5">اختر ما إذا كنت ترغب في إطلاق الحملة الآن أو جدولتها لوقت لاحق</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2.5">
              <label htmlFor="campaignbuilder-227" className="flex items-center gap-2 text-xs font-bold text-[color:var(--text-heading)] cursor-pointer bg-[color:var(--bg-card)]/5 p-3.5 rounded-2xl border border-[color:var(--border-subtle)] hover:border-orange-500/30 transition-all">
                <input id="campaignbuilder-227"
                  type="radio"
                  name="sendMode"
                  checked={sendMode === 'now'}
                  onChange={() => setSendMode('now')}
                  className="accent-orange-500"
                />
                <span>إطلاق الحملة فوراً الآن</span>
              </label>

              <label htmlFor="campaignbuilder-238" className="flex items-center gap-2 text-xs font-bold text-[color:var(--text-heading)] cursor-pointer bg-[color:var(--bg-card)]/5 p-3.5 rounded-2xl border border-[color:var(--border-subtle)] hover:border-orange-500/30 transition-all">
                <input id="campaignbuilder-238"
                  type="radio"
                  name="sendMode"
                  checked={sendMode === 'schedule'}
                  onChange={() => setSendMode('schedule')}
                  className="accent-orange-500"
                />
                <span>جدولة الحملة (وقت لاحق)</span>
              </label>
            </div>

            {sendMode === 'schedule' && (
              <div className="animate-fade-in">
                <label htmlFor="campaignbuilder-252" className="block text-xs font-semibold text-[color:var(--text-secondary)] mb-1.5">تاريخ ووقت الإرسال المجدول</label>
                <input id="campaignbuilder-252"
                  type="datetime-local"
                  required
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full bg-[color:var(--bg-card)]/50 border border-[color:var(--border-subtle)] text-xs text-[color:var(--text-heading)] focus:outline-none focus:ring-1 focus:ring-orange-500 p-3.5 rounded-2xl font-bold"
                  min={new Date().toISOString().substring(0, 16)}
                />
              </div>
            )}
          </div>
        </section>

        {/* Submit Section */}
        <div className="flex items-center justify-between bg-white/5 p-4 rounded-3xl border border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
              <Users className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <p className="text-xs font-bold text-[color:var(--text-heading)]">المستلمون في الشريحة</p>
              <p className="text-xs text-[color:var(--text-secondary)] font-semibold">{targetedContacts.length} عملاء سيصلهم العرض</p>
            </div>
          </div>

          <Button
            type="submit"
            isLoading={isLoading}
            disabled={targetedContacts.length === 0 || providers.length === 0}
            className="px-8 py-3 rounded-2xl text-[color:var(--text-heading)] font-bold"
            style={{ background: 'var(--primary)', boxShadow: '0 4px 16px rgba(14,122,95,0.30)' }}
            icon={<Send className="w-4 h-4 rotate-180" />}
          >
            {sendMode === 'schedule' ? 'حفظ وجدولة الحملة' : 'بدء إطلاق الحملة الآن'}
          </Button>
        </div>
      </form>

      {/* Preview Section */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="h-[420px]">
          <CampaignPreview templateContent={template} />
        </div>

        {/* Selected Segment Info Summary */}
        <div className="glass border border-white/5 rounded-3xl p-5 space-y-3 flex-1">
          <h4 className="text-xs font-bold text-[color:var(--text-heading)] border-b border-white/5 pb-2">تفاصيل الشريحة والعملاء</h4>
          
          <div className="flex justify-between items-center text-xs">
            <span className="text-[color:var(--text-secondary)] font-medium">اسم الشريحة:</span>
            <span 
              className="px-2.5 py-1 rounded-full text-xs font-bold" 
              style={{
                color: RFM_SEGMENTS_CONFIG[selectedSegment]?.color,
                backgroundColor: `${RFM_SEGMENTS_CONFIG[selectedSegment]?.color}15`
              }}
            >
              {RFM_SEGMENTS_CONFIG[selectedSegment]?.nameAr}
            </span>
          </div>

          <div className="flex justify-between items-start text-xs leading-relaxed">
            <span className="text-[color:var(--text-secondary)] font-medium shrink-0">التوصية التسويقية:</span>
            <span className="text-[color:var(--text-secondary)] font-semibold text-start max-w-[70%]">
              {RFM_SEGMENTS_CONFIG[selectedSegment]?.recommendedAction}
            </span>
          </div>

          {targetedContacts.length > 0 ? (
            <div className="pt-2 border-t border-white/5">
              <p className="text-xs text-[color:var(--text-secondary)] font-bold mb-2">عينة من العملاء في هذه الشريحة ({targetedContacts.length}):</p>
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto pe-1">
                {targetedContacts.slice(0, 5).map((contact, idx) => (
                  <div key={contact.id || idx} className="flex justify-between items-center text-xs bg-[color:var(--bg-sunken)]/50 p-2 rounded-xl border border-[color:var(--border-subtle)]/40">
                    <span className="text-[color:var(--text-heading)] font-bold">{contact.name}</span>
                    <span className="text-[color:var(--text-secondary)] font-semibold">{contact.phone}</span>
                  </div>
                ))}
                {targetedContacts.length > 5 && (
                  <div className="text-center text-[9px] text-[color:var(--text-muted)] font-medium pt-1">
                    + وآخرين ({targetedContacts.length - 5} عميل إضافي)
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-3 bg-orange-950 border border-orange-500/15 rounded-2xl text-xs text-orange-600 leading-relaxed font-semibold">
              ⚠️ لا يوجد أي عملاء مسجلين في هذه الشريحة حالياً. يرجى تحديث تحليل RFM أولاً.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
