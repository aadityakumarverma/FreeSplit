import { Types } from 'mongoose';
import { Expense, IExpense } from '../models/Expense';
import { Group } from '../models/Group';
import { User } from '../models/User';
import { NotificationService } from './NotificationService';
import { ApiError } from '../utils/ApiError';
import { CURRENCY_SYMBOLS, CurrencyCode } from '../constants';

export class ExpenseService {
  /**
   * Create an expense and notify fellow group members via FCM
   */
  static async createExpense(userId: string, data: any): Promise<IExpense> {
    const group = await Group.findById(data.groupId);
    if (!group) throw ApiError.notFound('Group not found');

    if (data.clientId) {
      const existing = await Expense.findOne({ groupId: group._id, clientId: data.clientId });
      if (existing) return existing;
    }

    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found');

    // Verify member permissions
    const isMember = group.members.some((m) => m.userId.toString() === userId);
    if (!isMember) throw ApiError.forbidden('You are not a member of this group');

    // Resolve payer: allow specifying a group member as payer, otherwise default to authenticated user
    let resolvedPaidById: Types.ObjectId = user._id;
    let resolvedPaidByName: string = user.name;
    if (data.paidById) {
      const payerMember = group.members.find(
        (m) => m.userId.toString() === data.paidById.toString()
      );
      if (payerMember) {
        resolvedPaidById = payerMember.userId;
        resolvedPaidByName = data.paidByName || payerMember.name;
      }
    }

    // Split amount validation
    const totalSplitAmount = data.splits.reduce((acc: number, curr: any) => acc + curr.amount, 0);
    const diff = Math.abs(totalSplitAmount - data.amount);
    if (diff > 0.05) {
      throw ApiError.badRequest(
        `Total of splits (${totalSplitAmount}) does not match expense amount (${data.amount})`
      );
    }

    const currency: CurrencyCode = data.currency || group.currency || 'INR';
    const currencySymbol = CURRENCY_SYMBOLS[currency] || '₹';

    const expense = await Expense.create({
      groupId: group._id,
      title: data.title,
      amount: data.amount,
      currency,
      currencySymbol,
      category: data.category || 'GENERAL',
      paidById: resolvedPaidById,
      paidByName: resolvedPaidByName,
      splitType: data.splitType || 'EQUAL',
      splits: data.splits,
      date: data.date ? new Date(data.date) : new Date(),
      notes: data.notes,
      clientId: data.clientId,
    });

    // Send FCM push notifications to other group members asynchronously
    const recipientUserIds = group.members
      .map((m) => m.userId.toString())
      .filter((id) => id !== userId);

    NotificationService.sendMulticast({
      recipientUserIds,
      title: `New Expense in ${group.name}`,
      body: `${user.name} added "${expense.title}" (${currencySymbol}${expense.amount})`,
      data: {
        type: 'EXPENSE_ADDED',
        groupId: group._id.toString(),
        expenseId: expense._id.toString(),
      },
    }).catch((err) => console.error('Failed to dispatch expense push notification:', err));

    return expense;
  }

  /**
   * Get all expenses for a group
   */
  static async getGroupExpenses(groupId: string, userId: string) {
    const group = await Group.findById(groupId).lean();
    if (!group) throw ApiError.notFound('Group not found');

    const isMember = group.members.some((m) => m.userId.toString() === userId);
    if (!isMember) throw ApiError.forbidden('You do not have access to this group');

    const expenses = await Expense.find({ groupId })
      .sort({ date: -1, createdAt: -1 })
      .lean();

    return expenses;
  }

  /**
   * Delete an expense
   */
  static async deleteExpense(expenseId: string, userId: string) {
    const expense = await Expense.findById(expenseId);
    if (!expense) throw ApiError.notFound('Expense not found');

    const group = await Group.findById(expense.groupId);
    if (!group) throw ApiError.notFound('Group not found');

    const isPayer = expense.paidById.toString() === userId;
    const isOwner = group.ownerId.toString() === userId;

    if (!isPayer && !isOwner) {
      throw ApiError.forbidden('Only the person who paid or group owner can delete this expense');
    }

    await expense.deleteOne();
    return { id: expenseId };
  }
}
