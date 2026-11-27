/**
 * Exports strictly the rendered/filtered rows and visible columns (R12).
 */
export function exportVisibleRowsToCsv(filename, columns, rows) {
  const exportableCols = columns.filter((col) => col.exportable !== false);
  const header = exportableCols
    .map((col) => `"${String(col.header).replaceAll('"', '""')}"`)
    .join(',');
  const lines = rows.map((row) =>
    exportableCols
      .map((col) => {
        const raw = typeof col.exportValue === 'function' ? col.exportValue(row) : row[col.key];
        const safe = raw === null || raw === undefined ? '' : String(raw);
        return `"${safe.replaceAll('"', '""')}"`;
      })
      .join(',')
  );
  const csv = [header, ...lines].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
