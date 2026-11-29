import { useState, useMemo, useCallback } from 'react';
import { FileText, FileSpreadsheet, FileDown, Database, Upload, Calendar } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { CATEGORIES } from '../utils/constants';
import { getToday, getWeekStart, getMonthStart, formatDateRange, formatINR } from '../utils/format';
import type { Entry, ExportOptions } from '../db/schema';
import EmptyState from '../components/EmptyState';

type DatePreset = 'today' | 'week' | 'month' | 'custom';

export default function ExportPage() {
  const [preset, setPreset] = useState<DatePreset>('month');
  const [customStart, setCustomStart] = useState(getMonthStart());
  const [customEnd, setCustomEnd] = useState(getToday());
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    'date',
    'name',
    'category',
    'paymentMode',
    'status',
    'amount',
  ]);
  const [isExporting, setIsExporting] = useState(false);
  const [showBackupRestore, setShowBackupRestore] = useState(false);

  const ALL_COLUMNS = [
    { id: 'date', label: 'Date' },
    { id: 'name', label: 'Name' },
    { id: 'category', label: 'Category' },
    { id: 'paymentMode', label: 'Payment' },
    { id: 'status', label: 'Status' },
    { id: 'amount', label: 'Amount' },
  ];

  const toggleColumn = (id: string) => {
    setSelectedColumns((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((c) => c !== id)
          : prev
        : [...prev, id]
    );
  };

  const dateRange = useMemo(() => {
    switch (preset) {
      case 'today': return { start: getToday(), end: getToday() };
      case 'week': return { start: getWeekStart(), end: getToday() };
      case 'month': return { start: getMonthStart(), end: getToday() };
      case 'custom': return { start: customStart, end: customEnd };
    }
  }, [preset, customStart, customEnd]);

  const entries = useLiveQuery(async () => {
    return db.entries
      .where('date')
      .between(dateRange.start, dateRange.end, true, true)
      .toArray();
  }, [dateRange.start, dateRange.end]);

  const filteredEntries = useMemo(() => {
    if (!entries) return [];
    if (selectedCategories.length === 0) return entries;
    return entries.filter((e) => selectedCategories.includes(e.category));
  }, [entries, selectedCategories]);

  const total = useMemo(
    () => filteredEntries.reduce((s, e) => s + e.amount, 0),
    [filteredEntries]
  );

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleExport = useCallback(async (format: 'pdf' | 'excel' | 'csv') => {
    if (filteredEntries.length === 0) return;
    setIsExporting(true);
    try {
      const options: ExportOptions = {
        startDate: dateRange.start,
        endDate: dateRange.end,
        categories: selectedCategories,
        columns: selectedColumns,
        format,
      };

      let blob: Blob;
      let filename: string;

      if (format === 'pdf') {
        const { exportPDF } = await import('../exporters/pdf');
        blob = await exportPDF(filteredEntries, options);
        filename = `ledger-${dateRange.start}-to-${dateRange.end}.pdf`;
      } else if (format === 'excel') {
        const { exportExcel } = await import('../exporters/excel');
        blob = await exportExcel(filteredEntries, options);
        filename = `ledger-${dateRange.start}-to-${dateRange.end}.xlsx`;
      } else {
        const { exportCSV } = await import('../exporters/csv');
        const csvStr = exportCSV(filteredEntries, options);
        blob = new Blob([csvStr], { type: 'text/csv' });
        filename = `ledger-${dateRange.start}-to-${dateRange.end}.csv`;
      }

      const { shareFile } = await import('../exporters/share');
      await shareFile(blob, filename, 'Expense Report');
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  }, [filteredEntries, dateRange, selectedCategories]);

  const handleBackup = useCallback(async () => {
    const { exportBackup } = await import('../exporters/backup');
    const json = await exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nytlabs-ledger-backup-${getToday()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    // Update last backup time
    await db.settings.update(1, { lastBackup: Date.now() });
  }, []);

  const handleRestore = useCallback(async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        const { importBackup } = await import('../exporters/backup');
        await importBackup(text);
        window.location.reload();
      } catch (err) {
        console.error('Restore failed:', err);
      }
    };
    input.click();
  }, []);

  return (
    <div className="min-h-screen pb-[60px]">
      <div className="px-4 py-3">
        <h2 className="text-lg font-serif font-medium text-text dark:text-[#E8E6DC]">
          Export
        </h2>
      </div>

      {/* Date range presets */}
      <div className="px-4 pb-3">
        <div className="text-xs text-muted dark:text-[#8B8A83] mb-1.5">Date range</div>
        <div className="flex gap-1.5">
          {([
            ['today', 'Today'],
            ['week', 'This week'],
            ['month', 'This month'],
            ['custom', 'Custom'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPreset(key)}
              className={`h-8 px-3 text-xs rounded-lg border transition-colors duration-150 ${
                preset === key
                  ? 'border-accent text-accent bg-accent/5'
                  : 'border-hairline dark:border-dark-hairline text-muted'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Custom date pickers */}
        {preset === 'custom' && (
          <div className="flex gap-2 mt-2">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="flex-1 h-9 px-3 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="flex-1 h-9 px-3 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
        )}
      </div>

      {/* Category filter */}
      <div className="px-4 pb-3">
        <div className="text-xs text-muted dark:text-[#8B8A83] mb-1.5">Categories</div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => toggleCategory(c.id)}
              className={`flex items-center gap-1 h-7 px-2.5 text-xs rounded-md border transition-colors duration-150 ${
                selectedCategories.includes(c.id)
                  ? 'border-accent text-accent bg-accent/5'
                  : selectedCategories.length === 0
                    ? 'border-hairline dark:border-dark-hairline text-muted'
                    : 'border-hairline dark:border-dark-hairline text-muted/50'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Columns to include */}
      <div className="px-4 pb-3">
        <div className="text-xs text-muted dark:text-[#8B8A83] mb-1.5">Columns</div>
        <div className="flex flex-wrap gap-1.5">
          {ALL_COLUMNS.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => toggleColumn(col.id)}
              className={`h-7 px-2.5 text-xs rounded-md border transition-colors duration-150 ${
                selectedColumns.includes(col.id)
                  ? 'border-accent text-accent bg-accent/5'
                  : 'border-hairline dark:border-dark-hairline text-muted/50'
              }`}
            >
              {col.label}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="px-4 pb-4">
        <div className="rounded-lg border border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface px-3 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted dark:text-[#8B8A83]">
              {filteredEntries.length} entries
            </span>
            <span className="text-sm font-medium tabular-nums text-text dark:text-[#E8E6DC]">
              {formatINR(total)}
            </span>
          </div>
          <div className="text-xs text-muted/60 dark:text-[#8B8A83]/60 mt-0.5">
            {formatDateRange(dateRange.start, dateRange.end)}
          </div>
        </div>
      </div>

      {/* Export buttons */}
      <div className="px-4 pb-4 space-y-2">
        <button
          type="button"
          onClick={() => handleExport('pdf')}
          disabled={isExporting || filteredEntries.length === 0}
          className="w-full flex items-center gap-3 h-12 px-4 rounded-lg border border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface text-text dark:text-[#E8E6DC] hover:bg-hairline/30 dark:hover:bg-dark-hairline/30 disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-accent transition-colors duration-150"
        >
          <FileText size={20} strokeWidth={1.5} className="text-accent" />
          <span className="text-sm font-medium">Export as PDF</span>
        </button>
        <button
          type="button"
          onClick={() => handleExport('excel')}
          disabled={isExporting || filteredEntries.length === 0}
          className="w-full flex items-center gap-3 h-12 px-4 rounded-lg border border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface text-text dark:text-[#E8E6DC] hover:bg-hairline/30 dark:hover:bg-dark-hairline/30 disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-accent transition-colors duration-150"
        >
          <FileSpreadsheet size={20} strokeWidth={1.5} className="text-paid" />
          <span className="text-sm font-medium">Export as Excel</span>
        </button>
        <button
          type="button"
          onClick={() => handleExport('csv')}
          disabled={isExporting || filteredEntries.length === 0}
          className="w-full flex items-center gap-3 h-12 px-4 rounded-lg border border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface text-text dark:text-[#E8E6DC] hover:bg-hairline/30 dark:hover:bg-dark-hairline/30 disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-accent transition-colors duration-150"
        >
          <FileDown size={20} strokeWidth={1.5} className="text-muted" />
          <span className="text-sm font-medium">Export as CSV</span>
        </button>
      </div>

      {/* Backup/Restore */}
      <div className="px-4 pb-4">
        <div className="text-xs text-muted dark:text-[#8B8A83] mb-2">Data backup</div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleBackup}
            className="flex-1 flex items-center justify-center gap-2 h-10 text-sm rounded-lg border border-hairline dark:border-dark-hairline text-text dark:text-[#E8E6DC] hover:bg-hairline/30 dark:hover:bg-dark-hairline/30 focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <Database size={16} strokeWidth={1.5} />
            Backup
          </button>
          <button
            type="button"
            onClick={handleRestore}
            className="flex-1 flex items-center justify-center gap-2 h-10 text-sm rounded-lg border border-hairline dark:border-dark-hairline text-text dark:text-[#E8E6DC] hover:bg-hairline/30 dark:hover:bg-dark-hairline/30 focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <Upload size={16} strokeWidth={1.5} />
            Restore
          </button>
        </div>
      </div>
    </div>
  );
}
