import type { Entry, ExportOptions } from '../db/schema';
import { getCategoryById, BRAND_NAME } from '../utils/constants';
import { formatDate, formatDateRange, groupEntriesByDate, sumEntries } from '../utils/format';

export async function exportPDF(entries: Entry[], options: ExportOptions): Promise<Blob> {
  const jsPDFModule = await import('jspdf');
  const jsPDF = jsPDFModule.default;
  const autoTableModule = await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  let y = margin;

  // Header: NytLabs mark + wordmark
  doc.setFillColor(217, 119, 87); // #D97757
  doc.roundedRect(margin, y - 5, 6, 6, 1, 1, 'F');

  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('N', margin + 1.8, y - 0.8);

  doc.setFontSize(16);
  doc.setTextColor(20, 20, 19);
  doc.setFont('times', 'bold');
  doc.text(`${BRAND_NAME}`, margin + 8.5, y);
  y += 9;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 106, 99);
  doc.text('Statement of Expenses', margin, y);
  y += 5;

  doc.setFontSize(8.5);
  doc.text(formatDateRange(options.startDate, options.endDate), margin, y);
  y += 8;

  doc.setTextColor(20, 20, 19);

  // Group by date
  const grouped = groupEntriesByDate(entries);
  const rows: any[][] = [];

  for (const [date, dateEntries] of grouped) {
    // Date header row
    rows.push([
      { content: formatDate(date), colSpan: 4, styles: { fontStyle: 'bold', fillColor: [248, 247, 243] } },
      { content: formatAmount(sumEntries(dateEntries)), styles: { fontStyle: 'bold', halign: 'right', fillColor: [248, 247, 243] } },
      { content: '', styles: { fillColor: [248, 247, 243] } },
    ]);

    for (const entry of dateEntries) {
      const cat = getCategoryById(entry.category);
      rows.push([
        entry.name,
        cat.name,
        entry.paymentMode,
        entry.status === 'paid' ? 'Paid' : 'Pending',
        { content: formatAmount(entry.amount), styles: { halign: 'right' } },
        '',
      ]);
    }
  }

  // Grand total
  const grandTotal = entries.reduce((s, e) => s + e.amount, 0);
  rows.push([
    { content: 'Grand Total', colSpan: 4, styles: { fontStyle: 'bold' } },
    { content: formatAmount(grandTotal), styles: { fontStyle: 'bold', halign: 'right' } },
    '',
  ]);

  (doc as any).autoTable({
    startY: y,
    head: [['Name', 'Category', 'Payment', 'Status', 'Amount', '']],
    body: rows,
    margin: { left: margin, right: margin },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      lineWidth: 0.1,
      lineColor: [232, 230, 220],
    },
    headStyles: {
      fillColor: [20, 20, 19],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255],
    },
    columnStyles: {
      4: { halign: 'right', cellWidth: 28 },
      5: { cellWidth: 1 },
    },
    didDrawPage: (data: any) => {
      // Footer
      const pageCount = (doc as any).internal.getNumberOfPages();
      doc.setFontSize(7);
      doc.setTextColor(107, 106, 99);
      doc.text(
        `Made by ${BRAND_NAME} | Page ${data.pageNumber} of ${pageCount}`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 8,
        { align: 'center' }
      );
    },
  });

  return doc.output('blob');
}

function formatAmount(n: number): string {
  return 'INR ' + new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}
