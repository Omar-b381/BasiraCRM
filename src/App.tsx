import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const Contacts = React.lazy(() => import('./pages/Contacts'));
const WhatsApp = React.lazy(() => import('./pages/WhatsApp'));
const RFMAnalysis = React.lazy(() => import('./pages/RFMAnalysis'));
const InvoiceCreate = React.lazy(() => import('./pages/InvoiceCreate'));
const Settings = React.lazy(() => import('./pages/Settings'));
const Supplies = React.lazy(() => import('./pages/Supplies'));
const ShippingExport = React.lazy(() => import('./pages/ShippingExport'));
const OrderTracking = React.lazy(() => import('./pages/OrderTracking'));
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
const Tasks = React.lazy(() => import('./pages/Tasks'));
const Campaigns = React.lazy(() => import('./pages/Campaigns'));
const CustomerProfile = React.lazy(() => import('./pages/CustomerProfile'));
import { useSettingsStore } from './store/useSettingsStore';
import { useAuthStore } from './store/useAuthStore';
import { useTasksStore } from './store/useTasksStore';
import { supabase } from './lib/supabase';
import { checkSchema, type SchemaState } from './lib/schemaCheck';

const IndexRedirect = () => {
  const { currentEmployee } = useAuthStore();
  if (!currentEmployee) return <div className="p-8 text-white text-center">جاري التحميل...</div>;
  if (currentEmployee.role === 'admin' || currentEmployee.permissions?.includes('view_reports')) {
    return <Dashboard />;
  }
  if (currentEmployee.permissions?.includes('send_messages')) {
    return <WhatsApp />;
  }
  if (currentEmployee.permissions?.includes('edit_invoices')) {
    return <InvoiceCreate />;
  }
  if (currentEmployee.permissions?.includes('manage_tasks')) {
    return <Navigate to="/tasks" replace />;
  }
  return <div className="p-8 text-white font-bold text-center">عذراً، لا تمتلك صلاحيات كافية لتصفح النظام.</div>;
};

export default function App() {
  const { fetchSettings, settings } = useSettingsStore();
  const { isLoggedIn, currentEmployee } = useAuthStore();
  const [initialLoading, setInitialLoading] = React.useState(true);
  const [schemaState, setSchemaState] = React.useState<SchemaState | null>(null);

  // تحميل الإعدادات المسجلة للاتصال بالـ APIs عند تشغيل التطبيق
  useEffect(() => {
    fetchSettings().finally(() => {
      setInitialLoading(false);
    });
  }, [fetchSettings]);

  // التحقق من تجهيز قاعدة بيانات العميل (قراءة فقط، بدون أي إنشاء جداول من التطبيق)
  useEffect(() => {
    if (!initialLoading && settings.supabase?.url && settings.supabase?.anonKey) {
      checkSchema(supabase).then(setSchemaState).catch(() => setSchemaState(null));
    }
  }, [initialLoading, settings.supabase?.url, settings.supabase?.anonKey]);

  // جلسة محفوظة محليًا لا تكفي: لازم جلسة Supabase Auth حقيقية
  useEffect(() => {
    if (!initialLoading && isLoggedIn) {
      supabase.auth.getSession().then(({ data }) => {
        if (!data.session) useAuthStore.getState().logout();
      }).catch(() => useAuthStore.getState().logout());
    }
  }, [initialLoading, isLoggedIn]);

  // مزامنة حالة الموظف النشط وجلسة تسجيل الدخول مع خادم الديسكتوب IPC
  useEffect(() => {
    if (initialLoading) return; // wait until settings loaded + Supabase client points at the real project
    if (isLoggedIn && currentEmployee) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) {
          window.electronAPI.auth.sessionLogin({ ...currentEmployee, accessToken: data.session.access_token });
        } else {
          useAuthStore.getState().logout();
        }
      }).catch(() => useAuthStore.getState().logout());
    } else {
      window.electronAPI.auth.sessionLogout();
    }
    // Keep the main-process token fresh across Auth token refreshes.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const emp = useAuthStore.getState().currentEmployee;
      if (emp && session) {
        window.electronAPI.auth.sessionLogin({ ...emp, accessToken: session.access_token });
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [initialLoading, isLoggedIn, currentEmployee, settings.supabase?.url]);

  // الاشتراك في تذكيرات المهام وتحديث المتجر تلقائياً
  useEffect(() => {
    if (isLoggedIn && window.electronAPI.tasks) {
      window.electronAPI.tasks.onTaskReminder((task: any) => {
        // تحديث متجر المهام محلياً عند انطلاق التنبيه
        useTasksStore.getState().fetchTasks();
      });
    }
  }, [isLoggedIn]);

  if (initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white" style={{ backgroundColor: 'var(--bg-sidebar)' }}>
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500 mx-auto"></div>
          <p className="text-sm font-semibold">جاري تحميل الإعدادات والاتصال بالسحابة...</p>
        </div>
      </div>
    );
  }

  const isConfigured = settings.supabase?.url && settings.supabase?.anonKey && settings.supabase.url.trim() !== '' && settings.supabase.anonKey.trim() !== '';

  if (!isConfigured) {
    return <Onboarding />;
  }

  if (schemaState && schemaState.status !== 'ready') {
    return (
      <div dir="rtl" className="min-h-screen flex items-center justify-center text-white p-8" style={{ backgroundColor: 'var(--bg-sidebar)' }}>
        <div className="text-center space-y-3 max-w-md">
          <p className="text-lg font-bold">قاعدة البيانات غير جاهزة</p>
          <p className="text-sm">{schemaState.message}</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Login />;
  }

  const hasPermission = (permission: string) => {
    if (!currentEmployee) return false;
    if (currentEmployee.role === 'admin') return true;
    return currentEmployee.permissions?.includes(permission);
  };

  return (
    <HashRouter><React.Suspense fallback={<div className="p-8 text-center">جاري التحميل...</div>}>
      <Routes>
        {/* التوجيه الرئيسي الذى يلتف حوله الـ Layout */}
        <Route path="/" element={<Layout />}>
          <Route index element={<IndexRedirect />} />
          {hasPermission('send_messages') && <Route path="contacts" element={<Contacts />} />}
          {hasPermission('send_messages') && <Route path="whatsapp" element={<WhatsApp />} />}
          {hasPermission('send_messages') && <Route path="campaigns" element={<Campaigns />} />}
          {hasPermission('send_messages') && <Route path="customers/:customerId" element={<CustomerProfile />} />}
          {hasPermission('view_reports') && <Route path="rfm" element={<RFMAnalysis />} />}
          {hasPermission('edit_invoices') && <Route path="invoices" element={<InvoiceCreate />} />}
          {hasPermission('edit_invoices') && <Route path="shipping-export" element={<ShippingExport />} />}
          {hasPermission('edit_invoices') && <Route path="order-tracking" element={<OrderTracking />} />}
          {hasPermission('manage_tasks') && <Route path="tasks" element={<Tasks />} />}
          {hasPermission('edit_invoices') && <Route path="supplies" element={<Supplies />} />}
          {hasPermission('manage_settings') && <Route path="settings" element={<Settings />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </React.Suspense></HashRouter>
  );
}
