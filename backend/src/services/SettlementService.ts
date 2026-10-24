import { Settlement, ISettlement } from '../models/Settlement';
import { Group } from '../models/Group';
import { User } from '../models/User';
import { NotificationService } from './NotificationService';
import { ApiError } from '../utils/ApiError';
import { CURRENCY_SYMBOLS, CurrencyCode } from '../constants';

export class SettlementService {
  /**
   * Record a debt payment settlement and notify the recipient via FCM
   */
  static async createSettlement(fromUserId: string, data: any): Promise<ISettlement> {
    const group = await Group.findById(data.groupId);
    if (!group) throw ApiError.notFound('Group not found');

    const fromUser = await User.findById(fromUserId);
    if (!fromUser) throw ApiError.notFound('Payer not found');

    const toUser = await User.findById(data.toMemberId);
    if (!toUser) throw ApiError.notFound('Payee user not found');

    const currency: CurrencyCode = data.currency || group.currency || 'INR';
    const currencySymbol = CURRENCY_SYMBOLS[currency] || '₹';

    const settlement = await Settlement.create({
      groupId: group._id,
      fromMemberId: fromUser._id,
      fromMemberName: fromUser.name,
      toMemberId: toUser._id,
      toMemberName: toUser.name,
      amount: data.amount,
      currency,
      currencySymbol,
      date: data.date ? new Date(data.date) : new Date(),
      paymentMethod: data.paymentMethod || 'UPI',
      notes: data.notes,
    });

    // Notify payee via FCM push
    NotificationService.sendMulticast({
      recipientUserIds: [toUser._id.toString()],
      title: 'Settlement Received! 🎉',
      body: `${fromUser.name} paid you ${currencySymbol}${settlement.amount} via ${settlement.paymentMethod}`,
      data: {
        type: 'SETTLEMENT_RECORDED',
        groupId: group._id.toString(),
        settlementId: settlement._id.toString(),
      },
    }).catch((err) => console.error('Failed to dispatch settlement push notification:', err));

    return settlement;
  }

  /**
   * Get all settlements for a group
   */
  static async getGroupSettlements(groupId: string, userId: string) {
    const group = await Group.findById(groupId).lean();
    if (!group) throw ApiError.notFound('Group not found');

    const isMember = group.members.some((m) => m.userId.toString() === userId);
    if (!isMember) throw ApiError.forbidden('You do not have access to this group');

    const settlements = await Settlement.find({ groupId })
      .sort({ date: -1, createdAt: -1 })
      .lean();

    return settlements;
  }
}
