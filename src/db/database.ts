import Dexie, { type Table } from 'dexie';
import type { Entry, RecurringBill, AppSettings } from './schema';

export class LedgerDB extends Dexie {
  entries!: Table<Entry, number>;
  recurring!: Table<RecurringBill, number>;
  settings!: Table<AppSettings, number>;

  constructor() {
    super('nytlabs-ledger');
    this.version(1).stores({
      entries: '++id, date, category, status, name, createdAt',
      recurring: '++id, name, isActive',
      settings: 'id',
    });
  }
}

export const db = new LedgerDB();

export async function initializeSettings(): Promise<AppSettings> {
  const existing = await db.settings.get(1);
  if (existing) return existing;

  const defaults: AppSettings = {
    id: 1,
    theme: 'system',
    monthlyBudget: 30000,
    pinEnabled: false,
    backupReminder: true,
  };
  await db.settings.put(defaults);
  return defaults;
}
