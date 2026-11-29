import { useEffect, useCallback } from 'react';
import { db } from '../db/database';
import type { RecurringBill } from '../db/schema';
import { useLiveQuery } from 'dexie-react-hooks';
import { getToday, getCurrentMonth } from '../utils/format';
import { useStore } from '../store/useStore';

export function useRecurring() {
  const addEntry = useStore((s) => s.addEntry);

  const bills = useLiveQuery(() => db.recurring.toArray(), []);

  const checkAndAddDue = useCallback(async () => {
    const currentMonth = getCurrentMonth();
    const today = getToday();
    const currentDay = new Date().getDate();
    const allBills = await db.recurring.where('isActive').equals(1).toArray();

    for (const bill of allBills) {
      if (bill.lastAddedMonth === currentMonth) continue;
      if (bill.dueDay > currentDay) continue;

      const dateStr = `${currentMonth}-${String(bill.dueDay).padStart(2, '0')}`;
      await addEntry({
        name: bill.name,
        amount: bill.amount,
        category: bill.category,
        paymentMode: bill.paymentMode,
        date: dateStr <= today ? dateStr : today,
        status: 'pending',
        isRecurring: true,
        recurringId: bill.id,
      });

      await db.recurring.update(bill.id!, { lastAddedMonth: currentMonth });
    }
  }, [addEntry]);

  useEffect(() => {
    checkAndAddDue();
  }, [checkAndAddDue]);

  const addBill = async (bill: Omit<RecurringBill, 'id'>) => {
    await db.recurring.add(bill);
  };

  const updateBill = async (id: number, updates: Partial<RecurringBill>) => {
    await db.recurring.update(id, updates);
  };

  const deleteBill = async (id: number) => {
    await db.recurring.delete(id);
  };

  return {
    bills: bills ?? [],
    addBill,
    updateBill,
    deleteBill,
  };
}
