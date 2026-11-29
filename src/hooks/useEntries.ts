import { useEffect, useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { Entry } from '../db/schema';
import { groupEntriesByDate, getMonthStart } from '../utils/format';

export function useEntries(filters?: {
  search?: string;
  category?: string | null;
  status?: 'all' | 'paid' | 'pending';
  startDate?: string;
  endDate?: string;
}) {
  const entries = useLiveQuery(async () => {
    let collection = db.entries.orderBy('date').reverse();
    const arr = await collection.toArray();
    return arr;
  }, []);

  const filtered = useMemo(() => {
    if (!entries) return [];
    let result = entries;

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
      );
    }

    if (filters?.category) {
      result = result.filter((e) => e.category === filters.category);
    }

    if (filters?.status && filters.status !== 'all') {
      result = result.filter((e) => e.status === filters.status);
    }

    if (filters?.startDate) {
      result = result.filter((e) => e.date >= filters.startDate!);
    }

    if (filters?.endDate) {
      result = result.filter((e) => e.date <= filters.endDate!);
    }

    return result;
  }, [entries, filters?.search, filters?.category, filters?.status, filters?.startDate, filters?.endDate]);

  const grouped = useMemo(() => groupEntriesByDate(filtered), [filtered]);

  const total = useMemo(
    () => filtered.reduce((s, e) => s + e.amount, 0),
    [filtered]
  );

  const monthStart = getMonthStart();
  const currentMonthTotal = useMemo(
    () =>
      (entries ?? [])
        .filter((e) => e.date >= monthStart)
        .reduce((s, e) => s + e.amount, 0),
    [entries, monthStart]
  );

  return {
    entries: filtered,
    grouped,
    total,
    currentMonthTotal,
    isLoading: entries === undefined,
  };
}
