export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED'] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];

export const SPLIT_TYPES = ['EQUAL', 'EXACT', 'PERCENTAGE', 'SHARES'] as const;
export type SplitType = (typeof SPLIT_TYPES)[number];

export const EXPENSE_CATEGORIES = [
  'FOOD',
  'DRINKS',
  'GROCERIES',
  'SHOPPING',
  'ENTERTAINMENT',
  'TRAVEL',
  'SERVICES',
  'RENT',
  'UTILITIES',
  'GENERAL',
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const GROUP_TYPES = [
  'TRIP',
  'HOME',
  'COUPLE',
  'FRIENDS',
  'FAMILY',
  'OFFICE',
  'OTHER',
] as const;
export type GroupType = (typeof GROUP_TYPES)[number];

export const PAYMENT_METHODS = ['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const MEMBER_ROLES = ['OWNER', 'ADMIN', 'MEMBER'] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AED: 'د.إ',
};
