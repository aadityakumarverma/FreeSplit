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

    if (data.clientId) {
      const existing = await Settlement.findOne({ groupId: group._id, clientId: data.clientId });
      if (existing) return existing;
    }

    const isRequesterMember = group.members.some((m) => m.userId.toString() === fromUserId);
    if (!isRequesterMember) throw ApiError.forbidden('You do not have access to this group');

    const requestedFromId = (data.fromMemberId || fromUserId).toString();
    const fromMember = group.members.find((m) => m.userId.toString() === requestedFromId);
    const fromUser = fromMember ? null : await User.findById(fromUserId);
    if (!fromMember && !fromUser) throw ApiError.notFound('Payer not found in group');

    const toMember = group.members.find((m) => m.userId.toString() === data.toMemberId.toString());
    const toUser = toMember ? null : await User.findById(data.toMemberId).catch(() => null);
    if (!toMember && !toUser) throw ApiError.notFound('Payee member not found in group');

    const resolvedFromId = fromMember ? fromMember.userId : fromUser!._id;
    const resolvedFromName = data.fromMemberName || fromMember?.name || fromUser!.name;
    const resolvedToId = toMember ? toMember.userId : toUser!._id;
    const resolvedToName = data.toMemberName || toMember?.name || toUser!.name;

    const currency: CurrencyCode = data.currency || group.currency || 'INR';
    const currencySymbol = CURRENCY_SYMBOLS[currency] || '₹';

    const settlement = await Settlement.create({
      groupId: group._id,
      fromMemberId: resolvedFromId,
      fromMemberName: resolvedFromName,
      toMemberId: resolvedToId,
      toMemberName: resolvedToName,
      amount: data.amount,
      currency,
      currencySymbol,
      date: data.date ? new Date(data.date) : new Date(),
      paymentMethod: data.paymentMethod || 'UPI',
      notes: data.notes,
      clientId: data.clientId,
    });

    // Notify payee via FCM push (only relevant if payee is a registered user)
    if (resolvedToId.toString() !== fromUserId) {
      NotificationService.sendMulticast({
        recipientUserIds: [resolvedToId.toString()],
        title: 'Settlement Received! 🎉',
        body: `${resolvedFromName} paid you ${currencySymbol}${settlement.amount} via ${settlement.paymentMethod}`,
        data: {
          type: 'SETTLEMENT_RECORDED',
          groupId: group._id.toString(),
          settlementId: settlement._id.toString(),
        },
      }).catch((err) => console.error('Failed to dispatch settlement push notification:', err));
    }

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

  /**
   * Delete a settlement
   */
  static async deleteSettlement(settlementId: string, userId: string) {
    const settlement = await Settlement.findById(settlementId);
    if (!settlement) throw ApiError.notFound('Settlement not found');

    const group = await Group.findById(settlement.groupId);
    if (!group) throw ApiError.notFound('Group not found');

    const isParticipant =
      settlement.fromMemberId.toString() === userId ||
      settlement.toMemberId.toString() === userId;
    const isOwner = group.ownerId.toString() === userId;

    if (!isParticipant && !isOwner) {
      throw ApiError.forbidden('Only participants or group owner can delete this settlement');
    }

    await settlement.deleteOne();
    return { id: settlementId };
  }
}
