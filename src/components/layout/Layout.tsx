import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import RouteErrorBoundary from '../ui/RouteErrorBoundary';

export default function Layout() {
  const { pathname } = useLocation();
  return (
    <div className="flex h-screen w-screen overflow-hidden font-sans" dir="rtl" style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-body)' }}>
      {/* الشريط الجانبي */}
      <Sidebar />

      {/* المنطقة الرئيسية للمحتوى */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* الهيدر العلوي */}
        <TopBar />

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
