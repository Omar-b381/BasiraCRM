import React, { useState, useEffect } from 'react';
import { 
  Save, RefreshCw, Shield, Wifi, CheckCircle, XCircle, Loader2, 
  Database, MessageSquare, Key, Laptop, Plus, Trash2, Users, FileText, Check
} from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { useConnectionTest } from '../hooks/useConnectionTest';
import type { AppSettings, Employee } from '../types/settings.types';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const DEFAULT_EMPLOYEES: Employee[] = [
  { id: '1', name: 'عمر البشير', username: 'omar', role: 'admin', permissions: ['manage_settings', 'send_messages', 'view_reports', 'edit_invoices', 'manage_tasks'] },
  { id: '2', name: 'أحمد محمود', username: 'ahmed', role: 'supervisor', permissions: ['send_messages', 'view_reports', 'edit_invoices', 'manage_tasks'] },
  { id: '3', name: 'مريم علي', username: 'maryam', role: 'agent', permissions: ['send_messages', 'manage_tasks'] },
  { id: '4', name: 'خالد مصطفى', username: 'khaled', role: 'agent', permissions: ['send_messages', 'manage_tasks'] }
];

const DEFAULT_QUICK_REPLIES = [
  "أهلاً بك يا فندم، كيف يمكنني مساعدتك اليوم؟",
  "تم استلام طلبك وجاري التجهيز للشحن.",
  "يرجى تزويدنا بالعنوان التفصيلي ورقم الهاتف للتوصيل.",
  "شكراً لتعاملك معنا، يسعدنا دائماً خدمتك."
];

