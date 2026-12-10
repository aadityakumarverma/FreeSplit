import { z } from 'zod';
import { CURRENCIES, EXPENSE_CATEGORIES, SPLIT_TYPES } from '../constants';

export const createExpenseSchema = z.object({
  body: z.object({
    groupId: z.string().min(1, 'Group ID is required'),
    title: z.string().min(1, 'Title is required').trim(),
    amount: z.number().positive('Amount must be positive'),
    currency: z.enum(CURRENCIES).default('INR'),
    category: z.enum(EXPENSE_CATEGORIES).default('GENERAL'),
    paidById: z.string().optional(),
    paidByName: z.string().optional(),
    splitType: z.enum(SPLIT_TYPES).default('EQUAL'),
    splits: z
      .array(
        z.object({
          memberId: z.string().min(1, 'Split member ID is required'),
          memberName: z.string().min(1, 'Split member name is required'),
          amount: z.number().min(0, 'Split amount cannot be negative'),
          percentage: z.number().optional(),
          shares: z.number().optional(),
          exactAmount: z.number().optional(),
        })
      )
      .min(1, 'At least one split member is required'),
    date: z.string().optional(),
    notes: z.string().optional(),
    clientId: z.string().optional(),
  }),
});
