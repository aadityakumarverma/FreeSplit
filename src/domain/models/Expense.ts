import { CurrencyCode, SyncStatus } from './Group';

export type SplitType = 'EQUAL' | 'EXACT' | 'PERCENTAGE' | 'SHARES';

export type ExpenseCategory =
  | 'FOOD'
  | 'DRINKS'
  | 'GROCERIES'
  | 'SHOPPING'
  | 'ENTERTAINMENT'
  | 'TRAVEL'
  | 'SERVICES'
  | 'RENT'
  | 'UTILITIES'
  | 'GENERAL';

export interface CategoryInfo {
  type: ExpenseCategory;
  label: string;
  icon: string;
  color: string;
}

export const EXPENSE_CATEGORIES: Record<ExpenseCategory, CategoryInfo> = {
  FOOD: { type: 'FOOD', label: 'Food & Dining', icon: 'food', color: '#FF9500' },
  DRINKS: { type: 'DRINKS', label: 'Drinks & Cafe', icon: 'drinks', color: '#AF52DE' },
  GROCERIES: { type: 'GROCERIES', label: 'Groceries', icon: 'groceries', color: '#34C759' },
  SHOPPING: { type: 'SHOPPING', label: 'Shopping', icon: 'shopping', color: '#FF2D55' },
  ENTERTAINMENT: { type: 'ENTERTAINMENT', label: 'Entertainment', icon: 'entertainment', color: '#5856D6' },
  TRAVEL: { type: 'TRAVEL', label: 'Travel & Transport', icon: 'travel', color: '#00D9FF' },
  SERVICES: { type: 'SERVICES', label: 'Services', icon: 'services', color: '#FFCC00' },
  RENT: { type: 'RENT', label: 'Rent & Living', icon: 'rent', color: '#007AFF' },
  UTILITIES: { type: 'UTILITIES', label: 'Bills & Utilities', icon: 'utilities', color: '#FF3B30' },
  GENERAL: { type: 'GENERAL', label: 'General Expense', icon: 'general', color: '#8E8E93' },
};

export interface ExpenseSplit {
  memberId: string;
  memberName: string;
  amount: number; // Resolved currency amount this member owes
  percentage?: number; // Optional percentage if splitType is PERCENTAGE
  shares?: number; // Optional shares count if splitType is SHARES
  exactAmount?: number; // Optional exact amount if splitType is EXACT
}

export interface Expense {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  currency: CurrencyCode;
  currencySymbol: string;
  category: ExpenseCategory;
  paidById: string;
  paidByName: string;
  splitType: SplitType;
  splits: ExpenseSplit[];
  date: string; // ISO date string
  notes?: string;
  createdAt: string;
  updatedAt: string;
  clientId?: string;
  syncStatus?: SyncStatus;
}

export interface CreateExpenseDto {
  groupId: string;
  title: string;
  amount: number;
  currency: CurrencyCode;
  category: ExpenseCategory;
  paidById: string;
  paidByName: string;
  splitType: SplitType;
  splits: ExpenseSplit[];
  date?: string;
  notes?: string;
}

export type PaymentMethod = 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'OTHER';

export interface Settlement {
  id: string;
  groupId: string;
  fromMemberId: string;
  fromMemberName: string;
  toMemberId: string;
  toMemberName: string;
  amount: number;
  currency: CurrencyCode;
  currencySymbol: string;
  date: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt: string;
  clientId?: string;
  syncStatus?: SyncStatus;
}

export interface CreateSettlementDto {
  groupId: string;
  fromMemberId: string;
  fromMemberName: string;
  toMemberId: string;
  toMemberName: string;
  amount: number;
  currency: CurrencyCode;
  paymentMethod?: PaymentMethod;
  date?: string;
  notes?: string;
}

export interface DebtRelation {
  fromMemberId: string;
  fromMemberName: string;
  toMemberId: string;
  toMemberName: string;
  amount: number;
}
