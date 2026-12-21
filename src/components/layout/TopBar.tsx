import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { User, Bell, Menu } from 'lucide-react';
import { useTasksStore } from '../../store/useTasksStore';
import { useAuthStore } from '../../store/useAuthStore';

type TopBarProps = {
  onOpenNav?: () => void;
};

export default function TopBar({ onOpenNav }: TopBarProps) {
  const location = useLocation();
  const { tasks } = useTasksStore();
  const { currentEmployee } = useAuthStore();

  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  // Filter urgent & overdue tasks for notifications
  const activeAlerts = React.useMemo(() => {
    const now = new Date();
    const myTasks = tasks.filter(t => t.assigned_to === currentEmployee?.id && t.status === 'معلقة');
    const urgent = myTasks.filter(t => t.priority === 'عاجلة');
    const overdue = myTasks.filter(t => t.due_date && new Date(t.due_date) < now);
    
    // Union of urgent and overdue
    const ids = new Set([...urgent.map(t => t.id), ...overdue.map(t => t.id)]);
    return myTasks.filter(t => ids.has(t.id));
  }, [tasks, currentEmployee]);

  // تعيين العنوان حسب مسار الصفحة
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'لوحة التحكم الرئيسية';
      case '/contacts': return 'إدارة جهات الاتصال والعملاء';
      case '/whatsapp': return 'محادثات واتساب والرسائل';
      case '/rfm': return 'تحليل سلوك العملاء RFM';
      case '/settings': return 'إعدادات الاتصال ومفاتيح API';
      case '/tasks': return 'المهام والمتابعة والتذكيرات السحابية';
      default: return 'بصيرة CRM';
    }
  };

  return (
    <header
      className="h-20 flex items-center justify-between px-8 border-b"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      {/* عنوان الصفحة */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenNav}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-sunken)] transition-colors hover:border-[color:var(--border-strong)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[color:var(--primary)] lg:hidden"
          aria-label="فتح القائمة"
          aria-controls="app-sidebar"
        >
          <Menu className="h-5 w-5 text-[color:var(--text-heading)]" aria-hidden="true" />
        </button>
        <div>
          <h2 className="text-lg font-bold leading-none text-[color:var(--text-heading)]">
            {getPageTitle()}
          </h2>
        </div>
      </div>

      {/* الحالة والمستخدم */}
      <div className="flex items-center gap-4">
        {/* زر التنبيهات وجرس الإشعارات */}
        <div className="relative">
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="flex items-center justify-center w-10 h-10 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-sunken)] transition-colors hover:border-[color:var(--border-strong)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[color:var(--primary)] relative"
            aria-label={`التنبيهات (${activeAlerts.length})`}
          >
            <Bell className="w-5 h-5 text-[color:var(--text-muted)]" />
            {activeAlerts.length > 0 && (
              <span 
                className="absolute -top-1 -start-1 flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white"
                style={{ backgroundColor: 'var(--danger)' }}
              >
                {activeAlerts.length}
              </span>
            )}
          </button>

          {/* Dropdown الإشعارات */}
          {showNotifDropdown && (
            <div className="absolute end-0 mt-2 w-80 bg-[color:var(--bg-card)] border border-[color:var(--border-subtle)] rounded-2xl shadow-2xl overflow-hidden z-50 animate-fadeIn" style={{ direction: 'rtl' }}>
              <div className="px-4 py-3 border-b border-[color:var(--border-subtle)]/60 bg-[color:var(--bg-app)]/40 flex items-center justify-between">
                <span className="text-xs font-bold text-[color:var(--text-heading)]">تذكيرات عاجلة ومتابعات ({activeAlerts.length})</span>
                {activeAlerts.length > 0 && (
                  <span className="text-[9px] font-semibold text-red-400 bg-[#F7E3E1]/30 px-2 py-0.5 rounded-full">تنبيه نشط</span>
                )}
              </div>

              <div className="max-h-60 overflow-y-auto divide-y divide-[color:var(--border-subtle)]">
                {activeAlerts.length === 0 ? (
                  <div className="px-4 py-6 text-center text-[color:var(--text-muted)] text-xs font-semibold">
                    لا توجد تنبيهات أو مهام عاجلة حالياً 🌸
                  </div>
                ) : (
                  activeAlerts.map(task => (
                    <div key={task.id} className="p-3.5 hover:bg-[color:var(--primary)]/5 transition-all text-end flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                          task.priority === 'عاجلة' ? 'bg-[#F7E3E1]/40 text-red-400 border border-red-500/10' : 'bg-[#FBF3E4]/40 text-amber-400 border border-amber-500/10'
                        }`}>
                          {task.priority === 'عاجلة' ? 'عاجلة' : 'متأخرة'}
                        </span>
                        {task.due_date && (
                          <span className="text-[9px] text-[color:var(--text-muted)] font-medium">
                            {new Date(task.due_date).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[color:var(--text-heading)] line-clamp-1">{task.title}</p>
                      {task.customerName && (
                        <p className="text-xs text-[color:var(--text-secondary)] font-semibold">العميل: {task.customerName}</p>
                      )}
                    </div>
                  ))
                )}
              </div>
              <div className="px-4 py-2 bg-[color:var(--bg-app)]/40 text-center border-t border-[color:var(--border-subtle)]/60">
                <a href="#/tasks" onClick={() => setShowNotifDropdown(false)} className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-all block">
                  عرض كل المهام والجدول الزمني ←
                </a>
              </div>
            </div>
          )}
        </div>

        {/* معلومات المستخدم */}
        <div
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl"
          style={{
            background: 'var(--primary-light)',
            border: '1px solid var(--border-subtle)'
          }}
        >
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--primary)' }}
          >
            <User className="w-3.5 h-3.5" style={{ color: '#FFFFFF' }} />
          </div>
          <span className="text-xs font-bold text-[color:var(--primary-dark)]">
            {currentEmployee?.name || 'أدمن النظام'}
          </span>
        </div>
      </div>
    </header>
  );
}
