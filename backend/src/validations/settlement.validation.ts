import { z } from 'zod';
import { CURRENCIES, PAYMENT_METHODS } from '../constants';

export const createSettlementSchema = z.object({
  body: z.object({
    groupId: z.string().min(1, 'Group ID is required'),
    fromMemberId: z.string().optional(),
    fromMemberName: z.string().optional(),
    toMemberId: z.string().min(1, 'Payee user ID is required'),
    toMemberName: z.string().min(1, 'Payee name is required'),
    amount: z.number().positive('Settlement amount must be positive'),
    currency: z.enum(CURRENCIES).default('INR'),
    paymentMethod: z.enum(PAYMENT_METHODS).default('UPI'),
    date: z.string().optional(),
    notes: z.string().optional(),
    clientId: z.string().optional(),
  }),
});
