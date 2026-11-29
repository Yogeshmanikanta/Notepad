import type { Entry, ExportOptions } from '../db/schema';
import { getCategoryById } from '../utils/constants';

export function exportCSV(entries: Entry[], options: ExportOptions): string {
  const columnDefs: { id: string; label: string; getValue: (e: Entry) => string }[] = [
    { id: 'date', label: 'Date', getValue: (e) => e.date },
    { id: 'name', label: 'Name', getValue: (e) => escapeCsv(e.name) },
    { id: 'category', label: 'Category', getValue: (e) => getCategoryById(e.category).name },
    { id: 'paymentMode', label: 'Payment Mode', getValue: (e) => e.paymentMode },
    { id: 'status', label: 'Status', getValue: (e) => (e.status === 'paid' ? 'Paid' : 'Pending') },
    { id: 'amount', label: 'Amount', getValue: (e) => String(e.amount) },
  ];

  const activeCols = columnDefs.filter((col) =>
    options.columns ? options.columns.includes(col.id) : true
  );

  const headers = activeCols.map((c) => c.label);
  const rows = entries.map((e) => activeCols.map((c) => c.getValue(e)));

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

function escapeCsv(str: string): string {
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
