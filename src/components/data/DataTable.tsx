import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Rows3, Rows4 } from 'lucide-react';

/**
 * جدول البيانات الموحّد.
 *
 * القرارات المهمة:
 * - الفرز والترقيم يُبلَّغان للأعلى (onSortChange/onPageChange) لأن الجداول هنا
 *   تقرأ من Supabase؛ الفرز في الخادم لا في الذاكرة، وإلا رتّبنا صفحة واحدة.
 * - الرأس وعمود الهوية ملتصقان، ومع ذلك لا يختفي التركيز تحتهما: الحاوية لها
 *   scroll-padding-top والصفوف scroll-margin-top، وهو شرط 2.4.11.
 * - الصفوف الكبيرة تُرسم على دفعات (chunkSize) عند التمرير، لا كلها دفعة واحدة.
 * - كل خلية رأس لها scope، وكل عمود قابل للفرز له aria-sort، والصفوف تُتنقّل
 *   بلوحة المفاتيح عندما تكون قابلة للنقر.
 */

export type SortDirection = 'asc' | 'desc';
export type SortState = { key: string; direction: SortDirection } | null;
export type Density = 'comfortable' | 'compact';

export type DataTableColumn<T> = {
  key: string;
  header: string;
  sortable?: boolean;
  sticky?: boolean;
  width?: string;
  align?: 'start' | 'center' | 'end';
  render: (row: T) => React.ReactNode;
};

type DataTableProps<T> = {
  caption: string;
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  totalCount?: number;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  selectable?: boolean;
  selectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  density?: Density;
  onDensityChange?: (density: Density) => void;
  isLoading?: boolean;
  emptyState?: React.ReactNode;
  onRowClick?: (row: T) => void;
  chunkSize?: number;
  className?: string;
};

const DENSITY = {
  comfortable: { cell: 'px-4 py-3 text-sm', head: 'px-4 py-3 text-xs' },
  compact: { cell: 'px-3 py-1.5 text-xs', head: 'px-3 py-2 text-[11px]' },
} as const;

function nextDirection(current: SortState, key: string): SortDirection {
  if (!current || current.key !== key) return 'asc';
  return current.direction === 'asc' ? 'desc' : 'asc';
}