export default function Settings() {
  const { settings, saveSettings, fetchSettings, saveStatus } = useSettingsStore();
  const { tests, runTest } = useConnectionTest();
  
  const [activeTab, setActiveTab] = useState<'api' | 'employees' | 'replies' | 'print'>('api');

  // إعدادات الخوادم والـ APIs
  const [localSettings, setLocalSettings] = useState<AppSettings>({
    supabase: { url: '', anonKey: '' },
    twilio: { accountSid: '', authToken: '', whatsappNumber: '' },
    meta: { accessToken: '', phoneNumberId: '', whatsappNumber: '', verifyToken: '' },
    activeProvider: 'twilio',
    webhook: { port: 3001, secret: '', enabled: false },
    employees: [],
    quickReplies: [],
    activeEmployeeId: '',
    printSettings: {
      companyName: '',
      companyPhone: '',
      companyAddress: '',
      companyLogo: '',
      taxNumber: '',
      termsText: 'نشكركم لثقتكم في منتجاتنا 🌸',
      paperSize: 'A4',
      showLogo: true
    }
  });


  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // إعدادات الموظفين
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [activeEmpId, setActiveEmpId] = useState('');
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpUsername, setNewEmpUsername] = useState('');
  const [newEmpPassword, setNewEmpPassword] = useState('');
  const [newEmpRole, setNewEmpRole] = useState<'admin' | 'supervisor' | 'agent'>('agent');
  const [newEmpPerms, setNewEmpPerms] = useState<string[]>(['send_messages']);

  // إعدادات الردود السريعة والقوالب
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [newQuickReply, setNewQuickReply] = useState('');
  const [dbTemplates, setDbTemplates] = useState<any[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  
  // حقول إضافة قالب جديد
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateContent, setNewTemplateContent] = useState('');
  const [newTemplateCategory, setNewTemplateCategory] = useState('order_confirm');
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);

  // تحميل الإعدادات ومزودي الخدمة عند التشغيل
  useEffect(() => {
    fetchSettings().then(() => {
      const s = useSettingsStore.getState().settings;
      if (s) {
        setLocalSettings(s);
        
        // بذر الموظفين الافتراضيين إذا لم يكونوا موجودين
        const seededEmps = s.employees && s.employees.length > 0 ? s.employees : DEFAULT_EMPLOYEES;
        setEmployees(seededEmps);
        setActiveEmpId(s.activeEmployeeId || seededEmps[0].id);

        // بذر الردود السريعة الافتراضية
        const seededReplies = s.quickReplies && s.quickReplies.length > 0 ? s.quickReplies : DEFAULT_QUICK_REPLIES;
        setQuickReplies(seededReplies);
      }
      setIsLoaded(true);
    });
    loadDbTemplates();
  }, []);

  // حفظ الإعدادات تلقائياً عند التعديل (بعد التوقف عن الكتابة بـ 1200 مللي ثانية للتعديلات الكبيرة)
  useEffect(() => {
    if (!isLoaded) return;
    const timer = setTimeout(() => {
      saveSettings({
        ...localSettings,
        employees,
        quickReplies,
        activeEmployeeId: activeEmpId
      });
    }, 1200);
    return () => clearTimeout(timer);
  }, [localSettings, employees, quickReplies, activeEmpId, saveSettings, isLoaded]);



  const loadDbTemplates = async () => {
    setIsLoadingTemplates(true);
    try {
      const { data, error } = await supabase
        .from('message_templates')
        .select('*')
        .order('id', { ascending: true });
      if (!error && data) {
        setDbTemplates(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingTemplates(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setLocalSettings(prev => ({
        ...prev,
        printSettings: {
          ...prev.printSettings!,
          companyLogo: base64String
        }
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSettings = async () => {
    const success = await saveSettings({
      ...localSettings,
      employees,
      quickReplies,
      activeEmployeeId: activeEmpId
    });
    if (success) {
      showTemporarySuccess('تم حفظ إعدادات النظام بنجاح');
    }
  };

  const showTemporarySuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };



  // ==========================================
  // دوال إدارة الموظفين
  // ==========================================
  const handleAddEmployee = async () => {
    // إنشاء حساب الدخول نفسه يتم في Supabase Auth أثناء التجهيز (دليل tools/provisioning).
    // هنا نربط الحساب الموجود بملف صلاحيات: حقل "اسم المستخدم" يحمل معرّف حساب Auth (UUID).
    const userId = newEmpUsername.trim();
    if (!newEmpName.trim() || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
      showTemporarySuccess('❌ أدخل الاسم ومعرّف حساب Supabase Auth (UUID) بعد إنشاء الحساب من لوحة Supabase');
      return;
    }
    const dbRole = newEmpRole === 'supervisor' ? 'manager' : newEmpRole;
    const { error: dbErr } = await supabase
      .from('basira_profiles')
      .upsert({
        user_id: userId,
        display_name: newEmpName.trim(),
        role: dbRole,
        permissions: newEmpPerms,
        is_active: true,
      });
    if (dbErr) {
      showTemporarySuccess('❌ فشل حفظ ملف الموظف: ' + dbErr.message);
      return;
    }
    setEmployees([...employees, {
      id: userId,
      name: newEmpName.trim(),
      username: '',
      role: newEmpRole,
      permissions: newEmpPerms,
    }]);
    setNewEmpName('');
    setNewEmpUsername('');
    setNewEmpPassword('');
    showTemporarySuccess('تم ربط الموظف بنجاح');
  };

  const handleDeleteEmployee = async (empId: string) => {
    if (empId === activeEmpId) {
      showTemporarySuccess('⚠️ لا يمكن تعطيل الموظف النشط حالياً');
      return;
    }
    // تعطيل بدل الحذف: يمنع الدخول فورًا ويحفظ سجل الصلاحيات.
    const { error: dbErr } = await supabase
      .from('basira_profiles')
      .update({ is_active: false })
      .eq('user_id', empId);
    if (dbErr) {
      showTemporarySuccess('❌ فشل تعطيل الموظف: ' + dbErr.message);
      return;
    }
    setEmployees(employees.filter(e => e.id !== empId));
    showTemporarySuccess('تم تعطيل الموظف بنجاح');
  };

  const handleTogglePermission = (perm: string) => {
    if (newEmpPerms.includes(perm)) {
      setNewEmpPerms(newEmpPerms.filter(p => p !== perm));
    } else {
      setNewEmpPerms([...newEmpPerms, perm]);
    }
  };

  // ==========================================
  // دوال إدارة الردود السريعة والقوالب
  // ==========================================
  const handleAddQuickReply = () => {
    if (!newQuickReply.trim()) return;
    const updated = [...quickReplies, newQuickReply.trim()];
    setQuickReplies(updated);
    setNewQuickReply('');
    showTemporarySuccess('تم إضافة الرد السريع');
  };

  const handleDeleteQuickReply = (index: number) => {
    const updated = quickReplies.filter((_, idx) => idx !== index);
    setQuickReplies(updated);
    showTemporarySuccess('تم حذف الرد السريع');
  };

  const handleAddTemplate = async () => {
    if (!newTemplateName.trim() || !newTemplateContent.trim()) return;
    setIsSavingTemplate(true);
    try {
      const { error } = await supabase
        .from('message_templates')
        .insert({
          name: newTemplateName.trim(),
          content: newTemplateContent.trim(),
          category: newTemplateCategory
        });
      if (error) throw error;
      
      setNewTemplateName('');
      setNewTemplateContent('');
      showTemporarySuccess('تم إدراج القالب سحابياً بنجاح');
      await loadDbTemplates();
    } catch (err) {
      console.error(err);
      showTemporarySuccess('❌ فشل إدراج القالب');
    } finally {
      setIsSavingTemplate(false);
    }
  };

  const handleDeleteTemplate = async (templateId: number) => {
    try {
      const { error } = await supabase
        .from('message_templates')
        .delete()
        .eq('id', templateId);
      if (error) throw error;
      
      showTemporarySuccess('تم حذف القالب من السحابة');
      await loadDbTemplates();
    } catch (err) {
      console.error(err);
      showTemporarySuccess('❌ فشل حذف القالب');
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 pb-16" dir="rtl">
      
      {/* الهيدر الرئيسي */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[color:var(--text-heading)]">إعدادات النظام والإدارة</h1>
          <p className="text-[color:var(--text-secondary)] mt-1 text-xs font-semibold">تكوين خوادم الـ APIs وقاعدة البيانات السحابية، إدارة شؤون الموظفين والصلاحيات، وتعديل الردود السريعة</p>
        </div>
        <div className="flex items-center gap-4">
          {saveStatus === 'saving' && (
            <span className="text-amber-400 text-xs font-medium flex items-center gap-1.5 bg-amber-950/20 border border-amber-500/15 px-3 py-1.5 rounded-lg">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              جاري الحفظ التلقائي...
            </span>
          )}
          {saveStatus === 'success' && (
            <span className="text-emerald-400 text-xs font-medium flex items-center gap-1.5 bg-emerald-950/20 border border-emerald-500/15 px-3 py-1.5 rounded-lg">
              تم الحفظ تلقائياً ✓
            </span>
          )}
          {successMsg && (
            <span className="text-emerald-400 text-xs font-semibold bg-emerald-950/40 border border-emerald-500/20 px-3.5 py-2 rounded-xl animate-pulse">
              {successMsg}
            </span>
          )}
          <Button
            onClick={handleSaveSettings}
            icon={<Save className="w-4 h-4" />}
          >
            حفظ كل الإعدادات
          </Button>
        </div>
      </div>

      {/* شريط تبويبات الإعدادات */}
      <div className="flex border-b border-[color:var(--border-subtle)] gap-4">
        <button
          onClick={() => setActiveTab('api')}
          className={`pb-3 text-xs font-bold transition-all relative ${
            activeTab === 'api' ? 'text-indigo-400 font-extrabold' : 'text-[color:var(--text-muted)] hover:text-[color:var(--text-secondary)]'
          }`}
        >
          الخوادم واتصالات الـ APIs
          {activeTab === 'api' && <span className="absolute bottom-0 start-0 end-0 h-0.5 bg-indigo-500 rounded-full" />}
        </button>
        <button
          onClick={() => setActiveTab('employees')}
          className={`pb-3 text-xs font-bold transition-all relative ${
            activeTab === 'employees' ? 'text-indigo-400 font-extrabold' : 'text-[color:var(--text-muted)] hover:text-[color:var(--text-secondary)]'
          }`}
        >
          الموظفون والصلاحيات الأمنية
          {activeTab === 'employees' && <span className="absolute bottom-0 start-0 end-0 h-0.5 bg-indigo-500 rounded-full" />}
        </button>
        <button
          onClick={() => setActiveTab('replies')}
          className={`pb-3 text-xs font-bold transition-all relative ${
            activeTab === 'replies' ? 'text-indigo-400 font-extrabold' : 'text-[color:var(--text-muted)] hover:text-[color:var(--text-secondary)]'
          }`}
        >
          إعدادات الردود السريعة والقوالب
          {activeTab === 'replies' && <span className="absolute bottom-0 start-0 end-0 h-0.5 bg-indigo-500 rounded-full" />}
        </button>
        <button
          onClick={() => setActiveTab('print')}
          className={`pb-3 text-xs font-bold transition-all relative ${
            activeTab === 'print' ? 'text-indigo-400 font-extrabold' : 'text-[color:var(--text-muted)] hover:text-[color:var(--text-secondary)]'
          }`}
        >
          هوية الفواتير وإعدادات الطباعة
          {activeTab === 'print' && <span className="absolute bottom-0 start-0 end-0 h-0.5 bg-indigo-500 rounded-full" />}
        </button>
      </div>

      {/* ======================================================= */}
      {/* 1. تبويب الخوادم والـ APIs */}
      {/* ======================================================= */}
      {activeTab === 'api' && (
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Supabase */}
          <section className="glass rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[color:var(--border-subtle)]/60 pb-3">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-indigo-400" />
                <h2 className="text-sm font-bold text-[color:var(--text-heading)]">اتصال قاعدة البيانات — Supabase</h2>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => runTest('supabase', localSettings.supabase)}
                isLoading={tests.supabase?.status === 'testing'}
                icon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                فحص الاتصال
              </Button>
            </div>

            {tests.supabase && (
              <div className={`p-3 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                tests.supabase.status === 'success' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-500/10' : 'bg-red-950/20 text-red-400 border border-red-500/10'
              }`}>
                {tests.supabase.status === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                <span>{tests.supabase.message}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              <Input
                label="رابط المشروع (Project URL)"
                value={localSettings.supabase.url}
                onChange={(e) => setLocalSettings(s => ({ ...s, supabase: { ...s.supabase, url: e.target.value } }))}
              />
              <Input
                label="المفتاح العام (Anon Key)"
                type="password"
                value={localSettings.supabase.anonKey}
                onChange={(e) => setLocalSettings(s => ({ ...s, supabase: { ...s.supabase, anonKey: e.target.value } }))}
              />
            </div>
          </section>

          {/* اختيار مزود الخدمة */}
          <section className="glass rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 border-b border-[color:var(--border-subtle)]/60 pb-3">
              <Shield className="w-5 h-5 text-indigo-400" />
              <h2 className="text-sm font-bold text-[color:var(--text-heading)]">مزود خدمة الواتساب النشط</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setLocalSettings(s => ({ ...s, activeProvider: 'twilio' }))}
                className={`p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                  localSettings.activeProvider === 'twilio'
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-[color:var(--text-heading)] font-bold'
                    : 'bg-transparent border-[color:var(--border-subtle)]/40 text-[color:var(--text-secondary)] hover:border-[color:var(--border-subtle)] hover:text-[color:var(--text-heading)]'
                }`}
              >
                <MessageSquare className="w-6 h-6 text-emerald-400" />
                <span className="text-xs">Twilio API</span>
              </button>
              <button
                type="button"
                onClick={() => setLocalSettings(s => ({ ...s, activeProvider: 'meta' }))}
                className={`p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                  localSettings.activeProvider === 'meta'
                    ? 'bg-indigo-950/20 border-indigo-500/30 text-[color:var(--text-heading)] font-bold'
                    : 'bg-transparent border-[color:var(--border-subtle)]/40 text-[color:var(--text-secondary)] hover:border-[color:var(--border-subtle)] hover:text-[color:var(--text-heading)]'
                }`}
              >
                <Database className="w-6 h-6 text-indigo-400" />
                <span className="text-xs">Meta WhatsApp Cloud API</span>
              </button>
            </div>
          </section>

          {/* Twilio */}
          {localSettings.activeProvider === 'twilio' && (
            <section className="glass rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[color:var(--border-subtle)]/60 pb-3">
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-sm font-bold text-[color:var(--text-heading)]">إعدادات Twilio API</h2>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => runTest('twilio', localSettings.twilio)}
                  isLoading={tests.twilio?.status === 'testing'}
                  icon={<RefreshCw className="w-3.5 h-3.5" />}
                >
                  فحص الاتصال
                </Button>
              </div>

              {tests.twilio && (
                <div className={`p-3 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                  tests.twilio.status === 'success' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-500/10' : 'bg-red-950/20 text-red-400 border border-red-500/10'
                }`}>
                  {tests.twilio.status === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                  <span>{tests.twilio.message}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Account SID"
                  value={localSettings.twilio.accountSid}
                  onChange={(e) => setLocalSettings(s => ({ ...s, twilio: { ...s.twilio, accountSid: e.target.value } }))}
                />
                <Input
                  label="Auth Token"
                  type="password"
                  value={localSettings.twilio.authToken}
                  onChange={(e) => setLocalSettings(s => ({ ...s, twilio: { ...s.twilio, authToken: e.target.value } }))}
                />
                <div className="md:col-span-2">
                  <Input
                    label="رقم واتساب المرسل"
                    value={localSettings.twilio.whatsappNumber}
                    onChange={(e) => setLocalSettings(s => ({ ...s, twilio: { ...s.twilio, whatsappNumber: e.target.value } }))}
                  />
                </div>
              </div>
            </section>
          )}

          {/* Meta Cloud API */}
          {localSettings.activeProvider === 'meta' && (
            <section className="glass rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[color:var(--border-subtle)]/60 pb-3">
                <div className="flex items-center gap-2.5">
                  <Database className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-sm font-bold text-[color:var(--text-heading)]">إعدادات Meta WhatsApp Cloud API</h2>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => runTest('meta', localSettings.meta)}
                  isLoading={tests.meta?.status === 'testing'}
                  icon={<RefreshCw className="w-3.5 h-3.5" />}
                >
                  فحص الاتصال
                </Button>
              </div>

              {tests.meta && (
                <div className={`p-3 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                  tests.meta.status === 'success' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-500/10' : 'bg-red-950/20 text-red-400 border border-red-500/10'
                }`}>
                  {tests.meta.status === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                  <span>{tests.meta.message}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Input
                    label="Meta Access Token (رمز الوصول)"
                    type="password"
                    value={localSettings.meta?.accessToken || ''}
                    onChange={(e) => setLocalSettings(s => ({ ...s, meta: { ...(s.meta || { accessToken: '', phoneNumberId: '', whatsappNumber: '', verifyToken: '' }), accessToken: e.target.value } }))}
                  />
                </div>
                <Input
                  label="Phone Number ID (معرّف رقم الهاتف)"
                  value={localSettings.meta?.phoneNumberId || ''}
                  onChange={(e) => setLocalSettings(s => ({ ...s, meta: { ...(s.meta || { accessToken: '', phoneNumberId: '', whatsappNumber: '', verifyToken: '' }), phoneNumberId: e.target.value } }))}
                />
                <Input
                  label="رقم واتساب المرسل (بدون + أو علامة)"
                  value={localSettings.meta?.whatsappNumber || ''}
                  placeholder="مثال: 201200000000"
                  onChange={(e) => setLocalSettings(s => ({ ...s, meta: { ...(s.meta || { accessToken: '', phoneNumberId: '', whatsappNumber: '', verifyToken: '' }), whatsappNumber: e.target.value } }))}
                />
                <div className="md:col-span-2">
                  <Input
                    label="Webhook Verify Token (رمز تحقق الويب هوك)"
                    value={localSettings.meta?.verifyToken || ''}
                    onChange={(e) => setLocalSettings(s => ({ ...s, meta: { ...(s.meta || { accessToken: '', phoneNumberId: '', whatsappNumber: '', verifyToken: '' }), verifyToken: e.target.value } }))}
                  />
                </div>
              </div>
            </section>
          )}

          {/* Webhook */}
          <section className="glass rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[color:var(--border-subtle)]/60 pb-3">
              <div className="flex items-center gap-2.5">
                <Laptop className="w-5 h-5 text-indigo-400" />
                <h2 className="text-sm font-bold text-[color:var(--text-heading)]">خادم استقبال الويب هوك المحلي (Webhook)</h2>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => runTest('webhook')}
                isLoading={tests.webhook?.status === 'testing'}
                icon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                فحص الخادم
              </Button>
            </div>

            {tests.webhook && (
              <div className={`p-3 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                tests.webhook.status === 'success' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-500/10' : 'bg-red-950/20 text-red-400 border border-red-500/10'
              }`}>
                {tests.webhook.status === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                <span>{tests.webhook.message}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="المنفذ المحلى (Local Port)"
                value={String(localSettings.webhook.port)}
                onChange={(e) => setLocalSettings(s => ({ ...s, webhook: { ...s.webhook, port: parseInt(e.target.value) || 3001 } }))}
              />
              <Input
                label="Webhook Secret"
                type="password"
                value={localSettings.webhook.secret}
                onChange={(e) => setLocalSettings(s => ({ ...s, webhook: { ...s.webhook, secret: e.target.value } }))}
              />
            </div>
          </section>

        </div>
      )}

      {/* ======================================================= */}
      {/* 2. تبويب الموظفين والصلاحيات */}
      {/* ======================================================= */}
      {activeTab === 'employees' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* جدول الموظفين */}
          <div className="md:col-span-2 glass rounded-3xl p-6 space-y-4">
            <div className="border-b border-[color:var(--border-subtle)]/60 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-400" />
                <h2 className="text-sm font-bold text-[color:var(--text-heading)]">قائمة موظفي النظام المسؤولين</h2>
              </div>
              <span className="text-xs text-[color:var(--text-muted)] font-semibold bg-[color:var(--bg-card)]/40 px-3 py-1 rounded-xl">صلاحيات وأدوار الموظفين</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-end border-collapse">
                <thead>
                  <tr className="border-b border-[color:var(--border-subtle)]/60 text-xs text-[color:var(--text-secondary)] font-semibold">
                    <th className="pb-3 pe-2">الاسم</th>
                    <th className="pb-3">الدور الوظيفي</th>
                    <th className="pb-3">الصلاحيات الممنوحة</th>
                    <th className="pb-3">الحالة الحالية</th>
                    <th className="pb-3 ps-2 text-start">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/40 text-xs text-[color:var(--text-secondary)]">
                  {employees.map((emp) => {
                    const isActive = emp.id === activeEmpId;
                    return (
                      <tr key={emp.id} className="hover:bg-[color:var(--bg-card)]/10 transition-all">
                        <td className="py-4 pe-2 font-bold text-[color:var(--text-heading)]">{emp.name}</td>
                        <td className="py-4 font-semibold text-indigo-300">
                          {emp.role === 'admin' ? 'مدير النظام 👑' : emp.role === 'supervisor' ? 'مشرف 🛡️' : 'موظف دعم 💬'}
                        </td>
                        <td className="py-4 max-w-xs">
                          <div className="flex flex-wrap gap-1">
                            {emp.permissions.map((p, idx) => (
                              <span key={idx} className="bg-[color:var(--bg-sunken)] text-[color:var(--text-secondary)] text-[9px] px-1.5 py-0.5 rounded">
                                {p === 'manage_settings' ? 'إعدادات' : p === 'send_messages' ? 'مراسلة' : p === 'view_reports' ? 'تقارير' : p === 'manage_tasks' ? 'مهام' : 'فواتير'}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-4">
                          <button
                            onClick={() => setActiveEmpId(emp.id)}
                            className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                              isActive
                                ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20'
                                : 'bg-[color:var(--bg-card)]/30 text-[color:var(--text-muted)] border-[color:var(--border-subtle)] hover:border-[color:var(--border-strong)]'
                            }`}
                          >
                            {isActive ? 'النشط حالياً' : 'تعيين كنشط'}
                          </button>
                        </td>
                        <td className="py-4 ps-2 text-start">
                          <button
                            onClick={() => handleDeleteEmployee(emp.id)}
                            className="p-1 text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                            title="حذف الموظف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* إضافة موظف جديد */}
          <div className="glass rounded-3xl p-6 space-y-4 h-fit">
            <div className="border-b border-[color:var(--border-subtle)]/60 pb-3 flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-400" />
              <h3 className="text-xs font-bold text-[color:var(--text-heading)]">إدخال موظف جديد وتعيين الأدوار</h3>
            </div>

            <div className="space-y-4">
              <Input
                label="اسم الموظف"
                placeholder="مثال: عمر البشير"
                value={newEmpName}
                onChange={(e) => setNewEmpName(e.target.value)}
              />

              <Input
                label="اسم المستخدم (Username)"
                placeholder="مثال: omar"
                value={newEmpUsername}
                onChange={(e) => setNewEmpUsername(e.target.value)}
              />

              <Input
                label="كلمة المرور (Password)"
                placeholder="مثال: 123456"
                type="password"
                value={newEmpPassword}
                onChange={(e) => setNewEmpPassword(e.target.value)}
              />

              <div className="space-y-1">
                <label htmlFor="settings-711" className="text-xs text-[color:var(--text-secondary)] font-bold block">الدور الوظيفي</label>
                <select id="settings-711"
                  value={newEmpRole}
                  onChange={(e: any) => setNewEmpRole(e.target.value)}
                  className="w-full bg-[color:var(--bg-app)]/40 border border-[color:var(--border-subtle)]/80 rounded-2xl px-4 py-2 text-xs text-[color:var(--text-heading)] focus:outline-none focus:border-indigo-500"
                >
                  <option value="agent">موظف دعم (Agent)</option>
                  <option value="supervisor">مشرف (Supervisor)</option>
                  <option value="admin">مدير النظام (Admin)</option>
                </select>
              </div>

              {/* الصلاحيات الممنوحة */}
              <div className="space-y-2 border-t border-[color:var(--border-subtle)] pt-4">
                <label className="mb-2 block text-xs font-bold text-[color:var(--text-secondary)]">الصلاحيات الأمنية</label>
                <div className="space-y-1.5">
                  {[
                    { key: 'send_messages', label: 'إرسال الرسائل ومتابعة الشات' },
                    { key: 'edit_invoices', label: 'تعديل وإنشاء الفواتير' },
                    { key: 'view_reports', label: 'عرض التقارير والتحليلات السلوكية RFM' },
                    { key: 'manage_tasks', label: 'إدارة المهام والتذكيرات والمتابعات السحابية' },
                    { key: 'manage_settings', label: 'إدارة إعدادات النظام وقنوات الـ API' }
                  ].map((p) => {
                    const hasPerm = newEmpPerms.includes(p.key);
                    return (
                      <button
                        key={p.key}
                        type="button"
                        role="checkbox"
                        aria-checked={hasPerm}
                        onClick={() => handleTogglePermission(p.key)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-3 py-2 text-start text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[color:var(--primary)] ${
                          hasPerm
                            ? 'border-[color:var(--primary)] bg-[color:var(--primary-light)] text-[color:var(--primary-dark)]'
                            : 'border-[color:var(--border-strong)] bg-[color:var(--bg-card)] text-[color:var(--text-secondary)]'
                        }`}
                      >
                        <span>{p.label}</span>
                        <span
                          aria-hidden="true"
                          className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border-2 ${
                            hasPerm
                              ? 'border-[color:var(--primary)] bg-[color:var(--primary)] text-white'
                              : 'border-[color:var(--border-strong)] bg-[color:var(--bg-card)]'
                          }`}
                        >
                          {hasPerm && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button
                className="w-full mt-2"
                onClick={handleAddEmployee}
                disabled={!newEmpName.trim()}
              >
                إضافة الموظف المختار
              </Button>
            </div>
          </div>

        </div>
      )}

      {/* ======================================================= */}
      {/* 3. تبويب الردود السريعة والقوالب */}
      {/* ======================================================= */}
      {activeTab === 'replies' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* القوالب العامة سحابياً في Supabase */}
          <div className="glass rounded-3xl p-6 space-y-4">
            <div className="border-b border-[color:var(--border-subtle)]/60 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-400" />
                <h2 className="text-sm font-bold text-[color:var(--text-heading)]">قوالب الرسائل السحابية (Supabase)</h2>
              </div>
              <span className="text-xs text-[color:var(--text-muted)] font-semibold bg-[color:var(--bg-card)]/40 px-3 py-1 rounded-xl">تخزين سحابي مشترك</span>
            </div>

            {/* فورم إضافة قالب سحابي */}
            <div className="p-4 bg-[color:var(--bg-app)]/30 border border-[color:var(--border-subtle)] rounded-2xl space-y-3">
              <h3 className="text-xs text-[color:var(--text-heading)] font-bold">إضافة قالب سحابي جديد</h3>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="اسم القالب"
                  placeholder="تأكيد الشحن"
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                />
                <div className="space-y-1">
                  <label htmlFor="settings-805" className="text-xs text-[color:var(--text-secondary)] font-bold block">التصنيف</label>
                  <select id="settings-805"
                    value={newTemplateCategory}
                    onChange={(e) => setNewTemplateCategory(e.target.value)}
                    className="w-full bg-[color:var(--bg-app)]/40 border border-[color:var(--border-subtle)]/80 rounded-2xl px-3 py-1.5 text-xs text-[color:var(--text-heading)] focus:outline-none focus:border-indigo-500"
                  >
                    <option value="order_confirm">تأكيد طلب (Order)</option>
                    <option value="follow_up">متابعة (Follow Up)</option>
                    <option value="general">عام (General)</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label htmlFor="settings-818" className="text-xs text-[color:var(--text-secondary)] font-bold block">محتوى القالب</label>
                <textarea id="settings-818"
                  placeholder="مرحباً {{name}}، تم شحن طلبك رقم {{order_id}} بقيمة {{total}}..."
                  value={newTemplateContent}
                  onChange={(e) => setNewTemplateContent(e.target.value)}
                  className="w-full bg-[color:var(--bg-app)]/40 border border-[color:var(--border-subtle)]/80 focus:border-indigo-500 rounded-2xl px-3 py-2 text-xs text-[color:var(--text-heading)] outline-none resize-none h-20"
                />
              </div>
              <Button
                onClick={handleAddTemplate}
                disabled={isSavingTemplate || !newTemplateName.trim() || !newTemplateContent.trim()}
                className="w-full"
                size="sm"
              >
                إدراج القالب في قاعدة البيانات
              </Button>
            </div>

            {/* قائمة القوالب الحالية */}
            <div className="space-y-3 overflow-y-auto max-h-[400px]">
              {isLoadingTemplates ? (
                <div className="py-6 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
                </div>
              ) : (
                dbTemplates.map((template) => (
                  <div key={template.id} className="p-3.5 bg-[color:var(--bg-card)]/30 border border-[color:var(--border-subtle)]/60 rounded-2xl flex items-start justify-between gap-4 hover:border-[color:var(--border-strong)] transition-all">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[color:var(--text-heading)]">{template.name}</span>
                        <span className="text-[8px] font-bold bg-indigo-950/40 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/10">
                          {template.category}
                        </span>
                      </div>
                      <p className="text-xs text-[color:var(--text-secondary)] font-semibold leading-relaxed mt-1.5">{template.content}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteTemplate(template.id)}
                      className="p-1.5 text-red-400 hover:bg-red-500/15 rounded-lg transition-all shrink-0 mt-0.5"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* الردود السريعة المحلية (Local Quick Replies) */}
          <div className="glass rounded-3xl p-6 space-y-4">
            <div className="border-b border-[color:var(--border-subtle)]/60 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h2 className="text-sm font-bold text-[color:var(--text-heading)]">الردود السريعة للمحادثات (محلية)</h2>
              </div>
              <span className="text-xs text-[color:var(--text-muted)] font-semibold bg-[color:var(--bg-card)]/40 px-3 py-1 rounded-xl">أدوات مربع الشات</span>
            </div>

            {/* فورم إضافة رد سريع محلي */}
            <div className="p-4 bg-[color:var(--bg-app)]/30 border border-[color:var(--border-subtle)] rounded-2xl space-y-3">
              <h3 className="text-xs text-[color:var(--text-heading)] font-bold">إضافة رد سريع جديد</h3>
              <textarea
                aria-label="نص الرد السريع الجديد"
                placeholder="مثال: يرجى تزويدنا بالعنوان التفصيلي ورقم الهاتف للتوصيل..."
                value={newQuickReply}
                onChange={(e) => setNewQuickReply(e.target.value)}
                className="w-full bg-[color:var(--bg-card)]/40 border border-[color:var(--border-subtle)]/80 focus:border-indigo-500 rounded-2xl px-3 py-2 text-xs text-[color:var(--text-heading)] outline-none resize-none h-16"
              />
              <Button
                onClick={handleAddQuickReply}
                disabled={!newQuickReply.trim()}
                className="w-full"
                size="sm"
              >
                إضافة كخيار رد سريع في الشات
              </Button>
            </div>

            {/* قائمة الردود السريعة */}
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {quickReplies.map((reply, idx) => (
                <div key={idx} className="p-3 bg-[color:var(--bg-card)]/30 border border-[color:var(--border-subtle)]/60 rounded-2xl flex items-center justify-between gap-4">
                  <p className="text-xs text-[color:var(--text-secondary)] font-semibold leading-relaxed flex-1">{reply}</p>
                  <button
                    onClick={() => handleDeleteQuickReply(idx)}
                    className="p-1.5 text-red-400 hover:bg-red-500/15 rounded-lg transition-all shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {quickReplies.length === 0 && (
                <p className="text-center text-[color:var(--text-muted)] text-xs py-4">لا توجد ردود سريعة مضافة</p>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ======================================================= */}
      {/* 4. تبويب هوية الفواتير وإعدادات الطباعة */}
      {/* ======================================================= */}
      {activeTab === 'print' && (
        <div className="max-w-4xl mx-auto space-y-6">
          <section className="glass rounded-3xl p-6 space-y-6">
            <div className="flex items-center gap-2.5 border-b border-[color:var(--border-subtle)]/60 pb-3">
              <Laptop className="w-5 h-5 text-indigo-400" />
              <h2 className="text-sm font-bold text-[color:var(--text-heading)]">تفاصيل هوية الشركة المطبوعة على الفواتير</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="اسم الشركة (يظهر في الترويسة)"
                value={localSettings.printSettings?.companyName || ''}
                onChange={(e) => setLocalSettings(s => ({
                  ...s,
                  printSettings: { ...s.printSettings!, companyName: e.target.value }
                }))}
                placeholder="مثال: مؤسسة مواسم التجارية"
              />
              <Input
                label="رقم الهاتف"
                value={localSettings.printSettings?.companyPhone || ''}
                onChange={(e) => setLocalSettings(s => ({
                  ...s,
                  printSettings: { ...s.printSettings!, companyPhone: e.target.value }
                }))}
                placeholder="مثال: 0100XXXXXXX"
              />
              <Input
                label="العنوان"
                value={localSettings.printSettings?.companyAddress || ''}
                onChange={(e) => setLocalSettings(s => ({
                  ...s,
                  printSettings: { ...s.printSettings!, companyAddress: e.target.value }
                }))}
                placeholder="مثال: القاهرة، مصر"
              />
              <Input
                label="الرقم الضريبي (اختياري)"
                value={localSettings.printSettings?.taxNumber || ''}
                onChange={(e) => setLocalSettings(s => ({
                  ...s,
                  printSettings: { ...s.printSettings!, taxNumber: e.target.value }
                }))}
                placeholder="الرقم الضريبي للشركة"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="settings-970" className="text-xs text-[color:var(--text-secondary)] font-bold block mb-1">الشروط والأحكام / نص التذييل</label>
              <textarea id="settings-970"
                value={localSettings.printSettings?.termsText || ''}
                onChange={(e) => setLocalSettings(s => ({
                  ...s,
                  printSettings: { ...s.printSettings!, termsText: e.target.value }
                }))}
                placeholder="اكتب الشروط أو رسالة شكر للعملاء هنا..."
                className="w-full bg-[color:var(--bg-app)]/50 border border-[color:var(--border-subtle)] text-[color:var(--text-heading)] rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-indigo-500 transition-all font-semibold h-24 resize-none"
              />
            </div>

            {/* إعدادات الشعار وحجم الورق */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[color:var(--border-subtle)]/40">
              <div className="space-y-4">
                <label className="text-xs text-[color:var(--text-secondary)] font-bold block">شعار الشركة (Company Logo)</label>
                <div className="flex items-center gap-4">
                  {localSettings.printSettings?.companyLogo ? (
                    <div className="relative group shrink-0">
                      <img
                        src={localSettings.printSettings.companyLogo}
                        alt="Logo Preview"
                        className="w-20 h-20 object-contain rounded-2xl bg-white p-2 border border-[color:var(--border-subtle)]"
                      />
                      <button
                        type="button"
                        onClick={() => setLocalSettings(s => ({
                          ...s,
                          printSettings: { ...s.printSettings!, companyLogo: '' }
                        }))}
                        className="absolute -top-1.5 -end-1.5 bg-red-650 hover:bg-red-700 text-[color:var(--text-heading)] rounded-full p-1 transition-all shadow-md"
                        title="حذف الشعار"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-[color:var(--border-subtle)] flex items-center justify-center text-[color:var(--text-muted)]">
                      <Plus className="w-6 h-6" />
                    </div>
                  )}

                  <div className="space-y-1.5 flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      id="logo-upload-input"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="logo-upload-input"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-[color:var(--text-heading)] text-xs font-bold cursor-pointer transition-all shadow-lg shadow-indigo-600/15"
                    >
                      اختر صورة الشعار
                    </label>
                    <p className="text-xs text-[color:var(--text-muted)]">صيغ مدعومة: PNG, JPG, WebP. يفضل مقاس مربع أو مستطيل صغير.</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-xs text-[color:var(--text-secondary)] font-bold block">خيارات الطباعة الإضافية</label>
                <div className="space-y-3">
                  <label htmlFor="settings-1034" className="flex items-center gap-2.5 text-xs text-[color:var(--text-secondary)] cursor-pointer font-semibold">
                    <input id="settings-1034"
                      type="checkbox"
                      checked={localSettings.printSettings?.showLogo !== false}
                      onChange={(e) => setLocalSettings(s => ({
                        ...s,
                        printSettings: { ...s.printSettings!, showLogo: e.target.checked }
                      }))}
                      className="w-4 h-4 rounded border-[color:var(--border-subtle)] bg-[color:var(--bg-app)] text-indigo-600 focus:ring-0 focus:ring-offset-0"
                    />
                    عرض الشعار على الفاتورة المطبوعة
                  </label>

                  <div className="space-y-1">
                    <label htmlFor="settings-1048" className="text-xs text-[color:var(--text-secondary)] font-bold block">مقاس الورق الافتراضي</label>
                    <select id="settings-1048"
                      value={localSettings.printSettings?.paperSize || 'A4'}
                      onChange={(e) => setLocalSettings(s => ({
                        ...s,
                        printSettings: { ...s.printSettings!, paperSize: e.target.value as any }
                      }))}
                      className="w-full max-w-[200px] bg-[color:var(--bg-app)]/60 border border-[color:var(--border-subtle)] text-[color:var(--text-heading)] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 transition-all font-semibold"
                    >
                      <option value="A4">A4 (افتراضي)</option>
                      <option value="A5">A5</option>
                      <option value="Receipt">إيصال حراري (Receipt)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

    </div>
  );
}
