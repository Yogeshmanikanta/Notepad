import { db } from '../db/database';
import type { Entry, RecurringBill, AppSettings } from '../db/schema';

interface BackupData {
  version: 1;
  timestamp: number;
  entries: Entry[];
  recurring: RecurringBill[];
  settings: AppSettings | null;
}

export async function exportBackup(): Promise<string> {
  const entries = await db.entries.toArray();
  const recurring = await db.recurring.toArray();
  const settings = await db.settings.get(1) ?? null;

  const data: BackupData = {
    version: 1,
    timestamp: Date.now(),
    entries,
    recurring,
    settings,
  };

  return JSON.stringify(data, null, 2);
}

export async function importBackup(json: string): Promise<void> {
  const data: BackupData = JSON.parse(json);

  if (!data.version || !data.entries || !Array.isArray(data.entries)) {
    throw new Error('Invalid backup file');
  }

  // Clear existing data
  await db.entries.clear();
  await db.recurring.clear();

  // Import entries
  if (data.entries.length > 0) {
    await db.entries.bulkAdd(data.entries.map(e => {
      const { id, ...rest } = e;
      return rest as Entry;
    }));
  }

  // Import recurring
  if (data.recurring?.length) {
    await db.recurring.bulkAdd(data.recurring.map(r => {
      const { id, ...rest } = r;
      return rest as RecurringBill;
    }));
  }

  // Import settings
  if (data.settings) {
    await db.settings.put({ ...data.settings, id: 1 });
  }
}