export default function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  totalCount,
  page = 1,
  pageSize = 25,
  onPageChange,
  onPageSizeChange,
  sort = null,
  onSortChange,
  selectable = false,
  selectedKeys = [],
  onSelectionChange,
  density = 'comfortable',
  onDensityChange,
  isLoading = false,
  emptyState,
  onRowClick,
  chunkSize = 200,
  className = '',
}: DataTableProps<T>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLTableRowElement | null>>([]);
  const [renderedCount, setRenderedCount] = useState(chunkSize);

  // إعادة الدفعة عند تغيّر البيانات أو حجم الدفعة
  useEffect(() => {
    setRenderedCount(chunkSize);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [rows, chunkSize, page]);

  const visibleRows = useMemo(() => rows.slice(0, renderedCount), [rows, renderedCount]);
  const hasMore = renderedCount < rows.length;

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || !hasMore) return;
    const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (remaining < 320) {
      setRenderedCount((count) => Math.min(count + chunkSize, rows.length));
    }
  }, [chunkSize, hasMore, rows.length]);

  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);
  const pageKeys = useMemo(() => rows.map(rowKey), [rows, rowKey]);
  const allSelected = pageKeys.length > 0 && pageKeys.every((key) => selectedSet.has(key));
  const someSelected = pageKeys.some((key) => selectedSet.has(key));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    if (allSelected) {
      onSelectionChange(selectedKeys.filter((key) => !pageKeys.includes(key)));
    } else {
      onSelectionChange([...new Set([...selectedKeys, ...pageKeys])]);
    }
  };

  const toggleRow = (key: string) => {
    if (!onSelectionChange) return;
    onSelectionChange(
      selectedSet.has(key) ? selectedKeys.filter((k) => k !== key) : [...selectedKeys, key],
    );
  };

  const moveFocus = (index: number, delta: number | 'first' | 'last') => {
    const target =
      delta === 'first' ? 0 : delta === 'last' ? visibleRows.length - 1 : index + delta;
    const clamped = Math.max(0, Math.min(visibleRows.length - 1, target));
    rowRefs.current[clamped]?.focus();
  };

  const cellPad = DENSITY[density];

  const pageCount = totalCount != null ? Math.max(1, Math.ceil(totalCount / pageSize)) : 1;
  const showPager = Boolean(onPageChange) && (totalCount ?? rows.length) > 0;
  const startIndex = totalCount != null ? (page - 1) * pageSize + 1 : 1;
  const endIndex =
    totalCount != null ? Math.min(page * pageSize, totalCount) : rows.length;

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {/* شريط الأدوات: الكثافة وحجم الصفحة */}
      {(onDensityChange || onPageSizeChange) && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {onDensityChange && (
            <div
              className="flex items-center gap-1 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-card)] p-1"
              role="group"
              aria-label="كثافة الصفوف"
            >
              <button
                type="button"
                onClick={() => onDensityChange('comfortable')}
                aria-pressed={density === 'comfortable'}
                aria-label="كثافة مريحة"
                className={`rounded-lg p-1.5 transition-colors ${
                  density === 'comfortable'
                    ? 'bg-[color:var(--primary-light)] text-[color:var(--primary-dark)]'
                    : 'text-[color:var(--text-muted)] hover:bg-[color:var(--bg-sunken)]'
                }`}
              >
                <Rows3 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDensityChange('compact')}
                aria-pressed={density === 'compact'}
                aria-label="كثافة مضغوطة"
                className={`rounded-lg p-1.5 transition-colors ${
                  density === 'compact'
                    ? 'bg-[color:var(--primary-light)] text-[color:var(--primary-dark)]'
                    : 'text-[color:var(--text-muted)] hover:bg-[color:var(--bg-sunken)]'
                }`}
              >
                <Rows4 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {onPageSizeChange && (
            <label className="flex items-center gap-2 text-xs font-semibold text-[color:var(--text-muted)]">
              صفوف في الصفحة
              <select
                value={pageSize}
                onChange={(event) => onPageSizeChange(Number(event.target.value))}
                className="rounded-lg border border-[color:var(--border-strong)] bg-[color:var(--bg-card)] px-2 py-1 text-xs font-bold text-[color:var(--text-heading)]"
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="max-h-[70vh] overflow-auto rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-card)]"
        style={{ scrollPaddingTop: '3rem' }}
      >
        <table className="w-full border-separate border-spacing-0 text-start">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {selectable && (
                <th
                  scope="col"
                  className={`sticky top-0 z-20 w-12 border-b border-[color:var(--border-subtle)] bg-[color:var(--bg-card)] ${cellPad.head}`}
                >
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someSelected && !allSelected;
                    }}
                    onChange={toggleAll}
                    aria-label="تحديد كل الصفوف في هذه الصفحة"
                    className="h-4 w-4 cursor-pointer accent-[color:var(--primary)]"
                  />
                </th>
              )}
              {columns.map((column) => {
                const active = sort?.key === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={
                      column.sortable
                        ? active
                          ? sort?.direction === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                        : undefined
                    }
                    style={{
                      width: column.width,
                      insetInlineStart: column.sticky ? 0 : undefined,
                    }}
                    className={`sticky top-0 border-b border-[color:var(--border-subtle)] bg-[color:var(--bg-card)] font-bold text-[color:var(--text-muted)] ${
                      column.sticky ? 'z-30' : 'z-20'
                    } ${cellPad.head} ${
                      column.align === 'center'
                        ? 'text-center'
                        : column.align === 'end'
                        ? 'text-end'
                        : 'text-start'
                    }`}
                  >
                    {column.sortable && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => onSortChange({ key: column.key, direction: nextDirection(sort, column.key) })}
                        className="inline-flex items-center gap-1 rounded hover:text-[color:var(--text-heading)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--primary)]"
                      >
                        {column.header}
                        {active ? (
                          sort?.direction === 'asc' ? (
                            <ArrowUp className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3 w-3" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUp className="h-3 w-3 opacity-0" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {isLoading &&
              Array.from({ length: 6 }).map((_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`}>
                  {selectable && (
                    <td className={`border-b border-[color:var(--border-subtle)] ${cellPad.cell}`}>
                      <div className="h-4 w-4 animate-pulse rounded bg-[color:var(--bg-sunken)]" />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`border-b border-[color:var(--border-subtle)] ${cellPad.cell}`}
                    >
                      <div className="h-3 w-2/3 animate-pulse rounded bg-[color:var(--bg-sunken)]" />
                    </td>
                  ))}
                </tr>
              ))}

            {!isLoading && rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="p-0">
                  {emptyState ?? (
                    <p className="px-4 py-10 text-center text-sm text-[color:var(--text-muted)]">
                      لا توجد بيانات لعرضها.
                    </p>
                  )}
                </td>
              </tr>
            )}

            {!isLoading &&
              visibleRows.map((row, rowIndex) => {
                const key = rowKey(row);
                const selected = selectedSet.has(key);
                return (
                  <tr
                    key={key}
                    ref={(el) => {
                      rowRefs.current[rowIndex] = el;
                    }}
                    tabIndex={onRowClick ? 0 : undefined}
                    aria-selected={selectable ? selected : undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    onKeyDown={
                      onRowClick
                        ? (event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              onRowClick(row);
                            } else if (event.key === 'ArrowDown') {
                              event.preventDefault();
                              moveFocus(rowIndex, 1);
                            } else if (event.key === 'ArrowUp') {
                              event.preventDefault();
                              moveFocus(rowIndex, -1);
                            } else if (event.key === 'Home') {
                              event.preventDefault();
                              moveFocus(rowIndex, 'first');
                            } else if (event.key === 'End') {
                              event.preventDefault();
                              moveFocus(rowIndex, 'last');
                            }
                          }
                        : undefined
                    }
                    className={`transition-colors ${
                      onRowClick ? 'cursor-pointer' : ''
                    } ${
                      selected
                        ? 'bg-[color:var(--primary-light)]'
                        : 'bg-[color:var(--bg-card)] hover:bg-[color:var(--bg-app)]'
                    } focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--primary)]`}
                    style={{ scrollMarginTop: '3.5rem' }}
                  >
                    {selectable && (
                      <td
                        className={`border-b border-[color:var(--border-subtle)] ${cellPad.cell}`}
                        onClick={(event) => event.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleRow(key)}
                          aria-label={`تحديد الصف ${key}`}
                          className="h-4 w-4 cursor-pointer accent-[color:var(--primary)]"
                        />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        style={{
                          insetInlineStart: column.sticky ? 0 : undefined,
                          backgroundColor: column.sticky ? 'var(--bg-card)' : undefined,
                        }}
                        className={`border-b border-[color:var(--border-subtle)] text-[color:var(--text-body)] ${
                          column.sticky ? 'sticky z-10' : ''
                        } ${cellPad.cell} ${
                          column.align === 'center'
                            ? 'text-center'
                            : column.align === 'end'
                            ? 'text-end'
                            : 'text-start'
                        }`}
                      >
                        {column.render(row)}
                      </td>
                    ))}
                  </tr>
                );
              })}

            {!isLoading && hasMore && (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="p-0">
                  <button
                    type="button"
                    onClick={() => setRenderedCount((count) => Math.min(count + chunkSize, rows.length))}
                    className="w-full py-2 text-xs font-bold text-[color:var(--primary)] hover:bg-[color:var(--bg-app)]"
                  >
                    عرض المزيد من الصفوف ({rows.length - renderedCount} متبقٍ)
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showPager && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[color:var(--text-muted)]" aria-live="polite">
            {totalCount != null
              ? `${startIndex}–${endIndex} من ${totalCount}`
              : `${rows.length} صفًا`}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPageChange?.(Math.max(1, page - 1))}
              disabled={page <= 1}
              aria-label="الصفحة السابقة"
              className="rounded-lg border border-[color:var(--border-subtle)] p-1.5 text-[color:var(--text-secondary)] transition-colors hover:border-[color:var(--border-strong)] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-xs font-bold text-[color:var(--text-heading)]">
              صفحة {page} من {pageCount}
            </span>
            <button
              type="button"
              onClick={() => onPageChange?.(Math.min(pageCount, page + 1))}
              disabled={page >= pageCount}
              aria-label="الصفحة التالية"
              className="rounded-lg border border-[color:var(--border-subtle)] p-1.5 text-[color:var(--text-secondary)] transition-colors hover:border-[color:var(--border-strong)] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
