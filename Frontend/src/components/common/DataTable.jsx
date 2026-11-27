import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Download } from 'lucide-react';
import { exportVisibleRowsToCsv } from '@/utils/csvExport';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { cn } from '@/utils';

export function DataTable({
  caption,
  columns = [],
  rows = [],
  rowKey = 'id',
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  onRowClick,
  emptyTitle = 'No matching records',
  emptyDescription = 'Adjust your filters or add an item to see records here.',
  emptyAction = null,
  exportFilename = null,
  dense = false,
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const sortedRows = useMemo(() => {
    if (!sortConfig.key) return rows;
    const col = columns.find((c) => c.key === sortConfig.key);
    const copy = [...rows];
    copy.sort((a, b) => {
      const valA = col?.sortValue ? col.sortValue(a) : a[sortConfig.key];
      const valB = col?.sortValue ? col.sortValue(b) : b[sortConfig.key];
      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;
      const cmp =
        typeof valA === 'number' && typeof valB === 'number'
          ? valA - valB
          : String(valA).localeCompare(String(valB));
      return sortConfig.direction === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [rows, columns, sortConfig]);

  const toggleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
  };

  const allSelected =
    rows.length > 0 && rows.every((r) => selectedIds.includes(r[rowKey]));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    if (allSelected) {
      onSelectionChange([]);
    } else {
      onSelectionChange(rows.map((r) => r[rowKey]));
    }
  };

  const toggleOne = (id) => {
    if (!onSelectionChange) return;
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((item) => item !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  if (rows.length === 0) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
        <span className="tabular-nums">
          Showing {sortedRows.length} {sortedRows.length === 1 ? 'record' : 'records'}
        </span>
        {exportFilename ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportVisibleRowsToCsv(exportFilename, columns, sortedRows)}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export visible CSV
          </Button>
        ) : null}
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]">
        <table className="w-full border-collapse text-left text-sm">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
            <tr>
              {selectable ? (
                <th scope="col" className="w-10 px-3 py-2.5">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    aria-label="Select all rows"
                    className="h-4 w-4 rounded-[var(--radius-sm)] border-[var(--color-border-strong)] accent-[var(--color-brand)]"
                  />
                </th>
              ) : null}
              {columns.map((col) => {
                const isSorted = sortConfig.key === col.key;
                const ariaSort = isSorted
                  ? sortConfig.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : undefined;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className={cn(
                      'px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]',
                      col.align === 'right' ? 'text-right' : 'text-left'
                    )}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className={cn(
                          'inline-flex items-center gap-1 hover:text-[var(--color-text)]',
                          col.align === 'right' && 'flex-row-reverse'
                        )}
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sortConfig.direction === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 opacity-50" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {sortedRows.map((row) => {
              const id = row[rowKey];
              const isSelected = selectedIds.includes(id);
              return (
                <tr
                  key={id}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    dense ? 'h-10' : 'h-12',
                    onRowClick && 'cursor-pointer hover:bg-[var(--color-surface-subtle)]',
                    isSelected && 'bg-[var(--color-brand-subtle)]/40'
                  )}
                >
                  {selectable ? (
                    <td
                      className="px-3 py-2"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleOne(id)}
                        aria-label={`Select ${row.name || id}`}
                        className="h-4 w-4 rounded-[var(--radius-sm)] border-[var(--color-border-strong)] accent-[var(--color-brand)]"
                      />
                    </td>
                  ) : null}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-4 py-2.5 text-sm text-[var(--color-text)]',
                        col.align === 'right' && 'text-right tabular-nums',
                        col.nowrap && 'whitespace-nowrap'
                      )}
                    >
                      {col.render ? col.render(row) : row[col.key] ?? ''}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
