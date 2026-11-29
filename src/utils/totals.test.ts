import { describe, it, expect } from 'vitest';
import { sumEntries } from './format';
import type { Entry } from '../db/schema';

describe('Totals and Budget Calculations', () => {
  it('correctly calculates total expenses across categories', () => {
    const entries: Partial<Entry>[] = [
      { amount: 1500, category: 'groceries' },
      { amount: 200, category: 'transport' },
      { amount: 50, category: 'chai-snacks' },
      { amount: 1250, category: 'shopping' },
    ];
    const total = sumEntries(entries as Entry[]);
    expect(total).toBe(3000);
  });

  it('determines budget threshold states at 80% and 100%', () => {
    const budget = 10000;

    const underBudget = 7500;
    const warningBudget = 8000;
    const overBudget = 10500;

    const getStatus = (spent: number, b: number) => {
      const pct = (spent / b) * 100;
      if (pct >= 100) return 'over';
      if (pct >= 80) return 'warning';
      return 'normal';
    };

    expect(getStatus(underBudget, budget)).toBe('normal');
    expect(getStatus(warningBudget, budget)).toBe('warning');
    expect(getStatus(overBudget, budget)).toBe('over');
  });

  it('calculates category totals correctly', () => {
    const entries: Partial<Entry>[] = [
      { amount: 500, category: 'groceries' },
      { amount: 300, category: 'groceries' },
      { amount: 150, category: 'transport' },
    ];

    const categoryMap = new Map<string, number>();
    for (const e of entries) {
      categoryMap.set(e.category!, (categoryMap.get(e.category!) ?? 0) + e.amount!);
    }

    expect(categoryMap.get('groceries')).toBe(800);
    expect(categoryMap.get('transport')).toBe(150);
  });
});
