import type { Entry, ExportOptions } from '../db/schema';
import { getCategoryById, CATEGORIES, BRAND_NAME } from '../utils/constants';
import { groupEntriesByDate, sumEntries } from '../utils/format';

export async function exportExcel(entries: Entry[], options: ExportOptions): Promise<Blob> {
  const XLSX = await import('xlsx');

  // Filter columns based on options
  const colMap: { id: string; header: string; width: number; getValue: (e: Entry) => any }[] = [
    { id: 'date', header: 'Date', width: 12, getValue: (e) => e.date },
    { id: 'name', header: 'Name', width: 24, getValue: (e) => e.name },
    { id: 'category', header: 'Category', width: 16, getValue: (e) => getCategoryById(e.category).name },
    { id: 'paymentMode', header: 'Payment Mode', width: 14, getValue: (e) => e.paymentMode },
    { id: 'status', header: 'Status', width: 10, getValue: (e) => (e.status === 'paid' ? 'Paid' : 'Pending') },
    { id: 'amount', header: 'Amount', width: 14, getValue: (e) => e.amount },
  ];

  const activeCols = colMap.filter((c) =>
    options.columns ? options.columns.includes(c.id) : true
  );

  // Data sheet
  const dataRows = entries.map((e) => {
    const rowObj: Record<string, any> = {};
    for (const c of activeCols) {
      rowObj[c.header] = c.getValue(e);
    }
    return rowObj;
  });

  const ws = XLSX.utils.json_to_sheet(dataRows);

  // Set column widths
  ws['!cols'] = activeCols.map((c) => ({ wch: c.width }));

  // Freeze header row
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };

  // Add SUM formula for Amount column
  const lastRow = dataRows.length + 1; // 1-indexed, +1 for header
  const sumCell = `F${lastRow + 1}`;
  ws[sumCell] = { t: 'n', f: `SUM(F2:F${lastRow})` };
  ws[`E${lastRow + 1}`] = { t: 's', v: 'Total' };

  // Update range
  const range = XLSX.utils.decode_range(ws['!ref']!);
  range.e.r = lastRow; // extend to include total row
  ws['!ref'] = XLSX.utils.encode_range(range);

  // Summary sheet - category totals
  const categoryTotals = CATEGORIES.map((cat) => {
    const catEntries = entries.filter((e) => e.category === cat.id);
    return {
      Category: cat.name,
      Entries: catEntries.length,
      Total: catEntries.reduce((s, e) => s + e.amount, 0),
    };
  }).filter((c) => c.Entries > 0);

  const summaryWs = XLSX.utils.json_to_sheet(categoryTotals);
  summaryWs['!cols'] = [
    { wch: 20 },
    { wch: 10 },
    { wch: 14 },
  ];

  // Add grand total
  const summaryLastRow = categoryTotals.length + 1;
  summaryWs[`A${summaryLastRow + 1}`] = { t: 's', v: 'Grand Total' };
  summaryWs[`C${summaryLastRow + 1}`] = {
    t: 'n',
    f: `SUM(C2:C${summaryLastRow})`,
  };
  const summaryRange = XLSX.utils.decode_range(summaryWs['!ref']!);
  summaryRange.e.r = summaryLastRow;
  summaryWs['!ref'] = XLSX.utils.encode_range(summaryRange);

  // Create workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data');
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([buf], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}
