import { useState, useCallback, useEffect } from 'react';
import { Copy, Filter, Sparkles, Database, X } from 'lucide-react';
import { useEntries } from '../hooks/useEntries';
import { useStore } from '../store/useStore';
import { useRecurring } from '../hooks/useRecurring';
import { getToday, getDateDaysAgo, formatINR } from '../utils/format';
import { DEFAULT_TEMPLATES, type QuickTemplate } from '../utils/constants';
import type { Entry } from '../db/schema';
import DateGroup from '../components/DateGroup';
import QuickEntryBar from '../components/QuickEntryBar';
import EntryEditor from '../components/EntryEditor';
import Calculator from '../components/Calculator';
import BudgetBar from '../components/BudgetBar';
import SearchBar from '../components/SearchBar';
import UndoSnackbar from '../components/UndoSnackbar';
import EmptyState from '../components/EmptyState';
import { db } from '../db/database';

export default function NotesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [amountRange, setAmountRange] = useState<{ min?: number; max?: number }>({});
  const [dateRange, setDateRange] = useState<{ start?: string; end?: string }>({});
  const [showCalc, setShowCalc] = useState(false);
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  const [deletedEntry, setDeletedEntry] = useState<Entry | null>(null);
  const [newEntryId, setNewEntryId] = useState<number | undefined>();
  const [amountFromCalc, setAmountFromCalc] = useState<number | null>(null);
  const [showBackupAlert, setShowBackupAlert] = useState(false);

  const { entries, grouped, total, currentMonthTotal, isLoading } = useEntries({
    search: searchQuery,
    category: categoryFilter,
    status: statusFilter,
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  // Filter entries by amount range in memory if specified
  const filteredGrouped = useCallback(() => {
    if (amountRange.min === undefined && amountRange.max === undefined) {
      return grouped;
    }
    const filteredMap = new Map<string, Entry[]>();
    for (const [date, list] of grouped.entries()) {
      const filtered = list.filter((e) => {
        if (amountRange.min !== undefined && e.amount < amountRange.min) return false;
        if (amountRange.max !== undefined && e.amount > amountRange.max) return false;
        return true;
      });
      if (filtered.length > 0) {
        filteredMap.set(date, filtered);
      }
    }
    return filteredMap;
  }, [grouped, amountRange])();

  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const updateEntry = useStore((s) => s.updateEntry);
  const deleteEntry = useStore((s) => s.deleteEntry);
  const restoreEntry = useStore((s) => s.restoreEntry);
  const addEntry = useStore((s) => s.addEntry);

  // Initialize recurring bills check
  useRecurring();

  // Check backup reminder (weekly: 7 days)
  useEffect(() => {
    if (settings?.backupReminder) {
      const last = settings.lastBackup ?? 0;
      const oneWeek = 7 * 24 * 60 * 60 * 1000;
      if (Date.now() - last > oneWeek) {
        setShowBackupAlert(true);
      }
    }
  }, [settings]);

  // Desktop Ctrl+K or Cmd+K shortcut for calculator
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCalc((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleEdit = useCallback((entry: Entry) => {
    setEditingEntry(entry);
  }, []);

  const handleDelete = useCallback(async (entry: Entry) => {
    const deleted = await deleteEntry(entry.id!);
    if (deleted) {
      setDeletedEntry(deleted);
    }
  }, [deleteEntry]);

  const handleSave = useCallback(async (id: number, updates: Partial<Entry>) => {
    await updateEntry(id, updates);
  }, [updateEntry]);

  const handleUndo = useCallback(async () => {
    if (deletedEntry) {
      await restoreEntry(deletedEntry);
      setDeletedEntry(null);
    }
  }, [deletedEntry, restoreEntry]);

  const handleCalcResult = useCallback((value: number) => {
    setAmountFromCalc(value);
  }, []);

  const handleEntryAdded = useCallback((id: number) => {
    setNewEntryId(id);
    setTimeout(() => setNewEntryId(undefined), 500);
  }, []);

  const handleCopyYesterday = useCallback(async () => {
    const yesterday = getDateDaysAgo(1);
    const today = getToday();
    const yesterdayEntries = await db.entries.where('date').equals(yesterday).toArray();

    for (const e of yesterdayEntries) {
      await addEntry({
        name: e.name,
        amount: e.amount,
        category: e.category,
        paymentMode: e.paymentMode,
        date: today,
        status: 'paid',
      });
    }
  }, [addEntry]);

  const handleAddTemplate = useCallback(async (tmpl: QuickTemplate) => {
    const id = await addEntry({
      name: tmpl.name,
      amount: tmpl.amount,
      category: tmpl.category,
      paymentMode: tmpl.paymentMode,
      date: getToday(),
      status: 'paid',
    });
    handleEntryAdded(id);
  }, [addEntry, handleEntryAdded]);

  const handleTriggerBackup = useCallback(async () => {
    try {
      const { exportBackup } = await import('../exporters/backup');
      const json = await exportBackup();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nytlabs-ledger-backup-${getToday()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      await updateSettings({ lastBackup: Date.now() });
      setShowBackupAlert(false);
    } catch (err) {
      console.error(err);
    }
  }, [updateSettings]);

  const budget = settings?.monthlyBudget ?? 30000;

  return (
    <div className="flex flex-col min-h-screen pb-[108px]">
      {/* Weekly backup banner if due */}
      {showBackupAlert && (
        <div className="mx-4 mt-2 px-3 py-2 rounded-lg bg-surface dark:bg-dark-surface border border-hairline dark:border-dark-hairline flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-muted dark:text-[#8B8A83]">
            <Database size={15} strokeWidth={1.5} className="text-accent" />
            <span>Weekly backup reminder</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTriggerBackup}
              className="text-accent font-medium hover:underline focus:outline-none"
            >
              Backup now
            </button>
            <button
              type="button"
              onClick={() => setShowBackupAlert(false)}
              className="text-muted hover:text-text focus:outline-none"
              aria-label="Dismiss backup reminder"
            >
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}

      {/* Budget bar */}
      <BudgetBar spent={currentMonthTotal} budget={budget} />

      {/* Search and filters */}
      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        amountRange={amountRange}
        onAmountRangeChange={setAmountRange}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
      />

      {/* Action Toolbar */}
      <div className="flex items-center gap-2 px-4 pb-2">
        <button
          type="button"
          onClick={handleCopyYesterday}
          className="flex items-center gap-1 h-7 px-2.5 text-xs text-muted dark:text-[#8B8A83] border border-hairline dark:border-dark-hairline rounded-md hover:bg-hairline/30 dark:hover:bg-dark-hairline/30 focus:outline-none focus:ring-2 focus:ring-accent transition-colors duration-150"
        >
          <Copy size={13} strokeWidth={1.5} />
          Copy yesterday
        </button>
        {statusFilter !== 'pending' ? (
          <button
            type="button"
            onClick={() => setStatusFilter('pending')}
            className="flex items-center gap-1 h-7 px-2.5 text-xs text-muted dark:text-[#8B8A83] border border-hairline dark:border-dark-hairline rounded-md hover:bg-hairline/30 dark:hover:bg-dark-hairline/30 focus:outline-none focus:ring-2 focus:ring-accent transition-colors duration-150"
          >
            <Filter size={13} strokeWidth={1.5} />
            Pending view
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className="flex items-center gap-1 h-7 px-2.5 text-xs text-accent border border-accent rounded-md bg-accent/5 hover:bg-accent/10 focus:outline-none focus:ring-2 focus:ring-accent transition-colors duration-150"
          >
            <Filter size={13} strokeWidth={1.5} />
            Pending (active)
          </button>
        )}
      </div>

      {/* Quick-add templates pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 px-4 no-scrollbar">
        <span className="text-[11px] text-muted dark:text-[#8B8A83] flex-shrink-0">
          Quick add:
        </span>
        {DEFAULT_TEMPLATES.map((tmpl) => (
          <button
            key={tmpl.name}
            type="button"
            onClick={() => handleAddTemplate(tmpl)}
            className="flex-shrink-0 h-6 px-2 text-[11px] font-medium text-muted dark:text-[#8B8A83] bg-surface dark:bg-dark-surface border border-hairline dark:border-dark-hairline rounded hover:text-accent hover:border-accent/40 active:bg-hairline/30 transition-colors duration-150"
          >
            + {tmpl.name} {formatINR(tmpl.amount)}
          </button>
        ))}
      </div>

      {/* Entry list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <span className="text-sm text-muted">Loading...</span>
        </div>
      ) : filteredGrouped.size === 0 ? (
        <EmptyState />
      ) : (
        <div>
          {Array.from(filteredGrouped.entries()).map(([date, dateEntries]) => (
            <DateGroup
              key={date}
              date={date}
              entries={dateEntries}
              onEdit={handleEdit}
              onDelete={handleDelete}
              newEntryId={newEntryId}
            />
          ))}
        </div>
      )}

      {/* Quick entry bar */}
      <QuickEntryBar
        onOpenCalculator={() => setShowCalc(true)}
        onEntryAdded={handleEntryAdded}
        incomingAmount={amountFromCalc}
        onIncomingAmountConsumed={() => setAmountFromCalc(null)}
      />

      {/* Calculator */}
      <Calculator
        isOpen={showCalc}
        onClose={() => setShowCalc(false)}
        onUseResult={handleCalcResult}
      />

      {/* Entry editor */}
      <EntryEditor
        entry={editingEntry}
        onSave={handleSave}
        onDelete={(id) => { deleteEntry(id); setEditingEntry(null); }}
        onClose={() => setEditingEntry(null)}
      />

      {/* Undo snackbar */}
      <UndoSnackbar entry={deletedEntry} onUndo={handleUndo} />
    </div>
  );
}
