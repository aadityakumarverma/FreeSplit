import { Types } from 'mongoose';
import { Group, IGroup } from '../models/Group';
import { Expense } from '../models/Expense';
import { Settlement } from '../models/Settlement';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { CURRENCY_SYMBOLS, CurrencyCode } from '../constants';

export class GroupService {
  /**
   * Create a new group with the authenticated user as Owner
   */
  static async createGroup(userId: string, data: any): Promise<IGroup> {
    const creator = await User.findById(userId);
    if (!creator) throw ApiError.notFound('User not found');

    const currency: CurrencyCode = data.currency || 'INR';
    const currencySymbol = CURRENCY_SYMBOLS[currency] || '₹';

    // Ensure creator is in the members list
    const members = [
      {
        userId: creator._id,
        name: creator.name,
        email: creator.email,
        avatar: creator.avatar,
        role: 'OWNER' as const,
        joinedAt: new Date(),
      },
    ];

    // Append invited/initial members if provided
    if (Array.isArray(data.members)) {
      data.members.forEach((m: any) => {
        if (m.userId && m.userId.toString() === userId) return;
        members.push({
          userId: m.userId ? new Types.ObjectId(m.userId) : new Types.ObjectId(),
          name: m.name,
          email: m.email,
          avatar: m.avatar,
          role: m.role || 'MEMBER',
          joinedAt: new Date(),
        });
      });
    }

    const group = await Group.create({
      name: data.name,
      description: data.description,
      type: data.type || 'OTHER',
      currency,
      currencySymbol,
      icon: data.icon || '💰',
      ownerId: creator._id,
      members,
      settings: data.settings || {},
    });

    return group;
  }

  /**
   * Get all groups the user is a member of
   */
  static async getUserGroups(userId: string) {
    const groups = await Group.find({ 'members.userId': new Types.ObjectId(userId) })
      .sort({ updatedAt: -1 })
      .lean();

    return groups;
  }

  /**
   * Get specific group details with membership verification
   */
  static async getGroupById(groupId: string, userId: string) {
    const group = await Group.findById(groupId).lean();
    if (!group) throw ApiError.notFound('Group not found');

    const isMember = group.members.some((m) => m.userId.toString() === userId);
    if (!isMember) throw ApiError.forbidden('You are not a member of this group');

    return group;
  }

  /**
   * Add a new member to an existing group
   */
  static async addMember(groupId: string, currentUserId: string, memberData: any) {
    const group = await Group.findById(groupId);
    if (!group) throw ApiError.notFound('Group not found');

    // Check permissions
    const isMember = group.members.some((m) => m.userId.toString() === currentUserId);
    if (!isMember) throw ApiError.forbidden('You do not have access to this group');

    // Check if user is registered by email
    let linkedUserId: Types.ObjectId = new Types.ObjectId();
    if (memberData.email) {
      const existingUser = await User.findOne({ email: memberData.email.toLowerCase() });
      if (existingUser) linkedUserId = existingUser._id;
    }

    // Check if already in group
    const alreadyMember = group.members.some(
      (m) =>
        m.userId.toString() === linkedUserId.toString() ||
        (m.email && m.email === memberData.email)
    );
    if (alreadyMember) throw ApiError.badRequest('Member is already part of this group');

    group.members.push({
      userId: linkedUserId,
      name: memberData.name,
      email: memberData.email,
      avatar: memberData.avatar,
      role: memberData.role || 'MEMBER',
      joinedAt: new Date(),
    });

    await group.save();
    return group;
  }

  /**
   * Calculate net balances and debt simplification for a group
   */
  static async getGroupBalances(groupId: string) {
    const group = await Group.findById(groupId).lean();
    if (!group) throw ApiError.notFound('Group not found');

    const expenses = await Expense.find({ groupId }).lean();
    const settlements = await Settlement.find({ groupId }).lean();

    // Map memberId -> net balance (positive = owed money, negative = owes money)
    const balances: Record<string, number> = {};
    group.members.forEach((m) => {
      balances[m.userId.toString()] = 0;
    });

    // 1. Process Expenses
    expenses.forEach((exp) => {
      const payerId = exp.paidById.toString();
      balances[payerId] = (balances[payerId] || 0) + exp.amount;

      exp.splits.forEach((split) => {
        const splitMemberId = split.memberId.toString();
        balances[splitMemberId] = (balances[splitMemberId] || 0) - split.amount;
      });
    });

    // 2. Process Settlements
    settlements.forEach((set) => {
      const fromId = set.fromMemberId.toString();
      const toId = set.toMemberId.toString();
      balances[fromId] = (balances[fromId] || 0) + set.amount;
      balances[toId] = (balances[toId] || 0) - set.amount;
    });

    // Format output with member names
    const memberBalances = group.members.map((m) => {
      const balance = Math.round((balances[m.userId.toString()] || 0) * 100) / 100;
      return {
        memberId: m.userId.toString(),
        memberName: m.name,
        avatar: m.avatar,
        balance,
      };
    });

    return {
      currency: group.currency,
      currencySymbol: group.currencySymbol,
      balances: memberBalances,
    };
  }
}
