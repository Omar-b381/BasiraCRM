import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import RouteErrorBoundary from '../ui/RouteErrorBoundary';

export default function Layout() {
  const { pathname } = useLocation();
  const [navOpen, setNavOpen] = useState(false);

  // التنقل يغلق القائمة الجانبية على الشاشات الصغيرة
  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  // Escape يغلق القائمة
  useEffect(() => {
    if (!navOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNavOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navOpen]);

  return (
    <div
      className="flex h-screen w-screen overflow-hidden font-sans"
      dir="rtl"
      style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-body)' }}
    >
      {/* الشريط الجانبي */}
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />

      {/* المنطقة الرئيسية للمحتوى */}
      <div className="flex h-full flex-1 flex-col overflow-hidden">
        {/* الهيدر العلوي */}
        <TopBar onOpenNav={() => setNavOpen(true)} />

        {/* مساحة عرض الصفحات */}
        <main className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--bg-app)' }}>
          <RouteErrorBoundary resetKey={pathname}>
            <Outlet />
          </RouteErrorBoundary>
        </main>
      </div>
    </div>
  );
}
