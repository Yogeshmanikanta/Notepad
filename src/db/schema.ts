import type { PaymentMode } from '../utils/constants';

export interface Entry {
  id?: number;
  name: string;
  amount: number;
  category: string;
  paymentMode: PaymentMode;
  date: string;
  status: 'paid' | 'pending';
  receiptPhoto?: string;
  isRecurring?: boolean;
  recurringId?: number;
  createdAt: number;
  updatedAt: number;
}

export interface RecurringBill {
  id?: number;
  name: string;
  amount: number;
  category: string;
  paymentMode: PaymentMode;
  dueDay: number;
  isActive: boolean;
  lastAddedMonth?: string;
}

export interface AppSettings {
  id: number;
  theme: 'light' | 'dark' | 'system';
  monthlyBudget: number;
  pinEnabled: boolean;
  pin?: string;
  lastBackup?: number;
  backupReminder: boolean;
}

export interface ExportOptions {
  startDate: string;
  endDate: string;
  categories: string[];
  columns: string[];
  format: 'pdf' | 'excel' | 'csv';
}
