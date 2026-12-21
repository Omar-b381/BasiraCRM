import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, MessageSquare, Megaphone, BarChart3, Settings, Bot, FileText, Truck, ClipboardCheck, ClipboardList, LogOut, Package, X } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import TasksBadge from '../tasks/TasksBadge';

type SidebarProps = {
  open?: boolean;
  onClose?: () => void;
};

export default function Sidebar({ open = false, onClose }: SidebarProps) {
  const { currentEmployee, logout } = useAuthStore();
  const { pathname } = useLocation();

  const menuItems = [
    { name: 'لوحة التحكم', path: '/', icon: LayoutDashboard, requiredPermission: 'view_reports' },
    { name: 'جهات الاتصال', path: '/contacts', icon: Users, requiredPermission: 'send_messages' },
    { name: 'محادثات واتساب', path: '/whatsapp', icon: MessageSquare, requiredPermission: 'send_messages' },
    { name: 'الحملات التسويقية', path: '/campaigns', icon: Megaphone, requiredPermission: 'send_messages' },
    { name: 'تحليل العملاء RFM', path: '/rfm', icon: BarChart3, requiredPermission: 'view_reports' },
    { name: 'الفواتير والطباعة',    path: '/invoices',         icon: FileText, requiredPermission: 'edit_invoices' },
    { name: 'تصدير الشحن',          path: '/shipping-export',  icon: Truck, requiredPermission: 'edit_invoices' },
    { name: 'متابعة ومطابقة الشحنات', path: '/order-tracking',  icon: ClipboardCheck, requiredPermission: 'edit_invoices' },
    { name: 'المهام والمتابعة',    path: '/tasks',            icon: ClipboardList, requiredPermission: 'manage_tasks' },
    { name: 'التوريدات والمخزون', path: '/supplies', icon: Package, requiredPermission: 'edit_invoices' },
    { name: 'إعدادات النظام',       path: '/settings',         icon: Settings, requiredPermission: 'manage_settings' },
  ];

  // Filter items by employee permissions
  const filteredMenuItems = menuItems.filter(item => {
    if (!currentEmployee) return false;
    // Admin has access to everything
    if (currentEmployee.role === 'admin') return true;
    return currentEmployee.permissions?.includes(item.requiredPermission);
  });

  const roleLabel = !currentEmployee
    ? ''
    : currentEmployee.role === 'admin'
    ? 'مدير النظام 👑'
    : currentEmployee.role === 'supervisor'
    ? 'مشرف 🛡️'
    : 'موظف دعم 💬';

  return (
    <>
      {/* حاجب الشاشات الصغيرة */}
      {open && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ backgroundColor: 'rgba(24,33,43,0.55)' }}
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="app-sidebar"
        aria-label="التنقل الرئيسي"
        className={`fixed inset-y-0 right-0 z-50 flex h-screen w-64 shrink-0 flex-col transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ backgroundColor: 'var(--bg-sidebar)' }}
      >
        {/* هيدر الشريط الجانبي */}
        <div
          className="flex items-center gap-3 border-b px-6 py-8"
          style={{ borderColor: 'rgba(255,255,255,0.10)' }}
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-2xl"
            style={{ background: 'var(--primary)', boxShadow: 'var(--shadow-primary)' }}
          >
            <Bot className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold leading-none tracking-wide text-white">بصيرة CRM</h1>
            <span
              className="mt-1 block text-xs font-semibold"
              style={{ color: 'var(--text-sidebar)' }}
            >
              إدارة ذكية ومبيعات أسرع
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ms-auto rounded-xl p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="إغلاق القائمة"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* عناصر القائمة */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/'
                ? pathname === '/'
                : pathname === item.path || pathname.startsWith(`${item.path}/`);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-[14px] rounded-2xl px-[16px] py-[14px] text-sm transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isActive
                    ? 'bg-[color:var(--bg-sidebar-active)]'
                    : 'hover:bg-[color:var(--bg-sidebar-hover)] hover:text-white'
                }`}
                style={{
                  boxShadow: isActive ? 'var(--shadow-primary)' : 'none',
                  color: isActive ? 'var(--text-sidebar-active)' : 'var(--text-sidebar)',
                  fontWeight: isActive ? 700 : 600,
                  textDecoration: 'none',
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" style={{ color: 'inherit' }} aria-hidden="true" />
                <span style={{ color: 'inherit' }}>{item.name}</span>
                {item.path === '/tasks' && <TasksBadge className="me-auto" />}
              </NavLink>
            );
          })}
        </nav>

        {/* معلومات الموظف وزر تسجيل الخروج */}
        {currentEmployee && (
          <div
            className="space-y-3 border-t p-4"
            style={{ borderColor: 'rgba(255,255,255,0.10)' }}
          >
            <div className="flex items-center justify-between gap-2 text-end">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-white">{currentEmployee.name}</p>
                <p
                  className="mt-0.5 truncate text-xs font-semibold"
                  style={{ color: 'var(--text-sidebar)' }}
                >
                  {roleLabel}
                </p>
              </div>
              <button
                onClick={() => logout()}
                title="تسجيل الخروج"
                aria-label="تسجيل الخروج"
                className="rounded-xl p-2 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
                style={{ color: 'var(--text-sidebar)' }}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="text-center">
              <p className="text-[9px] font-medium" style={{ color: 'rgba(255,255,255,0.62)' }}>
                بصيرة CRM v1.0.0
              </p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
