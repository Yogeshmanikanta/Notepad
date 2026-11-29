import { create } from 'zustand';
import { db, initializeSettings } from '../db/database';
import type { Entry, AppSettings } from '../db/schema';
import { getToday, getMonthStart } from '../utils/format';
import type { PaymentMode } from '../utils/constants';

interface StoreState {
  entries: Entry[];
  settings: AppSettings | null;
  searchQuery: string;
  categoryFilter: string | null;
  statusFilter: 'all' | 'paid' | 'pending';
  isLoading: boolean;

  // Computed
  currentMonthTotal: number;
  budgetPercentage: number;

  // Actions
  loadEntries: () => Promise<void>;
  loadSettings: () => Promise<void>;
  addEntry: (entry: Omit<Entry, 'id' | 'createdAt' | 'updatedAt'>) => Promise<number>;
  updateEntry: (id: number, updates: Partial<Entry>) => Promise<void>;
  deleteEntry: (id: number) => Promise<Entry | undefined>;
  restoreEntry: (entry: Entry) => Promise<void>;
  setSearchQuery: (q: string) => void;
  setCategoryFilter: (c: string | null) => void;
  setStatusFilter: (s: 'all' | 'paid' | 'pending') => void;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  getFilteredEntries: () => Entry[];
  getAutocompleteNames: () => string[];
  getLastEntryByName: (name: string) => Promise<Entry | undefined>;
}

export const useStore = create<StoreState>((set, get) => ({
  entries: [],
  settings: null,
  searchQuery: '',
  categoryFilter: null,
  statusFilter: 'all',
  isLoading: true,
  currentMonthTotal: 0,
  budgetPercentage: 0,

  loadEntries: async () => {
    const entries = await db.entries.orderBy('createdAt').reverse().toArray();
    const monthStart = getMonthStart();
    const monthEntries = entries.filter((e) => e.date >= monthStart);
    const monthTotal = monthEntries.reduce((s, e) => s + e.amount, 0);
    const budget = get().settings?.monthlyBudget ?? 30000;

    set({
      entries,
      currentMonthTotal: monthTotal,
      budgetPercentage: Math.min((monthTotal / budget) * 100, 150),
      isLoading: false,
    });
  },

  loadSettings: async () => {
    const settings = await initializeSettings();
    set({ settings });
  },

  addEntry: async (entry) => {
    const now = Date.now();
    const id = await db.entries.add({
      ...entry,
      createdAt: now,
      updatedAt: now,
    });
    await get().loadEntries();
    return id;
  },

  updateEntry: async (id, updates) => {
    await db.entries.update(id, { ...updates, updatedAt: Date.now() });
    await get().loadEntries();
  },

  deleteEntry: async (id) => {
    const entry = await db.entries.get(id);
    await db.entries.delete(id);
    await get().loadEntries();
    return entry;
  },

  restoreEntry: async (entry) => {
    await db.entries.add(entry);
    await get().loadEntries();
  },

  setSearchQuery: (q) => set({ searchQuery: q }),
  setCategoryFilter: (c) => set({ categoryFilter: c }),
  setStatusFilter: (s) => set({ statusFilter: s }),

  updateSettings: async (updates) => {
    let current = get().settings;
    if (!current) {
      current = await initializeSettings();
    }
    const updated = { ...current, ...updates };
    await db.settings.put(updated);
    set({ settings: updated });
    if (updates.theme) {
      localStorage.setItem('nytlabs_theme', updates.theme);
    }
    if (updates.monthlyBudget !== undefined) {
      await get().loadEntries();
    }
  },

  getFilteredEntries: () => {
    const { entries, searchQuery, categoryFilter, statusFilter } = get();
    let filtered = entries;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.paymentMode.toLowerCase().includes(q)
      );
    }

    if (categoryFilter) {
      filtered = filtered.filter((e) => e.category === categoryFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((e) => e.status === statusFilter);
    }

    return filtered;
  },

  getAutocompleteNames: () => {
    const { entries } = get();
    const seen = new Set<string>();
    const names: string[] = [];
    for (const e of entries) {
      const lower = e.name.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        names.push(e.name);
        if (names.length >= 50) break;
      }
    }
    return names;
  },

  getLastEntryByName: async (name: string) => {
    return db.entries
      .where('name')
      .equalsIgnoreCase(name)
      .reverse()
      .sortBy('createdAt')
      .then((arr) => arr[0]);
  },
}));
