export const BRAND_NAME = 'NytLabs';
export const APP_NAME = 'NytLabs Ledger';
export const CURRENCY_SYMBOL = '₹';
export const CURRENCY_LOCALE = 'en-IN';
export const DEFAULT_BUDGET = 30000;

export interface Category {
  id: string;
  name: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { id: 'groceries', name: 'Groceries', color: '#4A9B5F' },
  { id: 'chai-snacks', name: 'Chai and Snacks', color: '#D4914D' },
  { id: 'transport', name: 'Transport/Fuel', color: '#5B8FC7' },
  { id: 'rent', name: 'Rent', color: '#8B6DB5' },
  { id: 'electricity', name: 'Electricity', color: '#C9A93E' },
  { id: 'recharge', name: 'Recharge', color: '#45A1A1' },
  { id: 'emi', name: 'EMI', color: '#C75C5C' },
  { id: 'medical', name: 'Medical', color: '#D46A88' },
  { id: 'shopping', name: 'Shopping', color: '#7B8EC9' },
  { id: 'other', name: 'Other', color: '#8B8B8B' },
];

export const PAYMENT_MODES = ['UPI', 'Cash', 'Card'] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

export interface QuickTemplate {
  name: string;
  amount: number;
  category: string;
  paymentMode: PaymentMode;
}

export const DEFAULT_TEMPLATES: QuickTemplate[] = [
  { name: 'Chai', amount: 20, category: 'chai-snacks', paymentMode: 'UPI' },
  { name: 'Coffee', amount: 40, category: 'chai-snacks', paymentMode: 'UPI' },
  { name: 'Auto', amount: 50, category: 'transport', paymentMode: 'UPI' },
  { name: 'Lunch', amount: 120, category: 'chai-snacks', paymentMode: 'UPI' },
  { name: 'Groceries', amount: 350, category: 'groceries', paymentMode: 'UPI' },
  { name: 'Petrol', amount: 200, category: 'transport', paymentMode: 'UPI' },
];

export function getCategoryById(id: string): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}
