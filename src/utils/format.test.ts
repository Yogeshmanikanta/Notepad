import { describe, it, expect } from 'vitest';
import { formatINR, formatDate, getToday, groupEntriesByDate, sumEntries } from '../utils/format';
import type { Entry } from '../db/schema';

describe('formatINR', () => {
  it('formats small numbers', () => {
    expect(formatINR(100)).toBe('₹100');
  });

  it('formats with Indian grouping', () => {
    expect(formatINR(123456)).toBe('₹1,23,456');
  });

  it('formats lakhs', () => {
    expect(formatINR(1500000)).toBe('₹15,00,000');
  });

  it('formats zero', () => {
    expect(formatINR(0)).toBe('₹0');
  });

  it('formats decimals', () => {
    expect(formatINR(99.5)).toBe('₹99.5');
  });

  it('formats negative amounts cleanly', () => {
    expect(formatINR(-250)).toBe('-₹250');
  });
});

describe('formatDate', () => {
  it('formats a date string', () => {
    const result = formatDate('2026-11-29');
    // Should contain day name and date
    expect(result).toContain('29');
    expect(result).toContain('Nov');
  });
});

describe('getToday', () => {
  it('returns YYYY-MM-DD format', () => {
    const today = getToday();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('sumEntries', () => {
  it('sums entry amounts', () => {
    const entries = [
      { amount: 100 },
      { amount: 200 },
      { amount: 50 },
    ] as Entry[];
    expect(sumEntries(entries)).toBe(350);
  });

  it('returns 0 for empty array', () => {
    expect(sumEntries([])).toBe(0);
  });
});

describe('groupEntriesByDate', () => {
  it('groups entries by date', () => {
    const entries: Entry[] = [
      { id: 1, name: 'A', amount: 100, category: 'other', paymentMode: 'UPI', date: '2026-11-29', status: 'paid', createdAt: 1, updatedAt: 1 },
      { id: 2, name: 'B', amount: 200, category: 'other', paymentMode: 'Cash', date: '2026-11-29', status: 'paid', createdAt: 2, updatedAt: 2 },
      { id: 3, name: 'C', amount: 50, category: 'other', paymentMode: 'UPI', date: '2026-11-28', status: 'paid', createdAt: 3, updatedAt: 3 },
    ];
    const grouped = groupEntriesByDate(entries);
    expect(grouped.size).toBe(2);
    expect(grouped.get('2026-11-29')?.length).toBe(2);
    expect(grouped.get('2026-11-28')?.length).toBe(1);
  });
});
