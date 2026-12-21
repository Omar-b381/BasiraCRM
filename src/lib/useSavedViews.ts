import { useCallback, useEffect, useState } from 'react';

/**
 * عروض محفوظة لجدول: الفرز ومقاس الصفحة والكثافة، محفوظة في المتصفح لكل جدول
 * على حدة. لا تُحفظ الفلاتر هنا لأنها تخص الشاشة لا الجدول.
 *
 * التخزين محلي ومفتاحه ثابت (v1) حتى لا تتعارض نسخة قديمة مع شكل جديد.
 */
export type TableView = {
  sortKey: string | null;
  sortDirection: 'asc' | 'desc';
  pageSize: number;
  density: 'comfortable' | 'compact';
};

const VERSION = 'v1';

function storageKey(tableId: string) {
  return `basira:table:${VERSION}:${tableId}`;
}

export function useSavedViews(tableId: string, initial: TableView) {
  const [view, setView] = useState<TableView>(initial);
  const [savedViews, setSavedViews] = useState<Record<string, TableView>>({});

  // القراءة الأولية بعد التركيب، حتى لا يتعطل الرسم الأول على التخزين
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(tableId));
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, TableView>;
      setSavedViews(parsed);
      const current = window.localStorage.getItem(`${storageKey(tableId)}:current`);
      if (current) setView({ ...initial, ...(JSON.parse(current) as TableView) });
    } catch {
      // تخزين معطّل أو بيانات قديمة: نكمل بالقيم الافتراضية بلا تعطيل الشاشة
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableId]);

  const persistViews = useCallback(
    (next: Record<string, TableView>) => {
      setSavedViews(next);
      try {
        window.localStorage.setItem(storageKey(tableId), JSON.stringify(next));
      } catch {
        // لا شيء: الحفظ ميزة لا شرط
      }
    },
    [tableId],
  );

  const saveView = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      persistViews({ ...savedViews, [trimmed]: view });
    },
    [persistViews, savedViews, view],
  );

  const applyView = useCallback((name: string) => {
    const found = savedViews[name];
    if (found) setView(found);
  }, [savedViews]);

  const deleteView = useCallback(
    (name: string) => {
      const next = { ...savedViews };
      delete next[name];
      persistViews(next);
    },
    [persistViews, savedViews],
  );

  // حفظ العرض الحالي تلقائيًا، حتى يجد المستخدم جدوله كما تركه
  useEffect(() => {
    try {
      window.localStorage.setItem(`${storageKey(tableId)}:current`, JSON.stringify(view));
    } catch {
      // تجاهل
    }
  }, [tableId, view]);

  return { view, setView, savedViews, saveView, applyView, deleteView };
}
